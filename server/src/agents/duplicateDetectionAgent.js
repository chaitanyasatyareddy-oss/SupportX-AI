import { AgentLog } from '../models/AgentLog.js';
import { executeComplaintDbTool } from '../tools/complaintDbTool.js';

export async function runDuplicateDetectionAgent({ latitude, longitude, category, title, description, complaintId }) {
  const startTime = Date.now();
  const agentName = 'Duplicate Detection Agent';
  const goal = 'Search municipal database for existing active grievances in close spatial and semantic proximity, recommending linking rather than auto-rejection';

  // Step 1: Tool call to search similar complaints
  const searchResult = await executeComplaintDbTool({
    action: 'search_similar',
    searchParams: {
      latitude,
      longitude,
      radiusKm: 1.5,
      category,
      keywords: `${title} ${description}`
    }
  });

  const candidates = searchResult.similarComplaints || [];
  let isDuplicate = false;
  let duplicateComplaintId = null;
  let confidenceScore = 0;
  let reason = 'No existing complaints found matching geographic and semantic similarity criteria.';
  let recommendation = 'Proceed with unique complaint registration.';

  if (candidates.length > 0) {
    const closest = candidates[0];
    // If within 250 meters and text matches
    if (closest.distanceKm !== null && closest.distanceKm <= 0.25 && closest.textScore > 0) {
      isDuplicate = true;
      duplicateComplaintId = closest.complaintId;
      confidenceScore = 0.92;
      reason = `Highly correlated complaint (${closest.complaintNumber}) already recorded ${Math.round(closest.distanceKm * 1000)} meters away with similar issue description.`;
      recommendation = `Link as supplemental evidence to primary complaint ${closest.complaintNumber} to increase priority, without discarding citizen report.`;
    } else if (closest.distanceKm !== null && closest.distanceKm <= 0.6) {
      confidenceScore = 0.68;
      reason = `Potential cluster detected: Complaint ${closest.complaintNumber} exists ${Math.round(closest.distanceKm * 1000)} meters away in the same municipal ward.`;
      recommendation = 'Flag as related infrastructure incident for officer awareness.';
    }
  }

  const output = {
    isDuplicate,
    duplicateComplaintId,
    confidenceScore,
    reason,
    recommendation,
    candidatesFound: candidates.length,
    candidatesScanned: candidates,
    toolExecutionTrace: searchResult
  };

  const durationMs = Date.now() - startTime;

  await AgentLog.create({
    complaintId: complaintId || null,
    agentName,
    goal,
    toolName: 'complaint_db_tool.search_similar',
    inputs: { latitude, longitude, category, title },
    outputs: output,
    status: 'completed',
    durationMs
  });

  return output;
}
