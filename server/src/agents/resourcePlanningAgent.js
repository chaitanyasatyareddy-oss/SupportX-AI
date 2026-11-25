import { AgentLog } from '../models/AgentLog.js';

export async function runResourcePlanningAgent({ category, detectedIssues = [], urgency, complaintId }) {
  const startTime = Date.now();
  const agentName = 'Resource Planning Agent';
  const goal = 'Estimate municipal materials, specialized labor, equipment, and approximate fiscal budget based on standard municipal schedule of rates';

  let materials = [];
  let manpower = [];
  let timelineDays = 3;
  let calculationExplanation = '';
  const missingInformation = [];

  if (category === 'Potholes & Roads') {
    materials = [
      { item: 'Dense Bituminous Macadam (DBM) / Cold Mix Asphalt', quantity: '1.5 Metric Tonnes', unitCost: 4500, totalCost: 6750 },
      { item: 'Bitumen Emulsion Tack Coat (RS-1)', quantity: '35 Litres', unitCost: 85, totalCost: 2975 },
      { item: 'Stone Aggregate (10mm - 20mm graded)', quantity: '2 Metric Tonnes', unitCost: 1200, totalCost: 2400 },
      { item: 'High-visibility safety cones and warning barricades', quantity: '4 units (rental/depreciation)', unitCost: 200, totalCost: 800 }
    ];
    manpower = [
      { role: 'Road Mason / Skilled Paver', count: 1, estimatedHours: 6, hourlyRate: 180, totalCost: 1080 },
      { role: 'Municipal General Laborers', count: 3, estimatedHours: 6, hourlyRate: 120, totalCost: 2160 },
      { role: 'Vibratory Roller / Compactor Operator', count: 1, estimatedHours: 4, hourlyRate: 250, totalCost: 1000 }
    ];
    timelineDays = urgency === 'High' || urgency === 'Emergency' ? 1 : 2;
    calculationExplanation = 'Calculation based on an estimated pothole crater footprint of 4.5 sq.m with 150mm depth compaction under standard municipal PWD schedule rates.';
    missingInformation.push('Sub-base water ingress level under asphalt requires on-site moisture meter check.');
  } else if (category === 'Water Leakage / Drainage') {
    materials = [
      { item: 'HDPE / DI Pipe Replacement Segment (150mm dia, Class K9)', quantity: '1 Length (6m)', unitCost: 3800, totalCost: 3800 },
      { item: 'Mechanical Coupler & Flange Gasket Set', quantity: '2 Pairs', unitCost: 950, totalCost: 1900 },
      { item: 'Trench Shoring Timber & Granular Bedding Sand', quantity: '1.2 Cubic Meters', unitCost: 1500, totalCost: 1800 }
    ];
    manpower = [
      { role: 'Senior Pipeline Technician / Fitter', count: 1, estimatedHours: 5, hourlyRate: 200, totalCost: 1000 },
      { role: 'Drainage Excavation Crew', count: 2, estimatedHours: 5, hourlyRate: 130, totalCost: 1300 },
      { role: 'Dewatering Pump Operator', count: 1, estimatedHours: 3, hourlyRate: 180, totalCost: 540 }
    ];
    timelineDays = urgency === 'Emergency' ? 1 : 2;
    calculationExplanation = 'Derived from standard pipeline repair schedule of rates including dewatering, localized trench excavation, coupler replacement, and pressure testing.';
    missingInformation.push('Exact feeder line valve shutoff location required from municipal water board map.');
  } else if (category === 'Garbage & Waste') {
    materials = [
      { item: 'Disinfectant Bleaching Powder & Odor Neutralizer', quantity: '50 Kg Bag', unitCost: 650, totalCost: 650 },
      { item: 'Heavy-duty HDPE Waste Collection Liners', quantity: '30 Bags', unitCost: 25, totalCost: 750 },
      { item: 'Compactor Vehicle Fuel & Transfer Station Surcharge', quantity: 'Lump sum (1 trip)', unitCost: 1800, totalCost: 1800 }
    ];
    manpower = [
      { role: 'Sanitation Workers (Safai Karmacharis)', count: 4, estimatedHours: 4, hourlyRate: 130, totalCost: 2080 },
      { role: 'Hydraulic Dumper Truck Driver', count: 1, estimatedHours: 3, hourlyRate: 190, totalCost: 570 }
    ];
    timelineDays = 1;
    calculationExplanation = 'Reflects mechanized clearing, manual bagging, transport to solid waste processing station, and sanitary lime wash spraying.';
  } else if (category === 'Street Lights & Electricity') {
    materials = [
      { item: 'Energy-efficient IP66 70W LED Street Luminaire', quantity: '1 Unit', unitCost: 3200, totalCost: 3200 },
      { item: 'Armored 3-Core Copper Feeder Cable (4 sq.mm)', quantity: '15 Meters', unitCost: 85, totalCost: 1275 },
      { item: 'Weatherproof Terminal Pole Junction Box', quantity: '1 Unit', unitCost: 650, totalCost: 650 }
    ];
    manpower = [
      { role: 'Certified Lineman / Electrician', count: 1, estimatedHours: 3, hourlyRate: 220, totalCost: 660 },
      { role: 'Hydraulic Bucket Lift Operator', count: 1, estimatedHours: 2, hourlyRate: 250, totalCost: 500 }
    ];
    timelineDays = 1;
    calculationExplanation = 'Standard electrical repair estimate including luminaire replacement, insulation check, and bucket truck deployment.';
  } else {
    materials = [
      { item: 'General Municipal Maintenance Repair Supplies', quantity: '1 Kit', unitCost: 2500, totalCost: 2500 }
    ];
    manpower = [
      { role: 'Municipal Field Operations Worker', count: 2, estimatedHours: 4, hourlyRate: 150, totalCost: 1200 }
    ];
    timelineDays = 2;
    calculationExplanation = 'Preliminary baseline allocation for municipal field remediation.';
  }

  const materialsTotal = materials.reduce((acc, m) => acc + (m.totalCost || 0), 0);
  const manpowerTotal = manpower.reduce((acc, m) => acc + (m.totalCost || 0), 0);
  const totalEstimatedCost = materialsTotal + manpowerTotal;

  const output = {
    materials,
    manpower,
    materialsSubtotal: materialsTotal,
    manpowerSubtotal: manpowerTotal,
    totalEstimatedCost,
    calculationExplanation,
    missingInformation,
    proposedTimelineDays: timelineDays,
    disclaimer: 'Note: These resource and cost estimates are AI-generated suggestions based on municipal schedule of rates (SoR), provided for preliminary planning only. They do not constitute official government tenders or contractor purchase orders.'
  };

  const durationMs = Date.now() - startTime;

  await AgentLog.create({
    complaintId: complaintId || null,
    agentName,
    goal,
    toolName: 'resource_estimator_engine',
    inputs: { category, urgency, detectedIssues },
    outputs: output,
    status: 'completed',
    durationMs
  });

  return output;
}
