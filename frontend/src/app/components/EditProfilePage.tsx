import { useState, useRef } from 'react'
import { useNavigate } from 'react-router'
import { Lock, Save, X, Camera, Check, Trash } from 'lucide-react'
import { useAuth } from '../App'
import { userService } from '../services/user.service'

export function EditProfilePage() {
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()
  const [saved, setSaved] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)
  
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
    bio: user?.bio ?? '',
    year: String(user?.year ?? 3),
    section: user?.section ?? '',
    difficulty: user?.difficulty ?? 'Intermediate',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const set = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }))

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await userService.uploadAvatar(file)
      if (res.success && res.data?.user) {
        updateUser(res.data.user)
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to upload avatar')
    } finally {
      setLoading(false)
    }
  }

  const handleAvatarRemove = async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await userService.removeAvatar()
      if (res.success && res.data?.user) {
        updateUser(res.data.user)
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to remove avatar')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setErrorMsg('')
    const trimmedFirst = form.firstName.trim()
    const trimmedLast = form.lastName.trim()

    if (!trimmedFirst || !trimmedLast) {
      setErrorMsg('First name and Last name are required.')
      return
    }
    if (trimmedFirst.length > 50 || trimmedLast.length > 50) {
      setErrorMsg('First name and Last name must be 50 characters or less.')
      return
    }
    if (/[<>&"'/]/.test(trimmedFirst) || /[<>&"'/]/.test(trimmedLast)) {
      setErrorMsg('Names cannot contain special characters (<, >, &, ", \', /).')
      return
    }
    if (form.bio.length > 500) {
      setErrorMsg('Bio must be 500 characters or less.')
      return
    }
    if (form.section && (!/^[a-zA-Z0-9]+$/.test(form.section) || form.section.length > 10)) {
      setErrorMsg('Section must be alphanumeric and 10 characters or less.')
      return
    }

    setLoading(true)
    try {
      // 1. Password change
      if (form.currentPassword || form.newPassword || form.confirmPassword) {
        if (!form.currentPassword || !form.newPassword) {
          setErrorMsg('Please enter current and new password.')
          setLoading(false)
          return
        }
        if (form.newPassword === form.currentPassword) {
          setErrorMsg('New password cannot be the same as the current password.')
          setLoading(false)
          return
        }
        if (form.newPassword !== form.confirmPassword) {
          setErrorMsg('New passwords do not match.')
          setLoading(false)
          return
        }
        if (form.newPassword.length < 8 || !/[A-Z]/.test(form.newPassword) || !/[0-9]/.test(form.newPassword)) {
          setErrorMsg('New password must be at least 8 characters and contain an uppercase letter and a number.')
          setLoading(false)
          return
        }
        await userService.changePassword({
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        })
      }

      // 2. Profile Details Update
      const res = await userService.updateMe({
        firstName: trimmedFirst,
        lastName: trimmedLast,
        bio: form.bio,
        year: Number(form.year),
        section: form.section,
        difficulty: form.difficulty,
      })

      if (res.success && res.data?.user) {
        updateUser(res.data.user)
        setSaved(true)
        setTimeout(() => {
          setSaved(false)
          navigate('/profile')
        }, 1500)
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to save profile changes.')
    } finally {
      setLoading(false)
    }
  }

  const inputCls = 'w-full px-3.5 py-2.5 rounded-lg border border-border bg-secondary text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all'
  const lockedCls = 'w-full px-3.5 py-2.5 rounded-lg border border-border bg-muted text-muted-foreground text-sm cursor-not-allowed select-none'

  const LockedField = ({ label, value }: { label: string; value: string }) => (
    <div>
      <div className="flex items-center gap-1.5 mb-1.5">
        <label className="text-xs font-medium text-muted-foreground">{label}</label>
        <Lock className="w-3 h-3 text-muted-foreground" />
      </div>
      <div className={lockedCls}>{value}</div>
    </div>
  )

  if (saved) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-14 h-14 bg-green-500/15 rounded-full flex items-center justify-center mx-auto mb-3">
            <Check className="w-7 h-7 text-green-500" />
          </div>
          <p className="text-foreground font-semibold">Changes saved!</p>
          <p className="text-muted-foreground text-sm mt-1">Redirecting to profile...</p>
        </div>
      </div>
    )
  }

  const initials = user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U'

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-foreground" style={{ fontSize: '1.4rem', fontWeight: 700 }}>Edit Profile</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Update your personal information and preferences.</p>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
          {errorMsg}
        </div>
      )}

      <div className="space-y-5">
        {/* Avatar */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-foreground text-sm font-semibold mb-4">Profile Picture</h3>
          <div className="flex items-center gap-4">
            <div className="relative">
              {user?.pfpLink ? (
                <img src={user.pfpLink} alt={user.name} className="w-16 h-16 rounded-2xl object-cover" />
              ) : (
                <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center">
                  <span className="text-xl font-bold text-primary">
                    {initials}
                  </span>
                </div>
              )}
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} />
              <button 
                disabled={loading}
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center hover:bg-primary/90 transition-colors">
                <Camera className="w-3 h-3 text-primary-foreground" />
              </button>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Upload a photo</p>
              <p className="text-xs text-muted-foreground mt-0.5">JPG, PNG, or GIF up to 5MB</p>
              <div className="flex items-center gap-3 mt-2">
                <button 
                  disabled={loading}
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs text-primary hover:underline font-medium">
                  Choose file
                </button>
                {user?.pfpLink && (
                  <button 
                    disabled={loading}
                    onClick={handleAvatarRemove}
                    className="text-xs text-red-500 hover:underline flex items-center gap-1 font-medium">
                    <Trash className="w-3 h-3" /> Remove photo
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Editable: Personal */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-foreground text-sm font-semibold mb-4">Personal Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">First Name</label>
              <input className={inputCls} value={form.firstName} onChange={e => set('firstName', e.target.value)} placeholder="First name" />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Last Name</label>
              <input className={inputCls} value={form.lastName} onChange={e => set('lastName', e.target.value)} placeholder="Last name" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-foreground mb-1.5">Bio</label>
              <textarea className={`${inputCls} resize-none`} rows={3} value={form.bio}
                onChange={e => set('bio', e.target.value)} placeholder="Tell us about yourself..." />
            </div>
          </div>
        </div>

        {/* Change Password */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-foreground text-sm font-semibold mb-4">Security</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Current Password</label>
              <input className={inputCls} type="password" value={form.currentPassword} onChange={e => set('currentPassword', e.target.value)} placeholder="Current password" />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">New Password</label>
              <input className={inputCls} type="password" value={form.newPassword} onChange={e => set('newPassword', e.target.value)} placeholder="Leave blank to keep current" />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Confirm New Password</label>
              <input className={inputCls} type="password" value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} placeholder="Confirm new password" />
            </div>
          </div>
        </div>

        {/* Editable: Academic (partial) */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-foreground text-sm font-semibold mb-4">Academic Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Year of Study</label>
              <select className={inputCls} value={form.year} onChange={e => set('year', e.target.value)}>
                {['1', '2', '3', '4'].map(y => <option key={y} value={y}>{y}{['st','nd','rd','th'][+y-1]} Year</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Section</label>
              <input className={inputCls} value={form.section} onChange={e => set('section', e.target.value)} placeholder="e.g. A" />
            </div>
          </div>
        </div>

        {/* Editable: Preferences */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-foreground text-sm font-semibold mb-4">Preferences</h3>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-medium text-foreground mb-2">Difficulty Preference</label>
              <div className="grid grid-cols-3 gap-2">
                {['Beginner', 'Intermediate', 'Advanced'].map(d => (
                  <button key={d} type="button" onClick={() => set('difficulty', d)}
                    className={`py-2.5 rounded-lg text-xs font-medium border transition-all ${
                      form.difficulty === d ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border hover:border-primary'
                    }`}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Locked fields */}
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-foreground text-sm font-semibold">Permanent Identifiers</h3>
            <Lock className="w-3.5 h-3.5 text-muted-foreground" />
          </div>
          <p className="text-xs text-muted-foreground mb-4">These fields cannot be changed after registration.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <LockedField label="Username" value={user?.username ? `@${user.username}` : ''} />
            <LockedField label="Email Address" value={user?.email ?? ''} />
            <LockedField label="College" value={user?.college ?? ''} />
            <LockedField label="Department" value={user?.department ?? ''} />
            <LockedField label="Register Number" value={user?.registerNumber ?? ''} />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pb-4">
          <button onClick={() => navigate('/profile')} disabled={loading}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-border text-foreground text-sm font-medium hover:bg-muted transition-all">
            <X className="w-4 h-4" /> Cancel
          </button>
          <button onClick={handleSave} disabled={loading}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all disabled:opacity-50">
            <Save className="w-4 h-4" /> {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}
