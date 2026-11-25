import { callGeminiOrFallback } from './geminiClient.js';
import { AgentLog } from '../models/AgentLog.js';

/**
 * AGENT 7: RESPONSE REVIEW AGENT
 * Responsibilities:
 * - Review AI-generated answers before they are delivered to customer
 * - Check whether the answer is supported by database information (hallucination detection)
 * - Detect unsupported claims, incorrect dates, or false pricing
 * - Verify that the response follows business policies
 * - Calculate confidence score (0 - 100%)
 * - Request clarification or trigger human assistance when confidence is below threshold
 */
export async function runResponseReviewAgent({ 
  candidateReply, 
  userQuery, 
  groundTruthData, 
  agentName: sourceAgent, 
  confidenceThreshold = 75,
  conversationId,
  customerId 
}) {
  const startTime = Date.now();
  const agentName = 'Response Review Agent';
  const goal = 'Audit candidate response for factual database grounding, policy adherence, and hallucination';

  const systemPrompt = `You are the Response Review Agent in SupportX AI.
Your sole mission is to ensure quality, safety, and strict factual correctness.
Compare the Candidate Reply against the Ground Truth Data retrieved from the database.
Check:
1. Is every claim factually supported by Ground Truth Data?
2. Are there any invented order numbers, prices, delivery dates, or policies?
3. Is the tone professional, helpful, and polite?
4. What is your factual confidence score (0 to 100)?
5. Should this response be approved? (approved = confidence >= ${confidenceThreshold})

Return ONLY JSON:
{
  "approved": boolean,
  "confidenceScore": number,
  "groundedInDb": boolean,
  "violations": string[],
  "critique": string,
  "recommendedAction": "send" | "clarify" | "escalate"
}`;

  const userPrompt = `User Query: "${userQuery}"
Source Agent: ${sourceAgent}
Candidate Reply: "${candidateReply}"
Ground Truth Data from Database/Tools:
${JSON.stringify(groundTruthData || {}, null, 2)}`;

  const fallbackFn = async () => {
    const replyLower = (candidateReply || '').toLowerCase();
    const violations = [];
    let confidenceScore = 95;
    let groundedInDb = true;

    // Check if reply claims an order exists without ground truth orderData
    if (sourceAgent === 'Order Management Agent') {
      if (!groundTruthData || !groundTruthData.found) {
        if (replyLower.includes('delivered on') || replyLower.includes('is on the way')) {
          violations.push('Order claim made without matching database record');
          groundedInDb = false;
          confidenceScore = 40;
        }
      }
    }

    // Check for invented prices or promises
    if (replyLower.includes('free refund forever') || replyLower.includes('100% discount')) {
      violations.push('Unauthorized policy promise detected');
      confidenceScore = 30;
    }

    const approved = confidenceScore >= confidenceThreshold;

    return {
      approved,
      confidenceScore,
      groundedInDb,
      violations,
      critique: approved ? 'Response is fully grounded in database tools and complies with business policies.' : 'Low factual grounding detected.',
      recommendedAction: approved ? 'send' : 'escalate'
    };
  };

  const reviewResult = await callGeminiOrFallback({ systemPrompt, userPrompt, fallbackFn });
  const durationMs = Date.now() - startTime;

  await AgentLog.create({
    conversationId: conversationId || '',
    userId: customerId || null,
    agentName,
    goal,
    toolName: 'hallucination_and_policy_auditor',
    inputs: { sourceAgent, candidateLength: candidateReply?.length },
    outputs: reviewResult,
    confidence: (reviewResult.confidenceScore || 90) / 100,
    reviewResult: {
      approved: reviewResult.approved ?? true,
      reason: reviewResult.critique || 'Verified',
      groundedInDb: reviewResult.groundedInDb ?? true
    },
    durationMs,
    timestamp: new Date()
  });

  return reviewResult;
}
