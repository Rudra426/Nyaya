import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import JudgeDashboard from './pages/JudgeDashboard.jsx'
import ClerkWorkbench from './pages/ClerkWorkbench.jsx'
import PublicPortal from './pages/PublicPortal.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import Navbar from './components/Navbar.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <div className="max-w-6xl mx-auto p-4">
        <Routes>
          <Route path="/" element={<Navigate to="/public" replace />} />
          <Route path="/judge" element={<JudgeDashboard />} />
          <Route path="/clerk" element={<ClerkWorkbench />} />
          <Route path="/public" element={<PublicPortal />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
