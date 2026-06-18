import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { Flame, Edit2, Code, Calendar, GraduationCap } from 'lucide-react'
import { useAuth } from '../App'
import { userService } from '../services/user.service'

export function ProfilePage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await userService.getMe()
        login(res.data.user)
      } catch (err) {
        console.error('Failed to refresh user profile:', err)
      }
    }
    fetchMe()
  }, [])

  if (!user) return null

  const initials = user.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U'

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-5">
      {/* Profile Header Card */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        {/* Banner */}
        <div className="h-24 bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600" />
        <div className="px-6 pb-6">
          {/* Avatar + Edit */}
          <div className="flex items-end justify-between -mt-10 mb-4">
            {user.pfpLink ? (
              <img src={user.pfpLink} alt={user.name} className="w-20 h-20 rounded-2xl border-4 border-card object-cover flex-shrink-0" />
            ) : (
              <div className="w-20 h-20 bg-primary rounded-2xl border-4 border-card flex items-center justify-center flex-shrink-0">
                <span className="text-2xl font-bold text-primary-foreground">{initials}</span>
              </div>
            )}
            <button onClick={() => navigate('/edit-profile')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all">
              <Edit2 className="w-3.5 h-3.5" /> Edit Profile
            </button>
          </div>

          {/* Name + Level */}
          <div className="mb-3">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-foreground" style={{ fontSize: '1.3rem', fontWeight: 700 }}>{user.name}</h1>
              {user.level && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-primary/15 text-primary font-semibold border border-primary/20">
                  {user.level}
                </span>
              )}
            </div>
            <p className="text-muted-foreground text-sm mt-0.5">@{user.username}</p>
          </div>

          {/* Bio */}
          {user.bio && <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{user.bio}</p>}

          {/* Meta */}
          <div className="flex items-center gap-4 flex-wrap text-xs text-muted-foreground mb-5">
            <div className="flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5" />
              {user.college || 'PSG College of Technology'}
            </div>
            {user.memberSince && (
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Member since {user.memberSince}
              </div>
            )}
          </div>

          {/* Streak only */}
          <div className="flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 rounded-xl px-4 py-3 w-fit">
            <Flame className="w-5 h-5 text-orange-500" />
            <div>
              <span className="text-foreground font-bold">{user.streak} day streak</span>
              <p className="text-xs text-muted-foreground mt-0.5">Longest: {user.longestStreak} days</p>
            </div>
          </div>
        </div>
      </div>

      {/* Academic Info */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-foreground text-sm font-semibold mb-4 flex items-center gap-2">
          <GraduationCap className="w-4 h-4 text-primary" /> Academic Information
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { label: 'College', value: user.college || 'PSG College of Technology' },
            { label: 'Department', value: user.department },
            { label: 'Year', value: user.year ? `${user.year}${['st', 'nd', 'rd', 'th'][Math.min(user.year - 1, 3)]} Year` : '—' },
            { label: 'Section', value: user.section || '—' },
            { label: 'Register No.', value: user.registerNumber },
          ].map(({ label, value }) => (
            <div key={label} className="bg-muted rounded-xl p-3">
              <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
              <p className="text-sm font-medium text-foreground">{value || '—'}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Programming Preferences */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-foreground text-sm font-semibold mb-4 flex items-center gap-2">
          <Code className="w-4 h-4 text-primary" /> Programming Preferences
        </h3>
        <div className="flex items-center gap-4">
          <div className="bg-muted rounded-xl p-4 flex-1">
            <p className="text-xs text-muted-foreground mb-1">Preferred Language</p>
            <p className="text-sm font-bold text-primary">Java</p>
          </div>
          <div className="bg-muted rounded-xl p-4 flex-1">
            <p className="text-xs text-muted-foreground mb-1">Difficulty Level</p>
            <p className="text-sm font-semibold text-foreground">{user.difficulty || 'Intermediate'}</p>
          </div>
          <div className="bg-muted rounded-xl p-4 flex-1">
            <p className="text-xs text-muted-foreground mb-1">Problems Solved</p>
            <p className="text-sm font-bold text-foreground">{user.problemsSolved}</p>
          </div>
        </div>
      </div>

      {/* About Me */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-foreground text-sm font-semibold mb-3">About Me</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {user.bio || 'No bio added yet. Click Edit Profile to add one.'}
        </p>
      </div>
    </div>
  )
}
