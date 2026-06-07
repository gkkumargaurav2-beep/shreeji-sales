import { TrendingUp, CalendarCheck, FileText, ShoppingBag, Bell, Target, ArrowUpRight } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Badge } from '../components/ui/Badge'

const pipelineStages = ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Won']
const pipelineColors: Record<string, string> = {
  New: 'bg-sky-500', Contacted: 'bg-blue-500', Qualified: 'bg-violet-500',
  Proposal: 'bg-amber-500', Negotiation: 'bg-orange-500', Won: 'bg-emerald-500',
}

const today = new Date().toISOString().slice(0, 10)

function StatCard({ icon: Icon, label, value, sub, trend, color }: {
  icon: React.ElementType; label: string; value: string; sub: string; trend?: 'up'; color: string
}) {
  return (
    <div className="bg-surface-800 border border-white/5 rounded-xl p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-gray-400 text-sm font-medium">{label}</span>
        <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center`}>
          <Icon size={16} className="text-white" />
        </div>
      </div>
      <div>
        <p className="text-white text-2xl font-bold tracking-tight">{value}</p>
        <p className="text-gray-500 text-xs mt-1 flex items-center gap-1">
          {trend === 'up' && <ArrowUpRight size={12} className="text-emerald-400" />}
          {sub}
        </p>
      </div>
    </div>
  )
}

export function Dashboard() {
  const { clients, leads, meetings, quotations, orders, followUps } = useApp()

  // Live derived values
  const totalRevenue = orders.reduce((s, o) => s + o.amount, 0)
  const openLeads = leads.filter(l => !['Won', 'Lost'].includes(l.stage))
  const highPriorityLeads = openLeads.filter(l => l.priority === 'High').length
  const thisMonthMeetings = meetings.filter(m => m.date.startsWith('2025-06')).length
  const pendingQuotes = quotations.filter(q => q.status === 'Sent').length

  const stageCounts: Record<string, number> = {}
  const stageValues: Record<string, number> = {}
  leads.forEach(l => {
    stageCounts[l.stage] = (stageCounts[l.stage] || 0) + 1
    stageValues[l.stage] = (stageValues[l.stage] || 0) + l.value
  })
  const maxCount = Math.max(1, ...pipelineStages.map(s => stageCounts[s] || 0))

  const urgentFollowUps = followUps
    .filter(f => f.dueDate <= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))

  // Rep performance derived from leads + meetings
  const repNames = [...new Set(leads.map(l => l.assignedTo))]
  const repStats = repNames.map(name => {
    const repLeads = leads.filter(l => l.assignedTo === name)
    const repMeetings = meetings.filter(m => m.createdBy === name)
    const repRevenue = orders.filter(o => {
      const lead = leads.find(l => l.clientCode === o.clientCode && l.assignedTo === name)
      return !!lead
    }).reduce((s, o) => s + o.amount, 0)
    const initials = name.split(' ').map((n: string) => n[0]).join('')
    return { name, initials, openLeads: repLeads.filter(l => !['Won', 'Lost'].includes(l.stage)).length, meetings: repMeetings.length, revenue: repRevenue }
  })

  // Recent activity — last 5 meetings + orders combined, sorted by date desc
  const recentActivity = [
    ...meetings.slice(0, 3).map(m => ({
      text: `Meeting logged with ${m.clientName}`,
      sub: `${m.createdBy.split(' ')[0]} · ${m.date.slice(5).replace('-', ' ')}`,
      type: 'meeting' as const,
    })),
    ...orders.slice(0, 2).map(o => ({
      text: `${o.orderNumber} confirmed — ${o.clientName}`,
      sub: `System · ${o.orderDate.slice(5).replace('-', ' ')}`,
      type: 'order' as const,
    })),
  ].slice(0, 5)

  return (
    <div className="p-6 space-y-6 max-w-[1400px]">
      <div>
        <h1 className="text-white text-xl font-semibold">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} — Shreeji Home Decor
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={TrendingUp} label="Revenue (All Time)" value={`₹${(totalRevenue / 1000).toFixed(0)}K`} sub={`from ${orders.length} orders`} trend="up" color="bg-emerald-500/20" />
        <StatCard icon={BriefcaseIcon} label="Open Leads" value={String(openLeads.length)} sub={`${highPriorityLeads} high priority`} color="bg-accent/20" />
        <StatCard icon={CalendarCheck} label="Meetings (Jun)" value={String(thisMonthMeetings)} sub={`${meetings.length} total logged`} color="bg-sky-500/20" />
        <StatCard icon={FileText} label="Pending Quotes" value={String(pendingQuotes)} sub="Awaiting acceptance" color="bg-amber-500/20" />
      </div>

      {/* Bento grid */}
      <div className="grid grid-cols-12 gap-4">

        {/* Pipeline */}
        <div className="col-span-12 lg:col-span-8 bg-surface-800 border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-white font-semibold text-sm">Sales Pipeline</h2>
            <span className="text-gray-500 text-xs">{leads.length} total leads · ₹{(leads.reduce((s, l) => s + l.value, 0) / 1000).toFixed(0)}K value</span>
          </div>
          <div className="space-y-2.5">
            {pipelineStages.map(stage => {
              const count = stageCounts[stage] || 0
              const width = (count / maxCount) * 100
              return (
                <div key={stage} className="flex items-center gap-3">
                  <span className="text-gray-400 text-xs w-24 shrink-0">{stage}</span>
                  <div className="flex-1 h-7 bg-surface-700 rounded-md overflow-hidden">
                    <div
                      className={`h-full ${pipelineColors[stage]} opacity-80 rounded-md transition-all duration-500 flex items-center px-2`}
                      style={{ width: `${count > 0 ? Math.max(width, 5) : 0}%` }}
                    >
                      {count > 0 && <span className="text-white text-xs font-semibold">{count}</span>}
                    </div>
                  </div>
                  <span className="text-gray-500 text-xs w-20 text-right shrink-0">
                    {(stageValues[stage] || 0) > 0 ? `₹${((stageValues[stage] || 0) / 1000).toFixed(0)}K` : '—'}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Urgent follow-ups */}
        <div className="col-span-12 lg:col-span-4 bg-surface-800 border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold text-sm">Urgent Follow-ups</h2>
            <Bell size={14} className={urgentFollowUps.length > 0 ? 'text-rose-400' : 'text-gray-500'} />
          </div>
          <div className="space-y-3">
            {urgentFollowUps.length === 0 && (
              <div className="text-center py-6">
                <p className="text-emerald-400 text-sm font-medium">All clear!</p>
                <p className="text-gray-500 text-xs mt-1">No overdue follow-ups</p>
              </div>
            )}
            {urgentFollowUps.slice(0, 4).map(f => (
              <div key={f.id} className="flex items-start gap-2.5 p-3 rounded-lg bg-surface-700/50 border border-white/5">
                <div className="w-7 h-7 rounded-md bg-rose-500/15 flex items-center justify-center shrink-0 mt-0.5">
                  <Bell size={12} className="text-rose-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-medium truncate">{f.clientName}</p>
                  <p className="text-gray-400 text-xs truncate mt-0.5">{f.notes}</p>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="text-xs text-rose-400">{f.dueDate}</span>
                    <span className="text-gray-600">·</span>
                    <span className="text-xs text-gray-500">{f.type}</span>
                  </div>
                </div>
                <Badge variant="priority" value={f.priority} />
              </div>
            ))}
          </div>
        </div>

        {/* Rep performance */}
        <div className="col-span-12 lg:col-span-6 bg-surface-800 border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold text-sm">Rep Activity</h2>
            <Target size={14} className="text-accent" />
          </div>
          {repStats.length === 0 && <p className="text-gray-500 text-sm text-center py-6">No leads assigned yet.</p>}
          <div className="space-y-4">
            {repStats.map(rep => (
              <div key={rep.name} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-accent/20 text-accent text-xs font-bold flex items-center justify-center shrink-0">{rep.initials}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-medium">{rep.name}</p>
                  <p className="text-gray-500 text-xs">{rep.openLeads} open leads · {rep.meetings} meetings</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-emerald-400 text-xs font-semibold">₹{(rep.revenue / 1000).toFixed(0)}K closed</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent activity */}
        <div className="col-span-12 lg:col-span-6 bg-surface-800 border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold text-sm">Recent Activity</h2>
          </div>
          {recentActivity.length === 0 && <p className="text-gray-500 text-sm text-center py-6">No activity yet. Log a meeting or add a lead.</p>}
          <div className="space-y-1">
            {recentActivity.map((item, i) => (
              <div key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-700/50 transition-colors">
                <div className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${item.type === 'meeting' ? 'bg-sky-500/10' : 'bg-emerald-500/10'}`}>
                  {item.type === 'meeting'
                    ? <CalendarCheck size={12} className="text-sky-400" />
                    : <ShoppingBag size={12} className="text-emerald-400" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-gray-200 text-xs font-medium truncate">{item.text}</p>
                </div>
                <span className="text-gray-500 text-xs shrink-0">{item.sub}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top clients */}
        <div className="col-span-12 bg-surface-800 border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold text-sm">Client Directory</h2>
            <span className="text-gray-500 text-xs">{clients.length} clients</span>
          </div>
          {clients.length === 0 && <p className="text-gray-500 text-sm text-center py-6">No clients yet. Add your first client.</p>}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[...clients].sort((a, b) => b.totalBusiness - a.totalBusiness).slice(0, 6).map(c => (
              <div key={c.id} className="p-3 rounded-lg bg-surface-700/50 border border-white/5">
                <p className="text-xs text-gray-500 font-mono">{c.code}</p>
                <p className="text-white text-xs font-medium mt-1 truncate">{c.name.split(' ').slice(0, 2).join(' ')}</p>
                <p className="text-emerald-400 text-sm font-bold mt-1">
                  {c.totalBusiness > 0 ? `₹${(c.totalBusiness / 1000).toFixed(0)}K` : 'New'}
                </p>
                <div className="flex gap-1 mt-2 flex-wrap">
                  {c.tags.map(t => <Badge key={t} variant="tag" value={t} />)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function BriefcaseIcon({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="20" height="14" x="2" y="7" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  )
}
