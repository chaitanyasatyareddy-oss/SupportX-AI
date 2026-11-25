import { AgentLog } from '../models/AgentLog.js';
import { executeLocationTool } from '../tools/locationTool.js';

export async function runLocationIntelligenceAgent({ latitude, longitude, complaintId }) {
  const startTime = Date.now();
  const agentName = 'Location Intelligence Agent';
  const goal = 'Resolve GPS coordinates into municipal address, identify administrative ward and detect nearby landmarks';

  // Step 1: Tool call to reverse geocode
  const geoResult = await executeLocationTool({
    action: 'reverse_geocode',
    latitude,
    longitude
  });

  // Step 2: Tool call to find landmarks
  const landmarkResult = await executeLocationTool({
    action: 'find_landmarks',
    latitude,
    longitude
  });

  const output = {
    latitude,
    longitude,
    formattedAddress: geoResult.address,
    city: geoResult.city || 'Hyderabad',
    wardZone: geoResult.ward || 'Ward 12, GHMC Central',
    primaryLandmark: geoResult.landmark || 'Main Junction',
    nearbyLandmarks: landmarkResult.nearbyLandmarks || [],
    administrativeJurisdiction: 'Greater Hyderabad Municipal Corporation (GHMC)',
    toolExecutionTrace: {
      geoTool: geoResult,
      landmarkTool: landmarkResult
    }
  };

  const durationMs = Date.now() - startTime;

  await AgentLog.create({
    complaintId: complaintId || null,
    agentName,
    goal,
    toolName: 'location_tool.reverse_geocode',
    inputs: { latitude, longitude },
    outputs: output,
    status: 'completed',
    durationMs
  });

  return output;
}
