import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, 
  UserCheck, 
  Briefcase, 
  FolderGit2, 
  ClipboardCheck, 
  Clock, 
  TrendingUp, 
  BarChart3,
  RefreshCw
} from 'lucide-react';
import StatCard from '../components/StatCard';
import GlassCard from '../components/GlassCard';
import { 
  LineChart, Line, 
  BarChart, Bar, 
  PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#ec4899', '#f59e0b', '#3b82f6'];

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setRefreshing(true);
      const res = await axios.get('http://localhost:5000/api/dashboard/stats');
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-200 rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-200 rounded-2xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-96 bg-slate-200 rounded-2xl"></div>
          <div className="h-96 bg-slate-200 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  const { summary, charts } = stats;

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">System Dashboard</h1>
          <p className="text-xs text-slate-500 mt-1">Real-time enterprise metrics & analytics feed</p>
        </div>
        <button
          onClick={fetchStats}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-white/70 border border-slate-200/50 rounded-xl hover:bg-slate-50 font-medium text-xs text-slate-700 shadow-sm transition hover:shadow duration-200"
        >
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Refreshing...' : 'Refresh Feed'}
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        <StatCard 
          title="Total Employees" 
          value={summary.totalEmployees} 
          icon={Users} 
          colorClass="gradient-purple-blue"
        />
        <StatCard 
          title="Active Staff" 
          value={summary.activeEmployees} 
          icon={UserCheck} 
          colorClass="gradient-emerald-teal"
        />
        <StatCard 
          title="Open Positions" 
          value={summary.openPositions} 
          icon={Briefcase} 
          colorClass="gradient-cyan-indigo"
        />
        <StatCard 
          title="Active Projects" 
          value={summary.ongoingProjects} 
          icon={FolderGit2} 
          colorClass="gradient-pink-violet"
        />
        <StatCard 
          title="Pending Requests" 
          value={summary.pendingRequests} 
          icon={Clock} 
          colorClass="gradient-cyan-indigo"
        />
        <StatCard 
          title="Approved Requests" 
          value={summary.approvedRequests} 
          icon={ClipboardCheck} 
          colorClass="gradient-emerald-teal"
        />
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Workforce Growth & Hiring Trend */}
        <GlassCard>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Workforce Growth Trend</h3>
              <p className="text-[10px] text-slate-400">Monthly new hires added during current year</p>
            </div>
            <TrendingUp size={16} className="text-primary-500" />
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.hiringTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="hires" 
                  stroke="#8b5cf6" 
                  strokeWidth={3} 
                  dot={{ r: 4, strokeWidth: 2 }} 
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Department Employee Distribution */}
        <GlassCard className="flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Employee Distribution</h3>
              <p className="text-[10px] text-slate-400">Staff headcount distributed by department</p>
            </div>
            <BarChart3 size={16} className="text-secondary-500" />
          </div>
          <div className="flex-1 flex flex-col sm:flex-row items-center justify-around h-80">
            <div className="w-full sm:w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.deptDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {charts.deptDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4 sm:mt-0">
              {charts.deptDistribution.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <span 
                    className="w-3 h-3 rounded-full shrink-0" 
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="text-xs font-medium text-slate-600 truncate max-w-28">
                    {entry.name} ({entry.value})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Secondary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Performance */}
        <GlassCard className="lg:col-span-2">
          <div className="mb-6">
            <h3 className="font-bold text-slate-800 text-sm">Department Project Progress</h3>
            <p className="text-[10px] text-slate-400">Average project completion rate (%) by department</p>
          </div>
          <div className="h-80">
            {charts.deptPerformance.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400 text-xs">No active project performance data available</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.deptPerformance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="department" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} unit="%" />
                  <Tooltip formatter={(value) => `${value}%`} />
                  <Bar dataKey="progress" fill="#06b6d4" radius={[6, 6, 0, 0]} barSize={32}>
                    {charts.deptPerformance.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[(index + 1) % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>

        {/* Skill Demand Analysis */}
        <GlassCard>
          <div className="mb-6">
            <h3 className="font-bold text-slate-800 text-sm">Skill Demand Analysis</h3>
            <p className="text-[10px] text-slate-400">Skills requested most in ongoing staffing workflows</p>
          </div>
          <div className="space-y-4">
            {charts.skillDemand.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">No pending/approved resource skills data</div>
            ) : (
              charts.skillDemand.map((skill, index) => {
                const maxVal = Math.max(...charts.skillDemand.map(s => s.count));
                const pct = maxVal > 0 ? (skill.count / maxVal) * 100 : 0;
                return (
                  <div key={skill.skill} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-600">
                      <span>{skill.skill}</span>
                      <span>{skill.count} Request{skill.count > 1 ? 's' : ''}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 transition-all duration-500" 
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Dashboard;
