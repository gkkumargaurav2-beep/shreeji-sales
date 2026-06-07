import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import type { Client, Lead, Meeting, Quotation, Order, FollowUp } from '../types'
import {
  clients as mockClients, leads as mockLeads, meetings as mockMeetings,
  quotations as mockQuotations, orders as mockOrders, followUps as mockFollowUps,
} from '../data/mockData'
import { supabase as _supabase } from '../lib/supabase'

const USE_SUPABASE = !!_supabase
// Safe cast — we always check USE_SUPABASE before using sb
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sb = _supabase as any

interface AppState {
  clients: Client[]
  leads: Lead[]
  meetings: Meeting[]
  quotations: Quotation[]
  orders: Order[]
  followUps: FollowUp[]
  loading: boolean
}

interface AppActions {
  addClient: (c: Omit<Client, 'id' | 'code' | 'createdAt' | 'totalBusiness'>) => Promise<Client>
  addLead: (l: Omit<Lead, 'id' | 'createdAt' | 'lastActivity'>) => Promise<void>
  updateLeadStage: (id: string, stage: Lead['stage']) => Promise<void>
  addMeeting: (m: Omit<Meeting, 'id'>) => Promise<void>
  addFollowUp: (f: Omit<FollowUp, 'id'>) => Promise<void>
  markFollowUpDone: (id: string) => Promise<void>
  updateQuotationStatus: (id: string, status: Quotation['status']) => Promise<void>
}

const AppContext = createContext<(AppState & AppActions) | null>(null)

// ─── DB row → TS type mappers ─────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>

function dbToClient(r: Row): Client {
  return { id: String(r.id), code: String(r.code), name: String(r.name), contactPerson: String(r.contact_person ?? ''), phone: String(r.phone ?? ''), email: String(r.email ?? ''), city: String(r.city ?? ''), state: String(r.state ?? ''), segment: String(r.segment ?? ''), totalBusiness: Number(r.total_business ?? 0), createdAt: String(r.created_at ?? ''), tags: (r.tags as string[]) ?? [] }
}
function dbToLead(r: Row): Lead {
  return { id: String(r.id), clientCode: String(r.client_code), clientName: String(r.client_name ?? ''), title: String(r.title), stage: String(r.stage) as Lead['stage'], priority: String(r.priority) as Lead['priority'], assignedTo: String(r.assigned_to ?? ''), source: String(r.source ?? ''), value: Number(r.value ?? 0), expectedClosureDate: String(r.expected_closure_date ?? ''), createdAt: String(r.created_at ?? ''), lastActivity: String(r.last_activity ?? ''), notes: String(r.notes ?? '') }
}
function dbToMeeting(r: Row): Meeting {
  return { id: String(r.id), clientCode: String(r.client_code), clientName: String(r.client_name ?? ''), leadId: r.lead_id ? String(r.lead_id) : undefined, date: String(r.date), time: String(r.time ?? ''), location: String(r.location ?? ''), type: String(r.type ?? 'Visit') as Meeting['type'], attendees: (r.attendees as string[]) ?? [], discussionPoints: (r.discussion_points as string[]) ?? [], actionItems: (r.action_items as string[]) ?? [], nextFollowUpDate: String(r.next_follow_up_date ?? ''), outcome: String(r.outcome ?? ''), createdBy: String(r.created_by ?? '') }
}
function dbToQuotation(r: Row): Quotation {
  return { id: String(r.id), quoteNumber: String(r.quote_number), clientCode: String(r.client_code), clientName: String(r.client_name ?? ''), leadId: String(r.lead_id ?? ''), items: (r.items as Quotation['items']) ?? [], total: Number(r.total ?? 0), discount: Number(r.discount ?? 0), finalAmount: Number(r.final_amount ?? 0), status: String(r.status ?? 'Draft') as Quotation['status'], validUntil: String(r.valid_until ?? ''), createdAt: String(r.created_at ?? ''), notes: String(r.notes ?? '') }
}
function dbToOrder(r: Row): Order {
  return { id: String(r.id), orderNumber: String(r.order_number), clientCode: String(r.client_code), clientName: String(r.client_name ?? ''), quotationId: String(r.quotation_id ?? ''), amount: Number(r.amount ?? 0), status: String(r.status ?? 'Confirmed') as Order['status'], orderDate: String(r.order_date ?? ''), expectedDelivery: String(r.expected_delivery ?? ''), assignedTo: String(r.assigned_to ?? '') }
}
function dbToFollowUp(r: Row): FollowUp {
  return { id: String(r.id), clientCode: String(r.client_code), clientName: String(r.client_name ?? ''), dueDate: String(r.due_date), type: String(r.type ?? 'Call') as FollowUp['type'], notes: String(r.notes ?? ''), assignedTo: String(r.assigned_to ?? ''), priority: String(r.priority ?? 'Medium') as FollowUp['priority'], linkedLeadId: r.linked_lead_id ? String(r.linked_lead_id) : undefined }
}

