import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

/**
 * Dashboard.jsx — ApexPOS Interface
 *
 * Main layout dashboard kasir. Menampilkan:
 * - Sidebar navigasi
 * - Header dengan info user & tenant
 * - Kartu statistik ringkasan
 * - Quick action shortcuts
 */
export default function Dashboard() {
  const navigate  = useNavigate()
  const [user, setUser]     = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('apexpos_token')
    const saved = localStorage.getItem('apexpos_user')
    if (!token) {
      navigate('/')
      return
    }
    if (saved) setUser(JSON.parse(saved))
  }, [navigate])

  const handleLogout = () => {
    localStorage.removeItem('apexpos_token')
    localStorage.removeItem('apexpos_user')
    navigate('/')
  }

  const navItems = [
    { icon: '🏠', label: 'Dashboard',    active: true  },
    { icon: '🧾', label: 'Kasir / POS',  active: false },
    { icon: '📦', label: 'Produk',       active: false },
    { icon: '🏭', label: 'Inventori',    active: false },
    { icon: '🔄', label: 'Transfer Stok',active: false },
    { icon: '📊', label: 'Laporan',      active: false },
    { icon: '🏢', label: 'Outlet',       active: false },
    { icon: '⚙️', label: 'Pengaturan',  active: false },
  ]

  const stats = [
    { label: 'Penjualan Hari Ini',   value: 'Rp 0',   icon: '💰', color: 'emerald', trend: '+0%'  },
    { label: 'Total Transaksi',      value: '0',       icon: '🧾', color: 'sky',     trend: '+0'   },
    { label: 'Produk Aktif',         value: '0',       icon: '📦', color: 'purple',  trend: '0 SKU'},
    { label: 'Stok Menipis',         value: '0',       icon: '⚠️', color: 'amber',  trend: 'item' },
  ]

  const colorMap = {
    emerald: 'bg-emerald-900/40 border-emerald-800/50 text-emerald-400',
    sky:     'bg-sky-900/40 border-sky-800/50 text-sky-400',
    purple:  'bg-primary-900/40 border-primary-800/50 text-primary-400',
    amber:   'bg-amber-900/40 border-amber-800/50 text-amber-400',
  }

  return (
    <div className="flex h-screen bg-dark-950 overflow-hidden">

      {/* ===== SIDEBAR ===== */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} transition-all duration-300 flex-shrink-0 bg-dark-900 border-r border-dark-800 flex flex-col`}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-dark-800">
          <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shrink-0">
            <span className="text-white text-lg">⚡</span>
          </div>
          {sidebarOpen && (
            <div>
              <div className="font-bold text-white text-sm leading-none">ApexPOS</div>
              <div className="text-dark-500 text-xs mt-0.5">Engine v1.0</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.label}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                item.active
                  ? 'gradient-primary text-white glow-primary'
                  : 'text-dark-400 hover:text-dark-200 hover:bg-dark-800'
              }`}
            >
              <span className="text-base shrink-0">{item.icon}</span>
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* User Info */}
        <div className="p-3 border-t border-dark-800">
          <div className={`flex items-center gap-3 px-2 py-2 rounded-xl bg-dark-800`}>
            <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-bold shrink-0">
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            {sidebarOpen && (
              <div className="min-w-0 flex-1">
                <div className="text-white text-xs font-semibold truncate">{user?.name || 'Loading...'}</div>
                <div className="text-dark-500 text-xs truncate capitalize">{user?.role || 'kasir'}</div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* ===== MAIN CONTENT ===== */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Header */}
        <header className="bg-dark-900 border-b border-dark-800 px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(v => !v)}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-dark-800 hover:bg-dark-700 text-dark-400 hover:text-white transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div>
              <h1 className="text-white font-semibold text-sm">Dashboard</h1>
              <p className="text-dark-500 text-xs">
                {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification */}
            <button className="w-9 h-9 flex items-center justify-center rounded-xl bg-dark-800 hover:bg-dark-700 text-dark-400 hover:text-white transition-all relative">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-dark-800 hover:bg-red-900/40 hover:border-red-800 border border-dark-700 text-dark-400 hover:text-red-400 text-sm font-medium transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 overflow-y-auto p-6">

          {/* Welcome Banner */}
          <div className="gradient-primary rounded-2xl p-6 mb-6 relative overflow-hidden glow-primary">
            <div className="absolute inset-0 opacity-20" style={{
              backgroundImage: `radial-gradient(circle at 80% 50%, rgba(255,255,255,0.3) 0%, transparent 60%)`
            }} />
            <div className="relative">
              <p className="text-primary-200 text-sm mb-1">Selamat datang kembali 👋</p>
              <h2 className="text-2xl font-bold text-white">{user?.name || 'Pengguna'}</h2>
              <p className="text-primary-200 text-sm mt-1 capitalize">
                Role: <span className="font-semibold text-white">{user?.role || '-'}</span>
                &nbsp;·&nbsp; Outlet: <span className="font-semibold text-white">{user?.outlet?.name || 'Belum diset'}</span>
              </p>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
            {stats.map((stat) => (
              <div key={stat.label} className={`card p-5 border ${colorMap[stat.color]}`}>
                <div className="flex items-start justify-between mb-3">
                  <span className="text-2xl">{stat.icon}</span>
                  <span className="text-xs font-semibold opacity-70">{stat.trend}</span>
                </div>
                <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-xs opacity-70">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="mb-6">
            <h3 className="text-white font-semibold text-sm mb-4">⚡ Aksi Cepat</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { icon: '🧾', label: 'Buka Kasir',      color: 'from-primary-700 to-primary-900' },
                { icon: '📦', label: 'Tambah Produk',   color: 'from-sky-700 to-sky-900' },
                { icon: '🔄', label: 'Transfer Stok',   color: 'from-emerald-700 to-emerald-900' },
                { icon: '📊', label: 'Lihat Laporan',   color: 'from-amber-700 to-amber-900' },
              ].map((action) => (
                <button
                  key={action.label}
                  className={`bg-gradient-to-br ${action.color} p-5 rounded-xl text-left hover:scale-105 hover:shadow-xl transition-all duration-200 border border-white/10 group`}
                >
                  <div className="text-2xl mb-2">{action.icon}</div>
                  <div className="text-white text-sm font-semibold">{action.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Recent Activity Placeholder */}
          <div className="card p-6 border-dark-800">
            <h3 className="text-white font-semibold text-sm mb-4">📋 Transaksi Terakhir</h3>
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 rounded-full bg-dark-800 flex items-center justify-center text-3xl mb-4">🧾</div>
              <p className="text-dark-400 text-sm">Belum ada transaksi hari ini.</p>
              <p className="text-dark-600 text-xs mt-1">Buka kasir untuk mulai menjual.</p>
              <button className="btn-primary mt-4 text-sm">Buka Kasir Sekarang</button>
            </div>
          </div>

        </main>
      </div>
    </div>
  )
}
