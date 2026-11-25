import { getSupabaseClient, getSupabaseAdminClient, isSupabaseConfigured, testSupabaseConnection } from '../config/supabaseClient.js';
import { config } from '../config/env.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { FAQ } from '../models/FAQ.js';
import { Ticket } from '../models/Ticket.js';

export class SupabaseService {
  /**
   * Get current Supabase connection & configuration status
   */
  static async getStatus() {
    const configured = isSupabaseConfigured();
    if (!configured) {
      return {
        configured: false,
        connected: false,
        url: config.SUPABASE_URL || null,
        message: 'Supabase credentials not configured. Provide SUPABASE_URL and SUPABASE_ANON_KEY in server/.env'
      };
    }

    const test = await testSupabaseConnection();
    return {
      configured: true,
      connected: test.connected,
      tablesInitialized: test.tablesInitialized,
      url: config.SUPABASE_URL,
      message: test.message
    };
  }

  /**
   * Sync local SupportX dataset (products, FAQs, orders, tickets) into Supabase PostgreSQL tables
   */
  static async syncLocalToSupabase() {
    const client = getSupabaseAdminClient();
    if (!client) {
      throw new Error('Supabase is not configured. Please supply SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY or SUPABASE_ANON_KEY.');
    }

    const results = {
      products: 0,
      faqs: 0,
      orders: 0,
      tickets: 0,
      errors: []
    };

    try {
      // 1. Sync Products
      const localProducts = await Product.find({});
      if (localProducts.length > 0) {
        const productPayload = localProducts.map(p => ({
          name: p.name,
          description: p.description,
          category: p.category,
          price: p.price,
          discount_price: p.discountPrice || p.price,
          stock_quantity: p.stockQuantity || 0,
          sku: p.sku || `SKU-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          images: p.images || [],
          specifications: p.specifications || {},
          rating: p.rating || 4.5,
          review_count: p.reviewCount || 0
        }));

        const { error: pErr } = await client.from('products').upsert(productPayload, { onConflict: 'sku' });
        if (pErr) results.errors.push(`Products: ${pErr.message}`);
        else results.products = productPayload.length;
      }

      // 2. Sync FAQs
      const localFaqs = await FAQ.find({});
      if (localFaqs.length > 0) {
        const mapCategory = (c) => {
          if (c === 'returns_refunds') return 'returns';
          if (c === 'shipping_delivery') return 'shipping';
          if (['returns', 'shipping', 'payments', 'warranty', 'cancellation', 'general'].includes(c)) return c;
          return 'general';
        };

        const faqPayload = localFaqs.map(f => ({
          question: f.question,
          answer: f.answer,
          category: mapCategory(f.category),
          tags: f.tags || [],
          keywords: f.keywords || []
        }));

        const { error: fErr } = await client.from('faqs').upsert(faqPayload, { onConflict: 'question' });
        if (fErr) results.errors.push(`FAQs: ${fErr.message}`);
        else results.faqs = faqPayload.length;
      }

      // 3. Sync Orders
      const localOrders = await Order.find({});
      if (localOrders.length > 0) {
        const orderPayload = localOrders.map(o => ({
          order_number: o.orderNumber,
          items: o.items || [],
          total_amount: o.totalAmount,
          order_status: o.orderStatus,
          payment_status: o.paymentStatus || 'paid',
          shipping_address: o.shippingAddress || {},
          tracking_number: o.trackingNumber,
          carrier: o.carrier || 'FedEx Express',
          estimated_delivery: o.estimatedDelivery ? new Date(o.estimatedDelivery).toISOString() : null,
          delivered_at: o.deliveredAt ? new Date(o.deliveredAt).toISOString() : null,
          notes: o.notes
        }));

        const { error: oErr } = await client.from('orders').upsert(orderPayload, { onConflict: 'order_number' });
        if (oErr) results.errors.push(`Orders: ${oErr.message}`);
        else results.orders = orderPayload.length;
      }

      // 4. Sync Tickets
      const localTickets = await Ticket.find({});
      if (localTickets.length > 0) {
        const mapPriority = (p) => {
          if (p === 'critical') return 'urgent';
          if (['low', 'medium', 'high', 'urgent'].includes(p)) return p;
          return 'medium';
        };

        const ticketPayload = localTickets.map(t => ({
          ticket_id: t.ticketId,
          title: t.subject || t.title || 'Support Ticket',
          description: t.description || 'No description provided',
          summary: t.aiSummary || t.summary || '',
          category: t.category === 'return_refund' ? 'refund_request' : (t.category === 'shipping_delay' ? 'delivery_delay' : (t.category || 'other')),
          priority: mapPriority(t.priority),
          status: t.status || 'open',
          sentiment: t.sentiment || 'neutral',
          order_number: t.orderNumber || null,
          resolution_notes: t.resolutionNotes || '',
          resolved_at: t.resolvedAt ? new Date(t.resolvedAt).toISOString() : null
        }));

        const { error: tErr } = await client.from('tickets').upsert(ticketPayload, { onConflict: 'ticket_id' });
        if (tErr) results.errors.push(`Tickets: ${tErr.message}`);
        else results.tickets = ticketPayload.length;
      }

      return {
        success: results.errors.length === 0,
        results
      };
    } catch (err) {
      throw new Error(`Failed to sync data to Supabase: ${err.message}`);
    }
  }

  /**
   * Log an AI Agent transaction into Supabase agent_logs table
   */
  static async logAgentExecution(sessionId, agentName, input, output, toolUsed, durationMs) {
    const client = getSupabaseClient();
    if (!client) return;

    try {
      await client.from('agent_logs').insert([
        {
          session_id: sessionId,
          agent_name: agentName,
          input: typeof input === 'object' ? input : { text: input },
          output: typeof output === 'object' ? output : { text: output },
          tool_used: toolUsed,
          duration_ms: durationMs,
          created_at: new Date().toISOString()
        }
      ]);
    } catch (err) {
      // Non-blocking log failure
      console.warn('Supabase agent log insert non-critical warning:', err.message);
    }
  }
}
