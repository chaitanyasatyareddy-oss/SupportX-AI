import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { 
  HelpCircle, 
  Search, 
  ChevronDown, 
  ChevronUp, 
  ShieldCheck, 
  RefreshCw, 
  Truck, 
  CreditCard, 
  Sparkles,
  ArrowRight
} from 'lucide-react';

const FAQPage = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const navigate = useNavigate();

  const categories = [
    { key: 'All', label: 'All FAQs' },
    { key: 'returns_refunds', label: 'Returns & Refunds' },
    { key: 'shipping_delivery', label: 'Shipping & Delivery' },
    { key: 'warranty', label: 'Warranty & Protection' },
    { key: 'payments', label: 'Payments & Security' }
  ];

  useEffect(() => {
    fetchFaqs();
  }, [category]);

  const fetchFaqs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category !== 'All') params.category = category;
      if (search.trim()) params.search = search.trim();

      const res = await api.get('/faqs', { params });
      if (res.data.success) {
        setFaqs(res.data.faqs);
        if (res.data.faqs.length > 0) {
          setExpandedId(res.data.faqs[0]._id);
        }
      }
    } catch (err) {
      console.error('Error fetching FAQs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchFaqs();
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-3 pb-6 border-b border-slate-800">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-teal-950/80 border border-teal-800 text-teal-400 text-xs font-bold uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Official Knowledge Base</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Policies & Frequently Asked Questions</h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
            All AI responses from the FAQ & Policy Agent are 100% grounded in these official terms and conditions.
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-4 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search return window, shipping cost, international delivery, warranty..."
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-11 pr-4 py-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 shadow-md"
          />
        </form>

        {/* Category Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1">
          {categories.map((c) => (
            <button
              key={c.key}
              onClick={() => setCategory(c.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition flex-shrink-0 ${
                category === c.key
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* FAQs List */}
        {loading ? (
          <div className="py-16 text-center text-xs text-slate-500">Loading policy articles...</div>
        ) : faqs.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-500">No policy entries found.</div>
        ) : (
          <div className="space-y-3">
            {faqs.map((f) => {
              const isExpanded = expandedId === f._id;
              return (
                <div
                  key={f._id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md transition"
                >
                  <button
                    onClick={() => toggleExpand(f._id)}
                    className="w-full p-5 text-left flex items-center justify-between space-x-3 hover:bg-slate-800/40 transition"
                  >
                    <span className="font-bold text-sm sm:text-base text-white">{f.question}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-5 pt-1 space-y-3 text-xs text-slate-300 border-t border-slate-800/80">
                      <p className="leading-relaxed text-slate-200">{f.answer}</p>

                      {f.officialPolicy && (
                        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] space-y-1">
                          <span className="text-[10px] uppercase font-bold text-teal-400 block tracking-wider">
                            Legal Policy Clause:
                          </span>
                          <p className="text-slate-400 italic">{f.officialPolicy}</p>
                        </div>
                      )}

                      <div className="pt-2 flex justify-end">
                        <button
                          onClick={() => navigate('/chat', { state: { initialPrompt: `Regarding your policy: "${f.question}", could you clarify how it applies to my situation?` } })}
                          className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Ask AI Agent about this policy</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default FAQPage;
