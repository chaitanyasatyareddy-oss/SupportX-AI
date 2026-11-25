import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { config } from './config/env.js';
import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import faqRoutes from './routes/faqRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import supabaseRoutes from './routes/supabaseRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
if (config.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Serverless lazy DB initialization for Vercel / serverless runtimes
let dbInitPromise = null;
app.use(async (req, res, next) => {
  if (!dbInitPromise) {
    dbInitPromise = connectDB().catch(err => {
      console.warn('DB initialization notice:', err.message);
    });
  }
  await dbInitPromise;
  next();
});

// Static folder for uploaded files
const uploadsPath = path.resolve('uploads');
app.use('/uploads', express.static(uploadsPath));

// Healthcheck Route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'SupportX AI',
    tagline: 'Smarter Support. Faster Solutions.',
    theme: 'Theme 8 – Customer Support & Sales Agents',
    timestamp: new Date(),
    environment: config.NODE_ENV,
    activeAgents: [
      'Customer Understanding Agent',
      'Order Management Agent',
      'Product Recommendation Agent',
      'FAQ and Policy Agent',
      'Ticket Management Agent',
      'Human Escalation Agent',
      'Response Review Agent'
    ],
    tools: [
      'getOrderDetails',
      'searchProducts',
      'createSupportTicket',
      'searchBusinessFAQ',
      'escalateToHuman'
    ]
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/faqs', faqRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/supabase', supabaseRoutes);

// Serve frontend static build if client/dist exists (Production & Render unified deployment)
const clientDistPath = path.resolve('client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Error handling middleware
app.use(errorHandler);

// Start Server
export const startServer = async () => {
  try {
    await connectDB();
    const server = app.listen(config.PORT, () => {
      console.log(`====================================================`);
      console.log(`🤖  SUPPORTX AI - Multi-Agent Support & Sales Platform`);
      console.log(`⚡  Tagline: "Smarter Support. Faster Solutions."`);
      console.log(`📡 Server running on: http://localhost:${config.PORT}`);
      console.log(`====================================================`);
    });
    return server;
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Only auto-start if run directly
if (process.argv[1]?.replace(/\\/g, '/').endsWith('server.js')) {
  startServer();
}

export default app;
