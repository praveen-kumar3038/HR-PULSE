import React from 'react';
import GlassCard from './GlassCard';

const StatCard = ({ title, value, icon: Icon, colorClass = 'gradient-purple-blue' }) => {
  return (
    <GlassCard className="flex items-center gap-4 relative overflow-hidden">
      {/* Background soft circle accent */}
      <div className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full opacity-10 ${colorClass}`} />
      
      {/* Icon frame */}
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shrink-0 shadow-md ${colorClass}`}>
        <Icon size={22} />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <span className="text-xs font-semibold text-slate-500 block uppercase tracking-wider mb-1 truncate">
          {title}
        </span>
        <h3 className="text-2xl font-bold text-slate-800 tracking-tight truncate">
          {value}
        </h3>
      </div>
    </GlassCard>
  );
};

export default StatCard;
