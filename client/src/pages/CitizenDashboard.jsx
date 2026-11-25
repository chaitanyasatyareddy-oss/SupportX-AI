import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/StatusBadge';
import { 
  PlusCircle, 
  Mic, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  MapPin, 
  ChevronRight, 
  Search,
  Filter,
  FileText
} from 'lucide-react';
import api from '../services/api';

export const CitizenDashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchMyComplaints();
  }, []);

  const fetchMyComplaints = async () => {
    try {
      const res = await api.get('/complaints/my');
      if (res.data?.success) {
        setComplaints(res.data.complaints || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = complaints.filter(c => {
    const matchesStatus = filterStatus === 'All' 
      ? true 
      : filterStatus === 'Active' 
      ? c.status !== 'Resolved' 
      : c.status === filterStatus;
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.complaintNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const total = complaints.length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;
  const inProgress = complaints.filter(c => ['Work In Progress', 'Officer Accepted', 'Assigned'].includes(c.status)).length;
  const awaitingVerification = complaints.filter(c => c.status === 'Awaiting Citizen Verification').length;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-navy-900 to-navy-800 rounded-2xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-semibold text-teal-400 uppercase tracking-wider">Citizen Portal</span>
            <h1 className="text-2xl sm:text-3xl font-black mt-1">Welcome, {user?.name || 'Citizen'}</h1>
            <p className="text-xs text-slate-300 mt-1 max-w-xl">
              Track your reported grievances in real-time, view AI resource plans, and verify completed repairs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/new-complaint"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-navy-900 font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-md transition"
            >
              <PlusCircle className="w-4 h-4" />
              File New Grievance
            </Link>

            <Link
              to="/voice-complaint"
              className="inline-flex items-center gap-2 bg-navy-800 hover:bg-navy-700 text-teal-300 font-bold text-xs px-4 py-2.5 rounded-xl border border-teal-500/30 transition"
            >
              <Mic className="w-4 h-4 text-rose-400" />
              వాయిస్ ఫిర్యాదు
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Filed</span>
            <p className="text-2xl font-black text-navy-900 mt-1">{total}</p>
            <span className="text-[11px] text-slate-500 mt-1 block">Your grievance history</span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs font-semibold text-orange-600 uppercase tracking-wider">In Progress</span>
            <p className="text-2xl font-black text-orange-600 mt-1">{inProgress}</p>
            <span className="text-[11px] text-slate-500 mt-1 block">Under field remediation</span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-emerald-200 bg-emerald-50/30 shadow-sm">
            <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Awaiting Verification</span>
            <p className="text-2xl font-black text-emerald-700 mt-1">{awaitingVerification}</p>
            <span className="text-[11px] text-emerald-800 font-medium mt-1 block">Your sign-off needed</span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs font-semibold text-teal-600 uppercase tracking-wider">Fully Resolved</span>
            <p className="text-2xl font-black text-teal-600 mt-1">{resolved}</p>
            <span className="text-[11px] text-slate-500 mt-1 block">Verified & closed</span>
          </div>
        </div>

        {/* Action Alert if Awaiting Verification exists */}
        {awaitingVerification > 0 && (
          <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-emerald-900">
                  {awaitingVerification} grievance(s) have been resolved by field officers!
                </h4>
                <p className="text-[11px] text-emerald-700">
                  Inspect before-and-after photographs and confirm satisfactory completion.
                </p>
              </div>
            </div>
            <button
              onClick={() => setFilterStatus('Awaiting Citizen Verification')}
              className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg transition shrink-0"
            >
              Review Now
            </button>
          </div>
        )}

        {/* Complaints List Section */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Controls Bar */}
          <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
              {['All', 'Active', 'Awaiting Citizen Verification', 'Resolved'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilterStatus(tab)}
                  className={`text-xs font-bold px-3.5 py-1.5 rounded-lg transition whitespace-nowrap ${
                    filterStatus === tab
                      ? 'bg-navy-900 text-teal-300'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search complaints or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          {/* Table / Cards */}
          {loading ? (
            <div className="p-12 text-center text-slate-400 text-xs">
              <Clock className="w-6 h-6 animate-spin mx-auto mb-2 text-teal-600" />
              Loading your grievances...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-xs">
              <FileText className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p className="font-semibold text-slate-600">No complaints found</p>
              <p className="text-[11px] text-slate-400 mt-1">Try clearing filters or report a new public defect.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <Link
                  key={item._id}
                  to={`/complaint/${item.complaintNumber}`}
                  className="p-4 sm:p-5 hover:bg-slate-50 transition flex items-start sm:items-center justify-between gap-4 group"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-navy-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                        {item.complaintNumber}
                      </span>
                      <StatusBadge status={item.status} size="sm" />
                      <span className="text-[11px] font-semibold text-slate-500 bg-slate-50 px-2 py-0.5 rounded">
                        {item.category}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-navy-900 group-hover:text-teal-700 transition truncate">
                      {item.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {item.location?.ward || 'Ward 12'}, {item.location?.city || 'Hyderabad'}
                      </span>
                      <span>•</span>
                      <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                      {item.department && (
                        <>
                          <span>•</span>
                          <span className="text-navy-800 font-medium">Dept: {item.department.name}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-slate-400 group-hover:text-teal-600 transition font-medium hidden sm:inline">
                      View Details
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 transition" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CitizenDashboard;
