import { useState } from 'react'
import { Bell, Plus, Calendar, User, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Badge } from '../components/ui/Badge'
import type { Priority } from '../types'

const today = new Date().toISOString().slice(0, 10)
const typeColors: Record<string, string> = {
  Call: 'bg-emerald-500/10 text-emerald-400',
  Visit: 'bg-blue-500/10 text-blue-400',
  Email: 'bg-gray-500/10 text-gray-400',
  WhatsApp: 'bg-teal-500/10 text-teal-400',
}
const typeEmoji: Record<string, string> = { Call: '📞', Visit: '🚶', Email: '📧', WhatsApp: '💬' }

const emptyForm = {
  clientCode: '',
  clientName: '',
  dueDate: '',
  type: 'Call' as 'Call' | 'Visit' | 'Email' | 'WhatsApp',
  notes: '',
  assignedTo: '',
  priority: 'Medium' as Priority,
  linkedLeadId: '',
}

export function FollowUps() {
  const { clients, leads, followUps, addFollowUp, markFollowUpDone } = useApp()
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ ...emptyForm })
  const [saving, setSaving] = useState(false)

  const overdue = followUps.filter(f => f.dueDate < today)
  const dueToday = followUps.filter(f => f.dueDate === today)
  const upcoming = followUps.filter(f => f.dueDate > today)

  const clientLeads = form.clientCode
    ? leads.filter(l => l.clientCode === form.clientCode && !['Won', 'Lost'].includes(l.stage))
    : []

  function handleClientSelect(code: string) {
    const client = clients.find(c => c.code === code)
    setForm(p => ({ ...p, clientCode: code, clientName: client?.name || '' }))
  }

  function handleSave() {
    if (!form.clientCode || !form.dueDate || !form.assignedTo.trim()) return
    setSaving(true)
    setTimeout(() => {
      addFollowUp({
        clientCode: form.clientCode,
        clientName: form.clientName,
        dueDate: form.dueDate,
        type: form.type,
        notes: form.notes,
        assignedTo: form.assignedTo,
        priority: form.priority,
        linkedLeadId: form.linkedLeadId || undefined,
      })
      setForm({ ...emptyForm })
      setShowModal(false)
      setSaving(false)
    }, 300)
  }

  function Section({ title, items, accent }: { title: string; items: typeof followUps; accent: string }) {
    if (items.length === 0) return null
    return (
      <div>
        <h2 className={`text-xs font-semibold uppercase tracking-wider mb-3 ${accent}`}>{title} ({items.length})</h2>
        <div className="space-y-2">
          {items.map(f => (
            <div key={f.id} className="bg-surface-800 border border-white/5 rounded-xl px-4 py-3 flex items-center gap-4 hover:border-white/10 transition-colors group">
              <div className={`w-8 h-8 rounded-lg ${typeColors[f.type]} flex items-center justify-center shrink-0 text-sm`}>
                {typeEmoji[f.type]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-accent text-xs">{f.clientCode}</span>
                  <span className="text-white text-sm font-medium truncate">{f.clientName}</span>
                </div>
                <p className="text-gray-400 text-xs mt-0.5 truncate">{f.notes}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <div className="items-center gap-1 text-gray-500 text-xs hidden md:flex">
                  <User size={11} />{f.assignedTo.split(' ')[0]}
                </div>
                <div className="flex items-center gap-1 text-gray-500 text-xs">
                  <Calendar size={11} />{f.dueDate}
                </div>
                <Badge variant="priority" value={f.priority} />
                <span className={`px-2 py-1 rounded-md text-xs font-medium ${typeColors[f.type]}`}>{f.type}</span>
              </div>
              <button
                onClick={() => markFollowUpDone(f.id)}
                className="opacity-0 group-hover:opacity-100 px-3 py-1.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 text-xs rounded-lg transition-all hover:bg-emerald-500/25"
              >
                Done ✓
              </button>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-semibold">Follow-ups</h1>
          <p className="text-gray-500 text-sm mt-0.5">{followUps.length} pending · {overdue.length} overdue</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover rounded-lg text-white text-sm font-medium transition-colors"
        >
          <Plus size={15} /> Add Follow-up
        </button>
      </div>

      {overdue.length > 0 && (
        <div className="bg-rose-500/5 border border-rose-500/20 rounded-xl p-4 flex items-center gap-3">
          <Bell size={16} className="text-rose-400 shrink-0" />
          <p className="text-rose-300 text-sm">
            <strong>{overdue.length}</strong> follow-up{overdue.length > 1 ? 's are' : ' is'} overdue — action immediately!
          </p>
        </div>
      )}

      {followUps.length === 0 && (
        <div className="text-center py-16 text-gray-500">No follow-ups. Add one or log a meeting with a follow-up date.</div>
      )}

      <Section title="Overdue" items={overdue} accent="text-rose-400" />
      <Section title="Due Today" items={dueToday} accent="text-amber-400" />
      <Section title="Upcoming" items={upcoming} accent="text-gray-400" />

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-surface-800 border border-white/10 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
              <h2 className="text-white font-semibold">Add Follow-up</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-white transition-colors"><X size={18} /></button>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-gray-400 text-xs font-medium">Client *</label>
                <select value={form.clientCode} onChange={e => handleClientSelect(e.target.value)}
                  className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/60">
                  <option value="">— Select Client —</option>
                  {clients.map(c => <option key={c.id} value={c.code}>{c.code} — {c.name}</option>)}
                </select>
              </div>

              {clientLeads.length > 0 && (
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Link to Lead</label>
                  <select value={form.linkedLeadId} onChange={e => setForm(p => ({ ...p, linkedLeadId: e.target.value }))}
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/60">
                    <option value="">— None —</option>
                    {clientLeads.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Due Date *</label>
                  <input type="date" value={form.dueDate} onChange={e => setForm(p => ({ ...p, dueDate: e.target.value }))}
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/60" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Type</label>
                  <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value as typeof form.type }))}
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/60">
                    <option>Call</option><option>Visit</option><option>Email</option><option>WhatsApp</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-400 text-xs font-medium">Notes / Reminder</label>
                <input value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                  placeholder="What to do in this follow-up…"
                  className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Assigned To *</label>
                  <input value={form.assignedTo} onChange={e => setForm(p => ({ ...p, assignedTo: e.target.value }))}
                    placeholder="Sales rep name"
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Priority</label>
                  <select value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value as Priority }))}
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/60">
                    <option>High</option><option>Medium</option><option>Low</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-white/5 flex gap-3">
              <button
                onClick={handleSave}
                disabled={saving || !form.clientCode || !form.dueDate || !form.assignedTo.trim()}
                className="flex-1 py-2.5 bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-white text-sm font-medium transition-colors"
              >
                {saving ? 'Saving…' : 'Add Follow-up'}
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
