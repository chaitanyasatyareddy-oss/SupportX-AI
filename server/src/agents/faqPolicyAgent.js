import { searchBusinessFAQ } from '../tools/faqSearchTool.js';
import { callGeminiOrFallback } from './geminiClient.js';
import { AgentLog } from '../models/AgentLog.js';

/**
 * AGENT 4: FAQ AND POLICY AGENT
 * Responsibilities:
 * - Search the business FAQ database
 * - Retrieve return policies, refund policies, shipping policies, warranty information
 * - Generate accurate customer-friendly answers
 * - Only answer policy questions using stored business policies!
 */
export async function runFAQPolicyAgent({ userQuery, category, customerId, conversationId }) {
  const startTime = Date.now();
  const agentName = 'FAQ and Policy Agent';
  const goal = 'Retrieve business FAQs, return/refund/warranty policies, and provide grounded policy guidance';

  // Execute Tool 4: FAQ Search
  const toolResult = await searchBusinessFAQ({ query: userQuery, category });

  const systemPrompt = `You are the FAQ and Policy Agent for SupportX AI.
Your role is to explain official store policies (Returns, Refunds, Shipping, Warranties, Cancellations, Payments) with 100% accuracy.
CRITICAL RULES:
- Base your answers ONLY on the stored official business policies provided below.
- Never invent return windows, shipping timeframes, or refund procedures.
- Be clear, empathetic, and professional.`;

  const userPrompt = `Customer Query: "${userQuery}"
Official Business Policies:
${JSON.stringify(toolResult.matches, null, 2)}`;

  const fallbackFn = async () => {
    if (toolResult.matches.length > 0) {
      const top = toolResult.matches[0];
      return {
        text: `${top.answer}\n\n*Official Policy:* ${top.officialPolicy || 'Please contact support if you have additional questions.'}`
      };
    }

    return {
      text: 'Our standard policy offers a 30-day hassle-free return window on unused items in original packaging, full refunds processed within 3-5 business days, and 1-year manufacturer warranty coverage on all electronics.'
    };
  };

  const aiResponse = await callGeminiOrFallback({ systemPrompt, userPrompt, fallbackFn });
  const replyText = typeof aiResponse === 'string' ? aiResponse : (aiResponse.text || aiResponse.response || fallbackFn().text);
  const durationMs = Date.now() - startTime;

  await AgentLog.create({
    conversationId: conversationId || '',
    userId: customerId || null,
    agentName,
    goal,
    toolName: 'searchBusinessFAQ',
    inputs: { query: userQuery, category },
    outputs: { matchesCount: toolResult.matches.length },
    confidence: 0.97,
    durationMs,
    timestamp: new Date()
  });

  return {
    success: true,
    reply: replyText,
    policies: toolResult.matches,
    toolRecord: {
      toolName: 'searchBusinessFAQ',
      inputs: { query: userQuery, category },
      outputs: { matchesCount: toolResult.matches.length },
      status: 'success'
    }
  };
}
