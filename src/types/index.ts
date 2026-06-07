export type LeadStage = 'New' | 'Contacted' | 'Qualified' | 'Proposal' | 'Negotiation' | 'Won' | 'Lost'
export type Priority = 'High' | 'Medium' | 'Low'
export type QuotationStatus = 'Draft' | 'Sent' | 'Accepted' | 'Rejected'
export type OrderStatus = 'Confirmed' | 'Processing' | 'Dispatched' | 'Delivered' | 'Cancelled'

export interface Client {
  id: string
  code: string // e.g. SHD-001
  name: string
  contactPerson: string
  phone: string
  email: string
  city: string
  state: string
  segment: string
  totalBusiness: number
  createdAt: string
  tags: string[]
}

export interface Lead {
  id: string
  clientCode: string
  clientName: string
  title: string
  stage: LeadStage
  priority: Priority
  assignedTo: string
  source: string
  value: number
  expectedClosureDate: string
  createdAt: string
  lastActivity: string
  notes: string
}

export interface Meeting {
  id: string
  clientCode: string
  clientName: string
  leadId?: string
  date: string
  time: string
  location: string
  type: 'Visit' | 'Call' | 'Video' | 'Exhibition'
  attendees: string[]
  discussionPoints: string[]
  actionItems: string[]
  nextFollowUpDate: string
  outcome: string
  createdBy: string
}

export interface Quotation {
  id: string
  quoteNumber: string
  clientCode: string
  clientName: string
  leadId: string
  items: QuotationItem[]
  total: number
  discount: number
  finalAmount: number
  status: QuotationStatus
  validUntil: string
  createdAt: string
  notes: string
}

export interface QuotationItem {
  id: string
  product: string
  sku: string
  quantity: number
  unit: string
  unitPrice: number
  total: number
}

export interface Order {
  id: string
  orderNumber: string
  clientCode: string
  clientName: string
  quotationId: string
  amount: number
  status: OrderStatus
  orderDate: string
  expectedDelivery: string
  assignedTo: string
}

export interface SalesRep {
  id: string
  name: string
  email: string
  phone: string
  region: string
  avatar: string
  leadsOpen: number
  meetingsThisMonth: number
  quotationsSent: number
  revenueClosedThisMonth: number
  targetThisMonth: number
}

export interface FollowUp {
  id: string
  clientCode: string
  clientName: string
  dueDate: string
  type: 'Call' | 'Visit' | 'Email' | 'WhatsApp'
  notes: string
  assignedTo: string
  priority: Priority
  linkedLeadId?: string
}
