import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Ticket, 
  PlusCircle, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Send, 
  User, 
  X,
  MessageSquare
} from 'lucide-react';

const TicketsPage = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  // New Ticket Form State
  const [formData, setFormData] = useState({
    subject: '',
    category: 'order_issue',
    priority: 'medium',
    orderNumber: '',
    description: ''
  });

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await api.get('/tickets');
      if (res.data.success) {
        setTickets(res.data.tickets);
        if (res.data.tickets.length > 0 && !selectedTicket) {
          setSelectedTicket(res.data.tickets[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!formData.subject || !formData.description) return;

    try {
      const res = await api.post('/tickets', formData);
      if (res.data.success) {
        setShowCreateModal(false);
        setFormData({
          subject: '',
          category: 'order_issue',
          priority: 'medium',
          orderNumber: '',
          description: ''
        });
        fetchTickets();
      }
    } catch (err) {
      console.error('Error creating ticket:', err);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedTicket) return;

    setSendingReply(true);
    try {
      const res = await api.post(`/tickets/${selectedTicket._id}/messages`, {
        text: replyText
      });

      if (res.data.success) {
        setSelectedTicket(res.data.ticket);
        setReplyText('');
        fetchTickets();
      }
    } catch (err) {
      console.error('Error sending reply:', err);
    } finally {
      setSendingReply(false);
    }
  };

  const getPriorityBadge = (p) => {
    switch (p) {
      case 'critical': return 'bg-rose-950 text-rose-400 border-rose-800';
      case 'high': return 'bg-amber-950 text-amber-400 border-amber-800';
      case 'low': return 'bg-slate-800 text-slate-300 border-slate-700';
      default: return 'bg-blue-950 text-blue-400 border-blue-800';
    }
  };

  const getStatusBadge = (s) => {
    switch (s) {
      case 'resolved': return 'bg-emerald-950 text-emerald-400 border-emerald-800';
      case 'escalated': return 'bg-purple-950 text-purple-400 border-purple-800';
      case 'in_progress': return 'bg-indigo-950 text-indigo-400 border-indigo-800';
      default: return 'bg-amber-950 text-amber-400 border-amber-800';
    }
  };

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Ticket className="w-4 h-4" />
              <span>Customer Support Desk</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">Support Tickets</h1>
            <p className="text-xs text-slate-400 mt-1">
              Create and manage support inquiries with human agents & automated escalations.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 flex items-center space-x-1.5 transition self-start sm:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Ticket</span>
          </button>
        </div>

        {/* Master-Detail Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Tickets Column */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 px-1">
              Your Tickets ({tickets.length})
            </h3>

            {loading ? (
              <div className="py-10 text-center space-y-2">
                <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-xs text-slate-500">Loading tickets...</p>
              </div>
            ) : tickets.length === 0 ? (
              <p className="text-xs text-slate-500 italic p-3">No tickets found.</p>
            ) : (
              <div className="space-y-2">
                {tickets.map((t) => (
                  <div
                    key={t._id}
                    onClick={() => setSelectedTicket(t)}
                    className={`p-3.5 rounded-xl border text-xs cursor-pointer transition space-y-2 ${
                      selectedTicket?._id === t._id
                        ? 'bg-slate-800/90 border-emerald-500/80 shadow-md'
                        : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-emerald-400">{t.ticketId}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${getStatusBadge(t.status)}`}>
                        {t.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h4 className="font-semibold text-white line-clamp-1">{t.subject}</h4>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-semibold border ${getPriorityBadge(t.priority)}`}>
                        {t.priority}
                      </span>
                      <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Ticket Details & Chat Column */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-6">
            {selectedTicket ? (
              <>
                {/* Ticket Summary Header */}
                <div className="space-y-3 pb-4 border-b border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-lg font-bold text-white font-mono">{selectedTicket.ticketId}</span>
                        <span className={`px-2.5 py-0.5 rounded text-xs font-bold border uppercase ${getStatusBadge(selectedTicket.status)}`}>
                          {selectedTicket.status.replace(/_/g, ' ')}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold border uppercase ${getPriorityBadge(selectedTicket.priority)}`}>
                          {selectedTicket.priority} Priority
                        </span>
                      </div>
                      <h2 className="text-base font-extrabold text-white mt-1">{selectedTicket.subject}</h2>
                    </div>

                    <div className="text-right text-xs text-slate-400">
                      <p>Category: <strong className="text-white capitalize">{selectedTicket.category.replace(/_/g, ' ')}</strong></p>
                      {selectedTicket.orderNumber && (
                        <p>Order: <strong className="text-indigo-400">{selectedTicket.orderNumber}</strong></p>
                      )}
                    </div>
                  </div>

                  {/* AI Summary Banner */}
                  {selectedTicket.aiSummary && (
                    <div className="bg-indigo-950/50 border border-indigo-800/60 rounded-xl p-3 text-xs text-indigo-200">
                      <strong className="text-indigo-400 block font-semibold mb-0.5">🤖 AI Issue Summary:</strong>
                      {selectedTicket.aiSummary}
                    </div>
                  )}
                </div>

                {/* Messages Feed */}
                <div className="flex-1 overflow-y-auto space-y-3 max-h-96 pr-2">
                  {(selectedTicket.messages || []).map((m, i) => (
                    <div
                      key={i}
                      className={`flex flex-col ${m.sender === 'customer' ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center space-x-1.5 text-[11px] text-slate-400 mb-0.5 px-1">
                        <span className="font-semibold text-slate-300">
                          {m.sender === 'customer' ? 'You' : m.senderName || 'Support Agent'}
                        </span>
                        <span>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div
                        className={`max-w-[85%] rounded-2xl p-3 text-xs ${
                          m.sender === 'customer'
                            ? 'bg-emerald-600 text-white rounded-br-none'
                            : m.sender === 'system'
                            ? 'bg-slate-950 border border-slate-800 text-slate-300 italic'
                            : 'bg-slate-800 text-slate-100 border border-slate-700/80 rounded-bl-none'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{m.text}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Reply Form */}
                <form onSubmit={handleSendReply} className="pt-4 border-t border-slate-800 flex items-center space-x-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a message to the support agent..."
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    disabled={sendingReply || !replyText.trim()}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold disabled:opacity-50 transition flex items-center space-x-1"
                  >
                    <span>Reply</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </>
            ) : (
              <div className="py-20 text-center space-y-2 text-slate-500">
                <Ticket className="w-10 h-10 mx-auto text-slate-700" />
                <p className="text-xs">Select a ticket from the left column to view conversation details.</p>
              </div>
            )}
          </div>

        </div>

        {/* Create Ticket Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="font-bold text-base text-white flex items-center space-x-2">
                  <Ticket className="w-5 h-5 text-emerald-400" />
                  <span>Create Support Ticket</span>
                </h3>
                <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateTicket} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Issue Subject</label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="e.g. Broken headphone cable on arrival"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1 font-medium">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="order_issue">Order Issue</option>
                      <option value="return_refund">Return or Refund</option>
                      <option value="shipping_delay">Shipping Delay</option>
                      <option value="damaged_item">Damaged Item</option>
                      <option value="payment_failure">Payment Failure</option>
                      <option value="product_inquiry">Product Question</option>
                      <option value="technical">Technical Support</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1 font-medium">Priority</label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Order Number (Optional)</label>
                  <input
                    type="text"
                    value={formData.orderNumber}
                    onChange={(e) => setFormData({ ...formData, orderNumber: e.target.value })}
                    placeholder="e.g. ORD-89421"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">Detailed Description</label>
                  <textarea
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Explain the problem in detail..."
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="pt-2 flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition shadow-md"
                  >
                    Submit Ticket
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

export default TicketsPage;
