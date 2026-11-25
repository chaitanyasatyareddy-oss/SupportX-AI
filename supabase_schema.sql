-- ==============================================================================
-- SupportX AI - Supabase PostgreSQL Schema & Seed Migration
-- Tagline: "Smarter Support. Faster Solutions."
-- Theme: Theme 8 - Customer Support & Sales Agents
-- ==============================================================================

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 1. USERS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'support_agent', 'admin')),
  phone TEXT,
  avatar_url TEXT,
  preferences JSONB DEFAULT '{"theme": "dark", "emailNotifications": true, "aiAutoSuggest": true}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);

-- ==============================================================================
-- 2. PRODUCTS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  discount_price NUMERIC(10, 2),
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  sku TEXT UNIQUE NOT NULL,
  images TEXT[] DEFAULT ARRAY[]::TEXT[],
  specifications JSONB DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  rating NUMERIC(3, 2) DEFAULT 4.5,
  review_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_sku ON public.products(sku);
CREATE INDEX IF NOT EXISTS idx_products_price ON public.products(price);

-- ==============================================================================
-- 3. ORDERS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  customer_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_amount NUMERIC(10, 2) NOT NULL,
  order_status TEXT NOT NULL DEFAULT 'processing' CHECK (order_status IN ('processing', 'confirmed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned')),
  payment_status TEXT NOT NULL DEFAULT 'paid' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  shipping_address JSONB NOT NULL DEFAULT '{}'::jsonb,
  tracking_number TEXT,
  carrier TEXT DEFAULT 'FedEx Express',
  estimated_delivery TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_order_number ON public.orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON public.orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(order_status);

-- ==============================================================================
-- 4. FAQS AND BUSINESS POLICIES TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('returns', 'shipping', 'payments', 'warranty', 'cancellation', 'general')),
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  keywords TEXT[] DEFAULT ARRAY[]::TEXT[],
  priority INTEGER DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_faqs_category ON public.faqs(category);

-- ==============================================================================
-- 5. SUPPORT TICKETS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id TEXT UNIQUE NOT NULL,
  customer_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  assigned_agent_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  summary TEXT,
  category TEXT NOT NULL CHECK (category IN ('order_issue', 'product_inquiry', 'refund_request', 'delivery_delay', 'account_issue', 'technical_support', 'other')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'escalated', 'waiting_customer', 'resolved', 'closed')),
  sentiment TEXT DEFAULT 'neutral' CHECK (sentiment IN ('positive', 'neutral', 'confused', 'frustrated', 'angry')),
  order_number TEXT,
  escalation_reason TEXT,
  resolution_notes TEXT,
  resolved_at TIMESTAMPTZ,
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tickets_ticket_id ON public.tickets(ticket_id);
CREATE INDEX IF NOT EXISTS idx_tickets_customer ON public.tickets(customer_id);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON public.tickets(status);
CREATE INDEX IF NOT EXISTS idx_tickets_priority ON public.tickets(priority);

-- ==============================================================================
-- 6. CONVERSATIONS & CHAT SESSIONS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT UNIQUE NOT NULL,
  customer_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'escalated', 'resolved', 'closed')),
  sentiment TEXT DEFAULT 'neutral',
  ticket_id TEXT,
  last_activity TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_conversations_session ON public.conversations(session_id);

-- ==============================================================================
-- 7. MULTI-AGENT REASONING & EXECUTION LOGS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.agent_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  agent_name TEXT NOT NULL,
  input JSONB,
  output JSONB,
  tool_used TEXT,
  confidence NUMERIC(3, 2),
  duration_ms INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_agent_logs_session ON public.agent_logs(session_id);
CREATE INDEX IF NOT EXISTS idx_agent_logs_agent ON public.agent_logs(agent_name);

-- ==============================================================================
-- INITIAL SEED DATA FOR SUPPORTX AI
-- ==============================================================================

