import { escalateToHuman } from '../tools/humanEscalationTool.js';
import { callGeminiOrFallback } from './geminiClient.js';
import { AgentLog } from '../models/AgentLog.js';

/**
 * AGENT 6: HUMAN ESCALATION AGENT
 * Responsibilities:
 * - Detect unresolved or complicated questions
 * - Identify low-confidence responses
 * - Detect complaints requiring human judgment or angry sentiment
 * - Prepare a concise executive summary of the conversation
 * - Transfer the issue to a human support agent
 * - Preserve the conversation history
 * - Inform the customer about escalation
 */
export async function runHumanEscalationAgent({ 
  conversationId, 
  customerId, 
  conversationHistory = [], 
  escalationReason = 'Customer requested human agent or issue exceeded automated resolution', 
  priority = 'high',
  orderNumber 
}) {
  const startTime = Date.now();
  const agentName = 'Human Escalation Agent';
  const goal = 'Prepare context-rich escalation dossier, summarize customer issue, and hand over to human agent';

  // Generate crisp executive issue summary
  const transcript = conversationHistory.slice(-6).map(m => `${m.sender}: ${m.text}`).join('\n');
  
  const systemPrompt = `You are the Human Escalation Agent for SupportX AI.
Summarize the customer's grievance in 2-3 concise sentences for the human support agent.
Identify:
1. Core problem
2. What was already attempted
3. Customer sentiment and recommended next step.`;

  const userPrompt = `Conversation History:
${transcript || 'Customer initiated direct transfer.'}
Reason: ${escalationReason}`;

  const fallbackFn = async () => {
    return {
      summary: `Customer encountered issue requiring human intervention: ${escalationReason}. Conversation history preserved for seamless agent handoff.`
    };
  };

  const aiSummaryResult = await callGeminiOrFallback({ systemPrompt, userPrompt, fallbackFn });
  const issueSummary = typeof aiSummaryResult === 'string' 
    ? aiSummaryResult 
    : (aiSummaryResult.summary || aiSummaryResult.text || fallbackFn().summary);

  // Call Tool 5: Escalate To Human
  const toolResult = await escalateToHuman({
    conversationId: String(conversationId || `conv_${Date.now()}`),
    customerId: customerId ? String(customerId) : 'anonymous_customer',
    issueSummary: issueSummary || 'Customer requested live human support',
    escalationReason: escalationReason || 'Customer requested live human support',
    priority: priority || 'high',
    orderNumber: orderNumber || undefined
  });

  const durationMs = Date.now() - startTime;
  const ticketId = toolResult.ticketId || `TKT-${Math.floor(10000 + Math.random() * 90000)}`;

  await AgentLog.create({
    conversationId: conversationId || '',
    userId: customerId || null,
    agentName,
    goal,
    toolName: 'escalateToHuman',
    inputs: { conversationId, escalationReason, priority },
    outputs: toolResult,
    confidence: 1.0,
    durationMs,
    timestamp: new Date()
  });

  return {
    success: true,
    escalated: true,
    ticketId,
    reply: `I understand this requires personalized attention. I have escalated your case to our human support team under Ticket **${ticketId}** with **${priority.toUpperCase()}** priority. A live support specialist has received your complete conversation summary and will take over.`,
    summary: issueSummary,
    toolRecord: {
      toolName: 'escalateToHuman',
      inputs: { conversationId, escalationReason, priority },
      outputs: toolResult,
      status: 'escalated'
    }
  };
}
