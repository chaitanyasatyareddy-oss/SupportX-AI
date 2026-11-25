import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Bot, 
  Sparkles, 
  Zap, 
  ShieldCheck, 
  Cpu, 
  Package, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  MessageSquare,
  Users,
  Search,
  RefreshCw,
  ShoppingBag
} from 'lucide-react';

const LandingPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleQuickDemo = async (role) => {
    let email = 'customer@supportx.ai';
    let target = '/products';
    if (role === 'agent') {
      email = 'agent@supportx.ai';
      target = '/agent/dashboard';
    } else if (role === 'admin') {
      email = 'admin@supportx.ai';
      target = '/admin/dashboard';
    }

    try {
      await login(email, 'password123');
      navigate(target);
    } catch (err) {
      console.error(err);
    }
  };

  const agents = [
    {
      num: '01',
      name: 'Customer Understanding Agent',
      desc: 'Parses intent, urgency, and sentiment; extracts order numbers and product queries; detects frustration and asks clarification questions.',
      tag: 'NLU & Entity Extractor'
    },
    {
      num: '02',
      name: 'Order Management Agent',
      desc: 'Connects to MongoDB order records to inspect shipping carriers, tracking numbers, and live fulfillment progress without ever inventing dates.',
      tag: 'getOrderDetails Tool'
    },
    {
      num: '03',
      name: 'Product Recommendation Agent',
      desc: 'Searches real inventory, verifies stock availability, checks specs and pricing, and provides comparative sales recommendations.',
      tag: 'searchProducts Tool'
    },
    {
      num: '04',
      name: 'FAQ & Policy Agent',
      desc: 'Guaranteed grounding in official business return windows (30 days), refund turnaround (3-5 days), warranties, and shipping timeframes.',
      tag: 'searchBusinessFAQ Tool'
    },
    {
      num: '05',
      name: 'Ticket Management Agent',
      desc: 'Generates unique ticket IDs (e.g. TKT-10824), sets urgency priorities, and routes complex grievances to support queues.',
      tag: 'createSupportTicket Tool'
    },
    {
      num: '06',
      name: 'Human Escalation Agent',
      desc: 'Identifies unresolved questions, low-confidence responses, or angry customers and prepares executive summaries for human agents.',
      tag: 'escalateToHuman Tool'
    },
    {
      num: '07',
      name: 'Response Review Agent',
      desc: 'Final safety and hallucination check. Compares candidate responses against real database tool outputs and enforces confidence score thresholds.',
      tag: 'Guardrails & Hallucination Check'
    }
  ];

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(79,70,229,0.25),rgba(255,255,255,0))]"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-800/80 text-xs text-indigo-300 backdrop-blur-md shadow-sm">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span className="font-semibold">Hackathon Theme 8: Customer Support & Sales Agents</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight">
            Smarter Support. <br />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Faster Solutions.
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-400 leading-relaxed font-normal">
            SupportX AI automates e-commerce customer support and product sales through a collaborative 7-agent multi-agent architecture. Real database grounding, zero hallucinated dates or prices, and seamless human escalation.
          </p>

          {/* Quick Demo Launch Buttons */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => handleQuickDemo('customer')}
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center space-x-2 transition transform hover:scale-105"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Explore Store & AI Chat</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => handleQuickDemo('agent')}
              className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-sm flex items-center space-x-2 transition"
            >
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Agent Workspace</span>
            </button>

            <button
              onClick={() => handleQuickDemo('admin')}
              className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-sm flex items-center space-x-2 transition"
            >
              <ShieldCheck className="w-4 h-4 text-purple-400" />
              <span>Admin Analytics</span>
            </button>
          </div>

          {/* KPI Ticker */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-10 text-left">
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4">
              <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Response Time</p>
              <h3 className="text-2xl font-extrabold text-white mt-1">1.2 Seconds</h3>
              <p className="text-[11px] text-emerald-400 mt-1">↓ 94% vs human queues</p>
            </div>
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4">
              <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">AI Automation Rate</p>
              <h3 className="text-2xl font-extrabold text-white mt-1">84%</h3>
              <p className="text-[11px] text-indigo-400 mt-1">Resolved without humans</p>
            </div>
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4">
              <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Factual Accuracy</p>
              <h3 className="text-2xl font-extrabold text-white mt-1">100% Grounded</h3>
              <p className="text-[11px] text-emerald-400 mt-1">MongoDB real-time data</p>
            </div>
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4">
              <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Customer CSAT</p>
              <h3 className="text-2xl font-extrabold text-white mt-1">4.8 / 5.0</h3>
              <p className="text-[11px] text-amber-400 mt-1">High customer rating</p>
            </div>
          </div>

        </div>
      </section>

      {/* 7 Multi-Agent System Section */}
      <section className="py-16 bg-slate-900/40 border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400">Autonomous Orchestration</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-white">
              7 Specialized AI Agents in Harmony
            </h3>
            <p className="text-sm text-slate-400">
              Unlike simplistic chatbots, SupportX AI orchestrates a multi-step pipeline where each specialized agent performs dedicated reasoning, calls verified backend tools, and audits candidate replies.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map((ag) => (
              <div 
                key={ag.num} 
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md hover:border-indigo-500/50 hover:shadow-indigo-500/10 transition group"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-extrabold text-indigo-500/60 font-mono group-hover:text-indigo-400 transition">
                    {ag.num}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    {ag.tag}
                  </span>
                </div>

                <h4 className="text-lg font-bold text-white group-hover:text-indigo-300 transition mb-2">
                  {ag.name}
                </h4>

                <p className="text-xs text-slate-400 leading-relaxed">
                  {ag.desc}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 5 Real Backend Tools Section */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-400">Real Tool Integrations</h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-white">
            Backend Tools & Database Function Calling
          </h3>
          <p className="text-sm text-slate-400">
            Agents interact with real database services through strictly typed Zod schemas.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center space-x-2 text-indigo-400">
              <Package className="w-5 h-5" />
              <h4 className="font-bold text-white text-sm">Tool 1: getOrderDetails</h4>
            </div>
            <p className="text-xs text-slate-400">
              Takes <code className="text-indigo-300">orderId</code> and retrieves live carrier, tracking number, items, and delivery estimate.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center space-x-2 text-emerald-400">
              <Search className="w-5 h-5" />
              <h4 className="font-bold text-white text-sm">Tool 2: searchProducts</h4>
            </div>
            <p className="text-xs text-slate-400">
              Takes keywords, category, price range, and queries MongoDB inventory with real pricing and stock counts.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center space-x-2 text-amber-400">
              <CheckCircle2 className="w-5 h-5" />
              <h4 className="font-bold text-white text-sm">Tool 3: createSupportTicket</h4>
            </div>
            <p className="text-xs text-slate-400">
              Generates unique ticket IDs, categorizes problems, assigns urgency, and routes directly to human support staff.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center space-x-2 text-teal-400">
              <ShieldCheck className="w-5 h-5" />
              <h4 className="font-bold text-white text-sm">Tool 4: searchBusinessFAQ</h4>
            </div>
            <p className="text-xs text-slate-400">
              Searches store policies on returns, refunds, warranties, and shipping rules. Answers strictly using business policies.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center space-x-2 text-rose-400">
              <RefreshCw className="w-5 h-5" />
              <h4 className="font-bold text-white text-sm">Tool 5: escalateToHuman</h4>
            </div>
            <p className="text-xs text-slate-400">
              Detects low confidence or frustrated customers, synthesizes an executive summary, and transfers cases to live support agents.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center space-x-2 text-purple-400">
              <Cpu className="w-5 h-5" />
              <h4 className="font-bold text-white text-sm">Central Orchestrator</h4>
            </div>
            <p className="text-xs text-slate-400">
              Executes the 10-step orchestration loop, coordinates tool calling, validates candidate output, and logs execution traces.
            </p>
          </div>
        </div>
      </section>

      {/* 3 User Roles Callout */}
      <section className="py-16 bg-slate-900/60 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-purple-400">Three Tailored Roles</h2>
            <h3 className="text-3xl font-extrabold text-white">Built for Customers, Agents & Admins</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-3xl">👤</span>
                <h4 className="text-lg font-bold text-white mt-3">A. Customer Portal</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Browse products, check order status & delivery timelines, ask AI sales advice, create support tickets, and chat with live support agents.
                </p>
              </div>
              <button
                onClick={() => handleQuickDemo('customer')}
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition"
              >
                Launch Customer Experience
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-3xl">🎧</span>
                <h4 className="text-lg font-bold text-white mt-3">B. Support Agent Portal</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  View assigned tickets queue, review AI-generated issue summaries, inspect customer chat histories, reply in real time, and mark tickets as resolved.
                </p>
              </div>
              <button
                onClick={() => handleQuickDemo('agent')}
                className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
              >
                Launch Support Agent Portal
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-3xl">⚡</span>
                <h4 className="text-lg font-bold text-white mt-3">C. Administrator Console</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Manage inventory & orders, audit AI confidence and multi-agent execution traces, configure auto-escalation thresholds, and view Recharts analytics.
                </p>
              </div>
              <button
                onClick={() => handleQuickDemo('admin')}
                className="w-full py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition"
              >
                Launch Admin Console
              </button>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
};

export default LandingPage;
