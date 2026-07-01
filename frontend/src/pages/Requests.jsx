import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import {
  Plus, Search, Filter, Check, X, FileText,
  AlertTriangle, RefreshCcw, User
} from 'lucide-react';

const DEPARTMENTS = ['All', 'Engineering', 'HR', 'Marketing', 'Sales', 'Product', 'Finance'];
const PRIORITIES   = ['All', 'Low', 'Medium', 'High', 'Critical'];
const STATUSES     = ['All', 'Pending', 'Approved', 'Rejected', 'In Progress'];

const defaultForm = {
  title: '', department: 'Engineering', priority: 'Medium',
  requiredSkills: '', project: '', quantity: 1, description: ''
};

const Requests = () => {
  const { user: currentUser } = useAuth();

  const [requests,       setRequests]       = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [search,         setSearch]         = useState('');
  const [deptFilter,     setDeptFilter]     = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter,   setStatusFilter]   = useState('All');

  const [isFormOpen,  setIsFormOpen]  = useState(false);
  const [formData,    setFormData]    = useState(defaultForm);
  const [formError,   setFormError]   = useState('');
  const [submitting,  setSubmitting]  = useState(false);

  useEffect(() => { fetchRequests(); }, [deptFilter, priorityFilter, statusFilter]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      let q = `?search=${encodeURIComponent(search)}`;
      if (deptFilter     !== 'All') q += `&department=${deptFilter}`;
      if (priorityFilter !== 'All') q += `&priority=${priorityFilter}`;
      if (statusFilter   !== 'All') q += `&status=${statusFilter}`;
      const res = await axios.get(`http://localhost:5000/api/requests${q}`);
      if (res.data.success) setRequests(res.data.data);
    } catch (err) {
      console.error('Error fetching requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await axios.patch(`http://localhost:5000/api/requests/${id}/status`, { status: newStatus });
      if (res.data.success) {
        setRequests(prev => prev.map(r => r._id === id ? { ...r, status: newStatus } : r));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const openForm = () => {
    setFormData(defaultForm);
    setFormError('');
    setIsFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        requiredSkills: formData.requiredSkills.split(',').map(s => s.trim()).filter(Boolean)
      };
      const res = await axios.post('http://localhost:5000/api/requests', payload);
      if (res.data.success) { setIsFormOpen(false); fetchRequests(); }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  const isHR = ['Super Admin', 'HR Manager'].includes(currentUser?.role);

  const inputCls  = "w-full border border-slate-200 bg-white px-3 py-2.5 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition placeholder-slate-400";
  const selectCls = "w-full border border-slate-200 bg-white px-3 py-2.5 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/30 transition";

  return (
    <div className="p-6 space-y-6">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Resource Requests</h1>
          <p className="text-sm text-slate-500 mt-0.5">Hire staff, assign resources, manage approvals</p>
        </div>
        <button
          onClick={openForm}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-700 hover:to-cyan-600 text-white font-semibold text-sm rounded-xl shadow-md transition-all duration-200"
        >
          <Plus size={16} /> Raise Request
        </button>
      </div>

      {/* ── Filters ── */}
      <GlassCard className="p-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
          <form onSubmit={(e) => { e.preventDefault(); fetchRequests(); }} className="relative flex-1 min-w-0">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text" placeholder="Search by request title…"
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 placeholder-slate-400 transition"
            />
          </form>
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2">
              <Filter size={14} className="text-slate-400 shrink-0" />
              <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-sm focus:outline-none">
                {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-sm focus:outline-none">
              {PRIORITIES.map(p => <option key={p}>{p}</option>)}
            </select>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-sm focus:outline-none">
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
            <button onClick={fetchRequests}
              className="px-4 py-2.5 bg-violet-50 text-violet-700 border border-violet-200 rounded-xl text-sm font-semibold hover:bg-violet-100 transition">
              Search
            </button>
          </div>
        </div>
      </GlassCard>

      {/* ── Cards ── */}
      {loading ? (
        <div className="p-16 text-center text-slate-400 text-sm">Loading requests…</div>
      ) : requests.length === 0 ? (
        <div className="p-16 text-center text-slate-400 text-sm">No resource requests found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {requests.map(req => (
            <GlassCard key={req._id} className="flex flex-col justify-between border border-slate-100 hover:border-slate-200 duration-200">
              <div className="space-y-3">
                {/* Badges */}
                <div className="flex justify-between items-center">
                  <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase border ${
                    req.priority === 'Critical' ? 'bg-red-50 text-red-700 border-red-200' :
                    req.priority === 'High'     ? 'bg-orange-50 text-orange-700 border-orange-200' :
                    req.priority === 'Medium'   ? 'bg-blue-50 text-blue-700 border-blue-200' :
                    'bg-slate-100 text-slate-600 border-slate-200'
                  }`}>{req.priority} Priority</span>

                  <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase border ${
                    req.status === 'Approved'    ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                    req.status === 'Rejected'    ? 'bg-red-50 text-red-700 border-red-200' :
                    req.status === 'In Progress' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                    'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>{req.status}</span>
                </div>

                {/* Title */}
                <div>
                  <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                    <FileText size={14} className="text-violet-500 shrink-0" /> {req.title}
                  </h3>
                  <div className="flex flex-wrap gap-3 text-[10px] text-slate-400 font-semibold mt-1.5">
                    <span>Dept: <strong className="text-slate-600">{req.department}</strong></span>
                    <span>Project: <strong className="text-slate-600">{req.project}</strong></span>
                    <span>Qty: <strong className="text-slate-600">{req.quantity}</strong></span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {req.description}
                </p>

                {/* Skills */}
                {(req.requiredSkills || []).length > 0 && (
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Required Skills</span>
                    <div className="flex flex-wrap gap-1">
                      {(req.requiredSkills || []).map((skill, i) => (
                        <span key={i} className="text-[10px] font-semibold bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded-md">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center gap-3">
                <span className="text-[11px] text-slate-400 flex items-center gap-1 font-medium truncate">
                  <User size={11} /> {req.requestedBy?.name || 'Unknown'}
                </span>

                <div className="flex items-center gap-2 shrink-0">
                  {isHR && req.status === 'Pending' && (
                    <>
                      <button
                        onClick={() => handleStatusChange(req._id, 'Rejected')}
                        className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 rounded-lg transition text-xs font-semibold"
                      >
                        <X size={11} /> Reject
                      </button>
                      <button
                        onClick={() => handleStatusChange(req._id, 'Approved')}
                        className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition text-xs font-semibold"
                      >
                        <Check size={11} /> Approve
                      </button>
                    </>
                  )}
                  {isHR && req.status === 'Approved' && (
                    <button
                      onClick={() => handleStatusChange(req._id, 'In Progress')}
                      className="flex items-center gap-1 px-3 py-1.5 bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 rounded-lg transition text-xs font-semibold"
                    >
                      <RefreshCcw size={11} /> In Progress
                    </button>
                  )}
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* ─── Raise Request Modal ─── */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(15,23,42,0.45)', backdropFilter: 'blur(4px)' }}
        >
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">

            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-violet-100 text-violet-600 flex items-center justify-center">
                  <FileText size={16} />
                </div>
                <h3 className="font-bold text-slate-800">Raise Resource Request</h3>
              </div>
              <button onClick={() => setIsFormOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition">
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
                <AlertTriangle size={14} className="shrink-0" /> {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">Position Title <span className="text-red-500">*</span></label>
                <input type="text" required value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Senior Frontend Architect" className={inputCls} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">Department</label>
                  <select value={formData.department}
                    onChange={e => setFormData({ ...formData, department: e.target.value })} className={selectCls}>
                    {DEPARTMENTS.filter(d => d !== 'All').map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">Priority</label>
                  <select value={formData.priority}
                    onChange={e => setFormData({ ...formData, priority: e.target.value })} className={selectCls}>
                    {PRIORITIES.filter(p => p !== 'All').map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">Project Name <span className="text-red-500">*</span></label>
                  <input type="text" required value={formData.project}
                    onChange={e => setFormData({ ...formData, project: e.target.value })}
                    placeholder="e.g. Cloud Portal" className={inputCls} />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">Quantity</label>
                  <input type="number" required min={1} value={formData.quantity}
                    onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                    className={inputCls} />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">Required Skills (comma separated)</label>
                <input type="text" value={formData.requiredSkills}
                  onChange={e => setFormData({ ...formData, requiredSkills: e.target.value })}
                  placeholder="React, AWS, TypeScript" className={inputCls} />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">Description <span className="text-red-500">*</span></label>
                <textarea required rows={3} value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe why this resource is needed…"
                  className={inputCls + ' resize-none'} />
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setIsFormOpen(false)}
                  className="px-5 py-2.5 border border-slate-200 text-sm font-semibold text-slate-600 rounded-xl hover:bg-slate-100 transition">
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-700 hover:to-cyan-600 text-white font-bold text-sm rounded-xl shadow transition disabled:opacity-60">
                  {submitting
                    ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <Plus size={15} />}
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Requests;
