import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import {
  Plus, Calendar, Users, Trash2, Edit2,
  X, RefreshCw, FolderKanban, Save, AlertCircle
} from 'lucide-react';

const DEPARTMENTS = ['All', 'Engineering', 'HR', 'Marketing', 'Sales', 'Product', 'Finance'];
const STATUSES    = ['All', 'Planning', 'Active', 'Completed', 'Delayed'];

const defaultForm = {
  name: '', description: '', deadline: '',
  department: 'Engineering', status: 'Planning',
  progress: 0, teamMembers: []
};

const Projects = () => {
  const { user: currentUser } = useAuth();

  const [projects,     setProjects]     = useState([]);
  const [employees,    setEmployees]    = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [deptFilter,   setDeptFilter]   = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modal,        setModal]        = useState(null); // null | 'create' | 'edit'
  const [selectedProj, setSelectedProj] = useState(null);
  const [formData,     setFormData]     = useState(defaultForm);
  const [formError,    setFormError]    = useState('');
  const [submitting,   setSubmitting]   = useState(false);

  useEffect(() => {
    fetchProjects();
    fetchEmployees();
  }, [deptFilter, statusFilter]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (deptFilter   !== 'All') params.append('department', deptFilter);
      if (statusFilter !== 'All') params.append('status', statusFilter);
      const res = await axios.get(`http://localhost:5000/api/projects?${params.toString()}`);
      if (res.data.success) setProjects(res.data.data);
    } catch (err) {
      console.error('Error loading projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/employees');
      if (res.data.success) setEmployees(res.data.data);
    } catch (err) {
      console.error('Error loading employees:', err);
    }
  };

  const openCreate = () => {
    setFormData(defaultForm);
    setFormError('');
    setSelectedProj(null);
    setModal('create');
  };

  const openEdit = (proj) => {
    setFormData({
      name:        proj.name || '',
      description: proj.description || '',
      deadline:    proj.deadline ? new Date(proj.deadline).toISOString().split('T')[0] : '',
      department:  proj.department || 'Engineering',
      status:      proj.status || 'Planning',
      progress:    proj.progress || 0,
      teamMembers: (proj.teamMembers || []).map(m => m._id || m)
    });
    setFormError('');
    setSelectedProj(proj);
    setModal('edit');
  };

  const closeModal = () => {
    setModal(null);
    setSelectedProj(null);
    setFormError('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/projects/${id}`);
      fetchProjects();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    }
  };

  const toggleMember = (empId) => {
    const current = formData.teamMembers;
    setFormData({
      ...formData,
      teamMembers: current.includes(empId)
        ? current.filter(id => id !== empId)
        : [...current, empId]
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      if (modal === 'create') {
        await axios.post('http://localhost:5000/api/projects', formData);
      } else {
        await axios.put(`http://localhost:5000/api/projects/${selectedProj._id}`, formData);
      }
      closeModal();
      fetchProjects();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error saving project.');
    } finally {
      setSubmitting(false);
    }
  };

  const isHR       = ['Super Admin', 'HR Manager'].includes(currentUser?.role);
  const isDeptHead = currentUser?.role === 'Department Head';

  const inputCls  = "w-full border border-slate-200 bg-white px-3 py-2.5 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition placeholder-slate-400";
  const selectCls = "w-full border border-slate-200 bg-white px-3 py-2.5 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/30 transition";

  return (
    <div className="p-6 space-y-6">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Project Hub</h1>
          <p className="text-sm text-slate-500 mt-0.5">Track sprints, campaigns, and assign resource teams</p>
        </div>
        {isHR && (
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-700 hover:to-cyan-600 text-white font-semibold text-sm rounded-xl shadow-md transition-all duration-200"
          >
            <Plus size={16} /> New Project
          </button>
        )}
      </div>

      {/* ── Filters ── */}
      <GlassCard className="p-4">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Dept:</span>
              <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-none">
                {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Status:</span>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-none">
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <button
            onClick={fetchProjects}
            title="Reload"
            className="p-2 text-slate-400 hover:text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </GlassCard>

      {/* ── Project Grid ── */}
      {loading ? (
        <div className="p-16 text-center text-slate-400 text-sm">Loading projects…</div>
      ) : projects.length === 0 ? (
        <div className="p-16 text-center text-slate-400 text-sm">No projects found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map(proj => (
            <GlassCard key={proj._id} className="flex flex-col justify-between border border-slate-100 hover:border-slate-200 duration-200">
              <div className="space-y-3">
                {/* Card header */}
                <div className="flex justify-between items-start">
                  <div className="min-w-0 pr-2">
                    <h3 className="font-bold text-slate-800 text-sm truncate">{proj.name}</h3>
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">{proj.department}</span>
                  </div>
                  <span className={`shrink-0 px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase border ${
                    proj.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                    proj.status === 'Delayed'   ? 'bg-red-50 text-red-700 border-red-200' :
                    proj.status === 'Active'    ? 'bg-blue-50 text-blue-700 border-blue-200' :
                    'bg-slate-100 text-slate-600 border-slate-200'
                  }`}>{proj.status}</span>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">{proj.description}</p>

                {/* Progress */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-slate-500">
                    <span>Progress</span><span>{proj.progress}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 transition-all duration-300"
                      style={{ width: `${proj.progress}%` }}
                    />
                  </div>
                </div>

                {/* Meta */}
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold">
                  <span className="flex items-center gap-1">
                    <Calendar size={11} /> {new Date(proj.deadline).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users size={11} /> {proj.teamMembers?.length || 0} Staff
                  </span>
                </div>

                {/* Avatars */}
                {(proj.teamMembers || []).length > 0 && (
                  <div className="flex -space-x-2 overflow-hidden pt-1">
                    {proj.teamMembers.slice(0, 5).map(m => (
                      <div key={m._id}
                        title={`${m.name} — ${m.role}`}
                        className="w-7 h-7 rounded-full ring-2 ring-white bg-violet-200 text-violet-800 flex items-center justify-center text-[9px] font-bold shrink-0">
                        {m.name.split(' ').map(n => n[0]).join('')}
                      </div>
                    ))}
                    {proj.teamMembers.length > 5 && (
                      <div className="w-7 h-7 rounded-full ring-2 ring-white bg-slate-200 text-slate-600 flex items-center justify-center text-[9px] font-bold shrink-0">
                        +{proj.teamMembers.length - 5}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Actions */}
              {(isHR || isDeptHead) && (
                <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end gap-1">
                  <button
                    onClick={() => openEdit(proj)}
                    className="p-2 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition"
                    title="Edit Project"
                  >
                    <Edit2 size={14} />
                  </button>
                  {isHR && (
                    <button
                      onClick={() => handleDelete(proj._id)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              )}
            </GlassCard>
          ))}
        </div>
      )}

      {/* ─── Create / Edit Modal ─── */}
      {(modal === 'create' || modal === 'edit') && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-10 overflow-y-auto"
          style={{ background: 'rgba(15,23,42,0.45)', backdropFilter: 'blur(4px)' }}
        >
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 flex flex-col"
            style={{ maxHeight: 'calc(100vh - 80px)' }}>

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-violet-100 text-violet-600 flex items-center justify-center">
                  {modal === 'create' ? <Plus size={16} /> : <Edit2 size={16} />}
                </div>
                <h3 className="font-bold text-slate-800">
                  {modal === 'create' ? 'Create New Project' : `Edit — ${selectedProj?.name}`}
                </h3>
              </div>
              <button onClick={closeModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition">
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2 shrink-0">
                <AlertCircle size={14} className="shrink-0" /> {formError}
              </div>
            )}

            {/* Scrollable form body */}
            <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
              <div className="px-6 py-4 space-y-4">

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">Project Name <span className="text-red-500">*</span></label>
                  <input type="text" required value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Project Phoenix" className={inputCls} />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">Description <span className="text-red-500">*</span></label>
                  <textarea required rows={3} value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Scope and mission description…"
                    className={inputCls + ' resize-none'} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">Department</label>
                    <select value={formData.department}
                      onChange={e => setFormData({ ...formData, department: e.target.value })}
                      className={selectCls}>
                      {DEPARTMENTS.filter(d => d !== 'All').map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">Deadline <span className="text-red-500">*</span></label>
                    <input type="date" required value={formData.deadline}
                      onChange={e => setFormData({ ...formData, deadline: e.target.value })}
                      className={inputCls} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">Status</label>
                    <select value={formData.status}
                      onChange={e => setFormData({ ...formData, status: e.target.value })}
                      className={selectCls}>
                      {STATUSES.filter(s => s !== 'All').map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">Progress %</label>
                    <input type="number" required min={0} max={100} value={formData.progress}
                      onChange={e => setFormData({ ...formData, progress: Number(e.target.value) })}
                      className={inputCls} />
                  </div>
                </div>

                {/* Team Member Picker */}
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-2">
                    Assign Team Members ({formData.teamMembers.length} selected)
                  </label>
                  <div className="max-h-44 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100">
                    {employees.map(emp => {
                      const selected = formData.teamMembers.includes(emp._id);
                      return (
                        <div
                          key={emp._id}
                          onClick={() => toggleMember(emp._id)}
                          className={`flex items-center justify-between px-4 py-2.5 cursor-pointer hover:bg-slate-50 transition ${selected ? 'bg-violet-50/50' : ''}`}
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-700">{emp.name}</p>
                            <p className="text-[10px] text-slate-400">{emp.role} · {emp.department}</p>
                          </div>
                          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition ${
                            selected ? 'bg-violet-600 border-violet-600' : 'border-slate-300 bg-white'
                          }`}>
                            {selected && <Check size={11} color="white" strokeWidth={3} />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/50 shrink-0">
                <button type="button" onClick={closeModal}
                  className="px-5 py-2.5 border border-slate-200 text-sm font-semibold text-slate-600 rounded-xl hover:bg-slate-100 transition">
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-700 hover:to-cyan-600 text-white font-bold text-sm rounded-xl shadow transition disabled:opacity-60">
                  {submitting
                    ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <Save size={15} />}
                  {modal === 'create' ? 'Create Project' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
