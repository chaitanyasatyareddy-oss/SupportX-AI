import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Mail, Lock, ArrowRight, AlertCircle, Briefcase } from 'lucide-react';

export const OfficerLogin = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login(email, password);
      if (res.user.role === 'officer' || res.user.role === 'admin') {
        navigate('/officer/dashboard');
      } else {
        navigate('/citizen/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Officer authentication failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (deptEmail) => {
    setEmail(deptEmail);
    setPassword('Officer@123');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-700 flex items-center justify-center mx-auto mb-3">
            <Briefcase className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-navy-900">Government Officer Portal</h2>
          <p className="text-xs text-slate-500 mt-1">
            Secure municipal officer login for work order assignment, AI resource plans, and resolution verification.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Demo Fast-fill banner */}
        <div className="mb-5 p-3 bg-blue-50/60 border border-blue-200 rounded-xl space-y-2">
          <span className="text-[11px] font-bold text-blue-900 block">Select Demo Department Officer:</span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDemoFill('officer.roads@prajavaani.gov.in')}
              className="text-[11px] bg-white border border-blue-300 text-blue-800 font-semibold px-2 py-1.5 rounded hover:bg-blue-50 text-left truncate"
            >
              🚧 Roads Engineer
            </button>
            <button
              type="button"
              onClick={() => handleDemoFill('officer.water@prajavaani.gov.in')}
              className="text-[11px] bg-white border border-blue-300 text-blue-800 font-semibold px-2 py-1.5 rounded hover:bg-blue-50 text-left truncate"
            >
              💧 Water Engineer
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Official Government Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="officer.roads@prajavaani.gov.in"
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Official Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2.5 rounded-lg transition shadow flex items-center justify-center gap-2 mt-2"
          >
            {loading ? 'Verifying Department Credentials...' : 'Sign In to Officer Desk'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-4">
          <Link to="/login/citizen" className="text-slate-500 hover:text-navy-900">
            ← Citizen Login
          </Link>
          <Link to="/login/admin" className="text-purple-600 font-semibold hover:underline">
            Admin Command Center →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OfficerLogin;
