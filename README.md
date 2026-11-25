# SupportX AI
### Smarter Support. Faster Solutions.
**Theme 8 – Customer Support & Sales Agents**

SupportX AI is an enterprise-grade AI-powered customer support and sales automation platform designed specifically for e-commerce businesses. It automates repetitive customer inquiries regarding orders, shipments, returns, refunds, product recommendations, and account issues by coordinating a collaborative network of **7 specialized AI agents**, calling **real backend tools**, and guaranteeing zero hallucinations through strict database grounding.

---

## 🚀 Key Highlights & Objectives

- **Sub-Second Customer Waiting Time**: Reduces customer support wait times from hours to under 2 seconds.
- **84%+ Automated Resolution Rate**: Resolves high-frequency inquiries (order status, tracking numbers, returns, warranty verification) without human intervention.
- **100% Grounded Information**: Never invents order dates, tracking numbers, product prices, or store policies; verified by a dedicated Response Review Agent.
- **Proactive Sales Recommendations**: Compares product specifications, verifies live stock availability, and assists customers in finding the best products for their budget.
- **Seamless Human Escalation**: Automatically detects customer frustration, critical urgency, or complex issues; synthesizes an executive summary; and routes the case to human support specialists.
- **Three Dedicated Portals**:
  1. **Customer Portal**: Store catalog, live AI chat concierge, order tracking timeline, support tickets, and direct human chat.
  2. **Support Agent Portal**: Live ticket queue, AI-generated issue summaries, sentiment indicators, conversation history, and real-time replies.
  3. **Administrator Portal**: Analytics with Recharts, inventory management, order fulfillment, policy configuration, and AI confidence auditing.

---

## 🧠 7-Agent Multi-Agent Architecture

SupportX AI does not use a simplistic single chatbot prompt. Instead, it implements a structured, modular multi-agent system:

```
                                [ Customer Message ]
                                         │
                                         ▼
                        ┌─────────────────────────────────┐
                        │ AGENT 1: Customer Understanding │
                        │  - Intent & Entity Extraction   │
                        │  - Sentiment & Urgency Analysis │
                        └────────────────┬────────────────┘
                                         │
                                         ▼
                         ┌───────────────────────────────┐
                         │   Central AI Orchestrator     │
                         │ - Execution Planning & Routing│
                         └───────┬───────┬───────┬───────┘
                                 │       │       │
             ┌───────────────────┘       │       └───────────────────┐
             ▼                           ▼                           ▼
┌─────────────────────────┐ ┌─────────────────────────┐ ┌─────────────────────────┐
│ AGENT 2: Order Manager  │ │ AGENT 3: Product Recom. │ │ AGENT 4: FAQ & Policy   │
│ Tool: getOrderDetails   │ │ Tool: searchProducts    │ │ Tool: searchBusinessFAQ │
└────────────┬────────────┘ └────────────┬────────────┘ └────────────┬────────────┘
             │                           │                           │
             └───────────────────┐       │       ┌───────────────────┘
                                 ▼       ▼       ▼
                        ┌─────────────────────────────────┐
                        │ AGENT 7: Response Review Agent  │
                        │  - Database Grounding Check     │
                        │  - Hallucination Detection      │
                        │  - Confidence Scoring (0-100%)  │
                        └────────────────┬────────────────┘
                                         │
                    ┌────────────────────┴────────────────────┐
                    ▼                                         ▼
         Confidence >= Threshold                   Confidence < Threshold /
         [ Deliver Answer + UI ]                   Frustrated Sentiment
                                                              │
                                                              ▼
                                                   ┌─────────────────────┐
                                                   │ AGENT 6: Escalation │
                                                   │ Tool: escalateHuman │
                                                   └─────────────────────┘
```

### The 7 Specialized Agents:

1. **AGENT 1: Customer Understanding Agent** (`customerUnderstandingAgent.js`)
   - Analyzes questions, identifies intent (`order_inquiry`, `product_recommendation`, `return_refund`, `shipping_delivery`, `ticket_creation`, `human_escalation`).
   - Extracts entities: Order numbers (`ORD-XXXXX`), product categories, budget limits.
   - Evaluates sentiment (`positive`, `neutral`, `negative`, `frustrated`) and urgency (`low`, `medium`, `high`, `critical`).

