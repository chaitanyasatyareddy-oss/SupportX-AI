import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Briefcase, 
  MapPin, 
  Clock, 
  ArrowLeft, 
  Wrench, 
  CheckCircle2, 
  AlertTriangle, 
  FileText,
  Camera,
  Layers,
  Send
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { AgentActivityTimeline } from '../components/AgentActivityTimeline';
import api from '../services/api';

export const OfficerComplaintDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusComment, setStatusComment] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const fetchComplaint = async () => {
    try {
      const res = await api.get(`/complaints/${id}`);
      if (res.data?.success) {
        setComplaint(res.data.complaint);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    setUpdating(true);
    try {
      const res = await api.put(`/officer/complaints/${complaint._id}/status`, {
        status: newStatus,
        comments: statusComment || `Status updated to ${newStatus}`
      });
      if (res.data?.success) {
        setComplaint(res.data.complaint);
        setStatusComment('');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Status update failed');
    } finally {
      setUpdating(false);
    }
  };

  if (loading || !complaint) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Clock className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/officer/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-navy-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Assigned Complaints
          </Link>

          <span className="text-xs text-slate-400 font-mono">
            Complaint: {complaint.complaintNumber}
          </span>
        </div>

        {/* Complaint Overview Card */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-navy-900 bg-slate-100 px-2.5 py-1 rounded border border-slate-300">
                {complaint.complaintNumber}
              </span>
              <StatusBadge status={complaint.status} size="md" />
              <span className="text-xs font-bold px-2.5 py-1 rounded bg-blue-100 text-blue-800">
                Priority: {complaint.priority}
              </span>
            </div>

            {['Work In Progress', 'Officer Accepted', 'Assigned'].includes(complaint.status) && (
              <Link
                to={`/officer/resolve/${complaint._id}`}
                className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow"
              >
                <CheckCircle2 className="w-4 h-4" />
                Submit Resolution Proof
              </Link>
            )}
          </div>

          <h1 className="text-2xl font-black text-navy-900">{complaint.title}</h1>
          <p className="text-xs text-slate-600 leading-relaxed">{complaint.description}</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-400 font-semibold uppercase tracking-wider block mb-0.5">Location</span>
              <p className="font-bold text-navy-900 truncate">{complaint.location?.address || `${complaint.location?.ward}, Hyderabad`}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-400 font-semibold uppercase tracking-wider block mb-0.5">Reporting Citizen</span>
              <p className="font-bold text-navy-900">{complaint.citizen?.name || 'Citizen'}</p>
              <p className="text-slate-500">{complaint.citizen?.phone}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-400 font-semibold uppercase tracking-wider block mb-0.5">SLA Deadline</span>
              <p className="font-bold text-amber-700">
                {complaint.slaDeadline ? new Date(complaint.slaDeadline).toLocaleString() : '24h Standard'}
              </p>
            </div>
          </div>
        </div>

        {/* Original Photos */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
            <Camera className="w-4 h-4 text-teal-600" />
            Original Citizen Evidence Media
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {complaint.media?.map((m, idx) => (
              <div key={idx} className="aspect-video bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                <img src={m.url} alt="Evidence" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        {/* AI Resource Planning Recommendation */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
              <Wrench className="w-4 h-4 text-teal-600" />
              AI Resource Planning & Rate Recommendation
            </h3>
            <Link
              to={`/resource-planning/${complaint._id}`}
              className="text-xs text-teal-700 hover:text-teal-900 font-bold"
            >
              Open Interactive Resource Calculator →
            </Link>
          </div>

          <div className="text-xs text-slate-600 space-y-2">
            <p className="font-semibold text-slate-800">Bill of Materials (AI Suggestion):</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {complaint.agentAnalysis?.resourcePlan?.materials?.map((m, i) => (
                <div key={i} className="p-2.5 bg-slate-50 rounded border border-slate-100 flex justify-between">
                  <span>{m.item} ({m.quantity})</span>
                  <span className="font-mono font-medium">₹{m.totalCost}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Update Status Bar */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-navy-900">Update Work Order Status</h3>
          <textarea
            rows={2}
            value={statusComment}
            onChange={(e) => setStatusComment(e.target.value)}
            placeholder="Add field inspection notes or work log..."
            className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleUpdateStatus('Work In Progress')}
              disabled={updating}
              className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-lg transition"
            >
              Mark 'Work In Progress'
            </button>
            <button
              onClick={() => handleUpdateStatus('Escalated')}
              disabled={updating}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg transition"
            >
              Escalate (Need Higher Approval / Resources)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfficerComplaintDetails;
