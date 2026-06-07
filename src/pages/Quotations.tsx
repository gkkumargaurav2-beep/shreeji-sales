import { useState } from 'react'
import { Plus, ChevronDown, ChevronUp, FileText } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Badge } from '../components/ui/Badge'

export function Quotations() {
  const { quotations, updateQuotationStatus } = useApp()
  const [expanded, setExpanded] = useState<string | null>(null)

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-semibold">Quotations</h1>
          <p className="text-gray-500 text-sm mt-0.5">{quotations.length} quotations · ₹{(quotations.reduce((s,q)=>s+q.finalAmount,0)/1000).toFixed(0)}K total</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover rounded-lg text-white text-sm font-medium transition-colors opacity-60 cursor-not-allowed" title="Coming soon">
          <Plus size={15} /> New Quotation
        </button>
      </div>

      <div className="space-y-3">
        {quotations.length === 0 && (
          <div className="text-center py-16 text-gray-500">No quotations yet.</div>
        )}
        {quotations.map(q => (
          <div key={q.id} className="bg-surface-800 border border-white/5 rounded-xl overflow-hidden">
            <button
              onClick={() => setExpanded(p => p === q.id ? null : q.id)}
              className="w-full px-5 py-4 flex items-center gap-4 text-left hover:bg-white/[0.02] transition-colors"
            >
              <FileText size={16} className="text-gray-500 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-white text-sm font-medium">{q.quoteNumber}</span>
                  <span className="text-gray-500 text-xs">·</span>
                  <span className="font-mono text-accent text-xs">{q.clientCode}</span>
                  <span className="text-gray-400 text-xs">{q.clientName}</span>
                </div>
                <p className="text-gray-500 text-xs mt-1">{q.items.length} line items · Valid till {q.validUntil}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Badge variant="quotation" value={q.status} />
                <div className="text-right hidden sm:block">
                  <p className="text-white text-sm font-bold">₹{q.finalAmount.toLocaleString('en-IN')}</p>
                  {q.discount > 0 && <p className="text-gray-500 text-xs">Disc: ₹{q.discount.toLocaleString('en-IN')}</p>}
                </div>
                {expanded === q.id ? <ChevronUp size={14} className="text-gray-500" /> : <ChevronDown size={14} className="text-gray-500" />}
              </div>
            </button>

            {expanded === q.id && (
              <div className="border-t border-white/5 px-5 py-4">
                <table className="w-full text-xs mb-4">
                  <thead>
                    <tr className="text-gray-500">
                      <th className="text-left py-2 font-medium">Product</th>
                      <th className="text-left py-2 font-medium">SKU</th>
                      <th className="text-right py-2 font-medium">Qty</th>
                      <th className="text-right py-2 font-medium">Unit</th>
                      <th className="text-right py-2 font-medium">Price</th>
                      <th className="text-right py-2 font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {q.items.map(item => (
                      <tr key={item.id} className="border-t border-white/5">
                        <td className="py-2.5 text-gray-200">{item.product}</td>
                        <td className="py-2.5 font-mono text-gray-500">{item.sku}</td>
                        <td className="py-2.5 text-right text-gray-300">{item.quantity}</td>
                        <td className="py-2.5 text-right text-gray-500">{item.unit}</td>
                        <td className="py-2.5 text-right text-gray-300">₹{item.unitPrice.toLocaleString('en-IN')}</td>
                        <td className="py-2.5 text-right text-white font-medium">₹{item.total.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-white/10">
                      <td colSpan={5} className="py-2 text-right text-gray-400 font-medium">Subtotal</td>
                      <td className="py-2 text-right text-gray-300">₹{q.total.toLocaleString('en-IN')}</td>
                    </tr>
                    {q.discount > 0 && (
                      <tr>
                        <td colSpan={5} className="py-1 text-right text-gray-500">Discount</td>
                        <td className="py-1 text-right text-rose-400">−₹{q.discount.toLocaleString('en-IN')}</td>
                      </tr>
                    )}
                    <tr>
                      <td colSpan={5} className="py-2 text-right text-white font-semibold">Final Amount</td>
                      <td className="py-2 text-right text-emerald-400 font-bold text-sm">₹{q.finalAmount.toLocaleString('en-IN')}</td>
                    </tr>
                  </tfoot>
                </table>
                {q.notes && <p className="text-gray-500 text-xs mb-4 border-b border-white/5 pb-3">{q.notes}</p>}
                <div className="flex gap-2">
                  {q.status === 'Draft' && (
                    <button onClick={() => updateQuotationStatus(q.id, 'Sent')}
                      className="px-4 py-1.5 bg-blue-500/15 text-blue-400 border border-blue-500/20 hover:bg-blue-500/25 rounded-lg text-xs font-medium transition-colors">
                      Mark as Sent
                    </button>
                  )}
                  {q.status === 'Sent' && (
                    <>
                      <button onClick={() => updateQuotationStatus(q.id, 'Accepted')}
                        className="px-4 py-1.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/25 rounded-lg text-xs font-medium transition-colors">
                        Mark Accepted → Creates Order
                      </button>
                      <button onClick={() => updateQuotationStatus(q.id, 'Rejected')}
                        className="px-4 py-1.5 bg-rose-500/15 text-rose-400 border border-rose-500/20 hover:bg-rose-500/25 rounded-lg text-xs font-medium transition-colors">
                        Mark Rejected
                      </button>
                    </>
                  )}
                  {(q.status === 'Accepted' || q.status === 'Rejected') && (
                    <span className="text-gray-500 text-xs py-1.5">
                      {q.status === 'Accepted' ? '✓ Order has been created automatically' : '✗ Quotation rejected'}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
