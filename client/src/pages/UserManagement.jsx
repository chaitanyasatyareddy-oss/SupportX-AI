import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  ArrowLeft, 
  Search, 
  ShieldCheck, 
  Briefcase, 
  User, 
  CheckCircle2, 
  XCircle,
  Clock
} from 'lucide-react';
import api from '../services/api';

export const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users', {
        params: { role: roleFilter || undefined }
      });
      if (res.data?.success) {
        setUsers(res.data.users || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId) => {
    try {
      const res = await api.put(`/admin/users/${userId}/toggle-status`);
      if (res.data?.success) {
        fetchUsers();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Status toggle failed');
    }
  };

  const filtered = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.phone.includes(search)
  );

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
          <span className="text-xs text-slate-400 font-mono">
            {filtered.length} Users Listed
          </span>
        </div>

        {/* Header */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-900 uppercase tracking-widest">
            <Users className="w-4 h-4" />
            Security & Identity Directory
          </div>
          <h1 className="text-2xl font-black text-navy-900">User Access Management</h1>
          <p className="text-xs text-slate-500">
            View registered citizens, departmental officers, and administrators with role-based access controls.
          </p>
        </div>

        {/* Controls Bar */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {['', 'citizen', 'officer', 'admin'].map((r) => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`text-xs font-bold px-3 py-1.5 rounded-lg transition capitalize ${
                  roleFilter === r
                    ? 'bg-navy-900 text-teal-300'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {r || 'All Roles'}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search user name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-slate-400 text-xs">
              <Clock className="w-6 h-6 animate-spin mx-auto mb-2 text-navy-900" />
              Loading user accounts...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="p-3.5">User</th>
                    <th className="p-3.5">Contact</th>
                    <th className="p-3.5">Role</th>
                    <th className="p-3.5">Department / Zone</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50 transition">
                      <td className="p-3.5 font-bold text-navy-900 flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-slate-200 text-navy-900 font-bold flex items-center justify-center text-xs">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <p>{u.name}</p>
                          <p className="text-[10px] text-slate-400 font-normal">Joined: {new Date(u.createdAt).toLocaleDateString()}</p>
                        </div>
                      </td>
                      <td className="p-3.5 text-slate-600">
                        <p>{u.email}</p>
                        <p className="text-[11px] text-slate-400">{u.phone}</p>
                      </td>
                      <td className="p-3.5">
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded capitalize ${
                          u.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                          u.role === 'officer' ? 'bg-blue-100 text-blue-700' :
                          'bg-teal-50 text-teal-700'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-600">
                        <p className="font-medium text-navy-900">{u.department?.name || '—'}</p>
                        <p className="text-[11px] text-slate-400">{u.wardZone || 'Citizen Zone'}</p>
                      </td>
                      <td className="p-3.5">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                          u.isActive ? 'text-emerald-700' : 'text-rose-600'
                        }`}>
                          {u.isActive ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                          {u.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => handleToggleStatus(u._id)}
                          className="text-xs font-bold text-slate-600 hover:text-navy-900 underline"
                        >
                          {u.isActive ? 'Disable' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
