import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import {
  Search, Plus, Filter, Edit2, Trash2, Eye, X,
  Mail, Phone, Award, Briefcase, Calendar, ShieldCheck,
  Save, AlertCircle, CheckCircle
} from 'lucide-react';

const DEPARTMENTS = ['All', 'Engineering', 'HR', 'Marketing', 'Sales', 'Product', 'Finance'];
const STATUSES_FILTER = ['All', 'Active', 'On Leave', 'Suspended', 'Terminated'];
const STATUSES_FORM = ['Active', 'On Leave', 'Suspended', 'Terminated'];

const defaultForm = {
  name: '', email: '', phone: '',
  department: 'Engineering', role: '', skills: '',
  experienceYears: '', status: 'Active',
  company1: '', role1: '', duration1: '',
  company2: '', role2: '', duration2: ''
};

const Employees = () => {
  const { user: currentUser } = useAuth();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal control
  const [modal, setModal] = useState(null); // null | 'add' | 'edit' | 'view'
  const [selectedEmp, setSelectedEmp] = useState(null);

  // Form
  const [form, setForm] = useState(defaultForm);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Permissions
  const canAdd = ['Super Admin', 'HR Manager', 'Recruiter'].includes(currentUser?.role);
  const canEdit = ['Super Admin', 'HR Manager'].includes(currentUser?.role);

  useEffect(() => {
    fetchEmployees();
  }, [deptFilter, statusFilter]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (deptFilter !== 'All') params.append('department', deptFilter);
      if (statusFilter !== 'All') params.append('status', statusFilter);

      const res = await axios.get(`http://localhost:5000/api/employees?${params.toString()}`);
      if (res.data.success) setEmployees(res.data.data);
    } catch (err) {
      console.error('Fetch employees error:', err);
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setForm(defaultForm);
    setFormError('');
    setFormSuccess('');
    setSelectedEmp(null);
    setModal('add');
  };

  const openEdit = (emp) => {
    const exp1 = emp.experienceDetails?.[0] || {};
    const exp2 = emp.experienceDetails?.[1] || {};
    setForm({
      name: emp.name || '',
      email: emp.email || '',
      phone: emp.phone || '',
      department: emp.department || 'Engineering',
      role: emp.role || '',
      skills: (emp.skills || []).join(', '),
      experienceYears: emp.experienceYears || '',
      status: emp.status || 'Active',
      company1: exp1.company || '',
      role1: exp1.role || '',
      duration1: exp1.duration || '',
      company2: exp2.company || '',
      role2: exp2.role || '',
      duration2: exp2.duration || ''
    });
    setFormError('');
    setFormSuccess('');
    setSelectedEmp(emp);
    setModal('edit');
  };

  const openView = (emp) => {
    setSelectedEmp(emp);
    setModal('view');
  };

  const closeModal = () => {
    setModal(null);
    setSelectedEmp(null);
    setFormError('');
    setFormSuccess('');
  };

  const handleFormChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const buildPayload = () => {
    const experienceDetails = [];
    if (form.company1 && form.role1) {
      experienceDetails.push({ company: form.company1, role: form.role1, duration: form.duration1 });
    }
    if (form.company2 && form.role2) {
      experienceDetails.push({ company: form.company2, role: form.role2, duration: form.duration2 });
    }
    return {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      department: form.department,
      role: form.role.trim(),
      skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
      experienceYears: Number(form.experienceYears) || 0,
      status: form.status,
      experienceDetails
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!form.name || !form.email || !form.phone || !form.role) {
      setFormError('Name, Email, Phone and Job Title are required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = buildPayload();
      if (modal === 'add') {
        await axios.post('http://localhost:5000/api/employees', payload);
        setFormSuccess('Employee added successfully!');
      } else {
        await axios.put(`http://localhost:5000/api/employees/${selectedEmp._id}`, payload);
        setFormSuccess('Employee updated successfully!');
      }
      fetchEmployees();
      setTimeout(() => closeModal(), 1200);
    } catch (err) {
      setFormError(err.response?.data?.message || 'An error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (emp) => {
    if (!window.confirm(`Are you sure you want to remove ${emp.name}?`)) return;
    try {
      await axios.delete(`http://localhost:5000/api/employees/${emp._id}`);
      fetchEmployees();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    }
  };

  const InputField = ({ label, required, children }) => (
    <div>
      <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wide">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );

  const inputCls = "w-full border border-slate-200 bg-white px-3 py-2.5 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition placeholder-slate-400";
  const selectCls = "w-full border border-slate-200 bg-white px-3 py-2.5 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/30 transition";

  return (
    <div className="p-6 space-y-6">

      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Employee Directory</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage staff profiles, assignments and skills</p>
        </div>
        {canAdd && (
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-700 hover:to-cyan-600 text-white font-semibold text-sm rounded-xl shadow-md transition-all duration-200"
          >
            <Plus size={16} /> Add Employee
          </button>
        )}
      </div>

      {/* ── Filters ── */}
      <GlassCard className="p-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
          <form
            onSubmit={(e) => { e.preventDefault(); fetchEmployees(); }}
            className="relative flex-1 min-w-0"
          >
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by name or email…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 placeholder-slate-400 transition"
            />
          </form>

          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2">
              <Filter size={14} className="text-slate-400 shrink-0" />
              <select
                value={deptFilter}
                onChange={e => setDeptFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-sm focus:outline-none"
              >
                {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-sm focus:outline-none"
            >
              {STATUSES_FILTER.map(s => <option key={s}>{s}</option>)}
            </select>
            <button
              onClick={fetchEmployees}
              className="px-4 py-2.5 bg-violet-50 text-violet-700 border border-violet-200 rounded-xl text-sm font-semibold hover:bg-violet-100 transition"
            >
              Search
            </button>
          </div>
        </div>
      </GlassCard>

      {/* ── Table ── */}
      <GlassCard className="p-0 overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-slate-400 text-sm">Loading employee records…</div>
        ) : employees.length === 0 ? (
          <div className="p-16 text-center text-slate-400 text-sm">No employees found matching your filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-5 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Employee</th>
                  <th className="px-5 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Department</th>
                  <th className="px-5 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider hidden md:table-cell">Role</th>
                  <th className="px-5 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-5 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Project</th>
                  <th className="px-5 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map(emp => (
                  <tr key={emp._id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                          {emp.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 text-sm truncate">{emp.name}</p>
                          <p className="text-xs text-slate-400 truncate">{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">{emp.department}</td>
                    <td className="px-5 py-4 text-sm text-slate-600 hidden md:table-cell max-w-40 truncate">{emp.role}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        emp.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        emp.status === 'On Leave' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                        emp.status === 'Suspended' ? 'bg-red-50 text-red-700 border-red-200' :
                        'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>
                        {emp.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm hidden lg:table-cell">
                      {emp.currentProject
                        ? <span className="text-violet-600 font-medium">{emp.currentProject.name}</span>
                        : <span className="text-slate-400 italic text-xs">Unassigned</span>
                      }
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        {/* View Profile */}
                        <button
                          onClick={() => openView(emp)}
                          title="View Profile"
                          className="p-2 rounded-lg text-slate-400 hover:text-violet-600 hover:bg-violet-50 transition-colors"
                        >
                          <Eye size={15} />
                        </button>
                        {/* Edit */}
                        {canEdit && (
                          <button
                            onClick={() => openEdit(emp)}
                            title="Edit Employee"
                            className="p-2 rounded-lg text-slate-400 hover:text-cyan-600 hover:bg-cyan-50 transition-colors"
                          >
                            <Edit2 size={15} />
                          </button>
                        )}
                        {/* Delete */}
                        {canEdit && (
                          <button
                            onClick={() => handleDelete(emp)}
                            title="Delete"
                            className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {/* ───────────────────────────────────────────────── */}
      {/* ADD / EDIT MODAL                                  */}
      {/* ───────────────────────────────────────────────── */}
      {(modal === 'add' || modal === 'edit') && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-10 overflow-y-auto"
          style={{ background: 'rgba(15,23,42,0.45)', backdropFilter: 'blur(4px)' }}>
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 flex flex-col"
            style={{ maxHeight: 'calc(100vh - 80px)' }}>

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-violet-100 text-violet-600 flex items-center justify-center">
                  {modal === 'add' ? <Plus size={16} /> : <Edit2 size={16} />}
                </div>
                <h2 className="font-bold text-slate-800 text-base">
                  {modal === 'add' ? 'Add New Employee' : `Edit — ${selectedEmp?.name}`}
                </h2>
              </div>
              <button onClick={closeModal} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition">
                <X size={18} />
              </button>
            </div>

            {/* Alerts */}
            {formError && (
              <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-700 shrink-0">
                <AlertCircle size={15} className="shrink-0" /> {formError}
              </div>
            )}
            {formSuccess && (
              <div className="mx-6 mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-sm text-emerald-700 shrink-0">
                <CheckCircle size={15} className="shrink-0" /> {formSuccess}
              </div>
            )}

            {/* Form Body — scrollable */}
            <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
              <div className="px-6 py-4 space-y-5">

                {/* Basic Info */}
                <div>
                  <p className="text-xs font-extrabold text-violet-600 uppercase tracking-widest mb-3">Basic Information</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField label="Full Name" required>
                      <input type="text" required value={form.name}
                        onChange={e => handleFormChange('name', e.target.value)}
                        placeholder="e.g. Jane Smith" className={inputCls} />
                    </InputField>
                    <InputField label="Email Address" required>
                      <input type="email" required value={form.email}
                        onChange={e => handleFormChange('email', e.target.value)}
                        placeholder="jane@company.com" className={inputCls} />
                    </InputField>
                    <InputField label="Phone Number" required>
                      <input type="text" required value={form.phone}
                        onChange={e => handleFormChange('phone', e.target.value)}
                        placeholder="+1 (555) 000-0000" className={inputCls} />
                    </InputField>
                    <InputField label="Years of Experience" required>
                      <input type="number" required min={0} max={50} value={form.experienceYears}
                        onChange={e => handleFormChange('experienceYears', e.target.value)}
                        placeholder="e.g. 5" className={inputCls} />
                    </InputField>
                  </div>
                </div>

                {/* Role & Department */}
                <div>
                  <p className="text-xs font-extrabold text-violet-600 uppercase tracking-widest mb-3">Position Details</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField label="Job Title" required>
                      <input type="text" required value={form.role}
                        onChange={e => handleFormChange('role', e.target.value)}
                        placeholder="e.g. Senior Engineer" className={inputCls} />
                    </InputField>
                    <InputField label="Department">
                      <select value={form.department}
                        onChange={e => handleFormChange('department', e.target.value)}
                        className={selectCls}>
                        {DEPARTMENTS.filter(d => d !== 'All').map(d => <option key={d}>{d}</option>)}
                      </select>
                    </InputField>
                    <InputField label="Employment Status">
                      <select value={form.status}
                        onChange={e => handleFormChange('status', e.target.value)}
                        className={selectCls}>
                        {STATUSES_FORM.map(s => <option key={s}>{s}</option>)}
                      </select>
                    </InputField>
                    <InputField label="Skills (comma-separated)">
                      <input type="text" value={form.skills}
                        onChange={e => handleFormChange('skills', e.target.value)}
                        placeholder="React, Node.js, AWS" className={inputCls} />
                    </InputField>
                  </div>
                </div>

                {/* Work Experience */}
                <div>
                  <p className="text-xs font-extrabold text-violet-600 uppercase tracking-widest mb-3">Work History (optional)</p>
                  <div className="space-y-3">
                    {/* Job 1 */}
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Previous Position 1</p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input type="text" value={form.company1}
                          onChange={e => handleFormChange('company1', e.target.value)}
                          placeholder="Company name" className={inputCls + ' text-xs'} />
                        <input type="text" value={form.role1}
                          onChange={e => handleFormChange('role1', e.target.value)}
                          placeholder="Job title" className={inputCls + ' text-xs'} />
                        <input type="text" value={form.duration1}
                          onChange={e => handleFormChange('duration1', e.target.value)}
                          placeholder="Duration (e.g. 2 years)" className={inputCls + ' text-xs'} />
                      </div>
                    </div>

                    {/* Job 2 */}
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Previous Position 2</p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input type="text" value={form.company2}
                          onChange={e => handleFormChange('company2', e.target.value)}
                          placeholder="Company name" className={inputCls + ' text-xs'} />
                        <input type="text" value={form.role2}
                          onChange={e => handleFormChange('role2', e.target.value)}
                          placeholder="Job title" className={inputCls + ' text-xs'} />
                        <input type="text" value={form.duration2}
                          onChange={e => handleFormChange('duration2', e.target.value)}
                          placeholder="Duration (e.g. 3 years)" className={inputCls + ' text-xs'} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Buttons — always visible */}
              <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/50 shrink-0">
                <button type="button" onClick={closeModal}
                  className="px-5 py-2.5 border border-slate-200 text-sm font-semibold text-slate-600 rounded-xl hover:bg-slate-100 transition">
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-700 hover:to-cyan-600 text-white font-bold text-sm rounded-xl shadow transition disabled:opacity-60">
                  {submitting ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Save size={15} />
                  )}
                  {modal === 'add' ? 'Save Employee' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────── */}
      {/* VIEW PROFILE MODAL                                */}
      {/* ───────────────────────────────────────────────── */}
      {modal === 'view' && selectedEmp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(6px)' }}
        >
          {/* Modal Container */}
          <div
            className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 flex flex-col"
            style={{ maxHeight: '90vh' }}
          >

            {/* ── Fixed Gradient Header ── */}
            <div className="bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-6 rounded-t-2xl relative shrink-0">
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition"
              >
                <X size={16} />
              </button>
              <div className="flex items-center gap-4 pr-10">
                <div className="w-16 h-16 rounded-2xl bg-white/20 border-2 border-white/30 text-white flex items-center justify-center font-black text-xl shadow-lg shrink-0">
                  {selectedEmp.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h3 className="text-xl font-black text-white leading-tight truncate">{selectedEmp.name}</h3>
                  <p className="text-white/80 text-sm font-medium mt-0.5 truncate">{selectedEmp.role}</p>
                  <span className={`mt-2 inline-flex items-center px-3 py-0.5 rounded-full text-xs font-bold ${
                    selectedEmp.status === 'Active' ? 'bg-emerald-500 text-white' :
                    selectedEmp.status === 'On Leave' ? 'bg-amber-400 text-white' :
                    selectedEmp.status === 'Suspended' ? 'bg-red-500 text-white' :
                    'bg-white/20 text-white'
                  }`}>
                    {selectedEmp.status}
                  </span>
                </div>
              </div>
            </div>

            {/* ── Scrollable Body ── */}
            <div className="flex-1 overflow-y-auto bg-slate-50 px-6 py-5 space-y-4">

              {/* Contact Info Grid */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-4">Contact & Details</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-violet-100 text-violet-600 flex items-center justify-center shrink-0">
                      <Mail size={14} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Email</p>
                      <p className="text-xs font-semibold text-slate-700 truncate mt-0.5">{selectedEmp.email}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-cyan-100 text-cyan-600 flex items-center justify-center shrink-0">
                      <Phone size={14} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Phone</p>
                      <p className="text-xs font-semibold text-slate-700 mt-0.5">{selectedEmp.phone || '—'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                      <Briefcase size={14} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Department</p>
                      <p className="text-xs font-semibold text-slate-700 mt-0.5">{selectedEmp.department}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center shrink-0">
                      <Calendar size={14} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Experience</p>
                      <p className="text-xs font-semibold text-slate-700 mt-0.5">{selectedEmp.experienceYears} Years</p>
                    </div>
                  </div>
                  {selectedEmp.joinedDate && (
                    <div className="flex items-start gap-3 col-span-2">
                      <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                        <Award size={14} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Joined</p>
                        <p className="text-xs font-semibold text-slate-700 mt-0.5">
                          {new Date(selectedEmp.joinedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                      </div>
                    </div>
                  )}
                  {selectedEmp.currentProject && (
                    <div className="flex items-start gap-3 col-span-2">
                      <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                        <Briefcase size={14} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Current Project</p>
                        <p className="text-xs font-semibold text-violet-700 mt-0.5">{selectedEmp.currentProject?.name || '—'}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Skills */}
              {(selectedEmp.skills || []).length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                  <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-3">
                    <ShieldCheck size={13} className="text-violet-500" /> Skills
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(selectedEmp.skills || []).map((skill, i) => (
                      <span key={i} className="text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-200 px-3 py-1 rounded-lg">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Work History */}
              {(selectedEmp.experienceDetails || []).length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                  <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-3">
                    <Award size={13} className="text-cyan-500" /> Work History
                  </p>
                  <div className="space-y-2">
                    {(selectedEmp.experienceDetails || []).map((exp, i) => (
                      <div key={i} className="flex items-center justify-between gap-3 py-2.5 px-3 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-slate-800 truncate">{exp.role}</p>
                          <p className="text-xs text-slate-500 mt-0.5 truncate">{exp.company}</p>
                        </div>
                        <span className="text-[10px] font-bold px-2.5 py-1 bg-white border border-slate-200 text-slate-600 rounded-lg shrink-0">
                          {exp.duration}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ── Fixed Footer ── */}
            <div className="shrink-0 px-6 py-4 border-t border-slate-100 bg-white rounded-b-2xl">
              <button
                onClick={closeModal}
                className="w-full py-2.5 text-sm font-semibold text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
