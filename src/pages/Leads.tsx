import { useState } from 'react'
import { Search, Plus, ChevronRight, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Badge } from '../components/ui/Badge'
import type { LeadStage, Priority } from '../types'

const stages: LeadStage[] = ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost']
const priorities: Priority[] = ['High', 'Medium', 'Low']
const sources = ['Direct Visit', 'Exhibition', 'WhatsApp', 'Instagram', 'Cold Call', 'Repeat Order', 'Referral', 'Trade Show', 'Other']

const emptyForm = {
  clientCode: '',
  clientName: '',
  title: '',
  stage: 'New' as LeadStage,
  priority: 'Medium' as Priority,
  assignedTo: '',
  source: 'Direct Visit',
  value: '',
  expectedClosureDate: '',
  notes: '',
}

export function Leads() {
  const { clients, leads, addLead } = useApp()
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState<LeadStage | 'All'>('All')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ ...emptyForm })
  const [saving, setSaving] = useState(false)
  const [flash, setFlash] = useState('')

  const filtered = leads.filter(l => {
    const matchStage = stageFilter === 'All' || l.stage === stageFilter
    const matchSearch =
      l.clientName.toLowerCase().includes(search.toLowerCase()) ||
      l.title.toLowerCase().includes(search.toLowerCase()) ||
      l.clientCode.toLowerCase().includes(search.toLowerCase())
    return matchStage && matchSearch
  })

  function handleSave() {
    if (!form.clientCode.trim() || !form.title.trim() || !form.assignedTo.trim()) return
    setSaving(true)
    setTimeout(() => {
      addLead({
        clientCode: form.clientCode,
        clientName: form.clientName || form.clientCode,
        title: form.title,
        stage: form.stage,
        priority: form.priority,
        assignedTo: form.assignedTo,
        source: form.source,
        value: Number(form.value) || 0,
        expectedClosureDate: form.expectedClosureDate,
        notes: form.notes,
      })
      setFlash(`Lead "${form.title}" added!`)
      setForm({ ...emptyForm })
      setShowModal(false)
      setSaving(false)
      setTimeout(() => setFlash(''), 3000)
    }, 400)
  }

  const totalValue = filtered.reduce((s, l) => s + l.value, 0)

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-semibold">Leads</h1>
          <p className="text-gray-500 text-sm mt-0.5">{filtered.length} leads · ₹{(totalValue / 1000).toFixed(0)}K pipeline value</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover rounded-lg text-white text-sm font-medium transition-colors"
        >
          <Plus size={15} /> New Lead
        </button>
      </div>

      {flash && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-4 py-3 text-emerald-400 text-sm">
          ✓ {flash}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search leads…"
            className="bg-surface-800 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent/50 w-48"
          />
        </div>
        <div className="flex items-center gap-1 bg-surface-800 border border-white/5 rounded-lg p-1 overflow-x-auto">
          <button
            onClick={() => setStageFilter('All')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${stageFilter === 'All' ? 'bg-accent text-white' : 'text-gray-400 hover:text-white'}`}
          >All</button>
          {stages.map(s => (
            <button
              key={s}
              onClick={() => setStageFilter(s)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${stageFilter === s ? 'bg-accent text-white' : 'text-gray-400 hover:text-white'}`}
            >{s}</button>
          ))}
        </div>
      </div>

      {/* Lead cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map(lead => (
          <div key={lead.id} className="bg-surface-800 border border-white/5 rounded-xl p-4 hover:border-white/10 transition-colors cursor-pointer group">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium text-sm truncate">{lead.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-mono text-accent text-xs">{lead.clientCode}</span>
                  <span className="text-gray-500 text-xs truncate">{lead.clientName}</span>
                </div>
              </div>
              <ChevronRight size={14} className="text-gray-600 group-hover:text-gray-400 shrink-0 mt-0.5 transition-colors" />
            </div>
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <Badge variant="stage" value={lead.stage} />
              <Badge variant="priority" value={lead.priority} />
            </div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 text-gray-400">
                <span className="w-6 h-6 rounded-full bg-accent/20 text-accent text-xs flex items-center justify-center font-bold">
                  {lead.assignedTo.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </span>
                {lead.assignedTo.split(' ')[0]}
              </div>
              <span className="text-emerald-400 font-semibold">
                {lead.value > 0 ? `₹${(lead.value / 1000).toFixed(0)}K` : '—'}
              </span>
              {lead.expectedClosureDate && (
                <span className="text-gray-500">Close: {lead.expectedClosureDate.slice(5)}</span>
              )}
            </div>
            {lead.notes && (
              <p className="text-gray-500 text-xs mt-3 line-clamp-2 border-t border-white/5 pt-2">{lead.notes}</p>
            )}
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-gray-500">No leads match your filters.</div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-surface-800 border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 sticky top-0 bg-surface-800 z-10">
              <h2 className="text-white font-semibold">New Lead</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              {/* Client code with autocomplete */}
              <div className="space-y-1.5">
                <label className="text-gray-400 text-xs font-medium">Client Code *</label>
                <select
                  value={form.clientCode}
                  onChange={e => {
                    const c = clients.find(c => c.code === e.target.value)
                    setForm(p => ({ ...p, clientCode: e.target.value, clientName: c?.name || '' }))
                  }}
                  className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/60"
                >
                  <option value="">— Select Client —</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.code}>{c.code} — {c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-400 text-xs font-medium">Lead Title *</label>
                <input
                  value={form.title}
                  onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Summer Bedsheet Collection Order"
                  className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Stage</label>
                  <select value={form.stage} onChange={e => setForm(p => ({ ...p, stage: e.target.value as LeadStage }))}
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/60">
                    {stages.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Priority</label>
                  <select value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value as Priority }))}
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/60">
                    {priorities.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Assigned To *</label>
                  <input
                    value={form.assignedTo}
                    onChange={e => setForm(p => ({ ...p, assignedTo: e.target.value }))}
                    placeholder="Sales rep name"
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Source</label>
                  <select value={form.source} onChange={e => setForm(p => ({ ...p, source: e.target.value }))}
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/60">
                    {sources.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Est. Value (₹)</label>
                  <input
                    type="number"
                    value={form.value}
                    onChange={e => setForm(p => ({ ...p, value: e.target.value }))}
                    placeholder="e.g. 85000"
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Expected Closure</label>
                  <input
                    type="date"
                    value={form.expectedClosureDate}
                    onChange={e => setForm(p => ({ ...p, expectedClosureDate: e.target.value }))}
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/60"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-400 text-xs font-medium">Notes</label>
                <textarea
                  value={form.notes}
                  onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                  rows={2}
                  placeholder="Any additional context…"
                  className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60 resize-none"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-white/5 flex gap-3">
              <button
                onClick={handleSave}
                disabled={saving || !form.clientCode || !form.title.trim() || !form.assignedTo.trim()}
                className="flex-1 py-2.5 bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-white text-sm font-medium transition-colors"
              >
                {saving ? 'Saving…' : 'Save Lead'}
              </button>
              <button onClick={() => setShowModal(false)} className="px-5 py-2.5 bg-white/5 hover:bg-white/10 rounded-lg text-gray-300 text-sm font-medium transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
