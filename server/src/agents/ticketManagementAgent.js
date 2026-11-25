import { createSupportTicket } from '../tools/ticketCreationTool.js';
import { AgentLog } from '../models/AgentLog.js';

/**
 * AGENT 5: TICKET MANAGEMENT AGENT
 * Responsibilities:
 * - Create support tickets
 * - Generate unique ticket IDs
 * - Categorize customer problems
 * - Set priority levels
 * - Assign tickets to available support agents
 */
export async function runTicketManagementAgent({ 
  customerId, 
  subject, 
  issueCategory, 
  issueDescription, 
  priority = 'medium', 
  orderNumber, 
  conversationId 
}) {
  const startTime = Date.now();
  const agentName = 'Ticket Management Agent';
  const goal = 'Generate support ticket, categorize issue, assign priority, and route to support agent';

  // Execute Tool 3: Ticket Creation
  const toolResult = await createSupportTicket({
    customerId,
    subject: subject || 'Support Request',
    issueCategory: issueCategory || 'order_issue',
    issueDescription: issueDescription || 'Customer submitted support inquiry.',
    priority,
    orderNumber,
    conversationId
  });

  const durationMs = Date.now() - startTime;

  await AgentLog.create({
    conversationId: conversationId || '',
    userId: customerId || null,
    agentName,
    goal,
    toolName: 'createSupportTicket',
    inputs: { customerId, issueCategory, priority, orderNumber },
    outputs: toolResult,
    confidence: 1.0,
    durationMs,
    timestamp: new Date()
  });

  return {
    success: toolResult.success,
    ticket: toolResult,
    reply: `I have created support ticket **${toolResult.ticketId}** (${toolResult.priority.toUpperCase()} Priority). Our human support team has been notified and will assist you shortly.`,
    toolRecord: {
      toolName: 'createSupportTicket',
      inputs: { customerId, issueCategory, priority },
      outputs: toolResult,
      status: 'success'
    }
  };
}
