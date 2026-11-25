import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, MessageSquare, X, Send, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import { OrderStatusCard } from './OrderStatusCard';
import { AgentActivityTimeline } from './AgentActivityTimeline';

export const FloatingChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [chatLog, setChatLog] = useState([
    {
      sender: 'ai_assistant',
      text: 'Hello! I am SupportX AI, your personal shopping & support concierge. How can I assist you with orders, returns, or products today?',
      agentPath: ['Customer Understanding Agent'],
      confidence: 1.0
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const navigate = useNavigate();

  const quickPrompts = [
    'Where is my order ORD-89421?',
    'Recommend top noise-cancelling headphones',
    'What is your 30-day return policy?',
    'I want to speak with a human support agent'
  ];

  const handleSend = async (textToSend) => {
    const query = textToSend || message;
    if (!query.trim() || loading) return;

    const userMsg = {
      sender: 'customer',
      text: query,
      timestamp: new Date()
    };

    setChatLog(prev => [...prev, userMsg]);
    setMessage('');
    setLoading(true);

    try {
      const res = await api.post('/chat/message', {
        message: query,
        conversationId
      });

      if (res.data.success) {
        if (!conversationId && res.data.conversationId) {
          setConversationId(res.data.conversationId);
        }

        const aiMsg = {
          sender: res.data.isEscalated ? 'system' : 'ai_assistant',
          text: res.data.reply,
          agentPath: res.data.agentPath,
          toolsCalled: res.data.toolsCalled,
          artifacts: res.data.artifacts,
          confidence: res.data.confidence,
          isEscalated: res.data.isEscalated,
          ticketId: res.data.ticketId
        };

        setChatLog(prev => [...prev, aiMsg]);
      }
    } catch (err) {
      console.error('Chat error:', err);
      setChatLog(prev => [
        ...prev,
        {
          sender: 'ai_assistant',
          text: "I'm having trouble connecting right now. Please try again or visit our Support Tickets page.",
          confidence: 0.5
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isOpen ? (
          <button
            onClick={() => setIsOpen(true)}
            className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-2xl shadow-indigo-600/50 flex items-center justify-center hover:scale-110 active:scale-95 transition transform group"
            title="Open SupportX AI Concierge"
          >
            <Bot className="w-7 h-7 group-hover:rotate-6 transition" />
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-900 rounded-full animate-pulse"></span>
          </button>
        ) : (
          <div className="w-[380px] sm:w-[420px] h-[580px] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-md">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white flex items-center space-x-1.5">
                    <span>SupportX AI Concierge</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  </h3>
                  <p className="text-[10px] text-slate-400">7 Specialized Agents • Real-Time DB Grounding</p>
                </div>
              </div>

              <div className="flex items-center space-x-1">
                <button
                  onClick={() => navigate('/chat')}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition text-xs flex items-center space-x-1"
                  title="Expand to Full Page"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
              {chatLog.map((msg, idx) => (
                <div key={idx} className={`flex flex-col ${msg.sender === 'customer' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl p-3 shadow-sm ${
                      msg.sender === 'customer'
                        ? 'bg-indigo-600 text-white rounded-br-none'
                        : msg.sender === 'system'
                        ? 'bg-amber-950/70 border border-amber-800/80 text-amber-200 rounded-bl-none'
                        : 'bg-slate-800 text-slate-200 border border-slate-700/80 rounded-bl-none'
                    }`}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                  </div>

                  {/* Agent Trace */}
                  {msg.agentPath && msg.agentPath.length > 0 && (
                    <div className="w-full">
                      <AgentActivityTimeline 
                        agentPath={msg.agentPath} 
                        toolsCalled={msg.toolsCalled} 
                        confidence={msg.confidence} 
                      />
                    </div>
                  )}

                  {/* Artifact: Order Status Card */}
                  {msg.artifacts?.type === 'order_status_card' && (
                    <div className="w-full mt-2">
                      <OrderStatusCard order={msg.artifacts.order} />
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center space-x-2 text-indigo-400 text-xs py-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                  </div>
                  <span className="text-[11px] text-slate-400">Multi-agent orchestrator reasoning & verifying...</span>
                </div>
              )}
            </div>

            {/* Quick Prompts */}
            <div className="px-3 py-2 border-t border-slate-800/60 bg-slate-950/40 flex items-center space-x-1 overflow-x-auto">
              {quickPrompts.map((p, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(p)}
                  className="flex-shrink-0 text-[10px] px-2.5 py-1 rounded-full bg-slate-800 hover:bg-indigo-950 hover:text-indigo-300 text-slate-300 border border-slate-700/60 transition"
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <div className="p-3 border-t border-slate-800 bg-slate-900">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center space-x-2"
              >
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask about orders, products, refunds..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={!message.trim() || loading}
                  className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50 transition"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
