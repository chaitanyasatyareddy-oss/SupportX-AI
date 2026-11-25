import React from 'react';
import { Link } from 'react-router-dom';
import { Bot, Shield, Cpu, Sparkles } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <Bot className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-lg text-white">SupportX AI</span>
            </div>
            <p className="text-xs text-slate-400">
              "Smarter Support. Faster Solutions."
              AI-powered customer support and sales automation platform for e-commerce.
            </p>
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>All 7 Multi-Agents Operational</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">E-Commerce</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/products" className="hover:text-white transition">Product Catalog</Link></li>
              <li><Link to="/orders" className="hover:text-white transition">Order Tracking</Link></li>
              <li><Link to="/faqs" className="hover:text-white transition">Return & Refund Policy</Link></li>
              <li><Link to="/faqs" className="hover:text-white transition">Shipping Timeframes</Link></li>
            </ul>
          </div>

          {/* AI Platform */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">Multi-Agent Engine</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/chat" className="hover:text-white transition">Live Agent Chat</Link></li>
              <li><Link to="/tickets" className="hover:text-white transition">Support Tickets</Link></li>
              <li><Link to="/agent/dashboard" className="hover:text-white transition">Agent Workspace</Link></li>
              <li><Link to="/admin/dashboard" className="hover:text-white transition">Analytics & Logs</Link></li>
            </ul>
          </div>

          {/* Hackathon Metadata */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">Hackathon Theme</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Theme 8 – Customer Support & Sales Agents. Built with Node.js, Express, MongoDB Atlas, React, and Google Gemini Multi-Agent Orchestration.
            </p>
            <p className="text-[11px] text-slate-500 mt-3">
              © {new Date().getFullYear()} SupportX AI. All rights reserved.
            </p>
          </div>

        </div>
      </div>
    </footer>
  );
};
