import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import { 
  User, Lock, Palette, Bell, 
  Check, AlertCircle, Save, ShieldAlert 
} from 'lucide-react';

const Settings = () => {
  const { user, updateProfile, updatePassword } = useAuth();
  
  // Profile form state
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Notification toggles
  const [notifSettings, setNotifSettings] = useState({
    approvals: true,
    hiring: true,
    projects: false,
    system: true
  });

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMessage('');
    setProfileError('');
    
    const res = await updateProfile(profileName, profileEmail);
    if (res.success) {
      setProfileMessage('Profile settings updated successfully!');
    } else {
      setProfileError(res.error);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordMessage('');
    setPasswordError('');

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }

    const res = await updatePassword(currentPassword, newPassword);
    if (res.success) {
      setPasswordMessage('Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setPasswordError(res.error);
    }
  };

  const handleNotifToggle = (key) => {
    setNotifSettings({ ...notifSettings, [key]: !notifSettings[key] });
  };

  return (
    <div className="p-8 space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">System Settings</h1>
        <p className="text-xs text-slate-500 mt-1">Configure profile defaults, update passwords, and manage alerts</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Settings */}
        <GlassCard hoverEffect={false}>
          <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-3">
            <User size={18} className="text-primary-500" />
            <h3 className="font-bold text-slate-800 text-sm">Profile Settings</h3>
          </div>

          {profileMessage && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-xl text-xs font-semibold flex items-center gap-2">
              <Check size={14} /> {profileMessage}
            </div>
          )}
          {profileError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-semibold flex items-center gap-2">
              <AlertCircle size={14} /> {profileError}
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1">Your Name</label>
              <input
                type="text" required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full border border-slate-200 px-3 py-2 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1">Email Address</label>
              <input
                type="email" required
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                className="w-full border border-slate-200 px-3 py-2 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1">Security Role</label>
              <input
                type="text" disabled
                value={user?.role || ''}
                className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs text-slate-400 font-semibold select-none cursor-not-allowed"
              />
            </div>

            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white font-semibold text-xs rounded-xl shadow"
            >
              <Save size={14} /> Save Profile
            </button>
          </form>
        </GlassCard>

        {/* Change Password */}
        <GlassCard hoverEffect={false}>
          <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-3">
            <Lock size={18} className="text-primary-500" />
            <h3 className="font-bold text-slate-800 text-sm">Security Controls</h3>
          </div>

          {passwordMessage && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-xl text-xs font-semibold flex items-center gap-2">
              <Check size={14} /> {passwordMessage}
            </div>
          )}
          {passwordError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-semibold flex items-center gap-2">
              <AlertCircle size={14} /> {passwordError}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1">Current Password</label>
              <input
                type="password" required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full border border-slate-200 px-3 py-2 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1">New Password</label>
              <input
                type="password" required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full border border-slate-200 px-3 py-2 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1">Confirm New Password</label>
              <input
                type="password" required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border border-slate-200 px-3 py-2 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white font-semibold text-xs rounded-xl shadow"
            >
              <Save size={14} /> Change Password
            </button>
          </form>
        </GlassCard>

        {/* Theme customization */}
        <GlassCard hoverEffect={false}>
          <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-3">
            <Palette size={18} className="text-primary-500" />
            <h3 className="font-bold text-slate-800 text-sm">Theme Settings</h3>
          </div>
          
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-150 flex items-start gap-2.5">
              <ShieldAlert size={16} className="text-primary-600 shrink-0 mt-0.5" />
              <div className="text-[11px] text-slate-500 leading-snug">
                This portal runs on a <strong>Professional Light Mode Theme</strong>. Dark mode is disabled by configuration.
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-500 block">Active Palette Accent Preview</span>
              <div className="flex gap-2">
                <span className="w-8 h-8 rounded-full gradient-purple-blue ring-2 ring-offset-2 ring-primary-500 cursor-pointer" title="Purple-Blue (Active)" />
                <span className="w-8 h-8 rounded-full gradient-cyan-indigo opacity-50 cursor-pointer" title="Cyan-Indigo" />
                <span className="w-8 h-8 rounded-full gradient-emerald-teal opacity-50 cursor-pointer" title="Emerald-Teal" />
                <span className="w-8 h-8 rounded-full gradient-pink-violet opacity-50 cursor-pointer" title="Pink-Violet" />
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Notification alerts */}
        <GlassCard hoverEffect={false}>
          <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-3">
            <Bell size={18} className="text-primary-500" />
            <h3 className="font-bold text-slate-800 text-sm">Alert Rules</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <div>
                <span className="text-xs font-semibold text-slate-700 block">Recruitment Approvals</span>
                <span className="text-[10px] text-slate-400">Get alerts when resource requests change state</span>
              </div>
              <input
                type="checkbox"
                checked={notifSettings.approvals}
                onChange={() => handleNotifToggle('approvals')}
                className="rounded text-primary-600 focus:ring-primary-500/20"
              />
            </div>

            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <div>
                <span className="text-xs font-semibold text-slate-700 block">Hiring Campaigns</span>
                <span className="text-[10px] text-slate-400">Alert me when new candidates are added</span>
              </div>
              <input
                type="checkbox"
                checked={notifSettings.hiring}
                onChange={() => handleNotifToggle('hiring')}
                className="rounded text-primary-600 focus:ring-primary-500/20"
              />
            </div>

            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <div>
                <span className="text-xs font-semibold text-slate-700 block">Sprint & Project Updates</span>
                <span className="text-[10px] text-slate-400">Alerts when project progress or members change</span>
              </div>
              <input
                type="checkbox"
                checked={notifSettings.projects}
                onChange={() => handleNotifToggle('projects')}
                className="rounded text-primary-600 focus:ring-primary-500/20"
              />
            </div>

            <div className="flex items-center justify-between py-1">
              <div>
                <span className="text-xs font-semibold text-slate-700 block">System Events</span>
                <span className="text-[10px] text-slate-400">General service and maintenance notices</span>
              </div>
              <input
                type="checkbox"
                checked={notifSettings.system}
                onChange={() => handleNotifToggle('system')}
                className="rounded text-primary-600 focus:ring-primary-500/20"
              />
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Settings;
