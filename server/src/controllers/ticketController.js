import { Ticket } from '../models/Ticket.js';
import { User } from '../models/User.js';

export const getTickets = async (req, res, next) => {
  try {
    let filter = {};
    const { status, priority, category } = req.query;

    if (req.user.role === 'customer') {
      filter.customer = req.user._id;
    } else if (req.user.role === 'agent') {
      // Agents can see assigned tickets or unassigned tickets or all
      const view = req.query.view || 'all';
      if (view === 'assigned') {
        filter.assignedAgent = req.user._id;
      }
    }

    if (status && status !== 'all') filter.status = status;
    if (priority && priority !== 'all') filter.priority = priority;
    if (category && category !== 'all') filter.category = category;

    const tickets = await Ticket.find(filter)
      .populate('customer', 'name email phone avatar')
      .populate('assignedAgent', 'name email department avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: tickets.length, tickets });
  } catch (error) {
    next(error);
  }
};

export const getTicketById = async (req, res, next) => {
  try {
    const { id } = req.params;
    let ticket = await Ticket.findOne({
      $or: [
        { ticketId: id.toUpperCase() },
        { ticketId: id },
        { _id: id }
      ]
    })
      .populate('customer', 'name email phone avatar')
      .populate('assignedAgent', 'name email department avatar');

    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    // Customer can only view their own ticket
    if (req.user.role === 'customer' && String(ticket.customer?._id || ticket.customer) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this ticket.' });
    }

    res.json({ success: true, ticket });
  } catch (error) {
    next(error);
  }
};

export const createTicket = async (req, res, next) => {
  try {
    const { subject, category, description, priority, orderNumber } = req.body;
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const ticketId = `TKT-${randomSuffix}`;

    const agents = await User.find({ role: 'agent', isActive: true });
    let assignedAgent = agents && agents.length > 0 ? agents[0]._id : null;

    const ticket = await Ticket.create({
      ticketId,
      customer: req.user._id,
      assignedAgent,
      subject,
      category: category || 'other',
      priority: priority || 'medium',
      status: 'open',
      orderNumber: orderNumber || '',
      description,
      aiSummary: `Issue: ${subject}. Category: ${category}. Priority: ${priority}.`,
      messages: [
        {
          sender: 'customer',
          senderName: req.user.name,
          text: description,
          timestamp: new Date()
        }
      ]
    });

    res.status(201).json({ success: true, ticket });
  } catch (error) {
    next(error);
  }
};

export const updateTicketStatus = async (req, res, next) => {
  try {
    const { status, assignedAgent, resolutionNotes, priority } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    if (status) ticket.status = status;
    if (priority) ticket.priority = priority;
    if (assignedAgent) ticket.assignedAgent = assignedAgent;
    if (resolutionNotes) ticket.resolutionNotes = resolutionNotes;
    ticket.updatedAt = new Date();

    if (status === 'resolved' || status === 'closed') {
      ticket.messages.push({
        sender: 'system',
        senderName: 'System',
        text: `Ticket marked as ${status.toUpperCase()} by ${req.user.name}. ${resolutionNotes ? `Notes: ${resolutionNotes}` : ''}`,
        timestamp: new Date()
      });
    }

    await ticket.save();
    res.json({ success: true, ticket });
  } catch (error) {
    next(error);
  }
};

export const addTicketMessage = async (req, res, next) => {
  try {
    const { text, isInternalNote = false } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Message text is required.' });
    }

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    const senderRole = req.user.role === 'customer' ? 'customer' : 'agent';

    ticket.messages.push({
      sender: senderRole,
      senderName: req.user.name,
      text,
      timestamp: new Date(),
      isInternalNote: Boolean(isInternalNote)
    });

    // If customer replied, mark status in_progress if it was pending
    if (senderRole === 'customer' && ticket.status === 'resolved') {
      ticket.status = 'open';
    } else if (senderRole === 'agent' && ticket.status === 'open') {
      ticket.status = 'in_progress';
    }

    ticket.updatedAt = new Date();
    await ticket.save();

    res.json({ success: true, ticket });
  } catch (error) {
    next(error);
  }
};
