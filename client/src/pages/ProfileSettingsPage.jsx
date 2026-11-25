import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Mail, 
  Phone, 
  ShieldCheck, 
  KeyRound, 
  CheckCircle2, 
  Bell, 
  Server,
  Sparkles,
  Save
} from 'lucide-react';
import api from '../services/api';

export const ProfileSettingsPage = () => {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/auth/profile', { name, phone });
      if (res.data?.success) {
        setUser(res.data.user);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-2">
          <span className="text-xs font-bold text-teal-600 uppercase tracking-widest">
            Account Management
          </span>
          <h1 className="text-2xl font-black text-navy-900">Profile & Platform Settings</h1>
          <p className="text-xs text-slate-500">
            Manage your personal profile details, notification preferences, and inspect AI Agent system telemetry.
          </p>
        </div>

        {saved && (
          <div className="p-3 bg-green-50 border border-green-200 text-green-700 text-xs rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Profile updated successfully.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* User Profile Form */}
          <div className="md:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-navy-900 pb-2 border-b border-slate-100">
              Personal Information
            </h3>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-navy-900 hover:bg-navy-800 text-teal-300 font-bold text-xs rounded-lg transition"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Changes
                </button>
              </div>
            </form>
          </div>

          {/* Account & AI Telemetry Card */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-navy-900 pb-2 border-b border-slate-100">
                Account Credentials
              </h3>
              <div className="text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Role:</span>
                  <span className="font-bold uppercase text-navy-900">{user?.role}</span>
                </div>
                {user?.designation && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Designation:</span>
                    <span className="font-medium text-navy-900">{user?.designation}</span>
                  </div>
                )}
                {user?.wardZone && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Jurisdiction:</span>
                    <span className="font-medium text-navy-900">{user?.wardZone}</span>
                  </div>
                )}
              </div>
            </div>

            {/* AI Multi-Agent Status Card */}
            <div className="bg-navy-900 text-white rounded-2xl p-6 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-400">
                <Sparkles className="w-4 h-4" />
                AI Agent Engine Status
              </div>
              <div className="text-xs space-y-2 text-slate-300">
                <div className="flex justify-between items-center">
                  <span>Gemini API:</span>
                  <span className="text-teal-300 font-mono text-[11px] bg-navy-800 px-2 py-0.5 rounded">Active / Adaptive</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Nominatim GIS:</span>
                  <span className="text-teal-300 font-mono text-[11px] bg-navy-800 px-2 py-0.5 rounded">Connected</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Tool Calling:</span>
                  <span className="text-teal-300 font-mono text-[11px] bg-navy-800 px-2 py-0.5 rounded">4 Validated Tools</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettingsPage;
