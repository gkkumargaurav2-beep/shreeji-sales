import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { Dashboard } from './pages/Dashboard'
import { Clients } from './pages/Clients'
import { Leads } from './pages/Leads'
import { Meetings } from './pages/Meetings'
import { Quotations } from './pages/Quotations'
import { Orders } from './pages/Orders'
import { FollowUps } from './pages/FollowUps'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/leads" element={<Leads />} />
          <Route path="/meetings" element={<Meetings />} />
          <Route path="/quotations" element={<Quotations />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/followups" element={<FollowUps />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
