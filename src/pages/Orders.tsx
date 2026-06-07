import { useApp } from '../context/AppContext'
import { Badge } from '../components/ui/Badge'

export function Orders() {
  const { orders } = useApp()
  const totalRevenue = orders.reduce((s, o) => s + o.amount, 0)
  const delivered = orders.filter(o => o.status === 'Delivered').length

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-semibold">Orders</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {orders.length} orders · ₹{(totalRevenue / 1000).toFixed(0)}K total · {delivered} delivered
          </p>
        </div>
      </div>

      {orders.length === 0 && (
        <div className="text-center py-16 text-gray-500">No orders yet. Accept a quotation to create an order automatically.</div>
      )}

      {orders.length > 0 && (
        <div className="bg-surface-800 border border-white/5 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                {['Order #', 'Client', 'Amount', 'Status', 'Order Date', 'Expected Delivery', 'Assigned To'].map(h => (
                  <th key={h} className="text-left text-gray-500 text-xs font-medium px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3">
                    <span className="font-mono text-white text-xs">{o.orderNumber}</span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-white text-xs font-medium">{o.clientName}</p>
                    <p className="text-gray-500 text-xs font-mono">{o.clientCode}</p>
                  </td>
                  <td className="px-4 py-3 text-emerald-400 font-semibold text-sm">₹{o.amount.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3"><Badge variant="order" value={o.status} /></td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{o.orderDate}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{o.expectedDelivery || '—'}</td>
                  <td className="px-4 py-3 text-gray-300 text-xs">{o.assignedTo || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
