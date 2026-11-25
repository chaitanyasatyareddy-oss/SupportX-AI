import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  UserCheck, 
  Ticket, 
  MessageSquare, 
  AlertTriangle, 
  CheckCircle2, 
  Send, 
  User, 
  Clock, 
  Phone, 
  Mail, 
  ArrowRight,
  ShieldAlert,
  Search,
  Filter,
  RefreshCw,
  Sparkles
} from 'lucide-react';

const AgentDashboard = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterView, setFilterView] = useState('all'); // all, assigned, escalated
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { user } = useAuth();

  useEffect(() => {
    fetchTickets();
  }, [filterView]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterView === 'assigned') params.view = 'assigned';
      if (filterView === 'escalated') params.status = 'escalated';

      const res = await api.get('/tickets', { params });
      if (res.data.success) {
        setTickets(res.data.tickets);
        if (res.data.tickets.length > 0 && (!selectedTicket || !res.data.tickets.some(t => t._id === selectedTicket._id))) {
          setSelectedTicket(res.data.tickets[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching tickets for agent:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!selectedTicket) return;
    setStatusUpdating(true);
    try {
      const res = await api.put(`/tickets/${selectedTicket._id}/status`, {
        status: newStatus,
        resolutionNotes: newStatus === 'resolved' ? 'Resolved by support agent on call/chat.' : ''
      });

      if (res.data.success) {
        setSelectedTicket(res.data.ticket);
        fetchTickets();
      }
    } catch (err) {
      console.error('Error updating status:', err);
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedTicket) return;

    setSendingReply(true);
    try {
      const res = await api.post(`/tickets/${selectedTicket._id}/messages`, {
        text: replyText,
        isInternalNote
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

  const filteredTickets = tickets.filter(t => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      t.ticketId.toLowerCase().includes(q) ||
      t.subject.toLowerCase().includes(q) ||
      (t.customer?.name || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Agent Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
              <UserCheck className="w-4 h-4" />
              <span>Support Specialist Workspace</span>
            </div>
            <h1 className="text-2xl font-extrabold text-white">Agent Ticket Queue</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Logged in as <strong className="text-white">{user?.name}</strong> • {user?.department || 'Support Desk'}
            </p>
          </div>

          {/* Quick Filter Tabs */}
          <div className="flex items-center space-x-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setFilterView('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                filterView === 'all' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              All Open
            </button>
            <button
              onClick={() => setFilterView('assigned')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                filterView === 'assigned' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Assigned to Me
            </button>
            <button
              onClick={() => setFilterView('escalated')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center space-x-1 ${
                filterView === 'escalated' ? 'bg-rose-600 text-white shadow-sm' : 'text-rose-400 hover:text-rose-300'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Escalated Cases</span>
            </button>
          </div>
        </div>

        {/* Master-Detail Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px]">
          
          {/* Left: Ticket Queue (4 cols) */}
          <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col space-y-3">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ticket #, customer, subject..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto space-y-2 max-h-[600px]">
              {loading ? (
                <div className="py-12 text-center text-xs text-slate-500">Loading queue...</div>
              ) : filteredTickets.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">No tickets matching filter.</div>
              ) : (
                filteredTickets.map((t) => (
                  <div
                    key={t._id}
                    onClick={() => setSelectedTicket(t)}
                    className={`p-3 rounded-xl border text-xs cursor-pointer transition space-y-2 ${
                      selectedTicket?._id === t._id
                        ? 'bg-slate-800/90 border-emerald-500/80 shadow-md'
                        : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-emerald-400">{t.ticketId}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        t.status === 'escalated' 
                          ? 'bg-rose-950 text-rose-400 border border-rose-800' 
                          : t.status === 'resolved' 
                          ? 'bg-emerald-950 text-emerald-400' 
                          : 'bg-indigo-950 text-indigo-400'
                      }`}>
                        {t.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h4 className="font-bold text-white line-clamp-1">{t.subject}</h4>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>👤 {t.customer?.name || 'Customer'}</span>
                      <span className="font-mono text-amber-400 uppercase">{t.priority}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right: Selected Ticket Detail & Chat Stream (8 cols) */}
          <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-6">
            {selectedTicket ? (
              <>
                {/* Header with status controls */}
                <div className="space-y-4 pb-4 border-b border-slate-800">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xl font-mono font-extrabold text-white">{selectedTicket.ticketId}</span>
                        <span className="px-2.5 py-0.5 rounded text-xs font-bold uppercase bg-slate-800 text-slate-200 border border-slate-700">
                          {selectedTicket.category.replace(/_/g, ' ')}
                        </span>
                        {selectedTicket.orderNumber && (
                          <span className="px-2 py-0.5 rounded text-xs font-mono font-semibold bg-indigo-950 text-indigo-300 border border-indigo-800">
                            Order: {selectedTicket.orderNumber}
                          </span>
                        )}
                      </div>
                      <h2 className="text-base font-bold text-white mt-1">{selectedTicket.subject}</h2>
                    </div>

                    {/* Status Action Buttons */}
                    <div className="flex items-center space-x-2">
                      {selectedTicket.status !== 'in_progress' && (
                        <button
                          onClick={() => handleStatusChange('in_progress')}
                          disabled={statusUpdating}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
                        >
                          In Progress
                        </button>
                      )}
                      {selectedTicket.status !== 'escalated' && (
                        <button
                          onClick={() => handleStatusChange('escalated')}
                          disabled={statusUpdating}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition"
                        >
                          Escalate
                        </button>
                      )}
                      {selectedTicket.status !== 'resolved' && (
                        <button
                          onClick={() => handleStatusChange('resolved')}
                          disabled={statusUpdating}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center space-x-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark Resolved</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Customer Dossier & AI Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    {/* Customer Info */}
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs space-y-1">
                      <p className="text-[10px] uppercase font-bold text-slate-500">Customer Dossier</p>
                      <p className="font-semibold text-white">{selectedTicket.customer?.name || 'Customer'}</p>
                      <p className="text-slate-400 flex items-center space-x-1">
                        <Mail className="w-3 h-3 text-slate-500" />
                        <span>{selectedTicket.customer?.email || 'N/A'}</span>
                      </p>
                      <p className="text-slate-400 flex items-center space-x-1">
                        <Phone className="w-3 h-3 text-slate-500" />
                        <span>{selectedTicket.customer?.phone || '+1 (555) 0192'}</span>
                      </p>
                    </div>

                    {/* AI Summary */}
                    <div className="bg-indigo-950/40 p-3 rounded-xl border border-indigo-800/60 text-xs space-y-1">
                      <p className="text-[10px] uppercase font-bold text-indigo-400 flex items-center space-x-1">
                        <Sparkles className="w-3 h-3" />
                        <span>AI Executive Summary</span>
                      </p>
                      <p className="text-slate-300 leading-relaxed text-[11px]">
                        {selectedTicket.aiSummary || selectedTicket.description}
                      </p>
                      {selectedTicket.escalationReason && (
                        <p className="text-rose-400 text-[11px] font-semibold mt-1">
                          Escalation trigger: {selectedTicket.escalationReason}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Conversation Thread */}
                <div className="flex-1 overflow-y-auto space-y-3 max-h-80 pr-2">
                  {(selectedTicket.messages || []).map((m, i) => (
                    <div
                      key={i}
                      className={`flex flex-col ${m.sender === 'agent' ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center space-x-1.5 text-[10px] text-slate-400 mb-0.5 px-1">
                        <span className="font-semibold text-slate-300">
                          {m.sender === 'agent' ? (m.senderName || 'You (Agent)') : (m.senderName || 'Customer')}
                        </span>
                        <span>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        {m.isInternalNote && (
                          <span className="px-1 py-0.2 rounded bg-amber-950 text-amber-400 text-[9px] font-bold">
                            INTERNAL NOTE
                          </span>
                        )}
                      </div>
                      <div
                        className={`max-w-[85%] rounded-2xl p-3 text-xs ${
                          m.isInternalNote
                            ? 'bg-amber-950/60 border border-amber-800 text-amber-200'
                            : m.sender === 'agent'
                            ? 'bg-emerald-600 text-white rounded-br-none'
                            : m.sender === 'system'
                            ? 'bg-slate-950 border border-slate-800 text-slate-400 italic'
                            : 'bg-slate-800 text-slate-100 border border-slate-700 rounded-bl-none'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{m.text}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Agent Reply Input Box */}
                <form onSubmit={handleSendReply} className="pt-4 border-t border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center space-x-2 text-xs text-slate-400 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isInternalNote}
                        onChange={(e) => setIsInternalNote(e.target.checked)}
                        className="rounded bg-slate-800 border-slate-700 text-amber-600 focus:ring-0"
                      />
                      <span>Post as Internal Staff Note (Customer cannot see)</span>
                    </label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={isInternalNote ? 'Write internal note for other agents...' : 'Type response to customer...'}
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="submit"
                      disabled={sendingReply || !replyText.trim()}
                      className={`px-4 py-2.5 rounded-xl text-white text-xs font-bold disabled:opacity-50 transition flex items-center space-x-1 ${
                        isInternalNote ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500'
                      }`}
                    >
                      <span>Send</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="py-24 text-center space-y-2 text-slate-500">
                <Ticket className="w-10 h-10 mx-auto text-slate-700" />
                <p className="text-xs">Select a ticket from the queue to start supporting the customer.</p>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default AgentDashboard;
