import { useState, useMemo, useEffect } from 'react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { TrendingUp, TrendingDown, Target, Calendar } from 'lucide-react'
import { useTheme, useAuth } from '../App'
import { analyticsService } from '../services/analytics.service'

const RANGES = ['Today', 'Last 7 Days', 'Last 30 Days', 'Last 3 Months'] as const
type Range = typeof RANGES[number]

const rangeMap: Record<Range, string> = {
  'Today': 'today',
  'Last 7 Days': '7d',
  'Last 30 Days': '30d',
  'Last 3 Months': '3m'
}

const heatColor = (level: number) =>
  ['#1e1e30', '#312e81', '#4338ca', '#6366f1', '#a5b4fc'][level]
const heatColorLight = (level: number) =>
  ['#eef2ff', '#c7d2fe', '#818cf8', '#4f46e5', '#3730a3'][level]

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// Rich tooltips for all charts
const PerfTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-card border border-border rounded-xl px-4 py-3 shadow-xl text-xs min-w-[180px]">
      <p className="font-bold text-foreground mb-2 border-b border-border pb-1.5">{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center justify-between gap-4 mt-1">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
            <span className="text-muted-foreground">{p.name}</span>
          </div>
          <span className="font-semibold text-foreground">{p.value}{p.name === 'Acc. Rate %' ? '%' : ''}</span>
        </div>
      ))}
    </div>
  )
}

function buildRealHeatmapGrid(heatmapData: Record<string, number> | undefined) {
  const grid: number[][] = []
  const data = heatmapData || {}
  
  const today = new Date()
  const currentDayOfWeek = today.getDay() // 0 = Sunday, 6 = Saturday
  
  const startDate = new Date(today)
  startDate.setDate(today.getDate() - 364 - currentDayOfWeek)
  
  for (let w = 0; w < 52; w++) {
    const week: number[] = []
    for (let d = 0; d < 7; d++) {
      const date = new Date(startDate)
      date.setDate(startDate.getDate() + w * 7 + d)
      const dateStr = date.toISOString().split('T')[0]
      const count = data[dateStr] || 0
      
      let level = 0
      if (count > 0) {
        if (count === 1) level = 1
        else if (count <= 3) level = 2
        else if (count <= 5) level = 3
        else level = 4
      }
      week.push(level)
    }
    grid.push(week)
  }
  return grid
}

