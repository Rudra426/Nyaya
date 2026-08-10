import { useEffect, useState } from 'react'
import { AnalyticsAPI, ScheduleAPI } from '../api.js'
import SLABadge from '../components/SLABadge.jsx'
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { LayoutDashboard, Users, AlertTriangle, Activity, Play } from 'lucide-react'

const COLORS = {
  FAST: '#22c55e',
  REGULAR: '#eab308',
  COMPLEX: '#ef4444',
  null: '#94a3b8'
}

export default function AdminDashboard() {
  const [pendency, setPendency] = useState(null)
  const [distribution, setDistribution] = useState(null)
  const [breaches, setBreaches] = useState([])
  const [judgeLoad, setJudgeLoad] = useState(null)
  const [running, setRunning] = useState(false)

  const loadAll = () => {
    AnalyticsAPI.pendency().then((r) => setPendency(r.data)).catch(() => {})
    AnalyticsAPI.trackDistribution().then((r) => setDistribution(r.data.distribution)).catch(() => {})
    AnalyticsAPI.slaBreaches().then((r) => setBreaches(r.data.breaches)).catch(() => {})
    AnalyticsAPI.judgeLoad().then((r) => setJudgeLoad(r.data.judge_load)).catch(() => {})
  }

  useEffect(loadAll, [])

  const runScheduler = async () => {
    setRunning(true)
    try {
      const res = await ScheduleAPI.run()
      alert(`Scheduler run complete: ${res.data.scheduled} cases scheduled`)
      loadAll()
    } finally {
      setRunning(false)
    }
  }

  const stageData = pendency ? Object.entries(pendency.by_stage).map(([name, value]) => ({ name, value })) : []
  const pieData = distribution ? Object.entries(distribution).map(([name, value]) => ({ name: name === 'null' ? 'UNASSIGNED' : name, value, fill: COLORS[name] })) : []

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 p-2 rounded-lg">
            <LayoutDashboard className="text-blue-600" size={24} />
          </div>
          <div>
            <h2 className="font-bold text-xl text-slate-800">System Analytics</h2>
            <p className="text-sm text-slate-500">Real-time overview of court operations</p>
          </div>
        </div>
        <button
          onClick={runScheduler} disabled={running}
          className="flex items-center gap-2 bg-slate-900 text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-slate-800 hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Play size={16} className={running ? "animate-pulse" : ""} />
          {running ? 'Running Scheduler...' : 'Run Auto-Scheduler'}
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 text-slate-500 mb-2">
            <Activity size={18} />
            <p className="text-sm font-medium uppercase tracking-wider">Total Cases</p>
          </div>
          <p className="text-4xl font-bold text-slate-800">{pendency?.total_cases ?? '—'}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 text-red-500 mb-2">
            <AlertTriangle size={18} />
            <p className="text-sm font-medium uppercase tracking-wider">SLA Breaches</p>
          </div>
          <p className="text-4xl font-bold text-red-600">{breaches.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm col-span-2">
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-4">Cases by Stage</p>
          <div className="h-20 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageData} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <RechartsTooltip cursor={{fill: '#f1f5f9'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm col-span-1">
          <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-4">Track Distribution</h3>
          <div className="h-48 w-full">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={70} stroke="none">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-4">
            {distribution && Object.entries(distribution).map(([track, count]) => (
              <div key={track} className="flex items-center justify-between">
                <SLABadge track={track === 'null' ? null : track} />
                <span className="text-sm font-medium text-slate-600">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm col-span-2 flex flex-col">
          <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-4">SLA Breaches (Bottlenecks)</h3>
          <div className="flex-1 overflow-y-auto pr-2" style={{ maxHeight: '250px' }}>
            {breaches.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <Activity size={32} className="mb-2 opacity-50" />
                <p className="text-sm">No SLA breaches currently. The system is healthy.</p>
              </div>
            )}
            <div className="space-y-2">
              {breaches.map((b) => (
                <div key={b.cnr} className="flex items-center justify-between text-sm bg-red-50 text-red-900 border border-red-100 p-3 rounded-lg">
                  <span className="font-semibold">{b.cnr}</span>
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={14} className="text-red-500" />
                    <span className="text-red-700 font-medium">{b.days_open} days open / {b.sla_days} day SLA</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Users size={18} className="text-slate-500" />
          <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider">Judge Load (Hearings Assigned)</h3>
        </div>
        <div className="flex gap-3 flex-wrap text-sm">
          {judgeLoad && Object.entries(judgeLoad).map(([judge, count]) => (
            <div key={judge} className="flex items-center bg-slate-50 border border-slate-200 rounded-lg px-4 py-2">
              <span className="text-slate-500 mr-2">Judge {judge === 'null' ? 'Unassigned' : judge}</span>
              <span className="font-bold text-slate-800 bg-white px-2 py-0.5 rounded shadow-sm">{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
