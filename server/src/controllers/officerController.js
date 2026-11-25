import { Complaint } from '../models/Complaint.js';
import { resolutionSubmitSchema } from '../schemas/validationSchemas.js';
import { runResolutionVerificationAgent } from '../agents/resolutionVerificationAgent.js';
import { executeNotificationTool } from '../tools/notificationTool.js';

export const getAssignedComplaints = async (req, res, next) => {
  try {
    const filter = {
      $or: [
        { assignedOfficer: req.user._id },
        { department: req.user.department?._id || req.user.department }
      ]
    };

    const complaints = await Complaint.find(filter)
      .populate('citizen', 'name email phone')
      .populate('department', 'name code SLAHours icon')
      .sort({ priority: -1, createdAt: -1 });

    res.json({
      success: true,
      count: complaints.length,
      complaints
    });
  } catch (error) {
    next(error);
  }
};

export const updateComplaintStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, comments } = req.body;

    const allowedTransitions = ['Officer Accepted', 'Work In Progress', 'Escalated'];
    if (!allowedTransitions.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition: ${status}. Resolution must be submitted via resolution endpoint.`
      });
    }

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    complaint.status = status;
    complaint.history.push({
      status,
      updatedBy: req.user._id,
      role: 'officer',
      comment: comments || `Status updated to ${status} by Officer ${req.user.name}`,
      timestamp: new Date()
    });

    if (status === 'Escalated') {
      complaint.isEscalated = true;
      complaint.escalationReason = comments || 'Officer escalated due to resource or jurisdictional constraints.';
    }

    await complaint.save();

    res.json({
      success: true,
      message: `Complaint status updated to ${status}`,
      complaint
    });
  } catch (error) {
    next(error);
  }
};

export const submitResolution = async (req, res, next) => {
  try {
    const { id } = req.params;
    const validated = resolutionSubmitSchema.parse(req.body);

    const complaint = await Complaint.findById(id).populate('citizen');
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    // Attach officer resolution report
    complaint.resolutionReport = {
      officerNotes: validated.officerNotes,
      completionDate: new Date(),
      laborHours: validated.laborHours,
      costIncurred: validated.costIncurred,
      materialsUsed: validated.materialsUsed,
      media: validated.media
    };

    // Run Agent 7: Resolution Verification Agent
    const verificationResult = await runResolutionVerificationAgent({
      originalComplaint: complaint,
      officerReport: complaint.resolutionReport,
      resolutionMedia: validated.media,
      complaintId: complaint._id
    });

    complaint.resolutionVerification = verificationResult;
    // Set status to Awaiting Citizen Verification (never auto-resolved by AI)
    complaint.status = 'Awaiting Citizen Verification';
    complaint.history.push({
      status: 'Awaiting Citizen Verification',
      updatedBy: req.user._id,
      role: 'officer',
      comment: `Officer submitted completion report with ${validated.media.length} media file(s). AI verified resolution with ${(verificationResult.beforeAfterConfidence * 100).toFixed(0)}% confidence. Pending citizen verification.`,
      timestamp: new Date()
    });

    await complaint.save();

    // Dispatch notification to citizen
    if (complaint.citizen) {
      await executeNotificationTool({
        recipientId: complaint.citizen._id.toString(),
        title: `Action Required: Verify Resolution for ${complaint.complaintNumber}`,
        message: `Field officer has completed work on your complaint. Please inspect before-and-after evidence and confirm resolution.`,
        type: 'resolution_submitted',
        complaintId: complaint._id.toString(),
        complaintNumber: complaint.complaintNumber
      });
    }

    res.json({
      success: true,
      message: 'Resolution submitted. Complaint is now awaiting citizen verification.',
      complaint,
      verificationResult
    });
  } catch (error) {
    next(error);
  }
};