// ─── Provider ────────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: ReactNode }) {
  const [clients, setClients] = useState<Client[]>(USE_SUPABASE ? [] : mockClients)
  const [leads, setLeads] = useState<Lead[]>(USE_SUPABASE ? [] : mockLeads)
  const [meetings, setMeetings] = useState<Meeting[]>(USE_SUPABASE ? [] : mockMeetings)
  const [quotations, setQuotations] = useState<Quotation[]>(USE_SUPABASE ? [] : mockQuotations)
  const [orders, setOrders] = useState<Order[]>(USE_SUPABASE ? [] : mockOrders)
  const [followUps, setFollowUps] = useState<FollowUp[]>(USE_SUPABASE ? [] : mockFollowUps)
  const [loading, setLoading] = useState(USE_SUPABASE)

  // ── Initial load from Supabase ──
  useEffect(() => {
    if (!USE_SUPABASE) return
    let cancelled = false
    // sb already defined above
    Promise.all([
      sb.from('clients').select('*').order('created_at', { ascending: false }),
      sb.from('leads').select('*').order('created_at', { ascending: false }),
      sb.from('meetings').select('*').order('date', { ascending: false }),
      sb.from('quotations').select('*').order('created_at', { ascending: false }),
      sb.from('orders').select('*').order('order_date', { ascending: false }),
      sb.from('follow_ups').select('*').eq('done', false).order('due_date'),
    ]).then(([c, l, m, q, o, f]) => {
      if (cancelled) return
      if (c.data) setClients(c.data.map(dbToClient))
      if (l.data) setLeads(l.data.map(dbToLead))
      if (m.data) setMeetings(m.data.map(dbToMeeting))
      if (q.data) setQuotations(q.data.map(dbToQuotation))
      if (o.data) setOrders(o.data.map(dbToOrder))
      if (f.data) setFollowUps(f.data.map(dbToFollowUp))
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [])

  // ── Realtime subscriptions ──
  useEffect(() => {
    if (!USE_SUPABASE) return
    // sb already defined above
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const reload = (table: string, setter: (rows: Row[]) => void, query?: (q: any) => any) => {
      let q = sb.from(table).select('*')
      if (query) q = query(q)
      q.then(({ data }: { data: Row[] | null }) => { if (data) setter(data) })
    }

    const ch = sb.channel('realtime-all')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'clients' }, () => reload('clients', (d) => setClients(d.map(dbToClient)), q => q.order('created_at', { ascending: false })))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, () => reload('leads', (d) => setLeads(d.map(dbToLead)), q => q.order('created_at', { ascending: false })))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'meetings' }, () => reload('meetings', (d) => setMeetings(d.map(dbToMeeting)), q => q.order('date', { ascending: false })))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'quotations' }, () => reload('quotations', (d) => setQuotations(d.map(dbToQuotation)), q => q.order('created_at', { ascending: false })))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => reload('orders', (d) => setOrders(d.map(dbToOrder)), q => q.order('order_date', { ascending: false })))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'follow_ups' }, () => reload('follow_ups', (d) => setFollowUps(d.map(dbToFollowUp)), q => q.eq('done', false).order('due_date')))
      .subscribe()

    return () => { sb.removeChannel(ch) }
  }, [])

  // ── Actions ───────────────────────────────────────────────────────────────

  const addClient = useCallback(async (data: Omit<Client, 'id' | 'code' | 'createdAt' | 'totalBusiness'>) => {
    const next = clients.length + 1
    const code = `SHD-${String(next).padStart(3, '0')}`
    const newClient: Client = { ...data, id: String(Date.now()), code, createdAt: new Date().toISOString().slice(0, 10), totalBusiness: 0 }

    if (USE_SUPABASE) {
      // sb already defined above
      const { data: row } = await sb.from('clients').insert({ code, name: data.name, contact_person: data.contactPerson, phone: data.phone, email: data.email, city: data.city, state: data.state, segment: data.segment, tags: data.tags }).select().single()
      if (row) return dbToClient(row)
    }

    setClients(prev => [newClient, ...prev])
    return newClient
  }, [clients.length])

  const addLead = useCallback(async (data: Omit<Lead, 'id' | 'createdAt' | 'lastActivity'>) => {
    const today = new Date().toISOString().slice(0, 10)
    if (USE_SUPABASE) {
      // sb already defined above
      await sb.from('leads').insert({ client_code: data.clientCode, client_name: data.clientName, title: data.title, stage: data.stage, priority: data.priority, assigned_to: data.assignedTo, source: data.source, value: data.value, expected_closure_date: data.expectedClosureDate || null, notes: data.notes })
      return
    }
    setLeads(prev => [{ ...data, id: `L${String(Date.now()).slice(-6)}`, createdAt: today, lastActivity: today }, ...prev])
  }, [])

  const updateLeadStage = useCallback(async (id: string, stage: Lead['stage']) => {
    const today = new Date().toISOString().slice(0, 10)
    if (USE_SUPABASE) {
      // sb already defined above
      await sb.from('leads').update({ stage, last_activity: today }).eq('id', id)
      return
    }
    setLeads(prev => prev.map(l => l.id === id ? { ...l, stage, lastActivity: today } : l))
  }, [])

  const addMeeting = useCallback(async (data: Omit<Meeting, 'id'>) => {
    if (USE_SUPABASE) {
      // sb already defined above
      await sb.from('meetings').insert({ client_code: data.clientCode, client_name: data.clientName, lead_id: data.leadId || null, date: data.date, time: data.time || null, location: data.location, type: data.type, attendees: data.attendees, discussion_points: data.discussionPoints, action_items: data.actionItems, next_follow_up_date: data.nextFollowUpDate || null, outcome: data.outcome, created_by: data.createdBy })
      return
    }
    setMeetings(prev => [{ ...data, id: `M${String(Date.now()).slice(-6)}` }, ...prev])
  }, [])

  const addFollowUp = useCallback(async (data: Omit<FollowUp, 'id'>) => {
    if (USE_SUPABASE) {
      // sb already defined above
      await sb.from('follow_ups').insert({ client_code: data.clientCode, client_name: data.clientName, due_date: data.dueDate, type: data.type, notes: data.notes, assigned_to: data.assignedTo, priority: data.priority, linked_lead_id: data.linkedLeadId || null, done: false })
      return
    }
    setFollowUps(prev => [{ ...data, id: `F${String(Date.now()).slice(-6)}` }, ...prev])
  }, [])

  const markFollowUpDone = useCallback(async (id: string) => {
    if (USE_SUPABASE) {
      // sb already defined above
      await sb.from('follow_ups').update({ done: true }).eq('id', id)
      return
    }
    setFollowUps(prev => prev.filter(f => f.id !== id))
  }, [])

  const updateQuotationStatus = useCallback(async (id: string, status: Quotation['status']) => {
    if (USE_SUPABASE) {
      // sb already defined above
      await sb.from('quotations').update({ status }).eq('id', id)
      if (status === 'Accepted') {
        const q = quotations.find(q => q.id === id)
        if (q) {
          await sb.from('orders').insert({ order_number: `ORD-${new Date().getFullYear()}-${String(orders.length + 21).padStart(3, '0')}`, client_code: q.clientCode, client_name: q.clientName, quotation_id: q.id, amount: q.finalAmount, status: 'Confirmed', order_date: new Date().toISOString().slice(0, 10) })
        }
      }
      return
    }

    setQuotations(prev => prev.map(q => q.id === id ? { ...q, status } : q))
    if (status === 'Accepted') {
      const q = quotations.find(q => q.id === id)
      if (q) {
        setOrders(prev => [{
          id: `O${String(Date.now()).slice(-6)}`,
          orderNumber: `ORD-${new Date().getFullYear()}-${String(orders.length + 21).padStart(3, '0')}`,
          clientCode: q.clientCode, clientName: q.clientName, quotationId: q.id,
          amount: q.finalAmount, status: 'Confirmed' as Order['status'],
          orderDate: new Date().toISOString().slice(0, 10), expectedDelivery: '', assignedTo: '',
        }, ...prev])
      }
    }
  }, [quotations, orders.length])

  return (
    <AppContext.Provider value={{ clients, leads, meetings, quotations, orders, followUps, loading, addClient, addLead, updateLeadStage, addMeeting, addFollowUp, markFollowUpDone, updateQuotationStatus }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
