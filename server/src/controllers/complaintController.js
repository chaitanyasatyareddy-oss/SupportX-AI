import { Complaint } from '../models/Complaint.js';
import { User } from '../models/User.js';
import { Department } from '../models/Department.js';
import { AgentLog } from '../models/AgentLog.js';
import { Notification } from '../models/Notification.js';
import { complaintCreateSchema, citizenFeedbackSchema } from '../schemas/validationSchemas.js';
import { orchestrateComplaintProcessing } from '../agents/agentOrchestrator.js';
import { executeComplaintDbTool } from '../tools/complaintDbTool.js';
import { executeNotificationTool } from '../tools/notificationTool.js';

export const submitComplaint = async (req, res, next) => {
  try {
    const validated = complaintCreateSchema.parse(req.body);

    console.log(`[ComplaintController] Citizen (${req.user?.name || 'User'}) initiating submission: "${validated.title}"`);

    // Run real Multi-Agent Execution Loop
    const agentResults = await orchestrateComplaintProcessing({
      title: validated.title,
      description: validated.description,
      rawVoiceTranscript: validated.rawVoiceTranscript,
      language: validated.language,
      category: validated.category,
      latitude: validated.latitude,
      longitude: validated.longitude,
      media: validated.media,
      citizenId: req.user?._id
    });

    const isDuplicate = agentResults.agentAnalysis.duplicateCheck?.isDuplicate;
    const initialStatus = isDuplicate ? 'Duplicate Review' : 'Pending Assignment';

    // Build complaint record through Complaint DB Tool
    const dbResult = await executeComplaintDbTool({
      action: 'create',
      complaintData: {
        citizen: req.user._id,
        title: validated.title,
        description: validated.description,
        rawVoiceTranscript: validated.rawVoiceTranscript,
        language: validated.language,
        category: validated.category && validated.category !== 'Other' ? validated.category : agentResults.understandingResult.category,
        priority: agentResults.understandingResult.urgency || 'Medium',
        status: initialStatus,
        location: {
          latitude: validated.latitude,
          longitude: validated.longitude,
          address: validated.address || agentResults.locationResult.formattedAddress,
          city: agentResults.locationResult.city,
          ward: validated.ward || agentResults.locationResult.wardZone,
          landmark: validated.landmark || agentResults.locationResult.primaryLandmark
        },
        media: validated.media,
        department: agentResults.routingResult.departmentId,
        assignedOfficer: agentResults.routingResult.recommendedOfficer?.id || null,
        slaDeadline: agentResults.routingResult.slaDeadline,
        agentAnalysis: agentResults.agentAnalysis,
        executionPlan: agentResults.executionPlan,
        isDuplicateOf: isDuplicate ? agentResults.agentAnalysis.duplicateCheck.duplicateComplaintId : null
      }
    });

    if (!dbResult.success) {
      return res.status(500).json({ success: false, message: 'Database creation failed', error: dbResult.error });
    }

    const complaint = dbResult.data;

    // Notify assigned officer if available
    if (complaint.assignedOfficer) {
      await executeNotificationTool({
        recipientId: complaint.assignedOfficer.toString(),
        title: `New Municipal Complaint Assigned: ${complaint.complaintNumber}`,
        message: `${complaint.title} in ${complaint.location.ward}. Priority: ${complaint.priority}.`,
        type: 'officer_assigned',
        complaintId: complaint._id.toString(),
        complaintNumber: complaint.complaintNumber
      });
    }

    res.status(201).json({
      success: true,
      message: 'Complaint successfully analyzed and registered by AI multi-agent system.',
      complaintId: complaint._id,
      complaintNumber: complaint.complaintNumber,
      status: complaint.status,
      executionPlan: agentResults.executionPlan,
      agentAnalysis: agentResults.agentAnalysis,
      data: complaint
    });
  } catch (error) {
    next(error);
  }
};

export const getComplaintById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isNumber = id.startsWith('PV-');
    const query = isNumber ? { complaintNumber: id } : { _id: id };

    const complaint = await Complaint.findOne(query)
      .populate('citizen', 'name email phone')
      .populate('department', 'name code SLAHours icon contactEmail contactPhone')
      .populate('assignedOfficer', 'name email phone designation wardZone')
      .populate('duplicateLinkedComplaints', 'complaintNumber title status category createdAt')
      .populate('isDuplicateOf', 'complaintNumber title status category');

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    // Fetch live Agent Logs for this complaint
    const agentLogs = await AgentLog.find({
      $or: [{ complaintId: complaint._id }, { complaintNumber: complaint.complaintNumber }]
    }).sort({ createdAt: 1 });

    res.json({
      success: true,
      complaint,
      agentLogs
    });
  } catch (error) {
    next(error);
  }
};

export const getCitizenComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ citizen: req.user._id })
      .populate('department', 'name code icon')
      .populate('assignedOfficer', 'name designation')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: complaints.length,
      complaints
    });
  } catch (error) {
    next(error);
  }
};

export const getAllComplaintsPublic = async (req, res, next) => {
  try {
    const { category, status, ward } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (ward) filter['location.ward'] = new RegExp(ward, 'i');

    const complaints = await Complaint.find(filter)
      .select('complaintNumber title description category priority status location media createdAt')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({
      success: true,
      count: complaints.length,
      complaints
    });
  } catch (error) {
    next(error);
  }
};

export const submitCitizenFeedback = async (req, res, next) => {
  try {
    const { id } = req.params;
    const validated = citizenFeedbackSchema.parse(req.body);

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    if (complaint.citizen.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only the citizen who filed this complaint can verify resolution.' });
    }

    complaint.citizenFeedback = {
      verified: validated.status === 'Accepted',
      status: validated.status,
      rating: validated.rating || 5,
      comments: validated.comments || '',
      verifiedAt: new Date()
    };

    if (validated.status === 'Accepted') {
      complaint.status = 'Resolved';
      complaint.history.push({
        status: 'Resolved',
        updatedBy: req.user._id,
        role: 'citizen',
        comment: `Citizen verified resolution. Rating: ${validated.rating || 5}/5. Note: "${validated.comments || 'Satisfied'}"`,
        timestamp: new Date()
      });
    } else {
      complaint.status = 'Reopened';
      complaint.history.push({
        status: 'Reopened',
        updatedBy: req.user._id,
        role: 'citizen',
        comment: `Citizen rejected resolution: "${validated.comments}". Sent back for officer review.`,
        timestamp: new Date()
      });
    }

    await complaint.save();

    res.json({
      success: true,
      message: validated.status === 'Accepted' ? 'Resolution accepted. Complaint officially resolved.' : 'Resolution rejected. Complaint marked as Reopened.',
      complaint
    });
  } catch (error) {
    next(error);
  }
};
