import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login             from './pages/Login'
import Register          from './pages/Register'
import Dashboard         from './pages/Dashboard'
import DashboardContainer from './pages/DashboardContainer'
import NotFound          from './pages/NotFound'

/**
 * App.jsx — ApexPOS Interface
 *
 * Root router untuk seluruh aplikasi SPA ApexPOS.
 * Semua halaman dirender di sini berdasarkan URL.
 *
 * Route Map:
 * /           → Login (default)
 * /register   → Register Tenant Baru
 * /dashboard  → Dashboard Utama Kasir (protected)
 * *           → 404 Not Found
 */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/"          element={<Login />} />
        <Route path="/register"  element={<Register />} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/pos"       element={<DashboardContainer />} />

        {/* Catch-all */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
