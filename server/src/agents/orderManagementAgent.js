import { getOrderDetails } from '../tools/orderLookupTool.js';
import { callGeminiOrFallback } from './geminiClient.js';
import { AgentLog } from '../models/AgentLog.js';

/**
 * AGENT 2: ORDER MANAGEMENT AGENT
 * Responsibilities:
 * - Retrieve customer orders from MongoDB
 * - Check order status, shipment tracking, delivery estimates
 * - Explain order progress
 * - Never invent order information or delivery dates!
 */
export async function runOrderManagementAgent({ orderId, customerId, conversationId, userQuery }) {
  const startTime = Date.now();
  const agentName = 'Order Management Agent';
  const goal = 'Retrieve real database order records and clearly explain status, delivery tracking, and items';

  if (!orderId) {
    return {
      success: false,
      reply: 'To check your order progress, please provide your Order Number (e.g., ORD-89421).',
      orderData: null,
      toolRecord: null
    };
  }

  // Execute real Tool 1: Order Lookup
  const toolResult = await getOrderDetails({ orderId, customerId });

  if (!toolResult.success || !toolResult.found) {
    return {
      success: false,
      reply: toolResult.message || `We could not find an order matching "${orderId}". Please verify your order number and try again.`,
      orderData: null,
      toolRecord: {
        toolName: 'getOrderDetails',
        inputs: { orderId },
        outputs: toolResult,
        status: 'not_found'
      }
    };
  }

  // Format accurate response using grounded DB information
  const systemPrompt = `You are the Order Management Agent for SupportX AI.
You must accurately explain the order status to the customer strictly using the real order data provided below.
CRITICAL RULES:
- NEVER invent or assume delivery dates, tracking numbers, or pricing.
- Clearly mention the order number, total amount, shipping status, carrier, tracking number, and estimated delivery date.
- Be courteous, reassuring, and concise.`;

  const userPrompt = `Customer Query: "${userQuery}"
Real Database Order Data:
${JSON.stringify(toolResult, null, 2)}`;

  const fallbackFn = async () => {
    const { orderId, products, totalAmount, shippingStatus, carrier, trackingNumber, estimatedDelivery } = toolResult;
    const itemsList = products.map(p => `${p.quantity}x ${p.name} ($${p.price})`).join(', ');
    
    let statusDesc = '';
    switch (shippingStatus) {
      case 'processing':
        statusDesc = 'is currently being prepared and packaged at our fulfillment warehouse.';
        break;
      case 'shipped':
        statusDesc = `has been dispatched via ${carrier}. Tracking number: ${trackingNumber}.`;
        break;
      case 'out_for_delivery':
        statusDesc = `is out for delivery today with your local ${carrier} courier!`;
        break;
      case 'delivered':
        statusDesc = 'was successfully delivered to your shipping address.';
        break;
      default:
        statusDesc = `is currently marked as ${shippingStatus}.`;
    }

    return {
      text: `Your order **${orderId}** (${itemsList} — Total: $${totalAmount.toFixed(2)}) ${statusDesc} Estimated delivery date: **${estimatedDelivery}**.`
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
    toolName: 'getOrderDetails',
    inputs: { orderId, customerId },
    outputs: toolResult,
    confidence: 1.0,
    durationMs,
    timestamp: new Date()
  });

  return {
    success: true,
    reply: replyText,
    orderData: toolResult,
    toolRecord: {
      toolName: 'getOrderDetails',
      inputs: { orderId, customerId },
      outputs: toolResult,
      status: 'success'
    }
  };
}
