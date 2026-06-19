import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import { ArrowRight, Flame, Trophy, Zap, Clock, BookOpen, ChevronRight } from 'lucide-react'
import { useAuth } from '../App'
import { api } from '../services/api'

const difficultyStyle = (d: string) => {
  if (d === 'Easy') return 'text-green-600 bg-green-500/10 border-green-500/20 dark:text-green-400'
  if (d === 'Medium') return 'text-amber-600 bg-amber-500/10 border-amber-500/20 dark:text-amber-400'
  return 'text-red-600 bg-red-500/10 border-red-500/20 dark:text-red-400'
}

export function HomePage() {
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()
  const now = new Date()
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening'

  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDaily = async () => {
      try {
        const localToday = new Date().toLocaleDateString('sv-SE')
        const res = await api.get('/home/daily', { params: { date: localToday } })
        const dailyData = res.data.data
        setData(dailyData)
        if (user) {
          updateUser({
            streak: dailyData.streak,
            problemsSolved: dailyData.problemsSolved,
            xp: dailyData.xp,
            rating: dailyData.rating,
          })
        }
      } catch (err) {
        console.error('Failed to load daily home data:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchDaily()
  }, [])

  if (loading) {
    return (
      <div className="p-6 max-w-5xl mx-auto flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <p className="text-xs text-muted-foreground">Loading your daily plan...</p>
      </div>
    )
  }

  const { studyMaterial, challenges = [], progress = { solved: 0, total: 0 } } = data || {}
  const completionPercentage = progress.total > 0 ? Math.round((progress.solved / progress.total) * 100) : 0

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Welcome */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-foreground" style={{ fontSize: '1.5rem', fontWeight: 700 }}>
            {greeting}, {user?.name.split(' ')[0]} 👋
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">Ready to level up today? Here's your daily plan.</p>
        </div>
        <div className="text-right hidden sm:block">
          <div className="text-xs text-muted-foreground">{now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</div>
        </div>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-sm">
        {[
          { label: 'Day Streak', value: `${user?.streak || 0} days`, icon: Flame, color: 'text-orange-500', bg: 'bg-orange-500/10' },
          { label: 'Problems Solved', value: user?.problemsSolved || 0, icon: Trophy, color: 'text-violet-500', bg: 'bg-violet-500/10' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 hover:shadow-sm transition-shadow">
            <div className={`w-9 h-9 ${bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
              <Icon className={`w-4.5 h-4.5 ${color}`} style={{ width: 18, height: 18 }} />
            </div>
            <div>
              <div className="text-foreground font-bold leading-tight">{value}</div>
              <div className="text-xs text-muted-foreground">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Today's Concept */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-foreground text-base font-semibold">Today's Concept</h2>
          <button onClick={() => navigate('/study-material')}
            className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors">
            View all <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
        {studyMaterial ? (
          <div
            onClick={() => navigate('/study-material')}
            className="relative bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 cursor-pointer group overflow-hidden hover:shadow-lg hover:shadow-indigo-500/20 transition-all duration-300"
          >
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-4 right-4 text-white font-mono text-xs leading-relaxed opacity-60 whitespace-pre">
                {`// Java arrays & objects\nint[] arr = new int[5];\nString s = "hello";\nSystem.out.println(s.length());`}
              </div>
            </div>
            <div className="relative z-10 flex items-end justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <BookOpen className="w-5 h-5 text-indigo-200" />
                  <span className="text-indigo-200 text-xs font-medium uppercase tracking-wide">Today's Topic</span>
                </div>
                <h2 className="text-white text-3xl font-bold mb-2">{studyMaterial.title}</h2>
                <p className="text-indigo-200 text-sm max-w-md line-clamp-2">
                  {studyMaterial.description || 'Dive into today\'s coding concept and master new techniques.'}
                </p>
                <div className="flex items-center gap-4 mt-4">
                  <div className="flex items-center gap-1.5 text-indigo-200 text-xs">
                    <Clock className="w-3.5 h-3.5" />
                    {studyMaterial.read_time || 30} min read
                  </div>
                  <div className="flex items-center gap-1.5 text-indigo-200 text-xs">
                    <Zap className="w-3.5 h-3.5" />
                    {studyMaterial.difficulty}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-white/20 hover:bg-white/30 transition-colors text-white text-sm px-4 py-2 rounded-xl font-medium group-hover:translate-x-0.5 transition-transform">
                Study Now <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-2xl p-6 text-center">
            <BookOpen className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-foreground">No concept assigned for today</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              Administrators haven't scheduled a concept for today. You can browse all topics in the study materials directory.
            </p>
          </div>
        )}
      </div>

      {/* Today's Challenges */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-foreground text-base font-semibold">Today's Challenges</h2>
          <button onClick={() => navigate('/challenges')}
            className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors">
            View all <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
        {challenges.length > 0 ? (
          <div className="space-y-3">
            {challenges.map((c: any, i: number) => {
              const completed = c.status === 'accepted'
              return (
                <div key={c.id}
                  onClick={() => navigate(`/question/${c.id}`)}
                  className="bg-card border border-border rounded-xl p-4 cursor-pointer hover:border-primary/40 hover:shadow-sm transition-all group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-sm font-bold transition-colors ${
                        completed ? 'bg-green-500/20 text-green-500' : 'bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary'
                      }`}>
                        {completed ? '✓' : i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">
                            {c.title}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${difficultyStyle(c.difficulty)}`}>
                            {c.difficulty}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" /> {c.difficulty === 'Easy' ? '20 min' : c.difficulty === 'Medium' ? '30 min' : '45 min'}
                          </div>
                          <div className="flex items-center gap-1">
                            {c.topics?.map((t: string) => (
                              <span key={t} className="text-xs bg-accent text-accent-foreground px-1.5 py-0.5 rounded">{t}</span>
                            ))}
                          </div>
                          {c.attempts > 0 && (
                            <span className="text-xs text-muted-foreground">({c.attempts} attempt{c.attempts > 1 ? 's' : ''})</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all flex-shrink-0 mt-1" />
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl p-6 text-center">
            <Trophy className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-foreground">No challenges assigned for today</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              Ready for a challenge? You can always select and solve any problems from the challenge library.
            </p>
          </div>
        )}
      </div>

      {/* Progress summary */}
      {challenges.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-foreground text-sm font-semibold mb-4">Today's Progress</h3>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-muted-foreground">Challenges Completed</span>
                <span className="text-foreground font-medium">{progress.solved} / {progress.total}</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all duration-700" style={{ width: `${completionPercentage}%` }} />
              </div>
            </div>
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex flex-col items-center justify-center flex-shrink-0">
              <span className="text-primary font-bold text-sm">{completionPercentage}%</span>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <Flame className="w-3.5 h-3.5 text-orange-500" />
            {completionPercentage === 100
              ? 'Great job! You have completed all of today\'s challenges.'
              : `Keep going! Complete all ${progress.total} to maintain your ${user?.streak || 0}-day streak.`}
          </div>
        </div>
      )}
    </div>
  )
}
