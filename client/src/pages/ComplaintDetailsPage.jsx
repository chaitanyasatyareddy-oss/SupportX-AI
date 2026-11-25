import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Building2, 
  MapPin, 
  Clock, 
  User, 
  ShieldCheck, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowLeft,
  Wrench,
  Layers,
  Calendar,
  Share2
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { AgentActivityTimeline } from '../components/AgentActivityTimeline';
import { BeforeAfterViewer } from '../components/BeforeAfterViewer';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export const ComplaintDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [agentLogs, setAgentLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/complaints/${id}`);
      if (res.data?.success) {
        setComplaint(res.data.complaint);
        setAgentLogs(res.data.agentLogs || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Complaint not found or error loading details.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Clock className="w-8 h-8 animate-spin text-teal-600 mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-semibold">Loading complaint details...</p>
        </div>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <AlertTriangle className="w-12 h-12 text-rose-500 mb-3" />
        <h2 className="text-xl font-bold text-navy-900 mb-1">Grievance Record Not Found</h2>
        <p className="text-xs text-slate-500 max-w-md mb-4">{error || 'Invalid complaint ID requested.'}</p>
        <Link to="/" className="px-4 py-2 bg-navy-900 text-white rounded-lg text-xs font-bold">
          Return Home
        </Link>
      </div>
    );
  }

  const isCitizenOwner = user?._id === complaint.citizen?._id;

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            to="/citizen/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-navy-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>

          <span className="text-xs text-slate-400 font-mono">
            Filed: {new Date(complaint.createdAt).toLocaleDateString()}
          </span>
        </div>

        {/* Header Hero Box */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-base font-black font-mono text-navy-900 bg-slate-100 px-3 py-1 rounded-lg border border-slate-300">
                {complaint.complaintNumber}
              </span>
              <StatusBadge status={complaint.status} size="md" />
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                complaint.priority === 'Emergency' ? 'bg-red-100 text-red-700' :
                complaint.priority === 'High' ? 'bg-orange-100 text-orange-700' :
                'bg-blue-100 text-blue-700'
              }`}>
                {complaint.priority} Priority
              </span>
            </div>

            {complaint.isEscalated && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-700 text-xs font-bold rounded-lg border border-red-300 animate-pulse">
                <AlertTriangle className="w-4 h-4" /> Escalated to Commissioner Desk
              </span>
            )}
          </div>

          <h1 className="text-2xl font-black text-navy-900 leading-snug">
            {complaint.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-2 border-t border-slate-100">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-teal-600" />
              {complaint.location?.address || `${complaint.location?.ward}, Hyderabad`}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-blue-600" />
              Dept: {complaint.department?.name || 'General Municipal'}
            </span>
            {complaint.assignedOfficer && (
              <>
                <span>•</span>
                <span className="flex items-center gap-1.5 font-medium text-navy-900">
                  <User className="w-4 h-4 text-indigo-600" />
                  Officer: {complaint.assignedOfficer.name} ({complaint.assignedOfficer.designation || 'Engineer'})
                </span>
              </>
            )}
          </div>
        </div>

        {/* Before and After Viewer */}
        <BeforeAfterViewer
          complaint={complaint}
          isCitizen={isCitizenOwner}
          onVerified={(updated) => setComplaint(updated)}
        />

        {/* AI Multi-Agent Resource Plan & Routing Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Resource Plan */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                <Wrench className="w-4 h-4 text-teal-600" />
                AI Schedule of Rates (SoR) Resource Plan
              </h3>
              <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded border border-teal-200">
                Est: ₹{complaint.agentAnalysis?.resourcePlan?.totalEstimatedCost?.toLocaleString('en-IN') || '9,200'}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="font-semibold text-slate-800 block mb-1">Recommended Materials:</span>
                <div className="space-y-1">
                  {complaint.agentAnalysis?.resourcePlan?.materials?.map((m, i) => (
                    <div key={i} className="flex justify-between p-2 bg-slate-50 rounded border border-slate-100">
                      <span>{m.item} ({m.quantity})</span>
                      <span className="font-mono font-medium">₹{m.totalCost}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <span className="font-semibold text-slate-800 block mb-1">Estimated Workforce:</span>
                <div className="space-y-1">
                  {complaint.agentAnalysis?.resourcePlan?.manpower?.map((m, i) => (
                    <div key={i} className="flex justify-between p-2 bg-slate-50 rounded border border-slate-100">
                      <span>{m.role} ({m.count} crew × {m.estimatedHours}h)</span>
                      <span className="font-mono font-medium">₹{m.totalCost}</span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-[11px] text-slate-400 italic pt-2">
                {complaint.agentAnalysis?.resourcePlan?.disclaimer}
              </p>
            </div>
          </div>

          {/* Department & SLA Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                Jurisdiction & SLA Commitment
              </h3>
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
                SLA: {complaint.department?.SLAHours || 24}h Target
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider block">Assigned Department</span>
                <p className="text-sm font-bold text-navy-900 mt-0.5">{complaint.department?.name || 'Municipal Works'}</p>
                <p className="text-slate-500 mt-1">{complaint.department?.description || 'Municipal field remediation'}</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider block">Responsible Engineer</span>
                <p className="text-sm font-bold text-navy-900 mt-0.5">{complaint.assignedOfficer?.name || 'Awaiting Designated Officer'}</p>
                <p className="text-slate-500 mt-0.5">{complaint.assignedOfficer?.designation || 'Field Engineer'}</p>
              </div>

              {complaint.slaDeadline && (
                <div className="p-2.5 bg-amber-50 text-amber-800 rounded border border-amber-200 flex items-center justify-between">
                  <span className="font-medium">Target SLA Deadline:</span>
                  <span className="font-bold">{new Date(complaint.slaDeadline).toLocaleString()}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Live Multi-Agent Execution Timeline */}
        <AgentActivityTimeline
          plan={complaint.executionPlan || []}
          logs={agentLogs}
          isLive={complaint.status === 'Under AI Analysis'}
        />

        {/* Audit History Log */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-navy-900 mb-4 pb-2 border-b border-slate-100">
            Administrative Audit History
          </h3>
          <div className="space-y-3">
            {complaint.history?.map((hist, i) => (
              <div key={i} className="flex items-start gap-3 text-xs">
                <span className="w-2 h-2 rounded-full bg-teal-500 mt-1.5 shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-navy-900">{hist.status}</span>
                    <span className="text-slate-400 text-[11px]">{new Date(hist.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="text-slate-600 mt-0.5">{hist.comment}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetailsPage;
