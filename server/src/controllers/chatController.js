import { orchestrateSupportMessage } from '../agents/orchestrator.js';
import { Conversation } from '../models/Conversation.js';
import { runHumanEscalationAgent } from '../agents/humanEscalationAgent.js';

export const sendMessage = async (req, res, next) => {
  try {
    const { message, conversationId } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required.' });
    }

    const customerId = req.user ? req.user._id : 'anonymous';
    const userRole = req.user ? req.user.role : 'customer';

    const result = await orchestrateSupportMessage({
      message: message.trim(),
      conversationId,
      customerId,
      userRole
    });

    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    next(error);
  }
};

export const getConversations = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'customer') {
      filter.customer = req.user._id;
    }

    const conversations = await Conversation.find(filter)
      .populate('customer', 'name email avatar')
      .sort({ updatedAt: -1 });

    res.json({ success: true, count: conversations.length, conversations });
  } catch (error) {
    next(error);
  }
};

export const getConversationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const conversation = await Conversation.findOne({
      $or: [{ conversationId: id }, { _id: id }]
    }).populate('customer', 'name email avatar');

    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found.' });
    }

    res.json({ success: true, conversation });
  } catch (error) {
    next(error);
  }
};

export const escalateConversation = async (req, res, next) => {
  try {
    const { conversationId, reason } = req.body;
    const conversation = await Conversation.findOne({ conversationId });

    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found.' });
    }

    const escalationResult = await runHumanEscalationAgent({
      conversationId,
      customerId: req.user._id,
      conversationHistory: conversation.messages,
      escalationReason: reason || 'Customer requested live human agent assistance'
    });

    res.json({ success: true, ...escalationResult });
  } catch (error) {
    next(error);
  }
};
