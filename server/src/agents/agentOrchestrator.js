import { runComplaintUnderstandingAgent } from './understandingAgent.js';
import { runEvidenceAnalysisAgent } from './evidenceAnalysisAgent.js';
import { runLocationIntelligenceAgent } from './locationIntelligenceAgent.js';
import { runDuplicateDetectionAgent } from './duplicateDetectionAgent.js';
import { runResourcePlanningAgent } from './resourcePlanningAgent.js';
import { runDepartmentRoutingAgent } from './departmentRoutingAgent.js';
import { executeNotificationTool } from '../tools/notificationTool.js';
import { AgentLog } from '../models/AgentLog.js';

export async function orchestrateComplaintProcessing({
  title,
  description,
  rawVoiceTranscript,
  language,
  category,
  latitude,
  longitude,
  media = [],
  citizenId,
  complaintId = null,
}) {
  const orchestratorStartTime = Date.now();
  console.log(`[AgentOrchestrator] Starting multi-agent pipeline for complaint processing...`);

  // Step 1 & 2: Goal and Initial Execution Plan
  const executionPlan = [
    {
      step: 1,
      title: 'Analyze Grievance & Extract Intent',
      agent: 'Complaint Understanding Agent',
      tool: 'nlp_understanding_engine',
      status: 'pending',
      observation: '',
      timestamp: new Date()
    },
    {
      step: 2,
      title: 'Inspect Multimedia Evidence & Extract Features',
      agent: 'Evidence Analysis Agent',
      tool: 'media_storage_tool.inspect_media',
      status: 'pending',
      observation: '',
      timestamp: new Date()
    },
    {
      step: 3,
      title: 'Resolve Geolocation & Map Jurisdiction',
      agent: 'Location Intelligence Agent',
      tool: 'location_tool.reverse_geocode',
      status: 'pending',
      observation: '',
      timestamp: new Date()
    },
    {
      step: 4,
      title: 'Scan Database for Duplicate Clusters',
      agent: 'Duplicate Detection Agent',
      tool: 'complaint_db_tool.search_similar',
      status: 'pending',
      observation: '',
      timestamp: new Date()
    },
    {
      step: 5,
      title: 'Formulate Municipal Resource Plan & SoR Budget',
      agent: 'Resource Planning Agent',
      tool: 'resource_estimator_engine',
      status: 'pending',
      observation: '',
      timestamp: new Date()
    },
    {
      step: 6,
      title: 'Route to Municipal Department & Calculate SLA',
      agent: 'Department Routing Agent',
      tool: 'department_router_engine',
      status: 'pending',
      observation: '',
      timestamp: new Date()
    }
  ];

  // Helper to mark plan step
  const updateStep = (stepNumber, status, observation) => {
    const item = executionPlan.find(p => p.step === stepNumber);
    if (item) {
      item.status = status;
      item.observation = observation;
      item.timestamp = new Date();
    }
  };

  // STEP 1: Understanding Agent
  updateStep(1, 'in_progress', 'Evaluating text and voice transcript semantics...');
  const understandingResult = await runComplaintUnderstandingAgent({
    title,
    description,
    rawVoiceTranscript,
    language,
    complaintId
  });
  const effectiveCategory = category && category !== 'Other' ? category : understandingResult.category;
  updateStep(1, 'done', `Grievance classified under '${effectiveCategory}'. Urgency rated as '${understandingResult.urgency}'.`);

  // STEP 2: Evidence Analysis Agent
  updateStep(2, 'in_progress', `Scanning ${media.length} visual asset(s)...`);
  const evidenceResult = await runEvidenceAnalysisAgent({
    media,
    category: effectiveCategory,
    complaintId
  });
  updateStep(2, 'done', `Detected issue: "${evidenceResult.issueDetected}" with ${(evidenceResult.confidence * 100).toFixed(0)}% confidence.`);

  // STEP 3: Location Intelligence Agent
  updateStep(3, 'in_progress', `Resolving coordinates (${latitude}, ${longitude})...`);
  const locationResult = await runLocationIntelligenceAgent({
    latitude,
    longitude,
    complaintId
  });
  updateStep(3, 'done', `Resolved to ${locationResult.formattedAddress.substring(0, 50)}... in ${locationResult.wardZone}.`);

  // STEP 4: Duplicate Detection Agent
  updateStep(4, 'in_progress', 'Querying spatial index for nearby open complaints...');
  const duplicateResult = await runDuplicateDetectionAgent({
    latitude,
    longitude,
    category: effectiveCategory,
    title,
    description,
    complaintId
  });

  // Check for replanning if high confidence duplicate
  let replanned = false;
  if (duplicateResult.isDuplicate) {
    replanned = true;
    updateStep(4, 'done', `Replanned: Duplicate detected (${duplicateResult.reason}). Linking recommendation queued.`);
  } else {
    updateStep(4, 'done', duplicateResult.candidatesFound > 0
      ? `Found ${duplicateResult.candidatesFound} complaints in vicinity, but none met duplicate threshold.`
      : 'Zero conflicting complaints found within 1.5km radius.');
  }

  // STEP 5: Resource Planning Agent
  updateStep(5, 'in_progress', 'Computing materials, labor breakdown and equipment rental rates...');
  const resourceResult = await runResourcePlanningAgent({
    category: effectiveCategory,
    detectedIssues: understandingResult.detectedIssues,
    urgency: understandingResult.urgency,
    complaintId
  });
  updateStep(5, 'done', `Estimated budget: ₹${resourceResult.totalEstimatedCost.toLocaleString('en-IN')} across ${resourceResult.materials.length} material items and ${resourceResult.manpower.length} labor roles.`);

  // STEP 6: Department Routing Agent
  updateStep(6, 'in_progress', 'Evaluating department jurisdictional rules...');
  const routingResult = await runDepartmentRoutingAgent({
    category: effectiveCategory,
    urgency: understandingResult.urgency,
    wardZone: locationResult.wardZone,
    complaintId
  });
  updateStep(6, 'done', `Mapped to '${routingResult.departmentName}'. SLA: ${routingResult.slaHours} hours. Recommended Officer: ${routingResult.recommendedOfficer?.name || 'Assigned Officer'}.`);

  // Optional: Dispatch initial in-app notification if citizenId provided
  if (citizenId) {
    try {
      await executeNotificationTool({
        recipientId: citizenId.toString(),
        title: 'Complaint Analyzed by PrajaVaani AI Multi-Agent System',
        message: `Your grievance has been classified under ${routingResult.departmentName}. SLA target: ${routingResult.slaHours}h.`,
        type: 'complaint_submitted'
      });
    } catch (notifErr) {
      console.warn(`[AgentOrchestrator] Notification dispatch note: ${notifErr.message}`);
    }
  }

  const durationMs = Date.now() - orchestratorStartTime;

  await AgentLog.create({
    complaintId: complaintId || null,
    agentName: 'Agent Orchestrator',
    goal: 'Coordinate end-to-end multi-agent complaint execution pipeline',
    toolName: 'multi_agent_orchestrator',
    inputs: { title, category: effectiveCategory, mediaCount: media.length },
    outputs: {
      executionPlan,
      replanned,
      totalDurationMs: durationMs
    },
    status: 'completed',
    durationMs
  });

  return {
    executionPlan,
    replanned,
    agentAnalysis: {
      structuredSummary: understandingResult.structuredSummary,
      urgencyReason: understandingResult.urgencyReason,
      detectedIssues: understandingResult.detectedIssues,
      evidenceAssessment: {
        issueDetected: evidenceResult.issueDetected,
        confidence: evidenceResult.confidence,
        observations: evidenceResult.observations,
        uncertainDetails: evidenceResult.uncertainDetails
      },
      duplicateCheck: {
        isDuplicate: duplicateResult.isDuplicate,
        duplicateComplaintId: duplicateResult.duplicateComplaintId,
        confidenceScore: duplicateResult.confidenceScore,
        reason: duplicateResult.reason
      },
      resourcePlan: {
        materials: resourceResult.materials,
        manpower: resourceResult.manpower,
        totalEstimatedCost: resourceResult.totalEstimatedCost,
        calculationExplanation: resourceResult.calculationExplanation,
        missingInformation: resourceResult.missingInformation,
        proposedTimelineDays: resourceResult.proposedTimelineDays,
        disclaimer: resourceResult.disclaimer
      },
      departmentRecommendation: {
        departmentName: routingResult.departmentName,
        departmentCode: routingResult.departmentCode,
        confidence: 0.95,
        reason: routingResult.routingReason
      }
    },
    routingResult,
    locationResult,
    understandingResult,
    evidenceResult,
    duplicateResult,
    resourceResult
  };
}
