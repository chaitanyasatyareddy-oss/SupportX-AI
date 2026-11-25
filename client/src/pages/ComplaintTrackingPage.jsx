import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  Building2, 
  ArrowRight, 
  AlertCircle,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import api from '../services/api';

const PROGRESS_STEPS = [
  'Submitted',
  'Under AI Analysis',
  'Assigned',
  'Work In Progress',
  'Awaiting Citizen Verification',
  'Resolved'
];

export const ComplaintTrackingPage = () => {
  const [complaintId, setComplaintId] = useState('');
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!complaintId.trim()) return;

    setError('');
    setLoading(true);
    setComplaint(null);

    try {
      const res = await api.get(`/complaints/track/${complaintId.trim()}`);
      if (res.data?.success) {
        setComplaint(res.data.complaint);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'No complaint found matching this Tracking ID.');
    } finally {
      setLoading(false);
    }
  };

  const handleSampleSearch = (sampleId) => {
    setComplaintId(sampleId);
    setLoading(true);
    setError('');
    api.get(`/complaints/track/${sampleId}`).then((res) => {
      if (res.data?.success) setComplaint(res.data.complaint);
    }).catch((err) => {
      setError(err.response?.data?.message || 'Error finding sample');
    }).finally(() => setLoading(false));
  };

  // Determine active step index
  const getStepIndex = (status) => {
    if (status === 'Resolved') return 5;
    if (status === 'Awaiting Citizen Verification') return 4;
    if (status === 'Work In Progress' || status === 'Resolution Submitted') return 3;
    if (status === 'Assigned' || status === 'Officer Accepted') return 2;
    if (status === 'Under AI Analysis' || status === 'Duplicate Review') return 1;
    return 0;
  };

  const activeIdx = complaint ? getStepIndex(complaint.status) : 0;

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Hero Search Box */}
        <div className="bg-navy-900 rounded-3xl p-8 sm:p-10 text-white shadow-xl text-center space-y-4">
          <span className="text-xs font-bold text-teal-400 uppercase tracking-widest">
            Public Transparency Portal
          </span>
          <h1 className="text-3xl font-black">Track Public Grievance Status</h1>
          <p className="text-xs text-slate-300 max-w-lg mx-auto">
            Enter your unique Complaint ID (e.g. PV-2026-0001) to view real-time multi-agent processing, assigned officers, and resolution timeline.
          </p>

          <form onSubmit={handleSearch} className="max-w-md mx-auto pt-2">
            <div className="relative flex items-center">
              <input
                type="text"
                required
                value={complaintId}
                onChange={(e) => setComplaintId(e.target.value)}
                placeholder="Enter PV-2026-XXXX..."
                className="w-full pl-4 pr-24 py-3.5 text-xs text-slate-900 rounded-xl border-0 focus:ring-2 focus:ring-teal-400 font-mono uppercase font-bold"
              />
              <button
                type="submit"
                disabled={loading}
                className="absolute right-1.5 px-4 py-2 bg-teal-500 hover:bg-teal-600 text-navy-900 text-xs font-bold rounded-lg transition"
              >
                {loading ? 'Searching...' : 'Track'}
              </button>
            </div>
          </form>

          {/* Sample quick buttons */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-slate-400">Try Demo IDs:</span>
            <button
              type="button"
              onClick={() => handleSampleSearch('PV-2026-0001')}
              className="text-[11px] font-mono bg-navy-800 hover:bg-navy-700 text-teal-300 px-2 py-0.5 rounded border border-navy-700"
            >
              PV-2026-0001 (Resolved)
            </button>
            <button
              type="button"
              onClick={() => handleSampleSearch('PV-2026-0002')}
              className="text-[11px] font-mono bg-navy-800 hover:bg-navy-700 text-emerald-300 px-2 py-0.5 rounded border border-navy-700"
            >
              PV-2026-0002 (Verification)
            </button>
            <button
              type="button"
              onClick={() => handleSampleSearch('PV-2026-0003')}
              className="text-[11px] font-mono bg-navy-800 hover:bg-navy-700 text-orange-300 px-2 py-0.5 rounded border border-navy-700"
            >
              PV-2026-0003 (In Progress)
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            {error}
          </div>
        )}

        {/* Complaint Result View */}
        {complaint && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <span className="font-mono text-xs font-bold text-navy-900 bg-slate-100 px-2.5 py-1 rounded border border-slate-200">
                  {complaint.complaintNumber}
                </span>
                <h2 className="text-xl font-black text-navy-900 mt-2">{complaint.title}</h2>
              </div>
              <StatusBadge status={complaint.status} size="md" />
            </div>

            {/* Stepper Progress Visualizer */}
            <div className="py-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-4">
                Resolution Progress Timeline
              </span>
              <div className="relative flex flex-col md:flex-row justify-between gap-4">
                {PROGRESS_STEPS.map((st, i) => {
                  const isDone = i <= activeIdx;
                  const isCurrent = i === activeIdx;
                  return (
                    <div key={st} className="flex-1 flex md:flex-col items-center gap-2 text-center relative">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition shrink-0 ${
                        isDone 
                          ? 'bg-teal-600 text-white' 
                          : 'bg-slate-100 text-slate-400 border border-slate-300'
                      }`}>
                        {isDone ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                      </div>
                      <span className={`text-[11px] font-semibold ${isCurrent ? 'text-teal-700 font-bold' : isDone ? 'text-navy-900' : 'text-slate-400'}`}>
                        {st}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Overview Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 font-semibold uppercase tracking-wider block mb-1">Assigned Department</span>
                <p className="font-bold text-navy-900">{complaint.department?.name || 'General Municipal'}</p>
                <p className="text-slate-500 mt-0.5">SLA Target: {complaint.department?.SLAHours || 24} Hours</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 font-semibold uppercase tracking-wider block mb-1">Designated Officer</span>
                <p className="font-bold text-navy-900">{complaint.assignedOfficer?.name || 'Assigned to Ward Engineer'}</p>
                <p className="text-slate-500 mt-0.5">{complaint.assignedOfficer?.designation || 'Field Operations'}</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 font-semibold uppercase tracking-wider block mb-1">Defect Location</span>
                <p className="font-bold text-navy-900">{complaint.location?.ward || 'Ward 12'}</p>
                <p className="text-slate-500 mt-0.5 truncate">{complaint.location?.address || 'Hyderabad, Telangana'}</p>
              </div>
            </div>

            {/* Direct Link to Full Details */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <span className="text-xs text-slate-500">
                Last updated: {new Date(complaint.updatedAt).toLocaleString()}
              </span>
              <Link
                to={`/complaint/${complaint.complaintNumber}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold bg-navy-900 hover:bg-navy-800 text-teal-300 px-4 py-2 rounded-xl transition"
              >
                Inspect Full Evidence & AI Trace
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComplaintTrackingPage;
