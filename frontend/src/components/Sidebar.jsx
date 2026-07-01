import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  FolderKanban, 
  LineChart, 
  Settings as SettingsIcon,
  Activity
} from 'lucide-react';

const Sidebar = () => {
  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Employees', path: '/employees', icon: Users },
    { name: 'Resource Requests', path: '/requests', icon: FileText },
    { name: 'Projects', path: '/projects', icon: FolderKanban },
    { name: 'Analytics', path: '/analytics', icon: LineChart },
    { name: 'Settings', path: '/settings', icon: SettingsIcon },
  ];

  return (
    <aside className="w-64 glass-panel border-r border-slate-200/50 h-screen flex flex-col z-20">
      {/* Brand logo container */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-100 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white shadow shadow-primary-200 animate-pulse">
          <Activity size={16} />
        </div>
        <div className="flex flex-col">
          <span className="font-extrabold text-slate-800 text-sm uppercase tracking-wider">HR Pulse</span>
          <span className="text-[10px] text-slate-400 font-medium">Dashboard Hub</span>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-primary-500/10 to-secondary-500/10 text-primary-700 border-l-4 border-primary-500 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`
              }
            >
              <Icon size={18} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-100 text-[11px] text-slate-400 text-center shrink-0">
        &copy; {new Date().getFullYear()} HR Pulse Inc. <br /> All Rights Reserved.
      </div>
    </aside>
  );
};

export default Sidebar;
