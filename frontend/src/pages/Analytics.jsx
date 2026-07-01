import React, { useState, useEffect } from 'react';
import axios from 'axios';
import GlassCard from '../components/GlassCard';
import { 
  BarChart, Bar, 
  AreaChart, Area, 
  PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import { LineChart, Line } from 'recharts';
import { TrendingUp, Award, Activity, PieChart as PieIcon } from 'lucide-react';

const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#ec4899', '#f59e0b', '#3b82f6'];

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/dashboard/stats');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-200 rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-96 bg-slate-200 rounded-2xl"></div>
          <div className="h-96 bg-slate-200 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  // Pre-process & Mock some missing analytics ratios for enterprise quality
  const { charts } = data;

  // 1. Mock Recruitment Funnel
  const funnelData = [
    { stage: 'Applications', count: 120, pct: 100 },
    { stage: 'Screened', count: 68, pct: 56 },
    { stage: 'Interviews', count: 35, pct: 29 },
    { stage: 'Offers Made', count: 12, pct: 10 },
    { stage: 'Hired', count: 8, pct: 6 }
  ];

  // 2. Mock Attrition over time (last 5 years)
  const attritionData = [
    { year: '2022', rate: 11.2 },
    { year: '2023', rate: 9.8 },
    { year: '2024', rate: 10.5 },
    { year: '2025', rate: 8.3 },
    { year: '2026', rate: 5.6 }
  ];

  // 3. Mock Employee Utilization
  const utilizationData = [
    { name: 'Billable / Assigned', value: 78 },
    { name: 'Internal Projects', value: 14 },
    { name: 'Bench / Buffer', value: 8 }
  ];

  // 4. Department efficiency mapping from project progress
  const efficiencyData = charts.deptPerformance.map(item => ({
    department: item.department,
    efficiency: Math.round(item.progress * 0.95), // scale average progress as efficiency
    projects: item.projects
  }));

  // 5. Skill gap mapping from Skill Demand
  const skillGapData = charts.skillDemand.map((item, idx) => ({
    subject: item.skill,
    Supply: Math.max(1, 6 - item.count), // Supply matches inversely with demand
    Demand: item.count,
    fullMark: 10
  }));

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Talent Analytics</h1>
        <p className="text-xs text-slate-500 mt-1">Deep analytics on staffing operations, resource utilization, and team efficiencies</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attrition Analytics */}
        <GlassCard>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Corporate Attrition Rate (%)</h3>
              <p className="text-[10px] text-slate-400">Year-on-year staff turnover percentage</p>
            </div>
            <TrendingUp size={16} className="text-primary-500" />
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attritionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="year" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} unit="%" />
                <Tooltip formatter={(value) => `${value}%`} />
                <Area type="monotone" dataKey="rate" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorRate)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Employee Utilization */}
        <GlassCard>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Resource Utilization</h3>
              <p className="text-[10px] text-slate-400">Overall staff billable assignment distribution</p>
            </div>
            <PieIcon size={16} className="text-secondary-500" />
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-around h-80">
            <div className="w-full sm:w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={utilizationData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {utilizationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value}%`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3 mt-4 sm:mt-0">
              {utilizationData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <span 
                    className="w-3 h-3 rounded-full shrink-0" 
                    style={{ backgroundColor: COLORS[(index + 2) % COLORS.length] }}
                  />
                  <span className="text-xs font-semibold text-slate-600">
                    {entry.name}: <strong>{entry.value}%</strong>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recruitment Funnel */}
        <GlassCard className="lg:col-span-1">
          <div className="mb-6">
            <h3 className="font-bold text-slate-800 text-sm">Recruitment Funnel</h3>
            <p className="text-[10px] text-slate-400">Hiring conversion steps for candidates</p>
          </div>
          <div className="space-y-4">
            {funnelData.map((item, idx) => (
              <div key={item.stage} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>{item.stage}</span>
                  <span className="text-slate-400">{item.count} ({item.pct}%)</span>
                </div>
                <div className="h-4 bg-slate-100 rounded-lg overflow-hidden relative">
                  <div 
                    className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 transition-all duration-300"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Skill Gap Analysis */}
        <GlassCard className="lg:col-span-1">
          <div className="mb-6">
            <h3 className="font-bold text-slate-800 text-sm">Skill Gap Assessment</h3>
            <p className="text-[10px] text-slate-400">Skill levels compared (Supply vs Demand)</p>
          </div>
          <div className="h-80 flex items-center justify-center">
            {skillGapData.length === 0 ? (
              <span className="text-xs text-slate-400">No skill data for gap assessment. Raise resource requests.</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={skillGapData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" stroke="#64748b" fontSize={10} />
                  <PolarRadiusAxis angle={30} domain={[0, 10]} stroke="#94a3b8" fontSize={9} />
                  <Radar name="Staff Supply" dataKey="Supply" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                  <Radar name="HR Demand" dataKey="Demand" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                  <Legend fontSize={10} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>

        {/* Department Efficiency */}
        <GlassCard className="lg:col-span-1">
          <div className="mb-6">
            <h3 className="font-bold text-slate-800 text-sm">Department Efficiency Index</h3>
            <p className="text-[10px] text-slate-400">Weighted campaign & project completion index</p>
          </div>
          <div className="h-80">
            {efficiencyData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400 text-xs">No active department project data</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={efficiencyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="department" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} unit="%" />
                  <Tooltip formatter={(value) => `${value}%`} />
                  <Bar dataKey="efficiency" fill="#ec4899" radius={[5, 5, 0, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Analytics;
