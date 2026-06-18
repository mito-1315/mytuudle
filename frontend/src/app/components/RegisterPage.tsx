import { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import { Code2, ChevronRight, ChevronLeft, Check, User, GraduationCap } from 'lucide-react'
import { authService } from '../services/auth.service'

type FormData = {
  firstName: string; lastName: string; username: string; email: string
  password: string; confirmPassword: string; college: string; department: string
  year: string; section: string; registerNumber: string; bio: string; terms: boolean
}

const STEPS = [
  { label: 'Personal', icon: User },
  { label: 'Academic', icon: GraduationCap },
]

export function RegisterPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState<FormData>({
    firstName: '', lastName: '', username: '', email: '',
    password: '', confirmPassword: '', college: '', department: '',
    year: '', section: '', registerNumber: '', bio: '', terms: false,
  })
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({})

  const set = (field: keyof FormData, value: string | boolean) =>
    setForm(f => ({ ...f, [field]: value }))

  const validate = () => {
    const e: Partial<Record<keyof FormData, string>> = {}
    if (step === 0) {
      if (!form.firstName.trim()) {
        e.firstName = 'Required'
      } else if (form.firstName.length > 50) {
        e.firstName = 'Max 50 characters'
      } else if (/[<>&"'/]/.test(form.firstName)) {
        e.firstName = 'Invalid characters'
      }

      if (!form.lastName.trim()) {
        e.lastName = 'Required'
      } else if (form.lastName.length > 50) {
        e.lastName = 'Max 50 characters'
      } else if (/[<>&"'/]/.test(form.lastName)) {
        e.lastName = 'Invalid characters'
      }

      if (!form.username.trim()) {
        e.username = 'Required'
      } else if (form.username.length > 30) {
        e.username = 'Max 30 characters'
      } else if (!/^[a-zA-Z0-9_]+$/.test(form.username)) {
        e.username = 'Alphanumeric & underscores only'
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!form.email) {
        e.email = 'Required'
      } else if (form.email.length > 100) {
        e.email = 'Max 100 characters'
      } else if (!emailRegex.test(form.email)) {
        e.email = 'Valid email required'
      }

      if (!form.password || form.password.length < 8 || !/[A-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
        e.password = 'Min 8 characters, 1 uppercase letter, 1 number'
      }
      if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match'
    }
    if (step === 1) {
      if (!form.college.trim()) {
        e.college = 'Required'
      } else if (form.college.length > 100) {
        e.college = 'Max 100 characters'
      } else if (/[<>&"'/]/.test(form.college)) {
        e.college = 'Invalid characters'
      }

      if (!form.department.trim()) {
        e.department = 'Required'
      } else if (form.department.length > 100) {
        e.department = 'Max 100 characters'
      } else if (/[<>&"'/]/.test(form.department)) {
        e.department = 'Invalid characters'
      }

      if (!form.year) e.year = 'Required'

      if (!form.registerNumber.trim()) {
        e.registerNumber = 'Required'
      } else if (form.registerNumber.length > 30) {
        e.registerNumber = 'Max 30 characters'
      } else if (!/^[a-zA-Z0-9-]+$/.test(form.registerNumber)) {
        e.registerNumber = 'Alphanumeric and hyphens only'
      }

      if (!form.terms) e.terms = 'accept'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => { if (validate()) setStep(s => s + 1) }
  const back = () => setStep(s => s - 1)
  const [serverError, setServerError] = useState('')
  const submit = async () => {
    if (!validate()) return
    setLoading(true)
    setServerError('')
    try {
      const yearInt = form.year ? parseInt(form.year.charAt(0)) : 1
      await authService.register({
        firstName: form.firstName,
        lastName: form.lastName,
        username: form.username,
        email: form.email,
        password: form.password,
        registerNumber: form.registerNumber,
        college: form.college,
        department: form.department,
        year: yearInt,
        section: form.section,
        bio: form.bio,
      })
      setSuccess(true)
      setTimeout(() => navigate('/'), 2500)
    } catch (err: any) {
      setServerError(err.response?.data?.message || 'Registration failed. Please check your inputs.')
    } finally {
      setLoading(false)
    }
  }

  const inputCls = (field: keyof FormData) =>
    `w-full px-3.5 py-2.5 rounded-lg border text-foreground text-sm bg-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all ${errors[field] ? 'border-destructive' : 'border-border'}`

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-500" />
          </div>
          <h2 className="text-foreground mb-2">Account Created Successfully!</h2>
          <p className="text-muted-foreground text-sm">Redirecting you to login...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-8 justify-center">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Code2 className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-foreground font-bold text-lg">CodeLearn</span>
        </div>

        {/* Step indicators */}
        <div className="flex items-center justify-center gap-3 mb-8">
          {STEPS.map((s, i) => {
            const Icon = s.icon
            const active = i === step
            const done = i < step
            return (
              <div key={s.label} className="flex items-center gap-2">
                <div className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                  done ? 'bg-green-500/15 text-green-600 dark:text-green-400' :
                  active ? 'bg-primary text-primary-foreground shadow-sm' :
                  'bg-muted text-muted-foreground'
                }`}>
                  {done ? <Check className="w-3 h-3" /> : <Icon className="w-3 h-3" />}
                  {s.label}
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`w-10 h-px transition-colors ${i < step ? 'bg-green-500' : 'bg-border'}`} />
                )}
              </div>
            )
          })}
        </div>

        <div className="bg-card border border-border rounded-2xl p-8 shadow-sm">
          {/* Step 0 — Personal */}
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-foreground mb-6">Personal Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5">First Name</label>
                  <input className={inputCls('firstName')} value={form.firstName}
                    onChange={e => set('firstName', e.target.value)} placeholder="John" />
                  {errors.firstName && <p className="text-xs text-destructive mt-1">{errors.firstName}</p>}
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5">Last Name</label>
                  <input className={inputCls('lastName')} value={form.lastName}
                    onChange={e => set('lastName', e.target.value)} placeholder="Doe" />
                  {errors.lastName && <p className="text-xs text-destructive mt-1">{errors.lastName}</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5">Username</label>
                  <input className={inputCls('username')} value={form.username}
                    onChange={e => set('username', e.target.value)} placeholder="johndoe" />
                  {errors.username && <p className="text-xs text-destructive mt-1">{errors.username}</p>}
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5">Email Address</label>
                  <input className={inputCls('email')} value={form.email} type="email"
                    onChange={e => set('email', e.target.value)} placeholder="johndoe@example.com" />
                  {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5">Password</label>
                  <input className={inputCls('password')} value={form.password} type="password"
                    onChange={e => set('password', e.target.value)} placeholder="Min 8 chars, 1 uppercase, 1 number" />
                  {errors.password && <p className="text-xs text-destructive mt-1">{errors.password}</p>}
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5">Confirm Password</label>
                  <input className={inputCls('confirmPassword')} value={form.confirmPassword} type="password"
                    onChange={e => set('confirmPassword', e.target.value)} placeholder="Repeat password" />
                  {errors.confirmPassword && <p className="text-xs text-destructive mt-1">{errors.confirmPassword}</p>}
                </div>
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1.5">Bio <span className="opacity-50">(Optional)</span></label>
                <textarea className={`${inputCls('bio')} resize-none`} value={form.bio} rows={2}
                  onChange={e => set('bio', e.target.value)} placeholder="Tell us about yourself..." />
              </div>
            </div>
          )}

          {/* Step 1 — Academic */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-foreground mb-6">Academic Information</h2>
              <div>
                <label className="block text-xs text-muted-foreground mb-1.5">College / University</label>
                <input className={inputCls('college')} value={form.college}
                  onChange={e => set('college', e.target.value)} placeholder="Your University" />
                {errors.college && <p className="text-xs text-destructive mt-1">{errors.college}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5">Department</label>
                  <input className={inputCls('department')} value={form.department}
                    onChange={e => set('department', e.target.value)} placeholder="Computer Science" />
                  {errors.department && <p className="text-xs text-destructive mt-1">{errors.department}</p>}
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5">Year of Study</label>
                  <select className={inputCls('year')} value={form.year} onChange={e => set('year', e.target.value)}>
                    <option value="">Select Year</option>
                    {['1st Year', '2nd Year', '3rd Year', '4th Year'].map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                  {errors.year && <p className="text-xs text-destructive mt-1">{errors.year}</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5">Register Number</label>
                  <input className={inputCls('registerNumber')} value={form.registerNumber}
                    onChange={e => set('registerNumber', e.target.value)} placeholder="21CS001" />
                  {errors.registerNumber && <p className="text-xs text-destructive mt-1">{errors.registerNumber}</p>}
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5">Section <span className="opacity-50">(Optional)</span></label>
                  <input className={inputCls('section')} value={form.section}
                    onChange={e => set('section', e.target.value)} placeholder="A" />
                </div>
              </div>

              <label className="flex items-start gap-3 cursor-pointer mt-2">
                <input type="checkbox" checked={form.terms} onChange={e => set('terms', e.target.checked)}
                  className="mt-0.5 rounded border-border" />
                <span className="text-sm text-muted-foreground">
                  I agree to the{' '}
                  <span className="text-primary cursor-pointer hover:underline">Terms & Conditions</span>
                  {' '}and{' '}
                  <span className="text-primary cursor-pointer hover:underline">Privacy Policy</span>
                </span>
              </label>
              {errors.terms && <p className="text-xs text-destructive">You must accept the terms & conditions.</p>}
            </div>
          )}

          {serverError && <p className="text-xs text-destructive bg-destructive/10 px-3 py-2 rounded-lg mt-4">{serverError}</p>}

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            {step > 0 ? (
              <button onClick={back}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border text-foreground hover:bg-muted transition-all text-sm">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
            ) : <div />}

            {step < STEPS.length - 1 ? (
              <button onClick={next}
                className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-all text-sm font-medium">
                Next <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={submit} disabled={loading}
                className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-all text-sm font-medium disabled:opacity-60">
                {loading
                  ? <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  : <><Check className="w-4 h-4" /> Create Account</>}
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{' '}
          <Link to="/" className="text-primary hover:text-primary/80 font-medium transition-colors">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
