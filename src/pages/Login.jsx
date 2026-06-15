import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', response.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal login. Periksa kembali kredensial Anda.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary-900 text-white font-sans">
      <div className="max-w-md w-full p-8 bg-primary-800/50 border border-primary-700/50 rounded-2xl shadow-2xl backdrop-blur-sm animate-fade-in">
        
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">NexoraPOS</h1>
          <p className="text-sm text-primary-300 font-medium">Intelligent Retail Cloud Platform</p>
        </div>

        <div className="bg-primary-900/30 border border-primary-800/50 rounded-xl p-4 mb-6 flex items-start gap-3">
          <span className="text-primary-400 text-lg shrink-0">💡</span>
          <div className="text-xs text-primary-300">
            <div className="font-semibold mb-1">Demo: Buka /register untuk membuat akun</div>
            <div className="text-primary-300">
              URL: <code className="text-primary-300">https://nexora-pos.vercel.app/register</code>
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-3 p-4 mb-5 bg-red-900/30 border border-red-800 rounded-xl animate-fade-in">
            <span className="text-red-400">⚠️</span>
            <p className="text-xs text-red-200 font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-primary-300 mb-2">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-primary-400">@</span>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@apexbakery.com" 
                className="w-full pl-10 pr-4 py-3 bg-primary-900/50 border border-primary-700 rounded-xl text-sm text-white placeholder-primary-500 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-primary-300 mb-2">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-primary-400">🔒</span>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" 
                className="w-full pl-10 pr-12 py-3 bg-primary-900/50 border border-primary-700 rounded-xl text-sm text-white placeholder-primary-500 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all"
                required
              />
            </div>
            <div className="text-right mt-2">
              <Link to="/forgot-password"  className="text-xs font-medium text-accent-400 hover:text-accent-300 transition-colors">Lupa password?</Link>
            </div>
          </div>

          <button 
            type="submit" 
            className="w-full py-3.5 bg-accent-600 hover:bg-accent-500 active:bg-accent-700 text-white font-bold rounded-xl shadow-lg shadow-accent-600/20 transition-all flex items-center justify-center gap-2"
          >
            🔓 Masuk ke Sistem
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-xs text-primary-400">Belum punya akun? <Link to="/register" className="font-semibold text-accent-400 hover:text-accent-300">Daftarkan Tenant / Bisnis Baru</Link></p>
        </div>

      </div>
    </div>
  );
}