import { AgentLog } from '../models/AgentLog.js';
import { Complaint } from '../models/Complaint.js';
import { orchestrateComplaintProcessing } from '../agents/agentOrchestrator.js';

export const getAgentLogs = async (req, res, next) => {
  try {
    const { complaintId, agentName, limit = 50 } = req.query;
    const filter = {};
    if (complaintId) filter.complaintId = complaintId;
    if (agentName) filter.agentName = agentName;

    const logs = await AgentLog.find(filter)
      .populate('complaintId', 'complaintNumber title category status')
      .sort({ createdAt: -1 })
      .limit(Number(limit));

    res.json({
      success: true,
      count: logs.length,
      logs
    });
  } catch (error) {
    next(error);
  }
};

export const runAgentSimulation = async (req, res, next) => {
  try {
    const { title, description, category, latitude, longitude, media } = req.body;

    const results = await orchestrateComplaintProcessing({
      title: title || 'Deep pothole causing vehicle damage near school',
      description: description || 'Large crater on main road in Banjara Hills, rain water filled inside',
      category: category || 'Potholes & Roads',
      latitude: latitude || 17.4123,
      longitude: longitude || 78.4321,
      media: media || [],
      citizenId: req.user?._id
    });

    res.json({
      success: true,
      message: 'Agent simulation completed successfully with live execution plan and tool observations.',
      results
    });
  } catch (error) {
    next(error);
  }
};
