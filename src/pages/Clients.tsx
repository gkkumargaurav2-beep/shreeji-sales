import { useState } from 'react'
import { Search, Plus, Phone, MapPin, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Badge } from '../components/ui/Badge'

const SEGMENTS = ['Retail Chain', 'Boutique Retail', 'Interior Designer', 'Online Retailer', 'Wholesaler', 'Corporate', 'Other']
const TAGS = ['VIP', 'Repeat', 'Prospect', 'New']

const empty = { name: '', contactPerson: '', phone: '', email: '', city: '', state: '', segment: 'Retail Chain', tags: [] as string[] }

export function Clients() {
  const { clients, addClient } = useApp()
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ ...empty })
  const [saving, setSaving] = useState(false)
  const [lastAdded, setLastAdded] = useState<string | null>(null)

  const filtered = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.code.toLowerCase().includes(search.toLowerCase()) ||
    c.contactPerson.toLowerCase().includes(search.toLowerCase())
  )

  function toggleTag(tag: string) {
    setForm(prev => ({
      ...prev,
      tags: prev.tags.includes(tag) ? prev.tags.filter(t => t !== tag) : [...prev.tags, tag],
    }))
  }

  function handleSave() {
    if (!form.name.trim() || !form.contactPerson.trim() || !form.phone.trim()) return
    setSaving(true)
    addClient(form).then(newClient => {
      setLastAdded(newClient.code)
      setForm({ ...empty })
      setShowModal(false)
      setSaving(false)
      setTimeout(() => setLastAdded(null), 3000)
    })
  }

  const nextCode = `SHD-${String(clients.length + 1).padStart(3, '0')}`

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-semibold">Client Master</h1>
          <p className="text-gray-500 text-sm mt-0.5">{clients.length} clients registered</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover rounded-lg text-white text-sm font-medium transition-colors"
        >
          <Plus size={15} /> Add Client
        </button>
      </div>

      {lastAdded && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-4 py-3 text-emerald-400 text-sm flex items-center gap-2">
          <span className="text-lg">✓</span> Client <strong>{lastAdded}</strong> added successfully!
        </div>
      )}

      <div className="relative max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, code, or contact…"
          className="w-full bg-surface-800 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent/50"
        />
      </div>

      <div className="bg-surface-800 border border-white/5 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/5">
              {['Code', 'Name', 'Contact Person', 'Phone', 'City / State', 'Segment', 'Business', 'Tags'].map(h => (
                <th key={h} className="text-left text-gray-500 text-xs font-medium px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                <td className="px-4 py-3">
                  <span className="font-mono text-accent text-xs bg-accent/10 px-2 py-1 rounded">{c.code}</span>
                </td>
                <td className="px-4 py-3 text-white font-medium text-xs">{c.name}</td>
                <td className="px-4 py-3 text-gray-300 text-xs">{c.contactPerson}</td>
                <td className="px-4 py-3">
                  <span className="flex items-center gap-1 text-gray-400 text-xs">
                    <Phone size={11} />{c.phone}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="flex items-center gap-1 text-gray-400 text-xs">
                    <MapPin size={11} />{c.city}{c.state ? `, ${c.state}` : ''}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs">{c.segment}</td>
                <td className="px-4 py-3 text-xs">
                  {c.totalBusiness > 0
                    ? <span className="text-emerald-400 font-semibold">₹{(c.totalBusiness / 1000).toFixed(0)}K</span>
                    : <span className="text-gray-600">New</span>
                  }
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1 flex-wrap">
                    {c.tags.map(t => <Badge key={t} variant="tag" value={t} />)}
                    {c.tags.length === 0 && <span className="text-gray-600 text-xs">—</span>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-500">No clients match your search.</div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-surface-800 border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
              <div>
                <h2 className="text-white font-semibold">Add New Client</h2>
                <p className="text-gray-500 text-xs mt-0.5">Will be assigned code <span className="text-accent font-mono font-medium">{nextCode}</span></p>
              </div>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-gray-400 text-xs font-medium">Client / Company Name *</label>
                <input
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Rajesh Furnishings Pvt Ltd"
                  className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Contact Person *</label>
                  <input
                    value={form.contactPerson}
                    onChange={e => setForm(p => ({ ...p, contactPerson: e.target.value }))}
                    placeholder="Full name"
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">Phone *</label>
                  <input
                    value={form.phone}
                    onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                    placeholder="10-digit mobile"
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-400 text-xs font-medium">Email</label>
                <input
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  placeholder="email@company.com"
                  className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">City</label>
                  <input
                    value={form.city}
                    onChange={e => setForm(p => ({ ...p, city: e.target.value }))}
                    placeholder="Mumbai"
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-gray-400 text-xs font-medium">State</label>
                  <input
                    value={form.state}
                    onChange={e => setForm(p => ({ ...p, state: e.target.value }))}
                    placeholder="Maharashtra"
                    className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent/60"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-400 text-xs font-medium">Segment</label>
                <select
                  value={form.segment}
                  onChange={e => setForm(p => ({ ...p, segment: e.target.value }))}
                  className="w-full bg-surface-700 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/60"
                >
                  {SEGMENTS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-400 text-xs font-medium">Tags</label>
                <div className="flex gap-2 flex-wrap">
                  {TAGS.map(tag => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        form.tags.includes(tag)
                          ? 'bg-accent/20 text-accent border-accent/40'
                          : 'bg-surface-700 text-gray-400 border-white/10 hover:border-white/20'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-white/5 flex gap-3">
              <button
                onClick={handleSave}
                disabled={saving || !form.name.trim() || !form.contactPerson.trim() || !form.phone.trim()}
                className="flex-1 py-2.5 bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-white text-sm font-medium transition-colors"
              >
                {saving ? 'Saving…' : `Save Client (${nextCode})`}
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
