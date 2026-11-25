import { Department } from '../models/Department.js';
import { User } from '../models/User.js';
import { AgentLog } from '../models/AgentLog.js';

export async function runDepartmentRoutingAgent({ category, urgency, wardZone, complaintId }) {
  const startTime = Date.now();
  const agentName = 'Department Routing Agent';
  const goal = 'Determine the responsible municipal department, recommend the designated field officer, and define SLA targets';

  const categoryToCode = {
    'Potholes & Roads': 'ROADS',
    'Water Leakage / Drainage': 'WATER',
    'Garbage & Waste': 'SAN',
    'Street Lights & Electricity': 'ELEC',
    'Public Health Hazard': 'HEALTH',
    'Park Maintenance': 'PARKS',
    'Stray Animals': 'SAN',
    'Illegal Construction': 'ROADS',
    'Other': 'SAN'
  };

  const deptCode = categoryToCode[category] || 'SAN';

  // Find department in DB
  let department = await Department.findOne({ code: deptCode });
  if (!department) {
    department = await Department.findOne() || {
      _id: null,
      name: 'Municipal Engineering & Sanitation',
      code: deptCode,
      SLAHours: 48
    };
  }

  // Find designated officer in that department
  let officer = null;
  if (department._id) {
    officer = await User.findOne({
      role: 'officer',
      department: department._id,
      isActive: true
    }).select('name email phone designation wardZone');
  }

  if (!officer) {
    // Fallback officer
    officer = await User.findOne({ role: 'officer' }).select('name email phone designation wardZone');
  }

  let slaHours = department.SLAHours || 48;
  if (urgency === 'Emergency') slaHours = 12;
  else if (urgency === 'High') slaHours = 24;

  const slaDeadline = new Date(Date.now() + slaHours * 60 * 60 * 1000);

  const output = {
    departmentId: department._id,
    departmentName: department.name,
    departmentCode: deptCode,
    recommendedOfficer: officer ? {
      id: officer._id,
      name: officer.name,
      designation: officer.designation || 'Assistant Executive Engineer',
      phone: officer.phone,
      wardZone: officer.wardZone
    } : null,
    slaHours,
    slaDeadline,
    routingReason: `Category '${category}' mapped directly to ${department.name} under GHMC administrative schedule. Assigned urgency '${urgency}' sets SLA target to ${slaHours} hours.`
  };

  const durationMs = Date.now() - startTime;

  await AgentLog.create({
    complaintId: complaintId || null,
    agentName,
    goal,
    toolName: 'department_router_engine',
    inputs: { category, urgency, wardZone },
    outputs: output,
    status: 'completed',
    durationMs
  });

  return output;
}
