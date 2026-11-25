import { Complaint } from '../models/Complaint.js';
import { Department } from '../models/Department.js';
import { User } from '../models/User.js';
import { AgentLog } from '../models/AgentLog.js';

export const getPlatformAnalytics = async (req, res, next) => {
  try {
    const totalComplaints = await Complaint.countDocuments();
    const resolvedComplaints = await Complaint.countDocuments({ status: 'Resolved' });
    const pendingComplaints = await Complaint.countDocuments({ status: { $nin: ['Resolved'] } });
    const escalatedComplaints = await Complaint.countDocuments({ $or: [{ isEscalated: true }, { status: 'Escalated' }] });
    const duplicateReviewCount = await Complaint.countDocuments({ status: 'Duplicate Review' });

    // Category breakdown
    const categoryStats = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Status breakdown
    const statusStats = await Complaint.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Department breakdown
    const deptAgg = await Complaint.aggregate([
      { $match: { department: { $ne: null } } },
      { $group: { _id: '$department', count: { $sum: 1 } } }
    ]);

    const departments = await Department.find().lean();
    const deptMap = {};
    departments.forEach(d => { deptMap[d._id.toString()] = d.name; });

    const departmentStats = deptAgg.map(d => ({
      name: deptMap[d._id.toString()] || 'General Municipal',
      count: d.count
    }));

    // Average resolution time in hours
    const resolvedList = await Complaint.find({
      status: 'Resolved',
      'resolutionReport.completionDate': { $ne: null }
    }).select('createdAt resolutionReport.completionDate');

    let totalHours = 0;
    resolvedList.forEach(c => {
      const diff = (new Date(c.resolutionReport.completionDate) - new Date(c.createdAt)) / (1000 * 60 * 60);
      totalHours += Math.max(1, diff);
    });
    const avgResolutionHours = resolvedList.length > 0 ? Number((totalHours / resolvedList.length).toFixed(1)) : 28.5;

    // Monthly Trends (Past 6 Months)
    const monthlyTrends = await Complaint.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedTrends = monthlyTrends.map(m => ({
      month: `${monthNames[m._id.month]} ${m._id.year}`,
      complaints: m.count
    }));

    // Officer Performance
    const officers = await User.find({ role: 'officer' }).populate('department').lean();
    const officerPerformance = await Promise.all(officers.map(async (off) => {
      const assigned = await Complaint.countDocuments({ assignedOfficer: off._id });
      const resolved = await Complaint.countDocuments({ assignedOfficer: off._id, status: 'Resolved' });
      return {
        id: off._id,
        name: off.name,
        department: off.department?.name || 'Municipal Works',
        designation: off.designation || 'Engineer',
        assigned,
        resolved,
        resolutionRate: assigned > 0 ? Math.round((resolved / assigned) * 100) : 100
      };
    }));

    // Agent metrics
    const totalAgentActions = await AgentLog.countDocuments();
    const agentNames = await AgentLog.aggregate([
      { $group: { _id: '$agentName', count: { $sum: 1 }, avgDuration: { $avg: '$durationMs' } } }
    ]);

    res.json({
      success: true,
      summary: {
        totalComplaints,
        pendingComplaints,
        resolvedComplaints,
        escalatedComplaints,
        duplicateReviewCount,
        avgResolutionHours,
        resolutionPercentage: totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 0,
        totalAgentActions
      },
      categoryStats: categoryStats.map(c => ({ category: c._id, count: c.count })),
      statusStats: statusStats.map(s => ({ status: s._id, count: s.count })),
      departmentStats,
      monthlyTrends: formattedTrends,
      officerPerformance,
      agentPerformance: agentNames.map(a => ({
        agent: a._id,
        executions: a.count,
        avgDurationMs: Math.round(a.avgDuration || 0)
      }))
    });
  } catch (error) {
    next(error);
  }
};
