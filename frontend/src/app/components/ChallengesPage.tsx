import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import { Clock, CheckCircle2, Circle, ChevronLeft, ChevronRight, Filter, ArrowRight, BookOpen } from 'lucide-react'
import { api } from '../services/api'

type Challenge = {
  id: string; title: string; difficulty: 'Easy' | 'Medium' | 'Hard'
  time?: string; topics: string[]; status: 'accepted' | 'attempted' | 'not_started'
  attempts: number; bestRuntime?: number
}

const diffStyle = (d: string) => {
  if (d === 'Easy') return 'text-green-600 dark:text-green-400 bg-green-500/10 border-green-500/20'
  if (d === 'Medium') return 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20'
  return 'text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/20'
}

const statusConfig = {
  accepted: { icon: CheckCircle2, label: 'Solved', color: 'text-green-500' },
  attempted: { icon: Circle, label: 'Attempted', color: 'text-amber-500' },
  not_started: { icon: Circle, label: 'Unsolved', color: 'text-muted-foreground' },
}

const fmt = (d: string) => {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function ChallengesPage() {
  const navigate = useNavigate()
  const [dates, setDates] = useState<string[]>([])
  const [dateIdx, setDateIdx] = useState(0)
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [filter, setFilter] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All')
  const [loadingDates, setLoadingDates] = useState(true)
  const [loadingChallenges, setLoadingChallenges] = useState(false)

  // 1. Fetch available dates
  useEffect(() => {
    const fetchDates = async () => {
      try {
        const res = await api.get('/challenges/dates')
        const fetchedDates = res.data.data.dates || []
        if (fetchedDates.length === 0) {
          // Fallback to today
          setDates([new Date().toISOString().split('T')[0]])
        } else {
          setDates(fetchedDates)
        }
      } catch (err) {
        console.error('Failed to fetch challenge dates:', err)
        setDates([new Date().toISOString().split('T')[0]])
      } finally {
        setLoadingDates(false)
      }
    }
    fetchDates()
  }, [])

  // 2. Fetch challenges when selected date changes
  const date = dates[dateIdx]
  useEffect(() => {
    if (!date) return
    const fetchChallenges = async () => {
      setLoadingChallenges(true)
      try {
        const res = await api.get('/challenges', { params: { date } })
        setChallenges(res.data.data.challenges || [])
      } catch (err) {
        console.error('Failed to fetch challenges for date:', date, err)
      } finally {
        setLoadingChallenges(false)
      }
    }
    fetchChallenges()
  }, [date])

  const filtered = challenges.filter(c => filter === 'All' || c.difficulty === filter)
  const solved = challenges.filter(c => c.status === 'accepted').length

  if (loadingDates) {
    return (
      <div className="p-6 max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <p className="text-xs text-muted-foreground">Loading calendar dates...</p>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-foreground" style={{ fontSize: '1.4rem', fontWeight: 700 }}>Daily Challenges</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {solved}/{challenges.length} solved for {fmt(date)}
          </p>
        </div>

        {/* Date nav */}
        <div className="flex items-center gap-2">
          <button disabled={dateIdx === dates.length - 1} onClick={() => setDateIdx(i => i + 1)}
            className="p-2 rounded-lg border border-border hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-all text-foreground">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="px-4 py-2 border border-border rounded-lg text-sm text-foreground bg-card font-medium min-w-[160px] text-center">
            {fmt(date)}
          </div>
          <button disabled={dateIdx === 0} onClick={() => setDateIdx(i => i - 1)}
            className="p-2 rounded-lg border border-border hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-all text-foreground">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="bg-card border border-border rounded-xl p-4 mb-5">
        <div className="flex justify-between text-xs mb-2 text-muted-foreground">
          <span>Daily Progress</span>
          <span className="font-medium text-foreground">{solved} / {challenges.length} challenges</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full transition-all duration-700"
            style={{ width: `${challenges.length ? (solved / challenges.length) * 100 : 0}%` }} />
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          {(['All', 'Easy', 'Medium', 'Hard'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                filter === f
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-muted-foreground border-border hover:bg-muted hover:text-foreground'
              }`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Challenge cards */}
      {loadingChallenges ? (
        <div className="flex flex-col items-center justify-center py-12 gap-2">
          <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-xs text-muted-foreground">Loading challenges...</p>
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((c, i) => {
            const statusKey = c.status === 'accepted' ? 'accepted' : c.status === 'attempted' ? 'attempted' : 'not_started'
            const SC = statusConfig[statusKey]
            return (
              <div key={c.id}
                onClick={() => navigate(`/question/${c.id}`)}
                className="bg-card border border-border rounded-xl p-5 cursor-pointer hover:border-primary/40 hover:shadow-sm transition-all group"
              >
                <div className="flex items-start gap-4">
                  {/* Number */}
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-bold transition-colors ${
                    c.status === 'accepted'
                      ? 'bg-green-500/15 text-green-600 dark:text-green-400'
                      : 'bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary'
                  }`}>
                    {i + 1}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                        {c.title}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${diffStyle(c.difficulty)}`}>
                        {c.difficulty}
                      </span>
                      <span className={`flex items-center gap-1 text-xs font-medium ${SC.color}`}>
                        <SC.icon className="w-3.5 h-3.5" />
                        {SC.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 flex-wrap">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="w-3.5 h-3.5" />
                        {c.difficulty === 'Easy' ? '20 min' : c.difficulty === 'Medium' ? '30 min' : '45 min'}
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {c.topics.map(t => (
                          <span key={t} className="text-xs bg-accent text-accent-foreground px-2 py-0.5 rounded-md">
                            {t}
                          </span>
                        ))}
                      </div>
                      {c.attempts > 0 && (
                        <div className="text-xs text-muted-foreground">
                          Attempts: <span className="text-foreground font-medium">{c.attempts}</span>
                        </div>
                      )}
                      {c.bestRuntime !== undefined && c.bestRuntime !== null && (
                        <div className="text-xs text-muted-foreground">
                          Best Runtime: <span className="text-foreground font-medium">{c.bestRuntime} ms</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all flex-shrink-0 mt-2" />
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl p-8 text-center">
          <BookOpen className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-foreground">No challenges match your filters</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
            Try switching difficulty filters or checking other dates in the navigation bar.
          </p>
        </div>
      )}
    </div>
  )
}
