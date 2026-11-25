import { searchProducts } from '../tools/productSearchTool.js';
import { callGeminiOrFallback } from './geminiClient.js';
import { AgentLog } from '../models/AgentLog.js';

/**
 * AGENT 3: PRODUCT RECOMMENDATION AGENT
 * Responsibilities:
 * - Search the product database
 * - Retrieve product details and compare available options
 * - Recommend relevant products based on customer requirements
 * - Check actual stock availability and real prices
 * - Never invent product prices or availability!
 */
export async function runProductRecommendationAgent({ 
  keyword, 
  category, 
  priceRange, 
  customerId, 
  conversationId, 
  userQuery 
}) {
  const startTime = Date.now();
  const agentName = 'Product Recommendation Agent';
  const goal = 'Search store database, compare products, check stock, and recommend best matching items';

  // Execute Tool 2: Product Search
  const toolResult = await searchProducts({
    keyword: keyword || userQuery,
    category,
    minPrice: priceRange?.min || undefined,
    maxPrice: priceRange?.max || undefined,
    inStockOnly: false
  });

  if (!toolResult.success || toolResult.products.length === 0) {
    return {
      success: false,
      reply: "We couldn't find any products matching those exact specifications in our catalog right now. Would you like to check a different category or price range?",
      products: [],
      toolRecord: {
        toolName: 'searchProducts',
        inputs: { keyword, category, priceRange },
        outputs: toolResult,
        status: 'empty'
      }
    };
  }

  const systemPrompt = `You are the Product Recommendation & Sales Agent in SupportX AI.
Your goal is to provide warm, personalized, expert sales advice based STRICTLY on the catalog products provided.
CRITICAL RULES:
- Only recommend products from the provided list.
- Quote the exact prices and stock status.
- Highlight key features, ratings, and best use-cases.
- Encourage the customer with direct, helpful comparison.`;

  const userPrompt = `Customer Request: "${userQuery}"
Available Catalog Products:
${JSON.stringify(toolResult.products, null, 2)}`;

  const fallbackFn = async () => {
    const prods = toolResult.products.slice(0, 3);
    const recommendations = prods.map(p => 
      `• **${p.name}** ($${p.price}) — Rating: ${p.rating}★ (${p.numReviews} reviews). ${p.description} ${p.stockQuantity > 0 ? `In Stock (${p.stockQuantity} available)` : 'Currently Out of Stock'}.`
    ).join('\n\n');

    return {
      text: `Here are our top recommended products tailored to your request:\n\n${recommendations}\n\nWould you like more details or help placing an order for any of these?`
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
    toolName: 'searchProducts',
    inputs: { keyword, category, priceRange },
    outputs: { totalFound: toolResult.totalFound },
    confidence: 0.96,
    durationMs,
    timestamp: new Date()
  });

  return {
    success: true,
    reply: replyText,
    products: toolResult.products,
    toolRecord: {
      toolName: 'searchProducts',
      inputs: { keyword, category, priceRange },
      outputs: { totalFound: toolResult.totalFound },
      status: 'success'
    }
  };
}
