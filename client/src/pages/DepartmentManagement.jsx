import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, 
  Plus, 
  ArrowLeft, 
  Clock, 
  Mail, 
  Phone, 
  Users, 
  FileText,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';

export const DepartmentManagement = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    contactEmail: '',
    contactPhone: '',
    SLAHours: 24,
    categories: ''
  });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/admin/departments');
      if (res.data?.success) {
        setDepartments(res.data.departments || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/departments', {
        ...formData,
        categories: formData.categories.split(',').map(c => c.trim()).filter(Boolean)
      });
      if (res.data?.success) {
        setShowModal(false);
        setFormData({ name: '', code: '', description: '', contactEmail: '', contactPhone: '', SLAHours: 24, categories: '' });
        fetchDepartments();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create department');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-navy-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Command Center
          </Link>

          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 bg-navy-900 hover:bg-navy-800 text-teal-300 font-bold text-xs px-4 py-2 rounded-xl transition"
          >
            <Plus className="w-4 h-4" />
            Add New Department
          </button>
        </div>

        {/* Page Header */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-700 uppercase tracking-widest">
            <Building2 className="w-4 h-4" />
            Municipal Engineering Administration
          </div>
          <h1 className="text-2xl font-black text-navy-900">Department Directory & SLA Controls</h1>
          <p className="text-xs text-slate-500">
            Configure municipal departments, assign designated officers, and enforce public grievance SLA turnaround targets.
          </p>
        </div>

        {/* Department Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((d) => (
            <div key={d._id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-navy-900 bg-slate-100 px-2.5 py-1 rounded border border-slate-200">
                  {d.code}
                </span>
                <span className="text-xs bg-purple-50 text-purple-700 font-bold px-2.5 py-1 rounded border border-purple-200">
                  SLA: {d.SLAHours}h
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-navy-900">{d.name}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{d.description}</p>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{d.contactEmail || 'dept@prajavaani.gov.in'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{d.contactPhone || '+91 40 2320 0000'}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs font-semibold">
                <span className="text-slate-500 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                  {d.officerCount || 1} Assigned Officers
                </span>
                <span className="text-orange-600 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" />
                  {d.activeComplaintsCount || 0} Active
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Modal for Creating New Department */}
        {showModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-200 space-y-4">
              <h3 className="text-lg font-bold text-navy-900">Add Municipal Department</h3>

              <form onSubmit={handleCreate} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Department Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Parks & Urban Forestry"
                    className="w-full text-xs p-2 rounded-lg border border-slate-300"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Department Code *</label>
                    <input
                      type="text"
                      required
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      placeholder="e.g. PARKS"
                      className="w-full text-xs p-2 rounded-lg border border-slate-300 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Standard SLA (Hours)</label>
                    <input
                      type="number"
                      required
                      value={formData.SLAHours}
                      onChange={(e) => setFormData({ ...formData, SLAHours: Number(e.target.value) })}
                      className="w-full text-xs p-2 rounded-lg border border-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full text-xs p-2 rounded-lg border border-slate-300"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Email</label>
                    <input
                      type="email"
                      value={formData.contactEmail}
                      onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                      className="w-full text-xs p-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone</label>
                    <input
                      type="text"
                      value={formData.contactPhone}
                      onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                      className="w-full text-xs p-2 rounded-lg border border-slate-300"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-navy-900 text-white text-xs font-bold rounded-lg"
                  >
                    Save Department
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DepartmentManagement;
