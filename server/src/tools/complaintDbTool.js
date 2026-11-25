import { Complaint } from '../models/Complaint.js';
import { complaintDbToolInputSchema } from '../schemas/toolSchemas.js';

export async function executeComplaintDbTool(rawInput) {
  const startTime = Date.now();
  const input = complaintDbToolInputSchema.parse(rawInput);
  
  try {
    switch (input.action) {
      case 'create': {
        const count = await Complaint.countDocuments();
        const year = new Date().getFullYear();
        const complaintNumber = `PV-${year}-${String(count + 1).padStart(4, '0')}`;
        
        const complaint = new Complaint({
          ...input.complaintData,
          complaintNumber,
          history: [{
            status: input.complaintData.status || 'Submitted',
            updatedBy: input.complaintData.citizen,
            role: 'citizen',
            comment: 'Complaint created via AI Agent workflow',
            timestamp: new Date()
          }]
        });
        
        await complaint.save();
        return {
          success: true,
          action: 'create',
          complaintId: complaint._id.toString(),
          complaintNumber: complaint.complaintNumber,
          data: complaint,
          durationMs: Date.now() - startTime
        };
      }

      case 'get_by_id': {
        const query = input.complaintId.startsWith('PV-')
          ? { complaintNumber: input.complaintId }
          : { _id: input.complaintId };
          
        const complaint = await Complaint.findOne(query)
          .populate('citizen', 'name email phone')
          .populate('department', 'name code SLAHours icon')
          .populate('assignedOfficer', 'name email phone designation');
          
        if (!complaint) {
          return {
            success: false,
            action: 'get_by_id',
            error: `Complaint not found for identifier: ${input.complaintId}`,
            durationMs: Date.now() - startTime
          };
        }
        return {
          success: true,
          action: 'get_by_id',
          complaintId: complaint._id.toString(),
          complaintNumber: complaint.complaintNumber,
          data: complaint,
          durationMs: Date.now() - startTime
        };
      }

      case 'search_similar': {
        const { latitude, longitude, radiusKm = 2.0, category, keywords } = input.searchParams || {};
        
        const filter = { status: { $ne: 'Resolved' } };
        if (category && category !== 'Other') {
          filter.category = category;
        }

        const candidates = await Complaint.find(filter)
          .select('complaintNumber title description category location status createdAt')
          .limit(20)
          .lean();

        // Calculate distance and keyword overlap
        const matched = [];
        for (const c of candidates) {
          let dist = null;
          if (latitude && longitude && c.location?.latitude && c.location?.longitude) {
            const radlat1 = (Math.PI * latitude) / 180;
            const radlat2 = (Math.PI * c.location.latitude) / 180;
            const theta = longitude - c.location.longitude;
            const radtheta = (Math.PI * theta) / 180;
            let d = Math.sin(radlat1) * Math.sin(radlat2) + Math.cos(radlat1) * Math.cos(radlat2) * Math.cos(radtheta);
            d = Math.acos(Math.min(1, Math.max(-1, d)));
            dist = ((d * 180) / Math.PI) * 60 * 1.1515 * 1.609344; // km
          }

          let textScore = 0;
          if (keywords && c.title) {
            const words = keywords.toLowerCase().split(/\s+/).filter(w => w.length > 3);
            for (const w of words) {
              if (c.title.toLowerCase().includes(w) || c.description.toLowerCase().includes(w)) {
                textScore += 1;
              }
            }
          }

          const isNearby = dist !== null ? dist <= radiusKm : false;
          if (isNearby || textScore > 0) {
            matched.push({
              complaintId: c._id.toString(),
              complaintNumber: c.complaintNumber,
              title: c.title,
              category: c.category,
              distanceKm: dist ? Number(dist.toFixed(2)) : null,
              textScore,
              status: c.status,
              createdAt: c.createdAt
            });
          }
        }

        matched.sort((a, b) => (a.distanceKm || 999) - (b.distanceKm || 999));

        return {
          success: true,
          action: 'search_similar',
          foundCount: matched.length,
          similarComplaints: matched.slice(0, 5),
          durationMs: Date.now() - startTime
        };
      }

      case 'update_status': {
        const { status, comment, updatedBy, role } = input.statusUpdate || {};
        const complaint = await Complaint.findById(input.complaintId);
        if (!complaint) {
          return { success: false, error: 'Complaint not found', durationMs: Date.now() - startTime };
        }
        
        complaint.status = status;
        complaint.history.push({
          status,
          updatedBy: updatedBy || null,
          role: role || 'system',
          comment: comment || `Status updated to ${status}`,
          timestamp: new Date()
        });
        
        await complaint.save();
        return {
          success: true,
          action: 'update_status',
          complaintId: complaint._id.toString(),
          newStatus: status,
          durationMs: Date.now() - startTime
        };
      }

      case 'link_duplicate': {
        const primary = await Complaint.findById(input.complaintId);
        const dupId = input.complaintData?.duplicateComplaintId;
        if (!primary || !dupId) {
          return { success: false, error: 'Missing parent or duplicate complaint ID' };
        }
        if (!primary.duplicateLinkedComplaints.includes(dupId)) {
          primary.duplicateLinkedComplaints.push(dupId);
          await primary.save();
        }
        await Complaint.findByIdAndUpdate(dupId, {
          isDuplicateOf: primary._id,
          status: 'Duplicate Review'
        });
        return {
          success: true,
          action: 'link_duplicate',
          primaryComplaint: primary.complaintNumber,
          linkedComplaintId: dupId,
          durationMs: Date.now() - startTime
        };
      }

      default:
        return { success: false, error: `Unsupported action: ${input.action}` };
    }
  } catch (error) {
    return {
      success: false,
      action: input.action,
      error: error.message,
      durationMs: Date.now() - startTime
    };
  }
}
