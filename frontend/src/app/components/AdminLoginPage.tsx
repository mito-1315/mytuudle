import { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import { Eye, EyeOff, ShieldCheck, AlertTriangle, Lock } from 'lucide-react'
import { useAuth, useTheme } from '../App'
import { adminService } from '../services/admin.service'

export function AdminLoginPage() {
  const { login, user } = useAuth()
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Already logged in as admin → redirect
  if (user?.role === 'admin') {
    navigate('/admin', { replace: true })
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email || !password) { setError('Both fields are required.'); return }
    setLoading(true)
    try {
      const res = await adminService.adminLogin({ email, password })
      localStorage.setItem('adminAccessToken', res.data.accessToken)
      localStorage.setItem('adminUser', JSON.stringify(res.data.admin))
      login(res.data.admin)
      navigate('/admin', { replace: true })
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid administrator credentials. Access denied.')
    } finally {
      setLoading(false)
    }
  }

  const field = 'w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-indigo-400/50 focus:border-indigo-400/40 transition-all text-sm backdrop-blur-sm'

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #060612 0%, #0b0b20 50%, #080818 100%)' }}>

      {/* Subtle grid background */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(99,102,241,1) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Glow effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)' }} />

      {/* Theme toggle */}
      <button onClick={toggle} title="Toggle theme"
        className="absolute top-5 right-5 w-9 h-9 rounded-lg flex items-center justify-center text-white/40 hover:text-white/70 hover:bg-white/5 transition-all text-base border border-white/10">
        {dark ? '☀️' : '🌙'}
      </button>

      <div className="relative z-10 w-full max-w-md px-6">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-indigo-500/30"
            style={{ background: 'linear-gradient(135deg, rgba(79,70,229,0.3), rgba(109,40,217,0.3))' }}>
            <ShieldCheck className="w-8 h-8 text-indigo-400" />
          </div>
          <h1 className="text-white font-bold mb-1" style={{ fontSize: '1.5rem' }}>
            Administrator Portal
          </h1>
          <p className="text-white/40 text-sm">Restricted access — CodeLearn Platform</p>
        </div>

        {/* Warning banner */}
        <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl border border-amber-500/20 bg-amber-500/5 mb-6">
          <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-200/70 leading-relaxed">
            This portal is for authorized administrators only. Unauthorized access attempts are logged and may result in account suspension.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-white/8 p-8"
          style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)' }}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2">
                Admin Email
              </label>
              <input
                className={field}
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@example.com"
                autoComplete="username"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2">
                Admin Password
              </label>
              <div className="relative">
                <input
                  className={`${field} pr-11`}
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl border border-red-500/30 bg-red-500/10">
                <Lock className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
                <p className="text-xs text-red-300">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
              style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)' }}>
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  Authenticate
                </>
              )}
            </button>
          </form>

          {/* Demo hint */}
          <div className="mt-5 pt-5 border-t border-white/5">
            <p className="text-xs text-white/20 text-center">
              Demo: <span className="font-mono text-white/30">admin@example.com</span> / <span className="font-mono text-white/30">admin123</span>
            </p>
          </div>
        </div>

        {/* Back link */}
        <p className="text-center mt-6 text-xs text-white/25">
          Not an admin?{' '}
          <Link to="/" className="text-indigo-400/60 hover:text-indigo-400 transition-colors">
            Return to student portal
          </Link>
        </p>
      </div>
    </div>
  )
}