-- 1. Seed Initial Products
INSERT INTO public.products (id, name, description, category, price, discount_price, stock_quantity, sku, images, specifications, rating, review_count)
VALUES 
  ('11111111-1111-1111-1111-111111110001', 'AuraSound Nova Pro Wireless ANC Headphones', 'Industry-leading hybrid active noise cancellation with 40-hour ultra battery life, custom 40mm titanium drivers, and spatial audio.', 'Audio', 199.99, 179.99, 45, 'AURA-NOVA-PRO', ARRAY['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'], '{"battery": "40 hours", "anc": "Hybrid -38dB", "weight": "250g", "bluetooth": "5.3"}'::jsonb, 4.85, 342),
  ('11111111-1111-1111-1111-111111110002', 'Chronos Pulse Smartwatch Series 6', 'Advanced health & fitness tracker with ECG, AMOLED retina display, titanium bezel, and 7-day battery life.', 'Wearables', 149.99, 129.99, 32, 'CHRONOS-PULSE-6', ARRAY['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'], '{"display": "1.43 inch AMOLED", "waterproof": "5ATM", "sensors": "ECG, SpO2, HeartRate"}'::jsonb, 4.70, 219),
  ('11111111-1111-1111-1111-111111110003', 'Apex Pro Ultra Gaming Mechanical Keyboard', 'Aircraft-grade aluminum casing with hot-swappable linear magnetic switches, RGB per-key backlighting, and 8000Hz polling.', 'Accessories', 129.99, 114.99, 18, 'APEX-PRO-ULTRA', ARRAY['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80'], '{"switches": "Hall Effect Magnetic", "layout": "75%", "polling": "8000Hz"}'::jsonb, 4.90, 156),
  ('11111111-1111-1111-1111-111111110004', 'Vortex Slim Ultrabook X14', 'Ultra-portable 14-inch OLED laptop with 16-core neural processor, 32GB LPDDR5X RAM, and 1TB NVMe Gen4 SSD.', 'Laptops', 1199.99, 1099.99, 12, 'VORTEX-X14-PRO', ARRAY['https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80'], '{"cpu": "16-Core AI Neural", "ram": "32GB", "storage": "1TB NVMe", "weight": "1.18kg"}'::jsonb, 4.92, 88),
  ('11111111-1111-1111-1111-111111110005', 'Zenith 4K UHD Smart Webcam with Ring Light', 'Crystal-clear 4K HDR autofocus webcam with dual noise-canceling stereo mics and integrated adjustable 3-level ring light.', 'Accessories', 79.99, 69.99, 65, 'ZENITH-4K-RING', ARRAY['https://images.unsplash.com/photo-1588508065123-287b28e013da?w=800&q=80'], '{"resolution": "4K@30fps / 1080p@60fps", "fieldOfView": "90 degrees", "mic": "Dual Stereo"}'::jsonb, 4.65, 114),
  ('11111111-1111-1111-1111-111111110006', 'HyperCharge 100W GaN Fast Charger Station', 'Compact 4-port fast GaN charging brick capable of simultaneously powering laptops, tablets, and phones safely.', 'Accessories', 49.99, 39.99, 110, 'HYPER-100W-GAN', ARRAY['https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&q=80'], '{"ports": "3x USB-C, 1x USB-A", "output": "100W Max", "tech": "GaN III"}'::jsonb, 4.88, 520),
  ('11111111-1111-1111-1111-111111110007', 'TitanSound Waterproof Outdoor Bluetooth Speaker', 'Rugged IP67 water and dust resistant 360-degree wireless speaker with deep punchy bass and 24-hour party playtime.', 'Audio', 89.99, 74.99, 28, 'TITAN-SPK-360', ARRAY['https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&q=80'], '{"battery": "24 hours", "rating": "IP67", "output": "45W Peak"}'::jsonb, 4.75, 94),
  ('11111111-1111-1111-1111-111111110008', 'ErgoGlide Precision Wireless Ergonomic Mouse', 'Sci-fi inspired ergonomic vertical mouse preventing repetitive wrist strain with dual wireless connectivity and OLED battery status.', 'Accessories', 59.99, 49.99, 74, 'ERGO-GLIDE-V1', ARRAY['https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&q=80'], '{"dpi": "4000 DPI adjustable", "angle": "57 degrees vertical", "battery": "USB-C Rechargeable"}'::jsonb, 4.68, 180)
ON CONFLICT (sku) DO NOTHING;

