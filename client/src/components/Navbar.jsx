import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SupportXLogo } from './SupportXLogo';
import { 
  Bot, 
  ShoppingBag, 
  Package, 
  HelpCircle, 
  Ticket, 
  ShieldCheck, 
  UserCheck, 
  LogOut, 
  LogIn, 
  Menu, 
  X,
  Sparkles,
  Zap,
  Users,
  Play
} from 'lucide-react';

export const Navbar = () => {
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [switching, setSwitching] = useState(false);

  const handleDemoSwitch = async (role) => {
    setSwitching(true);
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
      console.error('Demo switch failed:', err);
    } finally {
      setSwitching(false);
      setMobileMenuOpen(false);
    }
  };

  const handleWatchIntro = () => {
    sessionStorage.removeItem('supportx_intro_seen');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="bg-[#080D1B] border-b border-slate-800 sticky top-0 z-50 shadow-md">
      {/* Top Demo Bar for Hackathon Evaluator */}
      <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-purple-950 px-4 py-1.5 border-b border-indigo-900/40 text-xs flex flex-wrap items-center justify-between text-slate-300">
        <div className="flex items-center space-x-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="font-medium text-emerald-400">Theme 8: Customer Support & Sales Agents</span>
          <span className="text-slate-500 hidden sm:inline">|</span>
          <span className="text-slate-400 hidden sm:inline">7 Multi-Agents Active</span>
        </div>
        
        {/* Quick Role Switcher Buttons */}
        <div className="flex items-center space-x-1.5 py-0.5">
          <button
            onClick={handleWatchIntro}
            className="px-2.5 py-0.5 rounded-full bg-blue-950/70 hover:bg-blue-900/80 border border-blue-500/40 text-[11px] font-semibold text-blue-300 hover:text-white transition flex items-center space-x-1 mr-2"
          >
            <Play className="w-2.5 h-2.5 fill-current" />
            <span>✨ Cinematic Intro</span>
          </button>

          <span className="text-slate-400 mr-1 hidden md:inline">Quick Demo:</span>
          <button
            onClick={() => handleDemoSwitch('customer')}
            disabled={switching}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition ${
              user?.role === 'customer' 
                ? 'bg-blue-600 text-white font-bold ring-1 ring-blue-400' 
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            👤 Customer (Alex)
          </button>
          <button
            onClick={() => handleDemoSwitch('agent')}
            disabled={switching}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition ${
              user?.role === 'agent' 
                ? 'bg-emerald-600 text-white font-bold ring-1 ring-emerald-400' 
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            🎧 Support Agent (Jessica)
          </button>
          <button
            onClick={() => handleDemoSwitch('admin')}
            disabled={switching}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition ${
              user?.role === 'admin' 
                ? 'bg-purple-600 text-white font-bold ring-1 ring-purple-400' 
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            ⚡ Admin (Elena)
          </button>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Custom Futuristic Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <SupportXLogo className="w-10 h-10 group-hover:scale-105 transition transform" animated={true} glow={false} />
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-black text-xl tracking-tight text-white">SupportX</span>
                <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent font-black text-xl">AI</span>
              </div>
              <p className="text-[10px] text-slate-400 tracking-wide font-medium">Smarter Support. Faster Solutions.</p>
            </div>
          </Link>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center space-x-1">
            <Link
              to="/products"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition flex items-center space-x-1.5 ${
                isActive('/products') ? 'text-white bg-slate-800' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-blue-400" />
              <span>Products</span>
            </Link>

            <Link
              to="/orders"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition flex items-center space-x-1.5 ${
                isActive('/orders') ? 'text-white bg-slate-800' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Package className="w-4 h-4 text-amber-400" />
              <span>Orders & Tracking</span>
            </Link>

            <Link
              to="/chat"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition flex items-center space-x-1.5 ${
                isActive('/chat') ? 'text-white bg-indigo-600' : 'text-indigo-300 bg-indigo-950/60 hover:bg-indigo-900/60'
              }`}
            >
              <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
              <span>AI Support Agent</span>
            </Link>

            <Link
              to="/tickets"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition flex items-center space-x-1.5 ${
                isActive('/tickets') ? 'text-white bg-slate-800' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Ticket className="w-4 h-4 text-emerald-400" />
              <span>Support Tickets</span>
            </Link>

            <Link
              to="/faqs"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition flex items-center space-x-1.5 ${
                isActive('/faqs') ? 'text-white bg-slate-800' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <HelpCircle className="w-4 h-4 text-teal-400" />
              <span>Policies & FAQ</span>
            </Link>

            {/* Support Agent Workspace link */}
            {(user?.role === 'agent' || user?.role === 'admin') && (
              <Link
                to="/agent/dashboard"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition flex items-center space-x-1.5 ${
                  isActive('/agent/dashboard') ? 'text-white bg-emerald-700' : 'text-emerald-300 hover:bg-emerald-950/50'
                }`}
              >
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <span>Agent Portal</span>
              </Link>
            )}

            {/* Admin Console link */}
            {user?.role === 'admin' && (
              <Link
                to="/admin/dashboard"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition flex items-center space-x-1.5 ${
                  isActive('/admin/dashboard') ? 'text-white bg-purple-700' : 'text-purple-300 hover:bg-purple-950/50'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-purple-400" />
                <span>Admin Console</span>
              </Link>
            )}
          </nav>

          {/* User profile / Login */}
          <div className="hidden lg:flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-3">
                <Link to="/profile" className="flex items-center space-x-2 text-slate-300 hover:text-white transition">
                  <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs font-bold text-indigo-400">{user.name.charAt(0)}</span>
                    )}
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-semibold text-white leading-tight">{user.name}</p>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">{user.role}</p>
                  </div>
                </Link>
                <button
                  onClick={logout}
                  className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-sm font-medium text-slate-300 hover:text-white transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-sm transition"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-4 space-y-1">
          <button
            onClick={() => { handleWatchIntro(); setMobileMenuOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-md text-base font-semibold text-blue-400 bg-blue-950/40"
          >
            ✨ Play Planet Collision Intro
          </button>
          <Link
            to="/products"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800"
          >
            🛍️ Products
          </Link>
          <Link
            to="/orders"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800"
          >
            📦 Orders & Tracking
          </Link>
          <Link
            to="/chat"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-indigo-400 bg-indigo-950/60"
          >
            🤖 AI Support Agent
          </Link>
          <Link
            to="/tickets"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800"
          >
            🎫 Support Tickets
          </Link>
          <Link
            to="/faqs"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800"
          >
            📖 Policies & FAQ
          </Link>
          {(user?.role === 'agent' || user?.role === 'admin') && (
            <Link
              to="/agent/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-emerald-400 hover:bg-slate-800"
            >
              🎧 Agent Portal
            </Link>
          )}
          {user?.role === 'admin' && (
            <Link
              to="/admin/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-purple-400 hover:bg-slate-800"
            >
              ⚡ Admin Console
            </Link>
          )}

          <div className="pt-4 border-t border-slate-800">
            {user ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-indigo-400">
                    {user.name.charAt(0)}
                  </div>
                  <span className="text-sm font-medium text-white">{user.name}</span>
                </div>
                <button
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  className="text-sm text-rose-400 font-medium"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex space-x-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 text-sm font-medium text-slate-300 bg-slate-800 rounded-lg"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 text-sm font-medium text-white bg-blue-600 rounded-lg"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
