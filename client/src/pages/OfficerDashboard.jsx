import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/StatusBadge';
import { 
  Briefcase, 
  Clock, 
  MapPin, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronRight, 
  Wrench, 
  Layers, 
  Search,
  Filter,
  Eye
} from 'lucide-react';
import api from '../services/api';

export const OfficerDashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterPriority, setFilterPriority] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  useEffect(() => {
    fetchAssignedComplaints();
  }, []);

  const fetchAssignedComplaints = async () => {
    try {
      const res = await api.get('/officer/complaints');
      if (res.data?.success) {
        setComplaints(res.data.complaints || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (complaintId, newStatus) => {
    try {
      const res = await api.put(`/officer/complaints/${complaintId}/status`, {
        status: newStatus,
        comments: `Status updated to ${newStatus} by Officer ${user.name}`
      });
      if (res.data?.success) {
        fetchAssignedComplaints();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Status update failed');
    }
  };

  const filtered = complaints.filter(c => {
    const matchesPriority = filterPriority === 'All' ? true : c.priority === filterPriority;
    const matchesStatus = filterStatus === 'All' ? true : c.status === filterStatus;
    return matchesPriority && matchesStatus;
  });

  const totalAssigned = complaints.length;
  const pendingAction = complaints.filter(c => ['Assigned', 'Work In Progress'].includes(c.status)).length;
  const awaitingVerification = complaints.filter(c => c.status === 'Awaiting Citizen Verification').length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Officer Welcome Banner */}
        <div className="bg-gradient-to-r from-blue-900 to-navy-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 uppercase tracking-wider">
              <Briefcase className="w-3.5 h-3.5" />
              Municipal Field Engineering Portal
            </div>
            <h1 className="text-2xl sm:text-3xl font-black mt-1">
              Officer Desk: {user?.name || 'Field Officer'}
            </h1>
            <p className="text-xs text-blue-100 mt-1 max-w-xl">
              {user?.designation || 'Executive Engineer'} • {user?.department?.name || 'Roads & Infrastructure'} • {user?.wardZone || 'Zone 1'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono bg-blue-800/80 px-3 py-1.5 rounded-lg border border-blue-700">
              Officer ID: {user?.officerId || 'GHMC-EE-4091'}
            </span>
          </div>
        </div>

        {/* Workload Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Assigned Work Orders</span>
            <p className="text-2xl font-black text-navy-900 mt-1">{totalAssigned}</p>
            <span className="text-[11px] text-slate-500 mt-1 block">In your department/zone</span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-orange-200 bg-orange-50/20 shadow-sm">
            <span className="text-xs font-semibold text-orange-600 uppercase tracking-wider">Requires Field Action</span>
            <p className="text-2xl font-black text-orange-600 mt-1">{pendingAction}</p>
            <span className="text-[11px] text-orange-700 mt-1 block">Active work orders</span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-teal-200 bg-teal-50/20 shadow-sm">
            <span className="text-xs font-semibold text-teal-700 uppercase tracking-wider">Pending Citizen Sign-off</span>
            <p className="text-2xl font-black text-teal-700 mt-1">{awaitingVerification}</p>
            <span className="text-[11px] text-teal-800 mt-1 block">Proof uploaded</span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Remediated & Closed</span>
            <p className="text-2xl font-black text-emerald-600 mt-1">{resolved}</p>
            <span className="text-[11px] text-slate-500 mt-1 block">Citizen verified</span>
          </div>
        </div>

        {/* Assigned Complaints Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-navy-900">Assigned Municipal Grievances</h3>
              <p className="text-xs text-slate-500">Execute repairs, review AI estimates, and submit before-and-after proof</p>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="text-xs p-2 rounded-lg border border-slate-300 focus:outline-none"
              >
                <option value="All">All Priorities</option>
                <option value="Emergency">Emergency</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="text-xs p-2 rounded-lg border border-slate-300 focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Assigned">Assigned</option>
                <option value="Work In Progress">Work In Progress</option>
                <option value="Awaiting Citizen Verification">Awaiting Verification</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-400 text-xs">
              <Clock className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
              Loading assigned grievances...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-xs">
              No matching work orders found.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <div key={item._id} className="p-5 hover:bg-slate-50 transition flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-navy-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                        {item.complaintNumber}
                      </span>
                      <StatusBadge status={item.status} size="sm" />
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                        item.priority === 'Emergency' ? 'bg-red-100 text-red-700' :
                        item.priority === 'High' ? 'bg-orange-100 text-orange-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {item.priority}
                      </span>
                      <span className="text-[11px] text-slate-500 font-semibold">
                        {item.category}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-navy-900">{item.title}</h4>

                    <p className="text-xs text-slate-600 line-clamp-1">{item.description}</p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {item.location?.address || `${item.location?.ward}, Hyderabad`}
                      </span>
                      {item.slaDeadline && (
                        <span className="text-amber-700 font-medium">
                          SLA Deadline: {new Date(item.slaDeadline).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {item.status === 'Assigned' && (
                      <button
                        onClick={() => handleUpdateStatus(item._id, 'Officer Accepted')}
                        className="text-xs bg-sky-600 hover:bg-sky-700 text-white font-bold px-3 py-1.5 rounded-lg transition"
                      >
                        Accept Work Order
                      </button>
                    )}

                    {(item.status === 'Officer Accepted' || item.status === 'Assigned') && (
                      <button
                        onClick={() => handleUpdateStatus(item._id, 'Work In Progress')}
                        className="text-xs bg-orange-600 hover:bg-orange-700 text-white font-bold px-3 py-1.5 rounded-lg transition"
                      >
                        Begin Field Work
                      </button>
                    )}

                    {['Work In Progress', 'Officer Accepted', 'Assigned'].includes(item.status) && (
                      <Link
                        to={`/officer/resolve/${item._id}`}
                        className="text-xs bg-teal-600 hover:bg-teal-700 text-white font-bold px-3 py-1.5 rounded-lg transition flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Submit Resolution
                      </Link>
                    )}

                    <Link
                      to={`/complaint/${item.complaintNumber}`}
                      className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3 py-1.5 rounded-lg transition flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View Full Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OfficerDashboard;
