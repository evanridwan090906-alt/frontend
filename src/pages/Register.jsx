import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'https://backend-production-0045.up.railway.app'

export default function Register() {
  const navigate = useNavigate()

  const [step, setStep]     = useState(1) // 1 = info bisnis, 2 = akun owner
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')
  const [success, setSuccess] = useState(false)

  const [form, setForm] = useState({
    company_name: '',
    subdomain:    '',
    owner_name:   '',
    email:        '',
    password:     '',
    password_confirmation: '',
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    if (name === 'company_name') {
      setForm(prev => ({
        ...prev,
        company_name: value,
        subdomain: value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      }))
    }
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (step === 1) {
      if (!form.company_name || !form.subdomain) {
        setError('Nama bisnis dan subdomain wajib diisi.')
        return
      }
      setStep(2)
      return
    }

    if (form.password !== form.password_confirmation) {
      setError('Password dan konfirmasi password tidak cocok.')
      return
    }

    setLoading(true)
    try {
      const { data } = await axios.post(`${API_BASE}/register`, form)
      if (data.success) {
        localStorage.setItem('apexpos_token', data.data.token)
        localStorage.setItem('apexpos_user',  JSON.stringify(data.data.user))
        setSuccess(true)
        setTimeout(() => navigate('/dashboard'), 2000)
      } else {
        setError(data.message || 'Registrasi gagal.')
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Tidak dapat terhubung ke server.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-950 px-4">
        <div className="text-center animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-900/50 border border-emerald-700 mb-6">
            <svg className="w-10 h-10 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Tenant Berhasil Didaftarkan!</h2>
          <p className="text-dark-400">Mengarahkan ke dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-950 relative overflow-hidden px-4 py-12">
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-primary-600/15 rounded-full blur-3xl" />

      <div className="relative w-full max-w-md animate-slide-up">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl gradient-primary glow-primary mb-4">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-white">Daftarkan Bisnis Anda</h1>
          <p className="text-dark-400 text-sm mt-1">Setup tenant baru di ApexPOS Engine</p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-3 mb-6">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                step >= s ? 'gradient-primary text-white glow-primary' : 'bg-dark-800 text-dark-500 border border-dark-700'
              }`}>
                {step > s ? '✓' : s}
              </div>
              {s < 2 && <div className={`w-12 h-0.5 transition-colors ${step > s ? 'bg-primary-600' : 'bg-dark-700'}`} />}
            </div>
          ))}
        </div>

        <div className="card p-8 shadow-2xl">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-white">
              {step === 1 ? '📋 Informasi Bisnis' : '👤 Akun Owner'}
            </h2>
            <p className="text-dark-400 text-sm mt-1">
              {step === 1 ? 'Masukkan nama dan subdomain bisnis Anda.' : 'Buat akun untuk pemilik bisnis.'}
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-3 p-4 mb-5 bg-red-900/30 border border-red-800 rounded-xl">
              <svg className="w-5 h-5 text-red-400 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {step === 1 ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">Nama Bisnis / Tenant</label>
                  <input name="company_name" type="text" placeholder="Apex Bakery & Cafe" value={form.company_name} onChange={handleChange} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">Subdomain</label>
                  <div className="flex items-center">
                    <input name="subdomain" type="text" placeholder="apex-bakery" value={form.subdomain} onChange={handleChange} className="input-field rounded-r-none" />
                    <span className="px-4 py-3 bg-dark-700 border border-l-0 border-dark-700 text-dark-400 text-sm rounded-r-xl whitespace-nowrap">.apexpos.id</span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">Nama Lengkap Owner</label>
                  <input name="owner_name" type="text" placeholder="Budi Santoso" value={form.owner_name} onChange={handleChange} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">Email</label>
                  <input name="email" type="email" placeholder="owner@email.com" value={form.email} onChange={handleChange} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">Password</label>
                  <input name="password" type="password" placeholder="••••••••" value={form.password} onChange={handleChange} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">Konfirmasi Password</label>
                  <input name="password_confirmation" type="password" placeholder="••••••••" value={form.password_confirmation} onChange={handleChange} className="input-field" />
                </div>
              </>
            )}

            <div className="flex gap-3 pt-2">
              {step === 2 && (
                <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1 py-2.5">
                  ← Kembali
                </button>
              )}
              <button type="submit" disabled={loading} className="btn-primary flex-1 py-2.5">
                {loading ? 'Memproses...' : step === 1 ? 'Lanjut →' : 'Daftarkan Sekarang'}
              </button>
            </div>
          </form>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-dark-700" /></div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-dark-900 text-dark-500">Sudah punya akun?</span>
            </div>
          </div>

          <Link to="/" className="btn-secondary w-full py-2.5 text-sm text-center">
            Masuk ke Akun Existing
          </Link>
        </div>
      </div>
    </div>
  )
}
