import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { useApp } from '../../context/AppContext'

export function Layout() {
  const { loading } = useApp()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-surface-950">
        <div className="text-center">
          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-white font-bold text-lg mx-auto mb-4 animate-pulse">S</div>
          <p className="text-white font-medium text-sm">Loading Shreeji Sales ERP…</p>
          <p className="text-gray-500 text-xs mt-1">Connecting to database</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-surface-950 font-sans">
      <Sidebar />
      <main className="flex-1 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  )
}