-- 2. Seed Initial FAQs & Policies
INSERT INTO public.faqs (question, answer, category, tags, keywords)
VALUES
  ('What is your return policy?', 'We offer a hassle-free 30-day return policy on all eligible products. Items must be in their original packaging and undamaged condition. Returns can be initiated through your Orders page or directly by chatting with SupportX AI.', 'returns', ARRAY['returns', 'policy', 'refund', '30-day'], ARRAY['return', 'send back', 'exchange', 'policy', 'return policy']),
  ('How long does shipping take and how much does it cost?', 'Standard shipping takes 3-5 business days and is FREE on orders above $50. Express 2-day delivery is available at checkout for $9.99. Overnight delivery is available for select zip codes for $19.99. Tracking is automatically emailed upon dispatch.', 'shipping', ARRAY['shipping', 'delivery', 'cost', 'rates', 'carrier'], ARRAY['shipping time', 'how long', 'shipping cost', 'free shipping', 'delivery time', 'fedex']),
  ('How does the refund process work and when will I receive my money?', 'Once your returned package is received and inspected at our warehouse (typically 2-3 business days), refunds are processed to your original payment method within 5-7 business days depending on your bank or credit card issuer.', 'payments', ARRAY['refund', 'timeline', 'bank', 'credit card'], ARRAY['refund', 'refund time', 'money back', 'reimbursement']),
  ('What warranty is included with electronics and accessories?', 'All SupportX brand and certified partner electronics include a full 1-Year Limited Manufacturer Warranty covering mechanical and electrical defects. Extended 2-Year SupportX Care can be added at checkout for accidental damage protection.', 'warranty', ARRAY['warranty', 'guarantee', 'repair', 'replacement'], ARRAY['warranty', 'broken', 'repair', 'guarantee', 'defect']),
  ('Can I modify or cancel my order after placing it?', 'Orders can be cancelled or modified within 2 hours of placement directly from your account or by alerting SupportX AI. Once an order enters the "shipped" state, it cannot be intercepted and must instead be processed as a standard return upon arrival.', 'cancellation', ARRAY['cancellation', 'modify', 'change order', 'edit'], ARRAY['cancel order', 'cancel', 'modify order', 'change address']),
  ('What payment methods are supported on SupportX?', 'SupportX accepts all major credit/debit cards (Visa, MasterCard, American Express, Discover), PayPal, Apple Pay, Google Pay, and flexible zero-interest installments via Klarna and Afterpay.', 'payments', ARRAY['payment', 'credit card', 'paypal', 'apple pay'], ARRAY['payment methods', 'how to pay', 'crypto', 'cards accepted'])
ON CONFLICT DO NOTHING;

-- 3. Seed Sample Orders
INSERT INTO public.orders (order_number, items, total_amount, order_status, payment_status, tracking_number, carrier, estimated_delivery, notes)
VALUES
  ('ORD-2026-98214', '[{"productId": "11111111-1111-1111-1111-111111110001", "name": "AuraSound Nova Pro Wireless ANC Headphones", "quantity": 1, "price": 179.99}]'::jsonb, 179.99, 'shipped', 'paid', 'FX-998241029US', 'FedEx Express', now() + interval '2 days', 'Customer requested contactless delivery'),
  ('ORD-2026-44321', '[{"productId": "11111111-1111-1111-1111-111111110002", "name": "Chronos Pulse Smartwatch Series 6", "quantity": 1, "price": 129.99}, {"productId": "11111111-1111-1111-1111-111111110006", "name": "HyperCharge 100W GaN Fast Charger Station", "quantity": 1, "price": 39.99}]'::jsonb, 169.98, 'delivered', 'paid', 'FX-443198021US', 'FedEx Express', now() - interval '1 day', 'Delivered to front porch at 2:15 PM'),
  ('ORD-2026-11094', '[{"productId": "11111111-1111-1111-1111-111111110003", "name": "Apex Pro Ultra Gaming Mechanical Keyboard", "quantity": 1, "price": 114.99}]'::jsonb, 114.99, 'processing', 'paid', 'FX-PENDING-001', 'FedEx Express', now() + interval '4 days', 'Awaiting warehouse pick and pack')
ON CONFLICT (order_number) DO NOTHING;

-- Done!
