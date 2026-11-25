import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { AgentActivityTimeline } from '../components/AgentActivityTimeline';
import { OrderStatusCard } from '../components/OrderStatusCard';
import { 
  Bot, 
  Send, 
  Sparkles, 
  User, 
  ShieldAlert, 
  CheckCircle2, 
  PlusCircle, 
  MessageSquare,
  HelpCircle,
  Package,
  Headphones
} from 'lucide-react';

const SupportChatPage = () => {
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [escalating, setEscalating] = useState(false);

  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);

  const quickPrompts = [
    'Where is my order ORD-89421?',
    'Recommend noise-cancelling headphones under $250',
    'What is your 30-day return policy?',
    'I want to speak with a human support agent'
  ];

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    // If incoming prompt from Products/Orders page
    if (location.state?.initialPrompt) {
      handleSend(location.state.initialPrompt);
      // clear location state so it doesn't trigger again
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    try {
      const res = await api.get('/chat/conversations');
      if (res.data.success && res.data.conversations.length > 0) {
        setConversations(res.data.conversations);
        if (!activeConversationId) {
          loadConversation(res.data.conversations[0].conversationId);
        }
      } else {
        // Init default welcome
        setMessages([
          {
            id: 'welcome',
            sender: 'ai_assistant',
            senderName: 'SupportX AI Concierge',
            text: `Hello ${user ? user.name : 'there'}! I am SupportX AI, an autonomous multi-agent assistant for order tracking, sales recommendations, and store policies.\n\nHow can I help you today?`,
            agentPath: ['Customer Understanding Agent'],
            confidence: 1.0,
            timestamp: new Date()
          }
        ]);
      }
    } catch (err) {
      console.error('Error fetching conversations:', err);
    }
  };

  const loadConversation = async (cId) => {
    setActiveConversationId(cId);
    try {
      const res = await api.get(`/chat/conversation/${cId}`);
      if (res.data.success) {
        setMessages(res.data.conversation.messages || []);
      }
    } catch (err) {
      console.error('Error loading conversation:', err);
    }
  };

  const handleStartNewChat = () => {
    setActiveConversationId(null);
    setMessages([
      {
        id: `welcome_${Date.now()}`,
        sender: 'ai_assistant',
        senderName: 'SupportX AI Concierge',
        text: 'New session started! You can check orders, compare products, or ask about warranties and returns.',
        agentPath: ['Customer Understanding Agent'],
        confidence: 1.0,
        timestamp: new Date()
      }
    ]);
  };

  const handleSend = async (customText) => {
    const textToSend = customText || inputMessage;
    if (!textToSend.trim() || loading) return;

    const tempUserMsg = {
      id: `u_${Date.now()}`,
      sender: 'customer',
      senderName: user ? user.name : 'You',
      text: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, tempUserMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      const res = await api.post('/chat/message', {
        message: textToSend,
        conversationId: activeConversationId
      });

      if (res.data.success) {
        if (!activeConversationId && res.data.conversationId) {
          setActiveConversationId(res.data.conversationId);
        }

        const aiMsg = {
          id: `ai_${Date.now()}`,
          sender: res.data.isEscalated ? 'system' : 'ai_assistant',
          senderName: res.data.isEscalated ? 'Human Escalation System' : 'SupportX AI Agent',
          text: res.data.reply,
          agentPath: res.data.agentPath,
          toolsCalled: res.data.toolsCalled,
          artifacts: res.data.artifacts,
          confidence: res.data.confidence,
          isEscalated: res.data.isEscalated,
          ticketId: res.data.ticketId,
          timestamp: new Date()
        };

        setMessages(prev => [...prev, aiMsg]);
        fetchConversations();
      }
    } catch (err) {
      console.error('Chat error:', err);
      setMessages(prev => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          sender: 'ai_assistant',
          senderName: 'SupportX AI',
          text: 'We encountered an error processing your request. Please try again or create a support ticket directly.',
          confidence: 0.5,
          timestamp: new Date()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleManualEscalate = async () => {
    if (!activeConversationId) {
      handleSend('I need to speak with a human support agent immediately.');
      return;
    }

    setEscalating(true);
    try {
      const res = await api.post('/chat/escalate', {
        conversationId: activeConversationId,
        reason: 'Customer initiated one-click manual escalation from chat UI.'
      });

      if (res.data.success) {
        setMessages(prev => [
          ...prev,
          {
            id: `esc_${Date.now()}`,
            sender: 'system',
            senderName: 'Human Escalation Agent',
            text: `Your conversation has been escalated to Tier 1 Human Support under Ticket ${res.data.ticketId}. A live agent has been notified and will take over shortly.`,
            isEscalated: true,
            ticketId: res.data.ticketId,
            timestamp: new Date()
          }
        ]);
      }
    } catch (err) {
      console.error('Manual escalation error:', err);
    } finally {
      setEscalating(false);
    }
  };

  return (
    <div className="bg-slate-950 text-slate-100 min-h-[calc(100vh-64px)] flex flex-col md:flex-row">
      
      {/* Sidebar: Conversation Sessions */}
      <div className="w-full md:w-80 bg-slate-900 border-r border-slate-800 flex flex-col p-4 space-y-4 flex-shrink-0">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <MessageSquare className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-sm text-white">Chat Sessions</h3>
          </div>
          <button
            onClick={handleStartNewChat}
            className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center space-x-1 transition"
            title="Start New Chat"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New</span>
          </button>
        </div>

        {/* Sessions list */}
        <div className="flex-1 overflow-y-auto space-y-1.5">
          {conversations.length === 0 ? (
            <p className="text-xs text-slate-500 italic p-2">No prior conversations.</p>
          ) : (
            conversations.map((c) => (
              <button
                key={c.conversationId}
                onClick={() => loadConversation(c.conversationId)}
                className={`w-full text-left p-2.5 rounded-xl text-xs transition space-y-1 ${
                  activeConversationId === c.conversationId
                    ? 'bg-indigo-950/80 border border-indigo-700/80 text-white font-medium shadow-sm'
                    : 'bg-slate-950/50 hover:bg-slate-800 text-slate-400 border border-transparent'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold truncate text-slate-200">
                    {c.title || 'Support Session'}
                  </span>
                  {c.status === 'escalated' && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-950 text-rose-400 font-bold">
                      Escalated
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-slate-500">
                  {new Date(c.updatedAt || c.createdAt).toLocaleDateString()}
                </p>
              </button>
            ))
          )}
        </div>

        {/* Agent Info card */}
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] space-y-1.5 text-slate-400">
          <div className="flex items-center space-x-1.5 text-emerald-400 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>7 Specialized Agents Active</span>
          </div>
          <p className="text-[10px] text-slate-500">
            Ground truth verification powered by Response Review Agent with 75% confidence threshold.
          </p>
        </div>
      </div>

      {/* Main Chat Pane */}
      <div className="flex-1 flex flex-col bg-slate-950 overflow-hidden">
        
        {/* Chat Header Bar */}
        <div className="h-14 px-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center space-x-1.5">
                <span>SupportX Autonomous Orchestration</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              </h2>
              <p className="text-[10px] text-slate-400">Natural Language • Database Tools • Hallucination Defense</p>
            </div>
          </div>

          {/* Escalate button */}
          <button
            onClick={handleManualEscalate}
            disabled={escalating}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 hover:text-rose-300 hover:border-rose-800 border border-slate-700 text-xs font-semibold flex items-center space-x-1.5 transition text-slate-300"
          >
            <Headphones className="w-3.5 h-3.5 text-rose-400" />
            <span>{escalating ? 'Transferring...' : 'Transfer to Human Agent'}</span>
          </button>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((msg, i) => (
            <div
              key={msg.id || i}
              className={`flex flex-col ${msg.sender === 'customer' ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center space-x-1.5 mb-1 px-1">
                <span className="text-[11px] font-semibold text-slate-400">
                  {msg.sender === 'customer' ? 'You' : msg.senderName || 'SupportX AI'}
                </span>
                <span className="text-[10px] text-slate-500">
                  {new Date(msg.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-[85%] rounded-2xl p-4 shadow-md ${
                  msg.sender === 'customer'
                    ? 'bg-indigo-600 text-white rounded-br-none'
                    : msg.sender === 'system'
                    ? 'bg-amber-950/80 border border-amber-800 text-amber-200 rounded-bl-none'
                    : 'bg-slate-900 text-slate-100 border border-slate-800 rounded-bl-none'
                }`}
              >
                <p className="text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">{msg.text}</p>
              </div>

              {/* Multi-Agent Reasoning Trace */}
              {msg.agentPath && msg.agentPath.length > 0 && (
                <div className="w-full max-w-[85%] mt-1">
                  <AgentActivityTimeline
                    agentPath={msg.agentPath}
                    toolsCalled={msg.toolsCalled}
                    confidence={msg.confidence}
                  />
                </div>
              )}

              {/* Artifact: Order Status Card */}
              {msg.artifacts?.type === 'order_status_card' && (
                <div className="w-full max-w-[85%] mt-2">
                  <OrderStatusCard order={msg.artifacts.order} />
                </div>
              )}

              {/* Artifact: Product Recommendations */}
              {msg.artifacts?.type === 'product_recommendations' && (
                <div className="w-full max-w-[85%] mt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {msg.artifacts.products.slice(0, 2).map((p, idx) => (
                    <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex space-x-3 text-xs">
                      <img src={p.imageUrl} alt={p.name} className="w-14 h-14 object-cover rounded-lg" />
                      <div className="flex-1">
                        <p className="font-bold text-white line-clamp-1">{p.name}</p>
                        <p className="text-emerald-400 font-bold">${p.price}</p>
                        <button
                          onClick={() => navigate('/products')}
                          className="mt-1 text-[11px] text-indigo-400 hover:underline font-semibold"
                        >
                          View in Shop →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center space-x-2 text-indigo-400 text-xs py-3 px-2">
              <div className="flex space-x-1">
                <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-bounce"></div>
                <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
              <span className="text-xs text-slate-400 font-medium">
                Customer Understanding Agent analyzing intent → Orchestrator selecting specialist agent...
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts Carousel */}
        <div className="px-6 py-2 border-t border-slate-800/80 bg-slate-900/50 flex items-center space-x-2 overflow-x-auto">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold flex-shrink-0">
            Suggested:
          </span>
          {quickPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSend(prompt)}
              className="flex-shrink-0 text-xs px-3 py-1 rounded-full bg-slate-800 hover:bg-indigo-950 hover:text-indigo-300 text-slate-300 border border-slate-700/80 transition"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-slate-800 bg-slate-900">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center space-x-3 max-w-5xl mx-auto"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask a question about orders, products, shipping, returns, or support..."
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 shadow-inner"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || loading}
              className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs disabled:opacity-50 transition shadow-lg shadow-indigo-600/25 flex items-center space-x-1.5"
            >
              <span>Send</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

    </div>
  );
};

export default SupportChatPage;
