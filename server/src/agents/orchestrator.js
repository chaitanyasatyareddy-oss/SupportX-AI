import { runCustomerUnderstandingAgent } from './customerUnderstandingAgent.js';
import { runOrderManagementAgent } from './orderManagementAgent.js';
import { runProductRecommendationAgent } from './productRecommendationAgent.js';
import { runFAQPolicyAgent } from './faqPolicyAgent.js';
import { runTicketManagementAgent } from './ticketManagementAgent.js';
import { runHumanEscalationAgent } from './humanEscalationAgent.js';
import { runResponseReviewAgent } from './responseReviewAgent.js';
import { Conversation } from '../models/Conversation.js';
import { SupportSetting } from '../models/SupportSetting.js';
import { AgentLog } from '../models/AgentLog.js';

/**
 * CENTRAL MULTI-AGENT ORCHESTRATOR
 * 
 * Multi-Agent Workflow:
 * 1. Customer submits a question
 * 2. Customer Understanding Agent identifies intent, entities, sentiment, urgency
 * 3. Orchestrator creates an execution plan & selects specialist agent
 * 4. Specialist agent executes required backend tools (Function Calling)
 * 5. Tool results returned
 * 6. Response Review Agent evaluates candidate response (hallucination, grounding, confidence)
 * 7. If confidence >= threshold -> Return grounded answer + UI artifacts
 * 8. If confidence < threshold or escalation requested -> Trigger Human Escalation Agent
 * 9. Persist conversation history & complete agent execution trace
 */
