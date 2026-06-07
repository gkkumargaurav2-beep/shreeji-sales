import { useState } from 'react'
import { Plus, MapPin, Clock, Users, ChevronDown, ChevronUp, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { Meeting } from '../types'

const typeBg: Record<string, string> = {
  Visit: 'bg-blue-500/10 text-blue-400',
  Call: 'bg-emerald-500/10 text-emerald-400',
  Video: 'bg-violet-500/10 text-violet-400',
  Exhibition: 'bg-amber-500/10 text-amber-400',
}

const emptyForm = {
  clientCode: '',
  clientName: '',
  leadId: '',
  date: new Date().toISOString().slice(0, 10),
  time: '',
  location: '',
  type: 'Visit' as Meeting['type'],
  attendees: '',
  discussionPoints: '',
  actionItems: '',
  nextFollowUpDate: '',
  outcome: '',
  createdBy: '',
}

export function Meetings() {
  const { clients, leads, meetings, addMeeting, addFollowUp } = useApp()
  const [expanded, setExpanded] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ ...emptyForm })
  const [saving, setSaving] = useState(false)
  const [flash, setFlash] = useState('')

  function handleClientSelect(code: string) {
    const client = clients.find(c => c.code === code)
    setForm(p => ({ ...p, clientCode: code, clientName: client?.name || '' }))
  }

  function handleSave() {
    if (!form.clientCode || !form.date || !form.createdBy.trim()) return
    setSaving(true)
    setTimeout(() => {
      const discussionPoints = form.discussionPoints.split('\n').map(s => s.trim()).filter(Boolean)
      const actionItems = form.actionItems.split('\n').map(s => s.trim()).filter(Boolean)
      const attendees = form.attendees.split(',').map(s => s.trim()).filter(Boolean)

      addMeeting({
        clientCode: form.clientCode,
        clientName: form.clientName,
        leadId: form.leadId || undefined,
        date: form.date,
        time: form.time,
        location: form.location,
        type: form.type,
        attendees: attendees.length > 0 ? attendees : [form.createdBy],
        discussionPoints,
        actionItems,
        nextFollowUpDate: form.nextFollowUpDate,
        outcome: form.outcome,
        createdBy: form.createdBy,
      })

      // Auto-create follow-up if date provided
      if (form.nextFollowUpDate && form.clientCode) {
        addFollowUp({
          clientCode: form.clientCode,
          clientName: form.clientName,
          dueDate: form.nextFollowUpDate,
          type: 'Call',
          notes: `Follow-up from meeting on ${form.date}${form.outcome ? ` — ${form.outcome}` : ''}`,
          assignedTo: form.createdBy,
          priority: 'Medium',
          linkedLeadId: form.leadId || undefined,
        })
      }

      setFlash(`Meeting with ${form.clientName || form.clientCode} logged!`)
      setForm({ ...emptyForm })
      setShowModal(false)
      setSaving(false)
      setTimeout(() => setFlash(''), 3000)
    }, 400)
  }

  const clientLeads = form.clientCode
    ? leads.filter(l => l.clientCode === form.clientCode && !['Won', 'Lost'].includes(l.stage))
    : []

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-semibold">Meeting & Visit Log</h1>
          <p className="text-gray-500 text-sm mt-0.5">{meetings.length} meetings recorded</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover rounded-lg text-white text-sm font-medium transition-colors"
        >
          <Plus size={15} /> Log Meeting
        </button>
      </div>

      {flash && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-4 py-3 text-emerald-400 text-sm">
          ✓ {flash} Follow-up auto-created if date was set.
        </div>
      )}

      {/* Meeting cards */}
      <div className="space-y-3">
        {meetings.length === 0 && (
          <div className="text-center py-16 text-gray-500">No meetings yet. Click "Log Meeting" to start.</div>
        )}
        {meetings.map(m => (
          <div key={m.id} className="bg-surface-800 border border-white/5 rounded-xl overflow-hidden">
            <button
              onClick={() => setExpanded(prev => prev === m.id ? null : m.id)}
              className="w-full px-5 py-4 flex items-center gap-4 text-left hover:bg-white/[0.02] transition-colors"
            >
              <div className={`px-2.5 py-1.5 rounded-lg text-xs font-medium shrink-0 ${typeBg[m.type]}`}>
                {m.type}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-accent text-xs">{m.clientCode}</span>
                  <span className="text-white font-medium text-sm">{m.clientName}</span>
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 flex-wrap">
                  <span className="flex items-center gap-1"><Clock size={10} />{m.date}{m.time ? ` ${m.time}` : ''}</span>
                  {m.location && <span className="flex items-center gap-1"><MapPin size={10} />{m.location}</span>}
                  <span className="flex items-center gap-1"><Users size={10} />{m.attendees.join(', ')}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-gray-400 text-xs hidden md:block max-w-[200px] truncate">{m.outcome}</span>
                {expanded === m.id ? <ChevronUp size={14} className="text-gray-500" /> : <ChevronDown size={14} className="text-gray-500" />}
              </div>
            </button>

            {expanded === m.id && (
              <div className="border-t border-white/5 px-5 py-4 grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <p className="text-gray-500 text-xs font-medium mb-2 uppercase tracking-wider">Discussion Points</p>
                  {m.discussionPoints.length === 0
                    ? <p className="text-gray-600 text-xs">None recorded</p>
                    : <ul className="space-y-1.5">
                        {m.discussionPoints.map((d, i) => (
                          <li key={i} className="flex items-start gap-2 text-gray-300 text-xs">
                            <span className="w-4 h-4 rounded bg-accent/15 text-accent text-xs flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                            {d}
                          </li>
                        ))}
                      </ul>
                  }
                </div>
                <div>
                  <p className="text-gray-500 text-xs font-medium mb-2 uppercase tracking-wider">Action Items</p>
                  {m.actionItems.length === 0
                    ? <p className="text-gray-600 text-xs">None recorded</p>
                    : <ul className="space-y-1.5">
                        {m.actionItems.map((a, i) => (
                          <li key={i} className="flex items-start gap-2 text-gray-300 text-xs">
                            <span className="w-4 h-4 rounded bg-amber-500/15 text-amber-400 text-[10px] flex items-center justify-center shrink-0 mt-0.5">✓</span>
                            {a}
                          </li>
                        ))}
                      </ul>
                  }
                </div>
                <div className="space-y-3">
                  {m.outcome && (
                    <div>
                      <p className="text-gray-500 text-xs font-medium mb-1 uppercase tracking-wider">Outcome</p>
                      <p className="text-gray-300 text-xs">{m.outcome}</p>
                    </div>
                  )}
                  {m.nextFollowUpDate && (
                    <div>
                      <p className="text-gray-500 text-xs font-medium mb-1 uppercase tracking-wider">Next Follow-up</p>
                      <span className="text-accent text-xs font-medium">{m.nextFollowUpDate}</span>
                    </div>
                  )}
                  <div>
                    <p className="text-gray-500 text-xs font-medium mb-1 uppercase tracking-wider">Logged By</p>
                    <span className="text-gray-300 text-xs">{m.createdBy}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-surface-800 border border-white/10 rounded-2xl w-full max-w-xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 sticky top-0 bg-surface-800 z-10">
              <h2 className="text-white font-semibold">Log Meeting / Visit</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-white transition-colors"><X size={18} /></button>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-gray-400 text-xs font-medium">Client *</label>
                <select
                  value={form.clientCode}
                  onChange={e => handleClientSelect(e.target.value)}
                  className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/60"
                >
                  <option value="">— Select Client —</option>
                  {clients.map(c => <option key={c.id} value={c.code}>{c.code} — {c.name}</option>)}
                </select>
              </div>

              {clientLeads.length > 0 && (
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Link to Lead (optional)</label>
                  <select
                    value={form.leadId}
                    onChange={e => setForm(p => ({ ...p, leadId: e.target.value }))}
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/60"
                  >
                    <option value="">— No lead linked —</option>
                    {clientLeads.map(l => <option key={l.id} value={l.id}>{l.title} ({l.stage})</option>)}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Date *</label>
                  <input type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/60" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Time</label>
                  <input type="time" value={form.time} onChange={e => setForm(p => ({ ...p, time: e.target.value }))}
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/60" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Type</label>
                  <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value as Meeting['type'] }))}
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/60">
                    <option>Visit</option><option>Call</option><option>Video</option><option>Exhibition</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-400 text-xs font-medium">Location / Mode</label>
                <input value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))}
                  placeholder="Client office, Phone Call, Zoom, Bhilad showroom…"
                  className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60" />
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-400 text-xs font-medium">Attendees (comma separated)</label>
                <input value={form.attendees} onChange={e => setForm(p => ({ ...p, attendees: e.target.value }))}
                  placeholder="Arjun Desai, Rajesh Mehta"
                  className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60" />
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-400 text-xs font-medium">Discussion Points <span className="text-gray-600">(one per line)</span></label>
                <textarea rows={4} value={form.discussionPoints} onChange={e => setForm(p => ({ ...p, discussionPoints: e.target.value }))}
                  placeholder={"Pricing for 300TC range\nMOQ discussion\nPackaging preference"}
                  className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60 resize-none" />
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-400 text-xs font-medium">Action Items <span className="text-gray-600">(one per line)</span></label>
                <textarea rows={3} value={form.actionItems} onChange={e => setForm(p => ({ ...p, actionItems: e.target.value }))}
                  placeholder={"Send revised price list by Friday\nShare fabric samples by courier"}
                  className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60 resize-none" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Outcome Summary</label>
                  <input value={form.outcome} onChange={e => setForm(p => ({ ...p, outcome: e.target.value }))}
                    placeholder="Positive. Quotation requested."
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Next Follow-up Date</label>
                  <input type="date" value={form.nextFollowUpDate} onChange={e => setForm(p => ({ ...p, nextFollowUpDate: e.target.value }))}
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/60" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-400 text-xs font-medium">Logged By (Sales Rep) *</label>
                <input value={form.createdBy} onChange={e => setForm(p => ({ ...p, createdBy: e.target.value }))}
                  placeholder="Your name"
                  className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60" />
              </div>

              {form.nextFollowUpDate && (
                <div className="bg-accent/10 border border-accent/20 rounded-lg px-3 py-2 text-accent text-xs">
                  A follow-up reminder will be auto-created for <strong>{form.nextFollowUpDate}</strong>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-white/5 flex gap-3">
              <button
                onClick={handleSave}
                disabled={saving || !form.clientCode || !form.date || !form.createdBy.trim()}
                className="flex-1 py-2.5 bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-white text-sm font-medium transition-colors"
              >
                {saving ? 'Saving…' : 'Save Meeting'}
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
