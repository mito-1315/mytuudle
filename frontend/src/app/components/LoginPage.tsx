import { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import { Eye, EyeOff, Code2, Flame, Trophy, BookOpen } from 'lucide-react'
import { useAuth, useTheme } from '../App'
import { authService } from '../services/auth.service'

export function LoginPage() {
  const { login } = useAuth()
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email || !password) { setError('Please fill in all fields.'); return }
    setLoading(true)
    try {
      if (email.toLowerCase().trim() === 'admin@psgtech.edu' || email.toLowerCase().trim() === 'admin') {
        setError('Administrator accounts must sign in via the admin portal.')
        setLoading(false)
        return
      }

      const res = await authService.login({ identifier: email, password })
      localStorage.setItem('accessToken', res.data.accessToken)
      login(res.data.user)
      navigate('/home')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  const field = 'w-full px-4 py-2.5 rounded-lg border border-border bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-sm'

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left brand panel */}
      <div className="hidden lg:flex flex-col w-[48%] relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #3730a3 0%, #4f46e5 45%, #7c3aed 100%)' }}>
        {/* Subtle code watermark */}
        <div className="absolute inset-0 opacity-[0.07] select-none pointer-events-none overflow-hidden" style={{ fontFamily: 'monospace', fontSize: 11, lineHeight: 1.9, color: 'white', padding: '2rem', whiteSpace: 'pre' }}>
          {`def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target-n], i]\n        seen[n] = i\n\nclass Node:\n    def __init__(self, val):\n        self.val = val\n        self.next = None\n\ndef reverse_ll(head):\n    prev = None\n    while head:\n        nxt = head.next\n        head.next = prev\n        prev = head\n        head = nxt\n    return prev\n\ndef binary_search(arr, t):\n    l, r = 0, len(arr)-1\n    while l <= r:\n        m = (l+r)//2\n        if arr[m] == t: return m\n        elif arr[m] < t: l = m+1\n        else: r = m-1\n    return -1`.repeat(4)}
        </div>
        <div className="relative z-10 flex flex-col h-full p-12">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
              <Code2 className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-xl tracking-tight">CodeLearn</span>
          </div>
          <div className="flex-1 flex flex-col justify-center">
            <h1 className="text-white font-bold leading-tight mb-4" style={{ fontSize: '2.4rem' }}>
              Master DSA.<br />Ace Interviews.
            </h1>
            <p className="text-indigo-200 text-base leading-relaxed mb-10 max-w-sm">
              Structured daily learning, real coding challenges, and deep analytics — built for engineering students.
            </p>
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: BookOpen, n: '200+', label: 'Problems' },
                { icon: Flame, n: '50+', label: 'Topics' },
                { icon: Trophy, n: '10K+', label: 'Students' },
              ].map(({ icon: Icon, n, label }) => (
                <div key={label} className="bg-white/10 backdrop-blur rounded-xl p-4 text-center">
                  <Icon className="w-4 h-4 text-indigo-200 mx-auto mb-1.5" />
                  <div className="text-white font-bold text-sm">{n}</div>
                  <div className="text-indigo-300 text-xs">{label}</div>
                </div>
              ))}
            </div>
          </div>
          <p className="text-indigo-400 text-xs">© 2026 CodeLearn · PSG College of Technology</p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-8 relative">
        <button onClick={toggle} title="Toggle theme"
          className="absolute top-5 right-5 w-9 h-9 rounded-lg bg-secondary border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all text-base">
          {dark ? '☀️' : '🌙'}
        </button>

        <div className="w-full max-w-[360px]">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Code2 className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">CodeLearn</span>
          </div>

          <h2 className="text-foreground mb-1" style={{ fontSize: '1.6rem', fontWeight: 700, lineHeight: 1.2 }}>
            Welcome back
          </h2>
          <p className="text-muted-foreground text-sm mb-7">Sign in to continue your learning journey.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Email or Username</label>
              <input className={field} type="text" value={email} onChange={e => setEmail(e.target.value)} placeholder="akshara@psgtech.edu" />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-medium text-foreground">Password</label>
                <span className="text-xs text-primary cursor-pointer hover:underline">Forgot password?</span>
              </div>
              <div className="relative">
                <input className={`${field} pr-10`} type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
                <button type="button" onClick={() => setShowPw(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && <p className="text-xs text-destructive bg-destructive/10 px-3 py-2 rounded-lg">{error}</p>}

            <button type="submit" disabled={loading}
              className="w-full py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2 mt-2">
              {loading
                ? <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-5">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary font-medium hover:underline">Create account</Link>
          </p>

          <div className="mt-7 rounded-xl border border-border bg-secondary p-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest mb-2.5">Demo Account</p>
            <button onClick={() => { setEmail('akshara@psgtech.edu'); setPassword('student123') }}
              className="w-full text-left px-3 py-2 rounded-lg bg-card border border-border hover:border-primary/50 hover:bg-accent transition-all text-xs">
              <span className="font-semibold text-foreground">Student:</span>
              <span className="text-muted-foreground ml-1">akshara@psgtech.edu / student123</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
