import { Ticket } from '../models/Ticket.js';
import { Conversation } from '../models/Conversation.js';
import { User } from '../models/User.js';
import { humanEscalationInputSchema } from '../schemas/toolSchemas.js';

/**
 * TOOL 5: HUMAN ESCALATION TOOL
 * Function: escalateToHuman
 * Escalates complex, unresolved, or high-friction issues to human support agents.
 * Prepares executive summary and preserves full conversation history.
 */
export async function escalateToHuman(rawInput) {
  const parsed = humanEscalationInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Invalid escalation parameters: ' + parsed.error.issues.map(i => i.message).join(', ')
    };
  }

  const { conversationId, customerId, issueSummary, escalationReason, priority, orderNumber } = parsed.data;

  // Check if an existing ticket exists for this conversation
  let ticket = await Ticket.findOne({ conversationId });

  if (!ticket) {
    // Generate new ticket
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const ticketId = `TKT-${randomSuffix}`;

    // Select available agent
    const agents = await User.find({ role: 'agent', isActive: true });
    let assignedAgent = null;
    if (agents && agents.length > 0) {
      agents.sort((a, b) => (a.assignedTicketsCount || 0) - (b.assignedTicketsCount || 0));
      assignedAgent = agents[0]._id;
    }

    ticket = await Ticket.create({
      ticketId,
      customer: customerId,
      assignedAgent,
      subject: `Escalated: ${issueSummary.slice(0, 60)}...`,
      category: 'order_issue',
      priority: priority || 'high',
      status: 'escalated',
      orderNumber: orderNumber || '',
      description: issueSummary,
      aiSummary: `ESCALATION REASON: ${escalationReason}\n\nSUMMARY: ${issueSummary}`,
      escalationReason,
      conversationId,
      messages: [
        {
          sender: 'system',
          senderName: 'Escalation Agent',
          text: `Issue escalated to Human Support. Reason: ${escalationReason}. Priority: ${priority.toUpperCase()}.`,
          timestamp: new Date()
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    });
  } else {
    // Update existing ticket to escalated
    ticket.status = 'escalated';
    ticket.priority = 'high';
    ticket.escalationReason = escalationReason;
    ticket.aiSummary = `${ticket.aiSummary || ''}\n\nLATEST ESCALATION: ${escalationReason} - ${issueSummary}`;
    ticket.updatedAt = new Date();
    await ticket.save();
  }

  // Update conversation status to escalated
  await Conversation.findOneAndUpdate(
    { conversationId },
    { 
      status: 'escalated',
      'metadata.escalated': true,
      'metadata.ticketId': ticket.ticketId,
      updatedAt: new Date()
    }
  );

  return {
    success: true,
    escalated: true,
    ticketId: ticket.ticketId,
    id: ticket._id,
    assignedAgent: ticket.assignedAgent ? 'Live Agent Alerted' : 'Tier 2 Support Queue',
    escalationReason,
    status: 'escalated',
    message: 'Your case has been directly connected to a senior human support specialist. An agent will join shortly.'
  };
}