export function AnalysisPage() {
  const { dark } = useTheme()
  const { user } = useAuth()
  const [range, setRange] = useState<Range>('Last 7 Days')
  const [heatmapData, setHeatmapData] = useState<Record<string, number>>({})
  const [analyticsData, setAnalyticsData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const fetchHeatmap = async () => {
      try {
        const res = await analyticsService.getMyHeatmap()
        if (res.success && res.data?.heatmap) {
          setHeatmapData(res.data.heatmap)
        }
      } catch (err) {
        console.error('Failed to fetch heatmap:', err)
      }
    }
    fetchHeatmap()
  }, [])

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true)
      setErrorMsg('')
      try {
        const res = await analyticsService.getMyAnalytics(rangeMap[range])
        if (res.success && res.data) {
          setAnalyticsData(res.data)
        }
      } catch (err: any) {
        setErrorMsg('Failed to load analytics data.')
      } finally {
        setLoading(false)
      }
    }
    fetchAnalytics()
  }, [range])

  const heatmap = useMemo(() => buildRealHeatmapGrid(heatmapData), [heatmapData])

  const perfData = useMemo(() => {
    if (!analyticsData?.trend) return []
    return analyticsData.trend.map((t: any) => {
      const dateObj = new Date(t.date)
      const formattedDate = range === 'Today' ? t.date : dateObj.toLocaleDateString('en', { month: 'short', day: 'numeric' })
      return {
        date: formattedDate,
        solved: t.accepted,
        rate: Math.round((t.accepted / Math.max(1, t.submissions)) * 100),
        rating: user?.rating || 1200
      }
    })
  }, [analyticsData, range, user])

  const difficultyData = useMemo(() => {
    const Easy = analyticsData?.difficultyBreakdown?.Easy || 0
    const Medium = analyticsData?.difficultyBreakdown?.Medium || 0
    const Hard = analyticsData?.difficultyBreakdown?.Hard || 0
    return [
      { name: 'Easy', value: Easy, color: '#22c55e' },
      { name: 'Medium', value: Medium, color: '#f59e0b' },
      { name: 'Hard', value: Hard, color: '#ef4444' },
    ]
  }, [analyticsData])

  const submissionData = useMemo(() => {
    const vb = analyticsData?.verdictBreakdown || {}
    return [
      { name: 'Accepted', value: vb['Accepted'] || 0, color: '#22c55e' },
      { name: 'Wrong Answer', value: vb['Wrong Answer'] || 0, color: '#ef4444' },
      { name: 'TLE', value: vb['Time Limit Exceeded'] || 0, color: '#f59e0b' },
      { name: 'MLE', value: vb['Memory Limit Exceeded'] || 0, color: '#a855f7' },
      { name: 'Runtime Error', value: vb['Runtime Error'] || 0, color: '#f97316' },
      { name: 'Compile Error', value: vb['Compilation Error'] || 0, color: '#64748b' },
    ]
  }, [analyticsData])

  const totalSubmissionCount = useMemo(() => {
    return submissionData.reduce((acc, curr) => acc + curr.value, 0)
  }, [submissionData])

  const axisColor = dark ? '#64748b' : '#94a3b8'
  const gridColor = dark ? '#1e1e30' : '#f1f5f9'

  const overallAcceptanceRate = useMemo(() => {
    if (!analyticsData) return 0
    const submissions = analyticsData.totalSubmissions || 0
    const accepted = analyticsData.acceptedInRange || 0
    return submissions > 0 ? Math.round((accepted / submissions) * 100) : 0
  }, [analyticsData])

  const stats = [
    { label: 'Problems Solved', value: user?.problemsSolved ?? '0', delta: '', up: null },
    { label: 'Total Submissions', value: String(totalSubmissionCount), delta: '', up: null },
    { label: 'Acceptance Rate', value: `${overallAcceptanceRate}%`, delta: '', up: null },
    { label: 'Current Streak', value: `${user?.streak ?? 0} days`, delta: '', up: null },
    { label: 'Longest Streak', value: `${user?.longestStreak ?? 0} days`, delta: '', up: null },
    { label: 'User Rating', value: String(user?.rating ?? 1200), delta: '', up: null },
  ]

  const BarTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null
    return (
      <div className="bg-card border border-border rounded-xl px-4 py-3 shadow-xl text-xs min-w-[160px]">
        <p className="font-bold text-foreground mb-1.5">{label}</p>
        <p className="text-foreground font-semibold">{payload[0].value} submissions</p>
        <p className="text-muted-foreground">{totalSubmissionCount > 0 ? ((payload[0].value / totalSubmissionCount) * 100).toFixed(1) : 0}% of total</p>
      </div>
    )
  }

  const PieTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null
    const totalSolved = difficultyData.reduce((s, d) => s + d.value, 0)
    return (
      <div className="bg-card border border-border rounded-xl px-4 py-3 shadow-xl text-xs">
        <p className="font-bold text-foreground mb-1">{payload[0].name}</p>
        <p className="text-foreground font-semibold">{payload[0].value} solved</p>
        <p className="text-muted-foreground">{totalSolved > 0 ? ((payload[0].value / totalSolved) * 100).toFixed(1) : 0}% of total</p>
      </div>
    )
  }

  if (loading && !analyticsData) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <span className="text-xs text-muted-foreground font-medium">Loading analytics...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-foreground" style={{ fontSize: '1.4rem', fontWeight: 700 }}>Learning Analytics</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Your performance overview for Java.</p>
        </div>
        <div className="flex items-center gap-1 bg-muted rounded-xl p-1 border border-border">
          {RANGES.map(r => (
            <button key={r} onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                range === r ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
          {errorMsg}
        </div>
      )}

      {/* Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {stats.map(({ label, value }) => (
          <div key={label} className="bg-card border border-border rounded-xl p-3 text-center">
            <div className="text-foreground font-bold text-sm leading-tight">{value}</div>
            <div className="text-xs text-muted-foreground mt-0.5 leading-tight">{label}</div>
          </div>
        ))}
      </div>

      {/* Activity Heatmap */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-foreground text-sm font-semibold mb-4 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-primary" /> Activity Heatmap — Last 52 Weeks
        </h3>
        <div className="overflow-x-auto">
          <div className="flex gap-0.5" style={{ width: 'max-content' }}>
            {/* Day labels on left */}
            <div className="flex flex-col gap-0.5 mr-1.5 mt-0">
              {DAY_LABELS.map((d, i) => (
                <div key={d} className="h-3 flex items-center text-xs text-muted-foreground" style={{ fontSize: 10 }}>
                  {i % 2 === 1 ? d : ''}
                </div>
              ))}
            </div>
            {heatmap.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-0.5">
                {week.map((level, di) => (
                  <div key={di}
                    className="w-3 h-3 rounded-sm cursor-pointer transition-all hover:ring-1 hover:ring-primary"
                    style={{ backgroundColor: dark ? heatColor(level) : heatColorLight(level) }}
                    title={`${DAY_LABELS[di]} · Week ${wi + 1} · ${['No', 'Low', 'Medium', 'High', 'Max'][level]} activity`}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1.5 mt-3">
            <span className="text-xs text-muted-foreground">Less</span>
            {[0, 1, 2, 3, 4].map(l => (
              <div key={l} className="w-3 h-3 rounded-sm"
                style={{ backgroundColor: dark ? heatColor(l) : heatColorLight(l) }} />
            ))}
            <span className="text-xs text-muted-foreground">More</span>
          </div>
        </div>
      </div>

      {/* Performance Trend */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-foreground text-sm font-semibold mb-1">Performance Trend</h3>
        <p className="text-xs text-muted-foreground mb-4">Hover over any point to see details for that date.</p>
        {perfData.length === 0 ? (
          <div className="h-[240px] flex items-center justify-center border border-dashed border-border rounded-lg text-muted-foreground text-sm">
            No activity tracked during this period.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={perfData}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="date" tick={{ fill: axisColor, fontSize: 10 }} axisLine={false} tickLine={false}
                interval={perfData.length > 10 ? Math.floor(perfData.length / 6) : 0} />
              <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<PerfTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
              <Line type="monotone" dataKey="solved" stroke="#818cf8" strokeWidth={2.5}
                dot={{ r: 3, fill: '#818cf8', strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#818cf8', stroke: '#fff', strokeWidth: 2 }}
                name="Solved" />
              <Line type="monotone" dataKey="rate" stroke="#4ade80" strokeWidth={2.5}
                dot={{ r: 3, fill: '#4ade80', strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#4ade80', stroke: '#fff', strokeWidth: 2 }}
                name="Acc. Rate %" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Difficulty Distribution */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-foreground text-sm font-semibold mb-1">Difficulty Distribution</h3>
          <p className="text-xs text-muted-foreground mb-3">Hover a slice to see counts and percentages.</p>
          {difficultyData.every(d => d.value === 0) ? (
            <div className="h-[160px] flex items-center justify-center border border-dashed border-border rounded-lg text-muted-foreground text-xs">
              No problems solved yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={difficultyData} cx="50%" cy="50%" innerRadius={48} outerRadius={72}
                  dataKey="value" paddingAngle={3}>
                  {difficultyData.map((d, i) => <Cell key={i} fill={d.color} cursor="pointer" />)}
                </Pie>
                <Tooltip content={<PieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="space-y-1.5 mt-1">
            {difficultyData.map(d => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                  <span className="text-muted-foreground">{d.name}</span>
                </div>
                <span className="text-foreground font-medium">{d.value} solved</span>
              </div>
            ))}
          </div>
        </div>

        {/* Submission Analysis */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5">
          <h3 className="text-foreground text-sm font-semibold mb-1">Submission Analysis</h3>
          <p className="text-xs text-muted-foreground mb-3">Hover a bar to see count and percentage of total.</p>
          {submissionData.every(s => s.value === 0) ? (
            <div className="h-[200px] flex items-center justify-center border border-dashed border-border rounded-lg text-muted-foreground text-sm">
              No submissions recorded yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={submissionData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis type="number" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: axisColor, fontSize: 10 }} axisLine={false} tickLine={false} width={100} />
                <Tooltip content={<BarTooltip />} cursor={{ fill: 'transparent' }} />
                <Bar dataKey="value" radius={[0, 5, 5, 0]} name="Count">
                  {submissionData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Topic Mastery */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-foreground text-sm font-semibold mb-4 flex items-center gap-2">
          <Target className="w-4 h-4 text-primary" /> Topic Mastery
        </h3>
        {!analyticsData?.topicMastery || analyticsData.topicMastery.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-border rounded-xl text-muted-foreground text-sm">
            Topic mastery progress will show up as you solve challenges.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {analyticsData.topicMastery.map((t: any) => (
              <div key={t.topic} className="bg-muted rounded-xl p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-foreground">{t.topic}</span>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="font-semibold text-primary">{t.solved} solved</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
