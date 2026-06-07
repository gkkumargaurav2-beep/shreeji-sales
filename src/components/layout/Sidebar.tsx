import { NavLink } from 'react-router-dom'
import { clsx } from 'clsx'
import {
  LayoutDashboard, Users, Briefcase, CalendarCheck,
  FileText, ShoppingBag, Bell, ChevronRight
} from 'lucide-react'
import { followUps } from '../../data/mockData'

const today = '2025-06-07'
const overdueCount = followUps.filter(f => f.dueDate <= today).length

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/clients', icon: Users, label: 'Clients' },
  { to: '/leads', icon: Briefcase, label: 'Leads' },
  { to: '/meetings', icon: CalendarCheck, label: 'Meetings' },
  { to: '/quotations', icon: FileText, label: 'Quotations' },
  { to: '/orders', icon: ShoppingBag, label: 'Orders' },
  { to: '/followups', icon: Bell, label: 'Follow-ups', badge: overdueCount },
]

export function Sidebar() {
  return (
    <aside className="w-60 shrink-0 bg-surface-900 border-r border-white/5 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white font-bold text-sm">S</div>
          <div>
            <p className="text-white text-sm font-semibold leading-tight">Shreeji</p>
            <p className="text-gray-500 text-xs">Sales ERP</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group',
                isActive
                  ? 'bg-accent/15 text-accent'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={16} className={isActive ? 'text-accent' : 'text-gray-500 group-hover:text-gray-300'} />
                <span className="flex-1">{label}</span>
                {badge ? (
                  <span className="min-w-[20px] h-5 px-1 rounded-full bg-rose-500/20 text-rose-400 text-xs flex items-center justify-center font-semibold">
                    {badge}
                  </span>
                ) : null}
                {isActive && <ChevronRight size={12} className="text-accent/60" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User footer */}
      <div className="px-4 py-4 border-t border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-500/30 text-indigo-300 text-xs font-bold flex items-center justify-center">AM</div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-medium truncate">Admin</p>
            <p className="text-gray-500 text-xs truncate">shreejihomedecor</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
