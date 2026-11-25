import { Ticket } from '../models/Ticket.js';
import { User } from '../models/User.js';
import { ticketCreationInputSchema } from '../schemas/toolSchemas.js';

/**
 * TOOL 3: TICKET CREATION TOOL
 * Function: createSupportTicket
 * Creates a unique support ticket with category, priority, and assigns an agent if available.
 */
export async function createSupportTicket(rawInput) {
  const parsed = ticketCreationInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Invalid ticket creation parameters: ' + parsed.error.issues.map(i => i.message).join(', ')
    };
  }

  const { customerId, subject, issueCategory, issueDescription, priority, orderNumber, conversationId } = parsed.data;

  // Generate unique human-readable ticket ID (e.g. TKT-74829)
  const randomSuffix = Math.floor(10000 + Math.random() * 90000);
  const ticketId = `TKT-${randomSuffix}`;

  // Find an available support agent to assign (agent with lowest assigned tickets)
  const agents = await User.find({ role: 'agent', isActive: true });
  let assignedAgent = null;
  if (agents && agents.length > 0) {
    agents.sort((a, b) => (a.assignedTicketsCount || 0) - (b.assignedTicketsCount || 0));
    assignedAgent = agents[0]._id;
  }

  const newTicket = await Ticket.create({
    ticketId,
    customer: customerId,
    assignedAgent,
    subject,
    category: issueCategory,
    priority,
    status: 'open',
    orderNumber: orderNumber || '',
    description: issueDescription,
    aiSummary: `Issue reported: ${subject}. Category: ${issueCategory}. Priority: ${priority}.`,
    conversationId: conversationId || '',
    messages: [
      {
        sender: 'customer',
        senderName: 'Customer',
        text: issueDescription,
        timestamp: new Date()
      },
      {
        sender: 'system',
        senderName: 'SupportX System',
        text: `Ticket ${ticketId} created successfully. Assigned to ${assignedAgent ? 'Support Team' : 'Unassigned Queue'}. Priority: ${priority.toUpperCase()}.`,
        timestamp: new Date()
      }
    ],
    createdAt: new Date(),
    updatedAt: new Date()
  });

  return {
    success: true,
    ticketId: newTicket.ticketId,
    id: newTicket._id,
    subject: newTicket.subject,
    category: newTicket.category,
    priority: newTicket.priority,
    status: newTicket.status,
    createdAt: newTicket.createdAt,
    assignedTo: assignedAgent ? 'Assigned to Support Agent' : 'In Queue'
  };
}
