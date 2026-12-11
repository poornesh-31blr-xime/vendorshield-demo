import { Routes, Route, Navigate } from 'react-router-dom'
import { useStore } from './lib/store'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/RoleDashboards'
import Recovery from './pages/Recovery'
import DemoCenter from './pages/DemoCenter'
import Vendors from './pages/Vendors'
import VendorDetail from './pages/VendorDetail'
import Verify from './pages/Verify'
import Approvals from './pages/Approvals'
import Monitoring from './pages/Monitoring'
import Report from './pages/Report'
import Onboard from './pages/Onboard'
import LenderRequests from './pages/LenderRequests'
import { VendorLogin, VendorSignup, VendorLayout, VendorHome, VendorApplication, VendorDocuments, VendorRequests, VendorProfile } from './pages/VendorPortal'

function Guard({ children }) {
  const { user } = useStore()
  return user ? children : <Navigate to="/" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/onboard/:id" element={<Onboard />} />
      <Route path="/vendor/login" element={<VendorLogin />} />
      <Route path="/vendor/signup" element={<VendorSignup />} />
      <Route path="/vendor" element={<VendorLayout />}>
        <Route index element={<VendorHome />} />
        <Route path="application" element={<VendorApplication />} />
        <Route path="documents" element={<VendorDocuments />} />
        <Route path="requests" element={<VendorRequests />} />
        <Route path="profile" element={<VendorProfile />} />
      </Route>
      <Route path="/app" element={<Guard><Layout /></Guard>}>
        <Route index element={<Dashboard />} />
        <Route path="vendors" element={<Vendors />} />
        <Route path="vendors/:id" element={<VendorDetail />} />
        <Route path="vendors/:id/verify" element={<Verify />} />
        <Route path="approvals" element={<Approvals />} />
        <Route path="monitoring" element={<Monitoring />} />
        <Route path="report" element={<Report />} />
        <Route path="recovery" element={<Recovery />} />
        <Route path="demo" element={<DemoCenter />} />
        <Route path="requests" element={<LenderRequests />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}
