import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { FAQ } from '../models/FAQ.js';
import { Ticket } from '../models/Ticket.js';
import { Conversation } from '../models/Conversation.js';
import { AgentLog } from '../models/AgentLog.js';
import { SupportSetting } from '../models/SupportSetting.js';

let isSeeding = false;

export const seedDatabase = async () => {
  if (isSeeding) return;
  isSeeding = true;
  try {
    await connectDB();
    console.log('[Seed] Seeding SupportX AI demo data...');

    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      FAQ.deleteMany({}),
      Ticket.deleteMany({}),
      Conversation.deleteMany({}),
      AgentLog.deleteMany({}),
      SupportSetting.deleteMany({})
    ]);

    // 1. Seed Support Settings
    await SupportSetting.create({
      key: 'default',
      confidenceThreshold: 75,
      autoEscalateAngry: true,
      enableAIReplies: true,
      businessHours: {
        start: '08:00',
        end: '22:00',
        timezone: 'UTC+5:30'
      },
      defaultCarrier: 'FedEx',
      systemPrompt: 'You are SupportX AI, an elite e-commerce support and sales assistant. Always provide accurate, grounded information.',
      supportEmail: 'support@supportx.ai',
      supportPhone: '+1 (800) 555-SPTX'
    });

    // 2. Seed Users
    console.log('[Seed] Creating demo users (Customer, Agent, Admin)...');
    const customer1 = await User.create({
      name: 'Alex Chen',
      email: 'customer@supportx.ai',
      password: 'password123',
      phone: '+1 (555) 234-5678',
      role: 'customer',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      department: 'Customer'
    });

    const customer2 = await User.create({
      name: 'Sarah Miller',
      email: 'sarah.miller@example.com',
      password: 'password123',
      phone: '+1 (555) 876-5432',
      role: 'customer',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      department: 'Customer'
    });

    const agent1 = await User.create({
      name: 'Jessica Taylor',
      email: 'agent@supportx.ai',
      password: 'password123',
      phone: '+1 (555) 432-1098',
      role: 'agent',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
      department: 'Tier 1 Support & Orders',
      assignedTicketsCount: 2
    });

    const agent2 = await User.create({
      name: 'Marcus Vance',
      email: 'marcus.agent@supportx.ai',
      password: 'password123',
      phone: '+1 (555) 654-3210',
      role: 'agent',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      department: 'Technical & Escalations',
      assignedTicketsCount: 1
    });

    const adminUser = await User.create({
      name: 'Elena Rostova',
      email: 'admin@supportx.ai',
      password: 'password123',
      phone: '+1 (555) 901-2345',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
      department: 'Executive Operations'
    });

    // 3. Seed Products
    console.log('[Seed] Populating e-commerce products...');
    const productsData = [
      {
        name: 'Apex Pro Wireless Noise-Cancelling Headphones',
        slug: 'apex-pro-wireless-headphones',
        category: 'Audio',
        description: 'Industry-leading hybrid active noise cancellation with 40-hour battery life, ultra-plush memory foam cushions, and Hi-Res spatial audio.',
        price: 249.99,
        discountPrice: 199.99,
        stockQuantity: 45,
        rating: 4.8,
        numReviews: 320,
        images: [
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
          'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=500'
        ],
        tags: ['audio', 'wireless', 'noise-cancelling', 'bluetooth', 'headphones'],
        specs: { Battery: '40 Hours', ANC: 'Active Hybrid', Bluetooth: '5.3', Weight: '250g' },
        sku: 'APX-HD-01'
      },
      {
        name: 'SonicPulse True Wireless Earbuds',
        slug: 'sonicpulse-wireless-earbuds',
        category: 'Audio',
        description: 'Compact IPX7 waterproof wireless earbuds featuring deep bass response, dual beamforming mics for crystal-clear calls, and wireless charging case.',
        price: 89.99,
        discountPrice: 69.99,
        stockQuantity: 80,
        rating: 4.6,
        numReviews: 185,
        images: [
          'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500'
        ],
        tags: ['audio', 'earbuds', 'waterproof', 'wireless'],
        specs: { Waterproof: 'IPX7', Playtime: '32 Hours with Case', Bluetooth: '5.2' },
        sku: 'SP-EB-02'
      },
      {
        name: 'Quantum Phone 15 Pro Max',
        slug: 'quantum-phone-15-pro-max',
        category: 'Smartphones',
        description: 'Flagship smartphone featuring 6.8-inch Dynamic AMOLED 120Hz display, titanium chassis, 200MP periscope camera system, and all-day battery.',
        price: 1099.99,
        discountPrice: 999.99,
        stockQuantity: 25,
        rating: 4.9,
        numReviews: 450,
        images: [
          'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500',
          'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500'
        ],
        tags: ['phone', 'smartphone', 'flagship', '5g', 'amoled'],
        specs: { Screen: '6.8" AMOLED', Processor: 'Octa-Core 3.4GHz', Storage: '256GB', Camera: '200MP' },
        sku: 'QNT-PH-15'
      },
      {
        name: 'NovaLite 5G Smartphone',
        slug: 'novalite-5g-smartphone',
        category: 'Smartphones',
        description: 'Mid-range performance powerhouse with 5G connectivity, 64MP AI triple camera, 5000mAh battery, and 67W Turbo charging.',
        price: 399.99,
        discountPrice: 349.99,
        stockQuantity: 60,
        rating: 4.5,
        numReviews: 92,
        images: [
          'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=500'
        ],
        tags: ['phone', 'budget', '5g', 'android'],
        specs: { Battery: '5000mAh', Charging: '67W Turbo', Storage: '128GB' },
        sku: 'NV-LT-5G'
      },
      {
        name: 'UltraBook Pro 16" M3 Laptop',
        slug: 'ultrabook-pro-16-m3',
        category: 'Laptops',
        description: 'High-performance laptop engineered for creators and engineers. Liquid Retina XDR display, 36GB unified memory, and 22 hours of battery endurance.',
        price: 1799.99,
        discountPrice: 1649.99,
        stockQuantity: 18,
        rating: 4.9,
        numReviews: 210,
        images: [
          'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500'
        ],
        tags: ['laptop', 'macbook', 'workstation', 'creator'],
        specs: { RAM: '36GB Unified', Storage: '1TB SSD', Display: '16.2" Mini-LED' },
        sku: 'UB-PRO-16'
      },
      {
        name: 'AeroSlim 14" Portable Laptop',
        slug: 'aeroslim-14-portable-laptop',
        category: 'Laptops',
        description: 'Featherlight 1.1kg ultrabook with Intel Core Ultra 7, 14-inch OLED touch display, and 16GB LPDDR5X RAM for seamless everyday multitasking.',
        price: 849.99,
        discountPrice: 799.99,
        stockQuantity: 32,
        rating: 4.7,
        numReviews: 78,
        images: [
          'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500'
        ],
        tags: ['laptop', 'ultrabook', 'lightweight', 'travel'],
        specs: { Weight: '1.1kg', Display: '14" OLED Touch', Battery: '14 Hours' },
        sku: 'AS-14-SL'
      },
      {
        name: 'PulseFit Horizon Smartwatch',
        slug: 'pulsefit-horizon-smartwatch',
        category: 'Wearables',
        description: 'Sleek aluminum smartwatch with continuous ECG, blood oxygen tracking, sleep stage analysis, GPS fitness tracking, and 7-day battery.',
        price: 199.99,
        discountPrice: 159.99,
        stockQuantity: 50,
        rating: 4.7,
        numReviews: 142,
        images: [
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'
        ],
        tags: ['wearable', 'smartwatch', 'fitness', 'health'],
        specs: { Sensors: 'ECG + SpO2', Battery: '7 Days', WaterResistance: '50M' },
        sku: 'PF-HZ-01'
      },
      {
        name: 'HyperCharge 100W GaN Fast Charger',
        slug: 'hypercharge-100w-gan-charger',
        category: 'Accessories',
        description: 'Multi-port GaN III wall charger with 3x USB-C and 1x USB-A ports. Powers a laptop, phone, and tablet simultaneously at peak speeds.',
        price: 49.99,
        discountPrice: 39.99,
        stockQuantity: 120,
        rating: 4.9,
        numReviews: 310,
        images: [
          'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=500'
        ],
        tags: ['charger', 'gan', 'fast-charge', 'usb-c', 'power'],
        specs: { Output: '100W Total', Ports: '3x USB-C, 1x USB-A', Technology: 'GaN III' },
        sku: 'HC-100-GAN'
      }
    ];

    const seededProducts = await Product.create(productsData);

    // 4. Seed Orders
    console.log('[Seed] Populating customer orders...');
    const now = new Date();
    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
    const fourDaysAgo = new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000);
    const tomorrow = new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000);

    const order1 = await Order.create({
      orderNumber: 'ORD-89421',
      customer: customer1._id,
      items: [
        {
          product: seededProducts[0]._id,
          name: seededProducts[0].name,
          price: seededProducts[0].discountPrice,
          quantity: 1,
          image: seededProducts[0].images[0],
          sku: seededProducts[0].sku
        },
        {
          product: seededProducts[7]._id,
          name: seededProducts[7].name,
          price: seededProducts[7].discountPrice,
          quantity: 1,
          image: seededProducts[7].images[0],
          sku: seededProducts[7].sku
        }
      ],
      totalAmount: 239.98,
      shippingAddress: {
        street: '742 Evergreen Terrace',
        city: 'Springfield',
        state: 'OR',
        zipCode: '97477',
        country: 'USA'
      },
      paymentMethod: 'credit_card',
      paymentStatus: 'paid',
      orderStatus: 'shipped',
      trackingNumber: 'FDX-994821034',
      carrier: 'FedEx',
      estimatedDelivery: tomorrow,
      statusTimeline: [
        { status: 'processing', timestamp: twoDaysAgo, note: 'Order placed & payment verified' },
        { status: 'shipped', timestamp: new Date(now.getTime() - 12 * 60 * 60 * 1000), note: 'Package dispatched via FedEx Express Hub' }
      ],
      createdAt: twoDaysAgo
    });

    const order2 = await Order.create({
      orderNumber: 'ORD-73105',
      customer: customer1._id,
      items: [
        {
          product: seededProducts[2]._id,
          name: seededProducts[2].name,
          price: seededProducts[2].discountPrice,
          quantity: 1,
          image: seededProducts[2].images[0],
          sku: seededProducts[2].sku
        }
      ],
      totalAmount: 999.99,
      shippingAddress: {
        street: '742 Evergreen Terrace',
        city: 'Springfield',
        state: 'OR',
        zipCode: '97477',
        country: 'USA'
      },
      paymentMethod: 'apple_pay',
      paymentStatus: 'paid',
      orderStatus: 'out_for_delivery',
      trackingNumber: 'UPS-102948192',
      carrier: 'UPS',
      estimatedDelivery: now,
      statusTimeline: [
        { status: 'processing', timestamp: fourDaysAgo, note: 'Order placed & payment authorized' },
        { status: 'shipped', timestamp: twoDaysAgo, note: 'Departed sorting facility' },
        { status: 'out_for_delivery', timestamp: now, note: 'Out for delivery on courier vehicle' }
      ],
      createdAt: fourDaysAgo
    });

    const order3 = await Order.create({
      orderNumber: 'ORD-51920',
      customer: customer1._id,
      items: [
        {
          product: seededProducts[1]._id,
          name: seededProducts[1].name,
          price: seededProducts[1].discountPrice,
          quantity: 1,
          image: seededProducts[1].images[0],
          sku: seededProducts[1].sku
        }
      ],
      totalAmount: 69.99,
      shippingAddress: {
        street: '742 Evergreen Terrace',
        city: 'Springfield',
        state: 'OR',
        zipCode: '97477',
        country: 'USA'
      },
      paymentMethod: 'credit_card',
      paymentStatus: 'paid',
      orderStatus: 'delivered',
      trackingNumber: 'DHL-481029481',
      carrier: 'DHL',
      actualDelivery: twoDaysAgo,
      statusTimeline: [
        { status: 'processing', timestamp: new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000), note: 'Order confirmed' },
        { status: 'shipped', timestamp: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000), note: 'Dispatched via DHL Express' },
        { status: 'delivered', timestamp: twoDaysAgo, note: 'Delivered at front door, signed by A. Chen' }
      ],
      createdAt: new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000)
    });

    // 5. Seed FAQs & Policies
    console.log('[Seed] Populating FAQs & business policies...');
    const faqsData = [
      {
        question: 'What is your return policy?',
        answer: 'SupportX AI offers a 30-day money-back guarantee on all eligible products from the date of confirmed delivery. Items must be in their original packaging with all included accessories and manuals.',
        category: 'returns_refunds',
        keywords: ['return', 'refund', '30-day', 'policy', 'money-back', 'exchange', 'package'],
        officialPolicy: 'Section 4.1 Returns Policy: Customers may initiate returns within thirty (30) calendar days of delivery. Prepaid return shipping labels are generated automatically upon return request approval.'
      },
      {
        question: 'How long do refunds take to reflect in my bank account?',
        answer: 'Once our returns inspection facility verifies the returned item (usually within 24-48 hours of arrival), your refund is released immediately. It generally reflects on your original payment card within 3 to 5 business days depending on your financial institution.',
        category: 'returns_refunds',
        keywords: ['refund', 'bank', 'days', 'credit card', 'timeline', 'money', 'payout'],
        officialPolicy: 'Section 4.3 Refund Processing: Refunds are issued strictly to the original method of payment within 3-5 business days post-inspection.'
      },
      {
        question: 'What are your shipping rates and estimated delivery times?',
        answer: 'We provide Standard Shipping (3-5 business days) which is completely FREE on all orders over $50 ($4.99 for orders under $50). Expedited 2-Day Shipping is available for $14.99, and Next-Day Express Delivery is $24.99.',
        category: 'shipping_delivery',
        keywords: ['shipping', 'delivery', 'rates', 'free shipping', 'cost', 'time', 'transit', 'carrier'],
        officialPolicy: 'Section 3.1 Shipping Service Levels: Continental US orders above $50 qualify for complimentary Ground Shipping. Processing window is 24 business hours.'
      },
      {
        question: 'How can I track my package?',
        answer: 'You can instantly check your real-time shipment status by asking SupportX AI: "Where is my order ORD-89421?" or by navigating to the Orders tab in your dashboard to view carrier tracking links.',
        category: 'shipping_delivery',
        keywords: ['track', 'tracking', 'package', 'shipment', 'where is', 'carrier', 'fedex', 'ups'],
        officialPolicy: 'Section 3.4 Tracking Integration: Real-time telemetry is synchronized via carrier webhooks with FedEx, UPS, and DHL.'
      },
      {
        question: 'What warranty is included with electronics and accessories?',
        answer: 'All electronic hardware purchased through SupportX includes an official 1-Year Limited Manufacturer Warranty covering internal hardware defects and component failures. An optional 2-Year Extended Accidental Damage Protection plan can be added during purchase.',
        category: 'warranty',
        keywords: ['warranty', 'guarantee', 'broken', 'repair', 'defect', '1-year', 'hardware'],
        officialPolicy: 'Section 7.1 Manufacturer Warranty: Hardware carries a 365-day repair or replacement warranty from invoice date for defectives.'
      },
      {
        question: 'What payment methods do you support?',
        answer: 'We securely accept all major credit and debit cards (Visa, MasterCard, American Express, Discover), Apple Pay, Google Pay, PayPal, and Klarna pay-in-4 interest-free installments.',
        category: 'payments',
        keywords: ['payment', 'credit card', 'paypal', 'apple pay', 'checkout', 'security', 'klarna'],
        officialPolicy: 'Section 2.2 Payment Security: All transactions are encrypted via PCI-DSS Level 1 certified gateways with end-to-end tokenization.'
      }
    ];

    await FAQ.create(faqsData);

    // 6. Seed Support Tickets
    console.log('[Seed] Populating initial support tickets...');
    const ticket1 = await Ticket.create({
      ticketId: 'TKT-10824',
      customer: customer1._id,
      assignedAgent: agent1._id,
      subject: 'Inquiry regarding shipping route for ORD-89421',
      category: 'shipping_delay',
      priority: 'medium',
      status: 'in_progress',
      orderNumber: 'ORD-89421',
      description: 'Customer asked whether FedEx delivers before 2:00 PM on the scheduled delivery day.',
      aiSummary: 'Customer tracking ORD-89421. Carrier is FedEx with delivery estimated for tomorrow. Agent advised residential delivery hours are 9AM-8PM.',
      messages: [
        {
          sender: 'customer',
          senderName: 'Alex Chen',
          text: 'Hello, I see my order ORD-89421 is shipped. Can I request morning delivery before 2 PM?',
          timestamp: new Date(now.getTime() - 5 * 60 * 60 * 1000)
        },
        {
          sender: 'agent',
          senderName: 'Jessica Taylor',
          text: 'Hi Alex! FedEx Home Delivery delivers between 9:00 AM and 8:00 PM. While we cannot pinpoint an exact morning window, you can use FedEx Delivery Manager with tracking FDX-994821034 to set delivery preferences.',
          timestamp: new Date(now.getTime() - 4 * 60 * 60 * 1000)
        }
      ]
    });

    const ticket2 = await Ticket.create({
      ticketId: 'TKT-20491',
      customer: customer2._id,
      assignedAgent: agent2._id,
      subject: 'Damaged outer box on arrival',
      category: 'damaged_item',
      priority: 'high',
      status: 'escalated',
      orderNumber: 'ORD-51920',
      description: 'Customer reported box was dented upon arrival and wants replacement assurance.',
      aiSummary: 'ESCALATION: Customer reported box damage upon arrival. Escalated to Tier 2 specialist for priority replacement evaluation.',
      escalationReason: 'Customer requested human inspection of replacement coverage for transit damage.',
      messages: [
        {
          sender: 'customer',
          senderName: 'Sarah Miller',
          text: 'The shipping box arrived heavily dented. The earbuds seem fine so far, but I want to make sure my warranty is honored if there is internal damage.',
          timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000)
        },
        {
          sender: 'system',
          senderName: 'Human Escalation Agent',
          text: 'Ticket escalated to Technical & Escalations team. Priority set to HIGH.',
          timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000)
        }
      ]
    });

    const ticket3 = await Ticket.create({
      ticketId: 'TKT-30912',
      customer: customer1._id,
      assignedAgent: agent1._id,
      subject: 'USB-C compatibility question for 100W GaN charger',
      category: 'product_inquiry',
      priority: 'low',
      status: 'resolved',
      description: 'Inquiry if HyperCharge 100W works with Nintendo Switch and iPad Pro.',
      aiSummary: 'Product compatibility verified. Device conforms to Power Delivery 3.0 PPS standards.',
      resolutionNotes: 'Confirmed 100% compatibility with USB-PD standards. Customer satisfied.',
      customerSatisfaction: 5,
      messages: [
        {
          sender: 'customer',
          senderName: 'Alex Chen',
          text: 'Does the 100W GaN charger safely charge both my iPad Pro and Nintendo Switch dock?',
          timestamp: new Date(now.getTime() - 24 * 60 * 60 * 1000)
        },
        {
          sender: 'agent',
          senderName: 'Jessica Taylor',
          text: 'Yes! The HyperCharge features dynamic power allocation and supports the 15V/2.6A profile required for Nintendo Switch as well as full 30W+ fast charging for iPad Pro.',
          timestamp: new Date(now.getTime() - 23 * 60 * 60 * 1000)
        }
      ]
    });

    // 7. Seed Initial Conversation
    console.log('[Seed] Populating initial demo conversation...');
    await Conversation.create({
      conversationId: 'conv_demo_sample_01',
      customer: customer1._id,
      title: 'Order Status & Return Policy Inquiry',
      status: 'active',
      metadata: {
        intent: 'order_inquiry',
        sentiment: 'positive',
        urgency: 'medium',
        orderNumber: 'ORD-89421'
      },
      messages: [
        {
          id: 'msg_seed_1',
          sender: 'customer',
          senderName: 'Alex Chen',
          text: 'Hi! Can you check the delivery status of my order ORD-89421?',
          timestamp: new Date(now.getTime() - 30 * 60 * 1000)
        },
        {
          id: 'msg_seed_2',
          sender: 'ai_assistant',
          senderName: 'SupportX AI Agent',
          text: 'Your order **ORD-89421** (Apex Pro Wireless Noise-Cancelling Headphones + HyperCharge 100W GaN Fast Charger — Total: $239.98) has been dispatched via **FedEx** (Tracking: `FDX-994821034`). Estimated delivery date: **Tomorrow**.',
          timestamp: new Date(now.getTime() - 29 * 60 * 1000),
          agentPath: ['Customer Understanding Agent', 'Order Management Agent', 'Response Review Agent'],
          toolsCalled: [{ toolName: 'getOrderDetails', status: 'success' }],
          artifacts: {
            type: 'order_status_card',
            order: {
              orderId: 'ORD-89421',
              totalAmount: 239.98,
              shippingStatus: 'shipped',
              carrier: 'FedEx',
              trackingNumber: 'FDX-994821034',
              estimatedDelivery: tomorrow.toISOString().split('T')[0]
            }
          },
          confidence: 0.98,
          intent: 'order_inquiry',
          sentiment: 'neutral',
          urgency: 'medium'
        }
      ]
    });

    console.log('[Seed] Database successfully populated with SupportX AI data!');
    isSeeding = false;
  } catch (err) {
    console.error('[Seed] Database seed error:', err);
    isSeeding = false;
  }
};

// Auto-run if executed directly
if (process.argv[1]?.replace(/\\/g, '/').endsWith('seedDatabase.js')) {
  (async () => {
    await seedDatabase();
    process.exit(0);
  })();
}
