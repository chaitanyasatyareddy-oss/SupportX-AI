import { callGeminiOrFallback } from './geminiClient.js';
import { AgentLog } from '../models/AgentLog.js';

/**
 * AGENT 1: CUSTOMER UNDERSTANDING AGENT
 * Responsibilities:
 * - Understand customer questions
 * - Identify customer intent (order_inquiry, product_recommendation, return_refund, shipping_delivery, payment_issue, account_issue, faq_policy, ticket_creation, human_escalation, general_greeting)
 * - Extract relevant information: order ID, product name/specs, category, price range
 * - Detect customer sentiment (positive, neutral, negative, frustrated) and urgency (low, medium, high, critical)
 * - Ask clarification questions when necessary
 */
export async function runCustomerUnderstandingAgent({ message, conversationHistory = [], customerId, conversationId }) {
  const startTime = Date.now();
  const agentName = 'Customer Understanding Agent';
  const goal = 'Analyze customer message, extract intent, entities (orderId, product, category), sentiment, and urgency';

  const systemPrompt = `You are the Customer Understanding Agent in SupportX AI (an enterprise e-commerce AI support and sales platform).
Your job is to thoroughly analyze the customer's input.
Identify:
1. Intent: 'order_inquiry' | 'product_recommendation' | 'return_refund' | 'shipping_delivery' | 'payment_issue' | 'account_issue' | 'faq_policy' | 'ticket_creation' | 'human_escalation' | 'general_greeting'
2. Extracted Entities:
   - orderId: e.g. 'ORD-89421' or numeric string if present
   - productKeywords: search query, item name, or specifications
   - category: e.g. 'Smartphones', 'Audio', 'Laptops', 'Accessories'
   - priceRange: { min: number, max: number }
3. Sentiment: 'positive' | 'neutral' | 'negative' | 'frustrated'
4. Urgency: 'low' | 'medium' | 'high' | 'critical'
5. ClarificationNeeded: boolean
6. ClarificationQuestion: string or null
7. Summary: Brief 1-sentence synopsis of customer intent

Return ONLY valid JSON matching this schema:
{
  "intent": string,
  "entities": {
    "orderId": string | null,
    "productKeywords": string | null,
    "category": string | null,
    "priceRange": { "min": number | null, "max": number | null }
  },
  "sentiment": string,
  "urgency": string,
  "clarificationNeeded": boolean,
  "clarificationQuestion": string | null,
  "summary": string
}`;

  const userPrompt = `Customer Message: "${message}"
Recent Context: ${conversationHistory.slice(-4).map(m => `${m.sender}: ${m.text}`).join('\n') || 'None'}`;

  const fallbackFn = async () => {
    const text = message.toLowerCase();

    // 1. Extract Order ID via regex (e.g., ORD-12345, #12345, or 5-digit number)
    const orderMatch = message.match(/ORD-?\d{4,6}/i) || message.match(/#(\d{4,6})/) || message.match(/\b(89\d{3}|20\d{3}|10\d{3})\b/);
    const orderId = orderMatch ? (orderMatch[0].toUpperCase().startsWith('ORD') ? orderMatch[0].toUpperCase() : `ORD-${orderMatch[1] || orderMatch[0]}`) : null;

    // 2. Detect Sentiment
    let sentiment = 'neutral';
    if (/angry|furious|terrible|horrible|scam|worst|sucks|hate|lawyer|ridiculous|disaster|fraud|cheat/i.test(text)) {
      sentiment = 'frustrated';
    } else if (/bad|broken|damaged|delay|late|wrong|not working|fail|problem|issue|missing/i.test(text)) {
      sentiment = 'negative';
    } else if (/thank|great|awesome|good|love|excellent|helpful|perfect/i.test(text)) {
      sentiment = 'positive';
    }

    // 3. Detect Urgency
    let urgency = 'medium';
    if (sentiment === 'frustrated' || /urgent|asap|immediately|emergency|now|deadline/i.test(text)) {
      urgency = 'critical';
    } else if (/late|delayed|where is|damaged|wrong item/i.test(text)) {
      urgency = 'high';
    } else if (/hi|hello|hey|browsing|looking for/i.test(text)) {
      urgency = 'low';
    }

    // 4. Detect Intent
    let intent = 'general_greeting';
    let productKeywords = null;
    let category = null;
    const priceRange = { min: null, max: null };

    // Human escalation check
    if (/human|agent|representative|real person|speak to someone|manager|supervisor/i.test(text)) {
      intent = 'human_escalation';
    } else if (orderId || /order|track|tracking|shipment|where is my package|delivery status|status of my/i.test(text)) {
      intent = 'order_inquiry';
    } else if (/return|refund|exchange|money back|cancel order|send back/i.test(text)) {
      intent = 'return_refund';
    } else if (/shipping|delivery time|how long does it take|shipping policy|shipping cost|carrier/i.test(text)) {
      intent = 'shipping_delivery';
    } else if (/recommend|suggest|looking for|buy|purchase|best|which one|compare|headphones|phone|laptop|watch|gadget/i.test(text)) {
      intent = 'product_recommendation';
      if (/headphone|audio|earbuds|earphones/i.test(text)) category = 'Audio';
      else if (/phone|smartphone|iphone|android|samsung/i.test(text)) category = 'Smartphones';
      else if (/laptop|computer|macbook/i.test(text)) category = 'Laptops';
      else if (/watch|smartwatch|band/i.test(text)) category = 'Wearables';

      // Keywords extraction
      const cleanWords = text.replace(/recommend|suggest|i want|looking for|can you|best|show me/gi, '').trim();
      productKeywords = cleanWords.slice(0, 30);
    } else if (/ticket|complaint|file a complaint|support request|create ticket/i.test(text)) {
      intent = 'ticket_creation';
    } else if (/warranty|policy|terms|how do i|faq|guarantee|payment methods|secure/i.test(text)) {
      intent = 'faq_policy';
    } else if (/hi|hello|hey|greetings/i.test(text) && text.length < 25) {
      intent = 'general_greeting';
    } else {
      intent = 'faq_policy';
    }

    // Price extraction
    const priceMatch = text.match(/under\s*\$?(\d+)|less than\s*\$?(\d+)|\$?(\d+)\s*budget/i);
    if (priceMatch) {
      priceRange.max = parseInt(priceMatch[1] || priceMatch[2] || priceMatch[3], 10);
    }

    let clarificationNeeded = false;
    let clarificationQuestion = null;
    if (intent === 'order_inquiry' && !orderId) {
      clarificationNeeded = true;
      clarificationQuestion = 'Could you please share your Order ID (e.g. ORD-89421) so I can retrieve your live order details?';
    }

    return {
      intent,
      entities: {
        orderId,
        productKeywords,
        category,
        priceRange
      },
      sentiment,
      urgency,
      clarificationNeeded,
      clarificationQuestion,
      summary: `Customer expressed ${intent} with ${sentiment} sentiment and ${urgency} urgency.`
    };
  };

  const output = await callGeminiOrFallback({ systemPrompt, userPrompt, fallbackFn });
  const durationMs = Date.now() - startTime;

  await AgentLog.create({
    conversationId: conversationId || '',
    userId: customerId || null,
    agentName,
    goal,
    toolName: 'intent_and_entity_extractor',
    inputs: { message },
    outputs: output,
    confidence: 0.98,
    durationMs,
    timestamp: new Date()
  });

  return output;
}