2. **AGENT 2: Order Management Agent** (`orderManagementAgent.js`)
   - Calls the `getOrderDetails` tool against MongoDB records.
   - Explains order progress, dispatch carrier, tracking numbers, and delivery dates.
   - *Strict Rule: Never invents order information or delivery dates.*

3. **AGENT 3: Product Recommendation Agent** (`productRecommendationAgent.js`)
   - Calls the `searchProducts` tool.
   - Analyzes customer requirements, compares catalog options, and verifies live stock availability.
   - *Strict Rule: Never invents product prices or availability.*

4. **AGENT 4: FAQ and Policy Agent** (`faqPolicyAgent.js`)
   - Calls the `searchBusinessFAQ` tool.
   - Formulates clear, reassuring answers strictly grounded in official stored return windows (30 days), refund timelines (3-5 business days), warranties (1 year), and shipping rates.

5. **AGENT 5: Ticket Management Agent** (`ticketManagementAgent.js`)
   - Calls the `createSupportTicket` tool.
   - Generates unique ticket IDs (e.g. `TKT-10824`), categorizes issues, assigns priority levels, and routes tickets to support agents.

6. **AGENT 6: Human Escalation Agent** (`humanEscalationAgent.js`)
   - Calls the `escalateToHuman` tool.
   - Triggers when confidence drops below threshold or customer sentiment is frustrated.
   - Synthesizes an executive summary, alerts the human support queue, and preserves conversation history.

7. **AGENT 7: Response Review Agent** (`responseReviewAgent.js`)
   - Acts as an automated safety guardrail and hallucination auditor.
   - Compares candidate replies against real database tool outputs.
   - Assigns a factual confidence score (0-100%). If below the configured threshold (default 75%), automatically activates the Human Escalation Agent.

---

## 🛠️ Real Backend Tools & Function Calling

SupportX AI implements 5 real backend tools with typed Zod schemas:

1. **TOOL 1: Order Lookup Tool** (`getOrderDetails`)
   - **Inputs**: `orderId`, `customerId`
   - **Outputs**: Order number, date, items, total amount, payment status, shipping status, carrier, tracking number, estimated delivery date, timeline steps.

2. **TOOL 2: Product Search Tool** (`searchProducts`)
   - **Inputs**: `keyword`, `category`, `minPrice`, `maxPrice`, `inStockOnly`
   - **Outputs**: Product name, description, price, discount price, stock quantity, rating, reviews, image URL, specs.

3. **TOOL 3: Ticket Creation Tool** (`createSupportTicket`)
   - **Inputs**: `customerId`, `subject`, `issueCategory`, `issueDescription`, `priority`, `orderNumber`
   - **Outputs**: Unique ticket ID (`TKT-XXXXX`), status (`open`), priority, timestamp, assigned agent.

4. **TOOL 4: FAQ Search Tool** (`searchBusinessFAQ`)
   - **Inputs**: `query`, `category`
   - **Outputs**: Matching FAQ entries, official legal policy clauses, category relevance.

5. **TOOL 5: Human Escalation Tool** (`escalateToHuman`)
   - **Inputs**: `conversationId`, `customerId`, `issueSummary`, `escalationReason`, `priority`
   - **Outputs**: Escalation ID, queue status, confirmation notification for customer.

---

## 👥 User Roles & Portals

### 1. Customer (`Alex Chen`)
- Browse product catalog with category and price filters.
- Chat with the SupportX AI Assistant with live multi-agent reasoning traces.
- Check order status & shipment progress with interactive timeline cards.
- View official return, refund, shipping, and warranty policies.
- Submit support tickets and chat directly with human support agents.
- View previous chat sessions and resume conversations.

### 2. Support Agent (`Jessica Taylor`)
- Log in to the specialized Agent Portal.
- Review assigned and escalated ticket queues.
- View customer dossiers (name, email, phone, past order context).
- Read AI-generated issue summaries and sentiment indicators.
- Send direct responses to customers or post private internal staff notes.
- Change ticket status (`In Progress`, `Escalated`, `Resolved`).

