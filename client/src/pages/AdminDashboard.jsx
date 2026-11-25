import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, CartesianGrid 
} from 'recharts';
import { 
  ShieldCheck, 
  TrendingUp, 
  Users, 
  Package, 
  Ticket, 
  Bot, 
  Settings, 
  Sliders, 
  Plus, 
  Edit, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  Sparkles,
  ShoppingBag,
  Database,
  RefreshCw,
  ExternalLink,
  Copy
} from 'lucide-react';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('analytics'); // analytics, products, orders, faqs, logs, settings
  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [agentLogs, setAgentLogs] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  // Supabase Integration State
  const [supabaseStatus, setSupabaseStatus] = useState(null);
  const [supabaseConfig, setSupabaseConfig] = useState({
    supabaseUrl: '',
    supabaseAnonKey: '',
    supabaseServiceRoleKey: ''
  });
  const [testingSupabase, setTestingSupabase] = useState(false);
  const [syncingSupabase, setSyncingSupabase] = useState(false);
  const [supabaseNotice, setSupabaseNotice] = useState(null);

  // New Product Modal State
  const [showProductModal, setShowProductModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Audio',
    description: '',
    price: 99.99,
    discountPrice: 89.99,
    stockQuantity: 50
  });

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

  useEffect(() => {
    fetchInitialData();
  }, [activeTab]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'analytics') {
        const res = await api.get('/admin/analytics');
        if (res.data.success) setAnalytics(res.data);
      } else if (activeTab === 'products') {
        const res = await api.get('/products');
        if (res.data.success) setProducts(res.data.products);
      } else if (activeTab === 'orders') {
        const res = await api.get('/orders');
        if (res.data.success) setOrders(res.data.orders);
      } else if (activeTab === 'faqs') {
        const res = await api.get('/faqs');
        if (res.data.success) setFaqs(res.data.faqs);
      } else if (activeTab === 'logs') {
        const res = await api.get('/admin/agent-logs');
        if (res.data.success) setAgentLogs(res.data.logs);
      } else if (activeTab === 'settings') {
        const res = await api.get('/admin/settings');
        if (res.data.success) setSettings(res.data.settings);
      } else if (activeTab === 'supabase') {
        await fetchSupabaseStatus();
      }
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSupabaseStatus = async () => {
    try {
      const res = await api.get('/supabase/status');
      if (res.data) {
        setSupabaseStatus(res.data);
        if (res.data.url) {
          setSupabaseConfig(prev => ({ ...prev, supabaseUrl: res.data.url }));
        }
      }
    } catch (err) {
      console.error('Error fetching Supabase status:', err);
    }
  };

  const handleTestSupabase = async () => {
    setTestingSupabase(true);
    setSupabaseNotice(null);
    try {
      const res = await api.post('/supabase/test', {
        supabaseUrl: supabaseConfig.supabaseUrl,
        supabaseKey: supabaseConfig.supabaseServiceRoleKey || supabaseConfig.supabaseAnonKey
      });
      setSupabaseNotice({
        type: res.data.connected ? 'success' : 'error',
        message: res.data.message
      });
      fetchSupabaseStatus();
    } catch (err) {
      setSupabaseNotice({
        type: 'error',
        message: err.response?.data?.message || err.message
      });
    } finally {
      setTestingSupabase(false);
    }
  };

  const handleSaveSupabaseConfig = async (e) => {
    e.preventDefault();
    setTestingSupabase(true);
    setSupabaseNotice(null);
    try {
      const res = await api.post('/supabase/config', supabaseConfig);
      if (res.data.success) {
        setSupabaseNotice({
          type: 'success',
          message: 'Supabase configuration saved and updated successfully!'
        });
        await fetchSupabaseStatus();
      }
    } catch (err) {
      setSupabaseNotice({
        type: 'error',
        message: err.response?.data?.message || err.message
      });
    } finally {
      setTestingSupabase(false);
    }
  };

  const handleSyncSupabase = async () => {
    setSyncingSupabase(true);
    setSupabaseNotice(null);
    try {
      const res = await api.post('/supabase/sync');
      if (res.data.success) {
        setSupabaseNotice({
          type: 'success',
          message: `Synced ${res.data.data.products} products, ${res.data.data.orders} orders, ${res.data.data.faqs} FAQs, and ${res.data.data.tickets} tickets to Supabase!`
        });
      } else {
        setSupabaseNotice({
          type: 'error',
          message: `Partial sync: ${res.data.data.errors?.join(', ') || 'Unknown sync error'}`
        });
      }
    } catch (err) {
      setSupabaseNotice({
        type: 'error',
        message: err.response?.data?.message || err.message
      });
    } finally {
      setSyncingSupabase(false);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/products', newProduct);
      if (res.data.success) {
        setShowProductModal(false);
        setNewProduct({
          name: '',
          category: 'Audio',
          description: '',
          price: 99.99,
          discountPrice: 89.99,
          stockQuantity: 50
        });
        fetchInitialData();
      }
    } catch (err) {
      console.error('Create product error:', err);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/admin/settings', settings);
      if (res.data.success) {
        alert('Support settings updated successfully!');
      }
    } catch (err) {
      console.error('Save settings error:', err);
    }
  };

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center space-x-2 text-purple-400 text-xs font-bold uppercase tracking-wider mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Executive Command Center</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">SupportX AI Platform Admin</h1>
            <p className="text-xs text-slate-400 mt-1">
              Control products, orders, multi-agent AI performance, policies, and system thresholds.
            </p>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center space-x-1.5 bg-slate-900 p-1.5 rounded-xl border border-slate-800 overflow-x-auto">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'analytics' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Analytics
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'products' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Products
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'orders' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Orders
            </button>
            <button
              onClick={() => setActiveTab('faqs')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'faqs' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Policies & FAQs
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'logs' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              AI Logs
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'settings' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Settings
            </button>
            <button
              onClick={() => setActiveTab('supabase')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
                activeTab === 'supabase' ? 'bg-emerald-600 text-white shadow-sm' : 'text-emerald-400 hover:text-white'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Supabase Cloud</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Analytics */}
        {activeTab === 'analytics' && analytics && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <p className="text-xs text-slate-400 uppercase font-semibold">Total Support Tickets</p>
                <h3 className="text-2xl font-extrabold text-white mt-1">{analytics.stats.totalTickets}</h3>
                <p className="text-[11px] text-emerald-400 mt-1">{analytics.stats.resolutionRate}% Resolved</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <p className="text-xs text-slate-400 uppercase font-semibold">AI Automation Rate</p>
                <h3 className="text-2xl font-extrabold text-indigo-400 mt-1">{analytics.stats.automatedRate}%</h3>
                <p className="text-[11px] text-slate-400 mt-1">Zero human intervention needed</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <p className="text-xs text-slate-400 uppercase font-semibold">Avg Response Latency</p>
                <h3 className="text-2xl font-extrabold text-emerald-400 mt-1">{analytics.stats.avgResponseTime}</h3>
                <p className="text-[11px] text-emerald-400 mt-1">Sub-second AI pipeline</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <p className="text-xs text-slate-400 uppercase font-semibold">Customer CSAT</p>
                <h3 className="text-2xl font-extrabold text-amber-400 mt-1">{analytics.stats.avgCsat} ★</h3>
                <p className="text-[11px] text-slate-400 mt-1">Based on resolved tickets</p>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Daily Volume Trend */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <h3 className="font-bold text-sm text-white">Weekly Inquiries: Automated vs Escalated</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics.charts.dailyVolume}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="day" stroke="#64748b" textAnchor="end" fontSize={11} />
                      <YAxis stroke="#64748b" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
                      <Area type="monotone" dataKey="automated" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} name="AI Handled" />
                      <Area type="monotone" dataKey="escalated" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.3} name="Human Escalated" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Tickets by Category */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <h3 className="font-bold text-sm text-white">Tickets Distribution by Category</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.charts.ticketsByCategory}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="category" stroke="#64748b" fontSize={10} angle={-15} textAnchor="end" />
                      <YAxis stroke="#64748b" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
                      <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Ticket Count" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Tab 2: Products Management */}
        {activeTab === 'products' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-base text-white">Inventory & Catalog Management</h3>
              <button
                onClick={() => setShowProductModal(true)}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3">Product Name</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Stock Quantity</th>
                    <th className="p-3">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {products.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-800/50">
                      <td className="p-3 font-semibold text-white">{p.name}</td>
                      <td className="p-3">{p.category}</td>
                      <td className="p-3 font-mono text-emerald-400">${p.price.toFixed(2)}</td>
                      <td className="p-3 font-mono">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.stockQuantity > 0 ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'}`}>
                          {p.stockQuantity} units
                        </span>
                      </td>
                      <td className="p-3 text-amber-400">{p.rating} ★</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Orders Management */}
        {activeTab === 'orders' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-base text-white pb-3 border-b border-slate-800">Customer Orders Overview</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3">Order Number</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Total Amount</th>
                    <th className="p-3">Carrier & Tracking</th>
                    <th className="p-3">Order Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {orders.map((o) => (
                    <tr key={o._id} className="hover:bg-slate-800/50">
                      <td className="p-3 font-mono font-bold text-white">{o.orderNumber}</td>
                      <td className="p-3">{new Date(o.createdAt).toLocaleDateString()}</td>
                      <td className="p-3 font-mono font-bold text-emerald-400">${Number(o.totalAmount).toFixed(2)}</td>
                      <td className="p-3 font-mono text-indigo-300">{o.carrier || 'FedEx'} • {o.trackingNumber || 'Pending'}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-800 text-slate-200">
                          {o.orderStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: FAQs & Policies Management */}
        {activeTab === 'faqs' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-base text-white pb-3 border-b border-slate-800">Store Knowledge Base & Policies</h3>
            <div className="space-y-3">
              {faqs.map((f) => (
                <div key={f._id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">{f.question}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-indigo-950 text-indigo-300">
                      {f.category}
                    </span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{f.answer}</p>
                  {f.officialPolicy && (
                    <p className="text-[11px] text-slate-500 italic border-l-2 border-indigo-500 pl-2">
                      Legal Clause: {f.officialPolicy}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: AI Execution Logs */}
        {activeTab === 'logs' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-base text-white pb-3 border-b border-slate-800">
              Multi-Agent Orchestration Logs & Confidence Scores
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3">Agent Name</th>
                    <th className="p-3">Goal</th>
                    <th className="p-3">Tool Invoked</th>
                    <th className="p-3">Factual Confidence</th>
                    <th className="p-3">Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {agentLogs.map((log) => (
                    <tr key={log._id} className="hover:bg-slate-800/50">
                      <td className="p-3 font-bold text-white">{log.agentName}</td>
                      <td className="p-3 max-w-xs truncate text-slate-400">{log.goal}</td>
                      <td className="p-3 font-mono text-amber-300">{log.toolName || 'none'}</td>
                      <td className="p-3 font-mono font-bold text-emerald-400">
                        {Math.round((log.confidence || 0.95) * 100)}%
                      </td>
                      <td className="p-3 font-mono text-slate-400">{log.durationMs}ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 6: Support Settings */}
        {activeTab === 'settings' && settings && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 max-w-2xl">
            <h3 className="font-bold text-base text-white pb-3 border-b border-slate-800 flex items-center space-x-2">
              <Sliders className="w-5 h-5 text-purple-400" />
              <span>Multi-Agent Engine Configuration</span>
            </h3>

            <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">
                  AI Confidence Threshold (Escalate if below this %):
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="range"
                    min="50"
                    max="95"
                    value={settings.confidenceThreshold}
                    onChange={(e) => setSettings({ ...settings, confidenceThreshold: Number(e.target.value) })}
                    className="flex-1 accent-purple-600"
                  />
                  <span className="font-mono font-bold text-white text-sm">{settings.confidenceThreshold}%</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  If the Response Review Agent rates confidence below {settings.confidenceThreshold}%, it triggers human escalation.
                </p>
              </div>

              <div className="pt-2">
                <label className="flex items-center space-x-2 text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={settings.autoEscalateAngry}
                    onChange={(e) => setSettings({ ...settings, autoEscalateAngry: e.target.checked })}
                    className="rounded bg-slate-800 border-slate-700 text-purple-600 focus:ring-0"
                  />
                  <span className="font-semibold">Auto-Escalate on Frustrated / Critical Urgency</span>
                </label>
              </div>

              <div className="pt-2">
                <label className="block text-slate-400 mb-1 font-semibold">Support Contact Email</label>
                <input
                  type="email"
                  value={settings.supportEmail || ''}
                  onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold transition shadow-md"
              >
                Save Settings
              </button>
            </form>
          </div>
        )}

        {/* Tab 7: Supabase Cloud Database & Storage */}
        {activeTab === 'supabase' && (
          <div className="space-y-6">
            {/* Supabase Notice Banner */}
            {supabaseNotice && (
              <div className={`p-4 rounded-xl border flex items-center justify-between text-xs font-medium ${
                supabaseNotice.type === 'success' 
                  ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300' 
                  : 'bg-rose-950/40 border-rose-800 text-rose-300'
              }`}>
                <div className="flex items-center space-x-2">
                  {supabaseNotice.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-rose-400" />}
                  <span>{supabaseNotice.message}</span>
                </div>
                <button onClick={() => setSupabaseNotice(null)} className="opacity-60 hover:opacity-100">✕</button>
              </div>
            )}

            {/* Header & Status Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-inner">
                  <Database className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center space-x-2.5">
                    <h3 className="font-bold text-lg text-white">Supabase Cloud Database & Storage Engine</h3>
                    {supabaseStatus?.connected ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-1.5"></span>
                        Connected
                      </span>
                    ) : supabaseStatus?.configured ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        Configured
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                        Awaiting Setup
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Connect SupportX AI with Supabase PostgreSQL for real-time customer data, order syncing, and multi-agent logging.
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={fetchSupabaseStatus}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-semibold text-slate-300 flex items-center space-x-1.5 transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh</span>
                </button>
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition shadow-sm"
                >
                  <span>Open Supabase</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Two-Column Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Credentials Configuration */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <h4 className="font-bold text-sm text-white flex items-center space-x-2">
                  <Sliders className="w-4 h-4 text-emerald-400" />
                  <span>Connection Credentials</span>
                </h4>
                <p className="text-xs text-slate-400">
                  Enter your Supabase project credentials. These are securely saved to <code className="text-emerald-400">server/.env</code>.
                </p>

                <form onSubmit={handleSaveSupabaseConfig} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Supabase Project URL</label>
                    <input
                      type="url"
                      placeholder="https://xyzcompany.supabase.co"
                      value={supabaseConfig.supabaseUrl}
                      onChange={(e) => setSupabaseConfig({ ...supabaseConfig, supabaseUrl: e.target.value })}
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white font-mono text-xs focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Anon / Public API Key</label>
                    <input
                      type="password"
                      placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                      value={supabaseConfig.supabaseAnonKey}
                      onChange={(e) => setSupabaseConfig({ ...supabaseConfig, supabaseAnonKey: e.target.value })}
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white font-mono text-xs focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">
                      Service Role Key <span className="text-slate-500 font-normal">(Optional, for admin sync)</span>
                    </label>
                    <input
                      type="password"
                      placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                      value={supabaseConfig.supabaseServiceRoleKey}
                      onChange={(e) => setSupabaseConfig({ ...supabaseConfig, supabaseServiceRoleKey: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white font-mono text-xs focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center space-x-3 pt-2">
                    <button
                      type="button"
                      disabled={testingSupabase || !supabaseConfig.supabaseUrl}
                      onClick={handleTestSupabase}
                      className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 border border-slate-700 rounded-xl font-bold transition flex items-center justify-center space-x-1.5"
                    >
                      {testingSupabase ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
                      <span>Test Connection</span>
                    </button>
                    <button
                      type="submit"
                      disabled={testingSupabase}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl font-bold transition shadow-md"
                    >
                      Save Configuration
                    </button>
                  </div>
                </form>
              </div>

              {/* Data Sync & Schema Guide */}
              <div className="space-y-6">
                
                {/* 1-Click Sync Card */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                  <h4 className="font-bold text-sm text-white flex items-center space-x-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span>Synchronize SupportX Dataset</span>
                  </h4>
                  <p className="text-xs text-slate-400">
                    Push all local products, orders, FAQs, and support tickets directly into Supabase PostgreSQL tables in one click.
                  </p>
                  <button
                    type="button"
                    disabled={syncingSupabase}
                    onClick={handleSyncSupabase}
                    className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white rounded-xl font-bold transition shadow-lg flex items-center justify-center space-x-2 text-xs"
                  >
                    {syncingSupabase ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
                    <span>{syncingSupabase ? 'Synchronizing SupportX Dataset...' : 'Sync SupportX Data to Supabase'}</span>
                  </button>
                </div>

                {/* SQL Schema Instructions */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
                  <h4 className="font-bold text-sm text-white flex items-center space-x-2">
                    <Copy className="w-4 h-4 text-emerald-400" />
                    <span>SQL Schema Migration Script</span>
                  </h4>
                  <p className="text-xs text-slate-400">
                    Your project includes <code className="text-emerald-400 font-mono">supabase_schema.sql</code> with table DDLs, indexes, RLS policies, and initial seed statements.
                  </p>
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] font-mono text-slate-400">
                    1. Open Supabase Dashboard → SQL Editor<br/>
                    2. Paste the contents of <span className="text-emerald-300">supabase_schema.sql</span><br/>
                    3. Click "Run" to instantiate all 7 core tables & seed records!
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}
        {showProductModal && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
              <h3 className="font-bold text-base text-white">Add New Product</h3>
              <form onSubmit={handleCreateProduct} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Product Name</label>
                  <input
                    type="text"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Category</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white"
                  >
                    <option value="Audio">Audio</option>
                    <option value="Smartphones">Smartphones</option>
                    <option value="Laptops">Laptops</option>
                    <option value="Wearables">Wearables</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value), discountPrice: Number(e.target.value) })}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    value={newProduct.stockQuantity}
                    onChange={(e) => setNewProduct({ ...newProduct, stockQuantity: Number(e.target.value) })}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white"
                  />
                </div>
                <div className="flex space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowProductModal(false)}
                    className="flex-1 py-2 bg-slate-800 text-slate-300 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-purple-600 text-white font-bold rounded-xl"
                  >
                    Add Product
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;