export async function orchestrateSupportMessage({
  message,
  conversationId,
  customerId,
  userRole = 'customer'
}) {
  const orchestratorStartTime = Date.now();
  const agentPath = [];
  const toolsCalled = [];
  let artifacts = null;
  let finalReply = '';
  let finalConfidence = 0.95;
  let isEscalated = false;
  let generatedTicket = null;

  // 1. Load or initialize Conversation
  let conversation = null;
  if (conversationId) {
    conversation = await Conversation.findOne({ conversationId });
  }

  if (!conversation) {
    const cid = conversationId || `conv_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    conversation = await Conversation.create({
      conversationId: cid,
      customer: customerId,
      title: message.slice(0, 35) + (message.length > 35 ? '...' : ''),
      messages: [],
      status: 'active',
      metadata: {}
    });
  }

  // Load support settings (e.g. confidence threshold, auto-escalate angry sentiment)
  let settings = await SupportSetting.findOne({ key: 'default' });
  if (!settings) {
    settings = {
      confidenceThreshold: 75,
      autoEscalateAngry: true,
      enableAIReplies: true
    };
  }

  const conversationHistory = conversation.messages || [];

  // 2. STEP 1 & 2: Run Customer Understanding Agent
  agentPath.push('Customer Understanding Agent');
  const understanding = await runCustomerUnderstandingAgent({
    message,
    conversationHistory,
    customerId,
    conversationId: conversation.conversationId
  });

  const { intent, entities, sentiment, urgency, clarificationNeeded, clarificationQuestion } = understanding;

  // Check if customer is furious or urgently demanded a human
  const shouldAutoEscalate = (settings.autoEscalateAngry && sentiment === 'frustrated') || intent === 'human_escalation';

  let candidateReply = '';
  let candidateGroundTruth = null;
  let activeAgentName = '';

  if (shouldAutoEscalate) {
    // Escalate immediately to human
    agentPath.push('Human Escalation Agent');
    activeAgentName = 'Human Escalation Agent';
    
    const escalationResult = await runHumanEscalationAgent({
      conversationId: conversation.conversationId,
      customerId,
      conversationHistory,
      escalationReason: sentiment === 'frustrated' 
        ? 'Customer sentiment flagged as highly frustrated/critical urgency' 
        : 'Customer explicitly requested live human support',
      priority: urgency === 'critical' ? 'critical' : 'high',
      orderNumber: entities?.orderId
    });

    candidateReply = escalationResult.reply;
    toolsCalled.push(escalationResult.toolRecord);
    candidateGroundTruth = escalationResult;
    isEscalated = true;
    generatedTicket = escalationResult.ticketId;
    artifacts = {
      type: 'escalation_notice',
      ticketId: escalationResult.ticketId,
      priority: urgency === 'critical' ? 'critical' : 'high'
    };

  } else if (clarificationNeeded && clarificationQuestion) {
    // If clarification needed (e.g., asking for order ID)
    candidateReply = clarificationQuestion;
    activeAgentName = 'Customer Understanding Agent';
    candidateGroundTruth = { clarification: true };

  } else {
    // 3. STEP 3 & 4: Select Specialist Agent based on Intent
    switch (intent) {
      case 'order_inquiry': {
        agentPath.push('Order Management Agent');
        activeAgentName = 'Order Management Agent';
        const orderResult = await runOrderManagementAgent({
          orderId: entities?.orderId,
          customerId,
          conversationId: conversation.conversationId,
          userQuery: message
        });

        candidateReply = orderResult.reply;
        if (orderResult.toolRecord) toolsCalled.push(orderResult.toolRecord);
        candidateGroundTruth = orderResult.orderData;

        if (orderResult.success && orderResult.orderData) {
          artifacts = {
            type: 'order_status_card',
            order: orderResult.orderData
          };
        }
        break;
      }

      case 'product_recommendation': {
        agentPath.push('Product Recommendation Agent');
        activeAgentName = 'Product Recommendation Agent';
        const recResult = await runProductRecommendationAgent({
          keyword: entities?.productKeywords,
          category: entities?.category,
          priceRange: entities?.priceRange,
          customerId,
          conversationId: conversation.conversationId,
          userQuery: message
        });

        candidateReply = recResult.reply;
        if (recResult.toolRecord) toolsCalled.push(recResult.toolRecord);
        candidateGroundTruth = recResult.products;

        if (recResult.success && recResult.products.length > 0) {
          artifacts = {
            type: 'product_recommendations',
            products: recResult.products
          };
        }
        break;
      }

      case 'ticket_creation': {
        agentPath.push('Ticket Management Agent');
        activeAgentName = 'Ticket Management Agent';
        const ticketResult = await runTicketManagementAgent({
          customerId,
          subject: message.slice(0, 50),
          issueCategory: 'order_issue',
          issueDescription: message,
          priority: urgency || 'medium',
          orderNumber: entities?.orderId,
          conversationId: conversation.conversationId
        });

        candidateReply = ticketResult.reply;
        if (ticketResult.toolRecord) toolsCalled.push(ticketResult.toolRecord);
        candidateGroundTruth = ticketResult.ticket;

        artifacts = {
          type: 'ticket_created',
          ticket: ticketResult.ticket
        };
        generatedTicket = ticketResult.ticket?.ticketId;
        break;
      }

      case 'return_refund':
      case 'shipping_delivery':
      case 'faq_policy':
      case 'general_greeting':
      default: {
        agentPath.push('FAQ and Policy Agent');
        activeAgentName = 'FAQ and Policy Agent';
        const faqResult = await runFAQPolicyAgent({
          userQuery: message,
          category: intent === 'return_refund' ? 'returns_refunds' : (intent === 'shipping_delivery' ? 'shipping_delivery' : 'general'),
          customerId,
          conversationId: conversation.conversationId
        });

        candidateReply = faqResult.reply;
        if (faqResult.toolRecord) toolsCalled.push(faqResult.toolRecord);
        candidateGroundTruth = faqResult.policies;

        if (faqResult.policies && faqResult.policies.length > 0) {
          artifacts = {
            type: 'faq_policy_info',
            policies: faqResult.policies
          };
        }
        break;
      }
    }
  }

  // 4. STEP 5 & 6: Run Response Review Agent (Guardrail & Hallucination Check)
  if (!isEscalated && candidateReply) {
    agentPath.push('Response Review Agent');
    const reviewResult = await runResponseReviewAgent({
      candidateReply,
      userQuery: message,
      groundTruthData: candidateGroundTruth,
      agentName: activeAgentName,
      confidenceThreshold: settings.confidenceThreshold || 75,
      conversationId: conversation.conversationId,
      customerId
    });

    finalConfidence = (reviewResult.confidenceScore || 90) / 100;

    // If review failed confidence threshold, escalate to human!
    if (!reviewResult.approved || reviewResult.recommendedAction === 'escalate') {
      agentPath.push('Human Escalation Agent');
      const escalationResult = await runHumanEscalationAgent({
        conversationId: conversation.conversationId,
        customerId,
        conversationHistory,
        escalationReason: `Automated response confidence was ${reviewResult.confidenceScore}% (below ${settings.confidenceThreshold}% threshold): ${reviewResult.critique}`,
        priority: 'high',
        orderNumber: entities?.orderId
      });

      finalReply = escalationResult.reply;
      toolsCalled.push(escalationResult.toolRecord);
      isEscalated = true;
      generatedTicket = escalationResult.ticketId;
      artifacts = {
        type: 'escalation_notice',
        ticketId: escalationResult.ticketId,
        priority: 'high'
      };
    } else {
      finalReply = candidateReply;
    }
  } else {
    finalReply = candidateReply;
  }

  // 5. STEP 7: Save Messages to Conversation
  const userMsgObj = {
    id: `msg_${Date.now()}_u`,
    sender: 'customer',
    senderName: 'You',
    text: message,
    timestamp: new Date()
  };

  const aiMsgObj = {
    id: `msg_${Date.now()}_ai`,
    sender: isEscalated ? 'system' : 'ai_assistant',
    senderName: isEscalated ? 'SupportX Escalation' : 'SupportX AI Agent',
    text: finalReply,
    timestamp: new Date(),
    agentPath,
    toolsCalled,
    artifacts,
    confidence: finalConfidence,
    intent,
    sentiment,
    urgency
  };

  conversation.messages.push(userMsgObj, aiMsgObj);
  conversation.metadata = {
    intent,
    sentiment,
    urgency,
    escalated: isEscalated,
    ticketId: generatedTicket || conversation.metadata?.ticketId || '',
    orderNumber: entities?.orderId || conversation.metadata?.orderNumber || ''
  };
  conversation.status = isEscalated ? 'escalated' : conversation.status;
  conversation.updatedAt = new Date();
  await conversation.save();

  const totalDurationMs = Date.now() - orchestratorStartTime;

  return {
    conversationId: conversation.conversationId,
    reply: finalReply,
    agentPath,
    toolsCalled,
    artifacts,
    confidence: finalConfidence,
    intent,
    sentiment,
    urgency,
    isEscalated,
    ticketId: generatedTicket,
    totalDurationMs
  };
}