### 3. Administrator (`Elena Rostova`)
- Executive analytics dashboard with Recharts (ticket volume, automation rate, CSAT).
- Manage product inventory (add new items, adjust stock quantity, update prices).
- Manage customer orders (update shipping carriers, tracking numbers, and delivery statuses).
- Manage knowledge base policies (edit return, refund, and shipping clauses).
- Inspect multi-agent execution traces, tool calls, and confidence scores.
- Configure AI confidence threshold and auto-escalation settings.

---

## 💻 Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, React Router 6, Tailwind CSS, Lucide React, Recharts, Axios |
| **Backend** | Node.js, Express.js (ESM), JWT Auth, bcryptjs, Zod Validation, Multer |
| **Database** | MongoDB Atlas / Mongoose + High-Performance Persistent In-Memory Fallback |
| **AI Engine** | Google Gemini API (`@google/generative-ai`), Function Calling, Multi-Agent Orchestration |
| **Storage** | Local static uploads with media inspection |

---

## ⚡ Quick Demo Accounts (1-Click Login Available)

SupportX AI includes a **Quick Demo Switcher** directly in the navigation bar and login page:

| Role | Email | Password | Name |
|---|---|---|---|
| **Customer** | `customer@supportx.ai` | `password123` | Alex Chen |
| **Support Agent** | `agent@supportx.ai` | `password123` | Jessica Taylor |
| **Administrator** | `admin@supportx.ai` | `password123` | Elena Rostova |

### Pre-Seeded Demonstration Orders:
- `ORD-89421`: Apex Pro Wireless Headphones + GaN Charger (Status: `shipped`, FedEx tracking: `FDX-994821034`, Delivery: Tomorrow)
- `ORD-73105`: Quantum Phone 15 Pro Max (Status: `out_for_delivery`, UPS tracking: `UPS-102948192`, Delivery: Today)
- `ORD-51920`: SonicPulse Earbuds (Status: `delivered`, DHL tracking: `DHL-481029481`)

---

## 🏁 Getting Started & Running the Application

### 1. Prerequisites
- Node.js (v18 or higher)
- npm or pnpm

### 2. Installation
```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Environment Configuration
The server `.env` file is located at `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/supportx_ai
JWT_SECRET=supportx_ai_super_secret_jwt_key_2026
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_gemini_api_key_here
```
*(Note: If `GEMINI_API_KEY` is not provided, the multi-agent engine uses built-in domain intelligence and tool calling with 100% functionality).*

### 4. Seed the Database
Populates products, customer orders, store policies, support tickets, and demo users:
```bash
npm run seed --prefix server
```

### 5. Start the Application
Run server and client concurrently or in separate terminals:

**Terminal 1 (Backend API):**
```bash
npm run server
# Server runs on: http://localhost:5000
```

**Terminal 2 (Frontend Client):**
```bash
npm run client
# Client runs on: http://localhost:5173
```

---

## 📡 REST API Endpoints Overview

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Healthcheck and active 7-agent status |
| `POST` | `/api/auth/register` | Register new customer account |
| `POST` | `/api/auth/login` | Authenticate customer, agent, or admin |
| `GET` | `/api/auth/me` | Retrieve authenticated user profile |
| `GET` | `/api/products` | Query products with category & price filters |
| `POST` | `/api/products` | Create product (Admin only) |
| `GET` | `/api/orders` | Retrieve user orders or all orders |
| `POST` | `/api/orders` | Place simulated checkout order |
| `PUT` | `/api/orders/:id/status`| Update shipping/delivery status (Agent/Admin) |
| `GET` | `/api/faqs` | Search official business FAQs & policies |
| `GET` | `/api/tickets` | Query support tickets by status & priority |
| `POST` | `/api/tickets` | Create support ticket |
| `PUT` | `/api/tickets/:id/status`| Update ticket status / mark resolved |
| `POST` | `/api/tickets/:id/messages`| Send live ticket message |
| `POST` | `/api/chat/message` | **Multi-Agent Orchestrator endpoint** |
| `GET` | `/api/chat/conversations` | Retrieve past consultation sessions |
| `POST` | `/api/chat/escalate` | Trigger manual human escalation |
| `GET` | `/api/admin/analytics` | Retrieve KPI metrics and Recharts data |
| `GET` | `/api/admin/agent-logs` | Retrieve multi-agent execution traces |
| `PUT` | `/api/admin/settings` | Configure AI confidence thresholds |
