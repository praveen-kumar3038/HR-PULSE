import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Bell, LogOut, User, Check, AlertCircle, Shield } from 'lucide-react';
import axios from 'axios';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // refresh notifications every 30s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/notifications');
      if (res.data.success) {
        setNotifications(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/notifications/${id}/read`);
      setNotifications(prev =>
        prev.map(n => (n._id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark read:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.put('http://localhost:5000/api/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <nav className="h-16 glass-panel border-b border-slate-200/50 flex items-center justify-between px-6 sticky top-0 z-30">
      <div>
        <h2 className="text-xl font-bold text-slate-800 tracking-wide flex items-center gap-2">
          <span>HR Pulse</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary-100 text-primary-700 border border-primary-200/50 font-normal">
            Enterprise
          </span>
        </h2>
      </div>

      <div className="flex items-center gap-4">
        {/* Notifications Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-full transition relative duration-200"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                {unreadCount}
              </span>
            )}
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-3 w-80 bg-white border border-slate-200/60 rounded-xl shadow-lg z-50 overflow-hidden glass-panel">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                <span className="font-semibold text-slate-800 text-sm">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs text-primary-600 hover:text-primary-800 flex items-center gap-1 font-medium"
                  >
                    <Check size={14} /> Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-slate-400 text-sm">No notifications</div>
                ) : (
                  notifications.map(n => (
                    <div
                      key={n._id}
                      onClick={() => markAsRead(n._id)}
                      className={`p-4 flex items-start gap-3 hover:bg-slate-50 transition cursor-pointer ${
                        !n.read ? 'bg-primary-50/20' : ''
                      }`}
                    >
                      <div className="mt-0.5">
                        {n.type === 'success' && <Check size={16} className="text-emerald-500" />}
                        {n.type === 'danger' && <AlertCircle size={16} className="text-red-500" />}
                        {n.type === 'info' && <Bell size={16} className="text-blue-500" />}
                        {n.type === 'warning' && <AlertCircle size={16} className="text-amber-500" />}
                      </div>
                      <div className="flex-1">
                        <p className={`text-xs text-slate-700 leading-relaxed ${!n.read ? 'font-semibold' : ''}`}>
                          {n.message}
                        </p>
                        <span className="text-[10px] text-slate-400 block mt-1">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      {!n.read && <span className="w-2 h-2 rounded-full bg-primary-600 mt-2 shrink-0"></span>}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Info & Logout */}
        <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
          <div className="text-right">
            <span className="text-sm font-semibold text-slate-700 block leading-tight">{user?.name}</span>
            <span className="text-[11px] font-medium text-slate-500 flex items-center justify-end gap-1">
              <Shield size={10} className="text-primary-500" />
              {user?.role}
            </span>
          </div>

          <div className="w-9 h-9 rounded-full bg-primary-500 text-white flex items-center justify-center font-bold text-sm shadow shadow-primary-200">
            {user?.name?.split(' ').map(n => n[0]).join('')}
          </div>

          <button
            onClick={logout}
            className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-full transition duration-200"
            title="Log Out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
