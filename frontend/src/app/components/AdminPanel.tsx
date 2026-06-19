import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import {
  LayoutDashboard, Users, Code2, BookOpen, Calendar, Activity,
  Bell, LogOut, Search, Plus, Trash2, Edit2, UserCheck, UserX,
  ShieldCheck, Download, TrendingUp, Server, CheckCircle2,
  Send, Menu, X, ChevronLeft, ChevronRight, ChevronDown,
  ArrowLeft, Eye, BarChart3, History, FileCode2, Clock, Cpu,
  CheckCircle, XCircle, AlertCircle, Flame, Target, Bold, Italic,
  List, ListOrdered, Link, Code, Heading1, Heading2, Minus
} from 'lucide-react'
import { useAuth, useTheme } from '../App'
import { ProblemForm } from './ProblemForm'
import { adminService } from '../services/admin.service'

// ── Markdown Editor ──────────────────────────────────────────────
function MarkdownEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [tab, setTab] = useState<'write' | 'preview'>('write')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const insert = (before: string, after = '', placeholder = 'text') => {
    const el = textareaRef.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = value.slice(start, end) || placeholder
    const newVal = value.slice(0, start) + before + selected + after + value.slice(end)
    onChange(newVal)
    setTimeout(() => {
      el.focus()
      el.setSelectionRange(start + before.length, start + before.length + selected.length)
    }, 0)
  }

  const insertLine = (prefix: string) => {
    const el = textareaRef.current
    if (!el) return
    const start = el.selectionStart
    const lineStart = value.lastIndexOf('\n', start - 1) + 1
    const newVal = value.slice(0, lineStart) + prefix + value.slice(lineStart)
    onChange(newVal)
    setTimeout(() => { el.focus(); el.setSelectionRange(start + prefix.length, start + prefix.length) }, 0)
  }

  const tools = [
    { title: 'Bold', icon: Bold, action: () => insert('**', '**', 'bold text') },
    { title: 'Italic', icon: Italic, action: () => insert('*', '*', 'italic text') },
    { title: 'Heading 1', icon: Heading1, action: () => insertLine('# ') },
    { title: 'Heading 2', icon: Heading2, action: () => insertLine('## ') },
    { title: 'Bullet List', icon: List, action: () => insertLine('- ') },
    { title: 'Ordered List', icon: ListOrdered, action: () => insertLine('1. ') },
    { title: 'Inline Code', icon: Code, action: () => insert('`', '`', 'code') },
    { title: 'Code Block', icon: FileCode2, action: () => insert('```\n', '\n```', 'code here') },
    { title: 'Link', icon: Link, action: () => insert('[', '](url)', 'link text') },
    { title: 'Divider', icon: Minus, action: () => { const el = textareaRef.current; if (!el) return; const pos = el.selectionStart; const newVal = value.slice(0, pos) + '\n---\n' + value.slice(pos); onChange(newVal) } },
  ]

  return (
    <div className="rounded-xl border border-border overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-muted/60 border-b border-border">
        <div className="flex items-center gap-0.5">
          {tools.map(({ title, icon: Icon, action }) => (
            <button key={title} type="button" title={title} onClick={action}
              className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
              <Icon className="w-3.5 h-3.5" />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 ml-2">
          <button type="button" onClick={() => setTab('write')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
              tab === 'write' ? 'bg-background text-foreground shadow-sm border border-border' : 'text-muted-foreground hover:text-foreground'
            }`}>Write</button>
          <button type="button" onClick={() => setTab('preview')}
            className={`flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium transition-all ${
              tab === 'preview' ? 'bg-background text-foreground shadow-sm border border-border' : 'text-muted-foreground hover:text-foreground'
            }`}><Eye className="w-3 h-3" /> Preview</button>
        </div>
      </div>

      {/* Editor / Preview pane */}
      {tab === 'write' ? (
        <textarea
          ref={textareaRef}
          value={value}
          onChange={e => onChange(e.target.value)}
          rows={14}
          placeholder="Write your content in Markdown...&#10;&#10;## Heading&#10;**bold**, *italic*, `code`&#10;- bullet list&#10;1. numbered list"
          className="w-full px-4 py-3 bg-secondary text-foreground text-sm placeholder:text-muted-foreground focus:outline-none resize-y font-mono leading-relaxed"
          style={{ minHeight: 240 }}
        />
      ) : (
        <div className="px-5 py-4 bg-card min-h-[240px] prose prose-sm max-w-none" style={{ minHeight: 240 }}>
          {value.trim() ? (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => <h1 className="text-foreground text-xl font-bold mb-3 mt-4 border-b border-border pb-2">{children}</h1>,
                h2: ({ children }) => <h2 className="text-foreground text-lg font-semibold mb-2 mt-4">{children}</h2>,
                h3: ({ children }) => <h3 className="text-foreground text-base font-semibold mb-2 mt-3">{children}</h3>,
                p: ({ children }) => <p className="text-foreground text-sm leading-relaxed mb-3">{children}</p>,
                strong: ({ children }) => <strong className="text-foreground font-semibold">{children}</strong>,
                em: ({ children }) => <em className="text-muted-foreground italic">{children}</em>,
                code: ({ inline, children }: any) => inline
                  ? <code className="bg-muted text-primary px-1.5 py-0.5 rounded text-xs font-mono">{children}</code>
                  : <code className="block bg-[#0d1117] text-green-400 px-4 py-3 rounded-lg text-xs font-mono overflow-x-auto mb-3">{children}</code>,
                pre: ({ children }) => <pre className="bg-[#0d1117] rounded-lg overflow-x-auto mb-3">{children}</pre>,
                ul: ({ children }) => <ul className="text-foreground text-sm list-disc pl-5 mb-3 space-y-1">{children}</ul>,
                ol: ({ children }) => <ol className="text-foreground text-sm list-decimal pl-5 mb-3 space-y-1">{children}</ol>,
                li: ({ children }) => <li className="text-foreground text-sm">{children}</li>,
                blockquote: ({ children }) => <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground text-sm my-3">{children}</blockquote>,
                hr: () => <hr className="border-border my-4" />,
                a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{children}</a>,
                table: ({ children }) => <div className="overflow-x-auto mb-3"><table className="w-full text-xs border-collapse border border-border">{children}</table></div>,
                th: ({ children }) => <th className="border border-border px-3 py-2 bg-muted text-foreground font-semibold text-left">{children}</th>,
                td: ({ children }) => <td className="border border-border px-3 py-2 text-foreground">{children}</td>,
              }}
            >{value}</ReactMarkdown>
          ) : (
            <p className="text-muted-foreground text-sm italic">Nothing to preview yet. Start writing in the Write tab.</p>
          )}
        </div>
      )}
    </div>
  )
}

type Section = 'overview' | 'users' | 'problems' | 'materials' | 'scheduler' | 'analytics' | 'notifications'
type UserTab = 'analytics' | 'history' | 'code'
type HistoryStatus = 'accepted' | 'wrong_answer' | 'attempted' | 'not_started'

const NAV: { key: Section; label: string; icon: React.ElementType }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'users', label: 'User Management', icon: Users },
  { key: 'problems', label: 'Problem Management', icon: Code2 },
  { key: 'materials', label: 'Study Materials', icon: BookOpen },
  { key: 'scheduler', label: 'Daily Scheduler', icon: Calendar },
  // Platform Analytics and Notifications are commented out per user request
  // { key: 'analytics', label: 'Platform Analytics', icon: Activity },
  // { key: 'notifications', label: 'Notifications', icon: Bell },
]

const diffStyle = (d: string) =>
  d === 'Easy' ? 'text-green-600 dark:text-green-400 bg-green-500/10' :
  d === 'Medium' ? 'text-amber-600 dark:text-amber-400 bg-amber-500/10' :
  'text-red-600 dark:text-red-400 bg-red-500/10'

const verdictStyle = (v: string) => {
  if (v === 'Accepted') return { color: 'text-green-500', bg: 'bg-green-500/10 border-green-500/30', icon: CheckCircle }
  if (v === 'Wrong Answer') return { color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/30', icon: XCircle }
  return { color: 'text-amber-500', bg: 'bg-amber-500/10 border-amber-500/30', icon: AlertCircle }
}

const statusConfig: Record<HistoryStatus, { label: string; color: string; icon: React.ElementType }> = {
  accepted: { label: 'Accepted', color: 'text-green-600 dark:text-green-400 bg-green-500/10', icon: CheckCircle },
  wrong_answer: { label: 'Wrong Answer', color: 'text-red-600 dark:text-red-400 bg-red-500/10', icon: XCircle },
  attempted: { label: 'Attempted', color: 'text-amber-600 dark:text-amber-400 bg-amber-500/10', icon: AlertCircle },
  not_started: { label: 'Not Started', color: 'text-muted-foreground bg-muted', icon: Clock },
}

const ChartTip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-card border border-border rounded-xl px-3 py-2 shadow-xl text-xs">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      {payload.map((p: any) => <p key={p.name} style={{ color: p.color || '#818cf8' }}>{p.name}: {p.value}</p>)}
    </div>
  )
}

// ── Schedule Calendar Modal ──────────────────────────────────────
function ScheduleCalendar({ onConfirm, onClose }: { onConfirm: (date: string, time: string) => void; onClose: () => void }) {
  const now = new Date()
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth())
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [time, setTime] = useState('08:00')
  const monthName = ['January','February','March','April','May','June','July','August','September','October','November','December'][viewMonth]
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const firstDay = new Date(viewYear, viewMonth, 1).getDay()
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div className="bg-card border border-border rounded-2xl p-6 w-80 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-foreground font-semibold text-sm">Schedule Publication</h3>
          <button onClick={onClose}><X className="w-4 h-4 text-muted-foreground" /></button>
        </div>
        <div className="flex items-center justify-between mb-3">
          <button onClick={() => viewMonth === 0 ? (setViewMonth(11), setViewYear(y => y-1)) : setViewMonth(m => m-1)} className="p-1.5 rounded-lg hover:bg-muted text-foreground"><ChevronLeft className="w-4 h-4" /></button>
          <span className="text-sm font-semibold text-foreground">{monthName} {viewYear}</span>
          <button onClick={() => viewMonth === 11 ? (setViewMonth(0), setViewYear(y => y+1)) : setViewMonth(m => m+1)} className="p-1.5 rounded-lg hover:bg-muted text-foreground"><ChevronRight className="w-4 h-4" /></button>
        </div>
        <div className="grid grid-cols-7 mb-1">{['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => <div key={d} className="text-center text-xs text-muted-foreground py-1">{d}</div>)}</div>
        <div className="grid grid-cols-7 gap-0.5 mb-4">
          {Array.from({length: firstDay}, (_, i) => <div key={`e${i}`}/>)}
          {Array.from({length: daysInMonth}, (_, i) => {
            const day = i+1
            const isPast = new Date(viewYear, viewMonth, day) < new Date(now.getFullYear(), now.getMonth(), now.getDate())
            return <button key={day} disabled={isPast} onClick={() => setSelectedDay(day)}
              className={`text-xs py-1.5 rounded-lg transition-all ${selectedDay===day ? 'bg-primary text-primary-foreground font-bold' : isPast ? 'text-muted-foreground/40 cursor-not-allowed' : 'hover:bg-muted text-foreground'}`}>{day}</button>
          })}
        </div>
        <div className="mb-4">
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Time</label>
          <input type="time" value={time} onChange={e => setTime(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-secondary text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        {selectedDay && <p className="text-xs text-primary text-center mb-3">{String(viewMonth+1).padStart(2,'0')}/{String(selectedDay).padStart(2,'0')}/{viewYear} at {time}</p>}
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-all">Cancel</button>
          <button disabled={!selectedDay} onClick={() => { onConfirm(`${viewYear}-${String(viewMonth+1).padStart(2,'0')}-${String(selectedDay!).padStart(2,'0')}`, time); onClose() }}
            className="flex-1 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-40 transition-all">Schedule</button>
        </div>
      </div>
    </div>
  )
}

// ── Add Challenge Modal ──────────────────────────────────────────
function AddChallengeModal({ current, onAdd, onClose, availableProblems }: {
  current: string[]
  availableProblems: any[]
  onAdd: (p: any) => void
  onClose: () => void
}) {
  const [search, setSearch] = useState('')
  const filtered = availableProblems.filter(p => p.title.toLowerCase().includes(search.toLowerCase()) && p.status === 'published')
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-foreground font-semibold text-sm">Add Challenge for Today</h3>
          <button onClick={onClose}><X className="w-4 h-4 text-muted-foreground" /></button>
        </div>
        <div className="relative mb-4">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} autoFocus placeholder="Search problems..."
            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-border bg-secondary text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {filtered.map(p => {
            const added = current.includes(p.id)
            return (
              <div key={p.id} className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${added ? 'bg-primary/10 border-primary/30' : 'bg-muted border-border'}`}>
                <div>
                  <p className="text-sm font-medium text-foreground">{p.title}</p>
                  <div className="flex gap-2 mt-0.5">
                    <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${diffStyle(p.difficulty)}`}>{p.difficulty}</span>
                    {p.topics?.slice(0,2).map((t: string) => <span key={t} className="text-xs text-muted-foreground">{t}</span>)}
                  </div>
                </div>
                <button onClick={() => { if (!added) onAdd(p) }}
                  className={`ml-3 text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${added ? 'bg-green-500/15 text-green-600 dark:text-green-400 cursor-default' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}>
                  {added ? '✓ Added' : '+ Add'}
                </button>
              </div>
            )
          })}
        </div>
        <button onClick={onClose} className="w-full mt-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-all">Done</button>
      </div>
    </div>
  )
}

// ── Concept Searchable Dropdown ──────────────────────────────────
function ConceptDropdown({ value, options, onChange }: {
  value: string
  options: any[]
  onChange: (id: string, title: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])
  const filtered = options.filter(t => t.title.toLowerCase().includes(search.toLowerCase()))
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 w-full px-3.5 py-2.5 border border-border rounded-lg text-sm text-foreground bg-secondary hover:bg-muted transition-all text-left">
        <span className="flex-1 truncate">{value || 'Select topic...'}</span>
        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform flex-shrink-0 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-card border border-border rounded-xl shadow-xl overflow-hidden">
          <div className="p-2 border-b border-border">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={search} onChange={e => setSearch(e.target.value)} autoFocus placeholder="Search topics..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-muted text-foreground text-xs placeholder:text-muted-foreground focus:outline-none" />
            </div>
          </div>
          <div className="max-h-48 overflow-y-auto py-1">
            {value && (
              <button key="clear" onClick={() => { onChange('', ''); setOpen(false); setSearch('') }}
                className="w-full text-left px-4 py-2 text-sm text-destructive hover:bg-muted font-medium border-b border-border">Clear Selection</button>
            )}
            {filtered.map(t => (
              <button key={t.id} onClick={() => { onChange(t.id, t.title); setOpen(false); setSearch('') }}
                className={`w-full text-left px-4 py-2 text-sm transition-colors hover:bg-muted ${t.title === value ? 'text-primary font-medium bg-accent' : 'text-foreground'}`}>{t.title}</button>
            ))}
            {filtered.length === 0 && <p className="px-4 py-3 text-xs text-muted-foreground">No topics found.</p>}
          </div>
        </div>
      )}
    </div>
  )
}

function UserDetailView({ user, onBack, dark }: { user: any; onBack: () => void; dark: boolean }) {
  const [tab, setTab] = useState<UserTab>('analytics')
  const [historyFilter, setHistoryFilter] = useState<'all' | 'accepted' | 'failed' | 'not_started'>('all')
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null)
  const [selectedSubmissionIdx, setSelectedSubmissionIdx] = useState(0)

  const [history, setHistory] = useState<any[]>([])
  const [submissions, setSubmissions] = useState<any[]>([])
  const [analyticsData, setAnalyticsData] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const loadUserData = async () => {
      setLoading(true)
      try {
        const [histRes, subRes, analRes] = await Promise.all([
          adminService.getUserHistory(user.id),
          adminService.getUserSubmissions(user.id),
          adminService.getUserAnalytics(user.id)
        ])
        if (histRes.success) setHistory(histRes.data.history || [])
        if (subRes.success) setSubmissions(subRes.data.submissions || [])
        if (analRes.success) setAnalyticsData(analRes.data)
      } catch (err) {
        console.error('Failed to load user inspection details:', err)
      } finally {
        setLoading(false)
      }
    }
    loadUserData()
  }, [user.id])

  const filteredHistory = history.filter(h =>
    historyFilter === 'all' ? true :
    historyFilter === 'accepted' ? h.status === 'accepted' :
    historyFilter === 'failed' ? (h.status === 'wrong_answer' || h.status === 'attempted') :
    h.status === 'not_started'
  )

  const activeSubmission = submissions[selectedSubmissionIdx] ?? null
  const axisColor = dark ? '#64748b' : '#94a3b8'
  const gridColor = dark ? '#1e1e30' : '#f1f5f9'

  const easyCount = history.filter(h => h.difficulty === 'Easy' && h.status === 'accepted').length
  const medCount = history.filter(h => h.difficulty === 'Medium' && h.status === 'accepted').length
  const hardCount = history.filter(h => h.difficulty === 'Hard' && h.status === 'accepted').length
  const diffData = [
    { name: 'Easy', value: easyCount, color: '#22c55e' },
    { name: 'Medium', value: medCount, color: '#f59e0b' },
    { name: 'Hard', value: hardCount, color: '#ef4444' },
  ].filter(d => d.value > 0)

  const topicMap: Record<string, number> = {}
  history.filter(h => h.status === 'accepted').forEach(h => {
    const firstTopic = h.topics?.[0] || 'Java'
    topicMap[firstTopic] = (topicMap[firstTopic] ?? 0) + 1
  })
  const topicData = Object.entries(topicMap).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([t, v]) => ({ topic: t, solved: v }))

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Back + Header */}
      <div className="flex items-center gap-4">
        <button onClick={onBack}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-all">
          <ArrowLeft className="w-4 h-4" /> Back to Users
        </button>
      </div>

      {/* User card */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="h-16 bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700" />
        <div className="px-6 pb-5">
          <div className="flex items-end justify-between -mt-8 mb-3">
            <div className="w-16 h-16 bg-primary rounded-2xl border-4 border-card flex items-center justify-center flex-shrink-0">
              <span className="text-xl font-bold text-primary-foreground">{user.name?.[0] || 'U'}</span>
            </div>
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium mb-1 ${user.status === 'active' ? 'bg-green-500/15 text-green-600 dark:text-green-400' : 'bg-muted text-muted-foreground'}`}>
              {user.status}
            </span>
          </div>
          <h2 className="text-foreground font-bold">{user.name}</h2>
          <p className="text-muted-foreground text-sm">@{user.username} · {user.email}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{user.dept} · Year {user.year}</p>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4">
            {[
              { label: 'Solved', value: user.solved },
              { label: 'Acceptance', value: `${user.acceptance}%` },
              { label: 'Streak', value: `${user.streak}d` },
              { label: 'Submissions', value: user.submissions },
              { label: 'Rating', value: user.rating },
            ].map(({ label, value }) => (
              <div key={label} className="bg-muted rounded-xl p-3 text-center">
                <div className="text-foreground font-bold text-sm">{value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-border">
        {[
          { key: 'analytics' as UserTab, label: 'Analytics', icon: BarChart3 },
          { key: 'history' as UserTab, label: 'Challenge History', icon: History },
          { key: 'code' as UserTab, label: 'Code Submissions', icon: FileCode2 },
        ].map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${tab === key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="py-12 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            <span className="text-xs text-muted-foreground">Loading user logs...</span>
          </div>
        </div>
      )}

      {!loading && tab === 'analytics' && (
        <div className="space-y-4">
          {/* Completion Report */}
          <div className="bg-card border border-border rounded-xl p-5">
            <h3 className="text-foreground font-semibold text-sm mb-4 flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" /> Completion Report
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Total Assigned', value: history.length, color: 'text-foreground', bg: 'bg-muted' },
                { label: 'Accepted', value: history.filter(h => h.status === 'accepted').length, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-500/10' },
                { label: 'Attempted', value: history.filter(h => h.status === 'attempted').length, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500/10' },
                { label: 'Not Started', value: history.filter(h => h.status === 'not_started').length, color: 'text-muted-foreground', bg: 'bg-muted' },
              ].map(({ label, value, color, bg }) => (
                <div key={label} className={`${bg} rounded-xl p-4 text-center`}>
                  <div className={`text-2xl font-bold ${color}`}>{value}</div>
                  <div className="text-xs text-muted-foreground mt-1">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Difficulty Distribution */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="text-foreground text-sm font-semibold mb-4">Difficulty Breakdown</h3>
              {diffData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={150}>
                    <PieChart>
                      <Pie data={diffData} cx="50%" cy="50%" innerRadius={45} outerRadius={68} dataKey="value" paddingAngle={3}>
                        {diffData.map((d, i) => <Cell key={i} fill={d.color} />)}
                      </Pie>
                      <Tooltip formatter={(v: number, n: string) => [`${v} solved`, n]} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex justify-center gap-4 mt-1">
                    {diffData.map(d => (
                      <div key={d.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                        <span>{d.name}: {d.value}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-center text-muted-foreground text-xs py-12">No challenges solved yet.</p>
              )}
            </div>

            {/* Topic Mastery */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="text-foreground text-sm font-semibold mb-4 flex items-center gap-2">
                <Target className="w-4 h-4 text-primary" /> Topic Mastery
              </h3>
              {topicData.length > 0 ? (
                <div className="space-y-3">
                  {topicData.map(t => (
                    <div key={t.topic} className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{t.topic}</span>
                      <span className="font-semibold text-foreground">{t.solved} solved</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground text-xs py-12">No topic milestones hit yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Challenge History Tab */}
      {!loading && tab === 'history' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-card border border-border rounded-xl p-4">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status Filter</span>
            <div className="flex gap-1.5 bg-muted p-0.5 rounded-lg border border-border">
              {(['all', 'accepted', 'failed', 'not_started'] as const).map(f => (
                <button key={f} onClick={() => setHistoryFilter(f)}
                  className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-all ${historyFilter === f ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}>{f.replace('_', ' ')}</button>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <table className="w-full">
              <thead className="border-b border-border">
                <tr className="text-left bg-muted/30">
                  {['Challenge', 'Difficulty', 'Date', 'Attempts', 'Runtime', 'Status', 'View Code'].map(h => (
                    <th key={h} className="px-4 py-3 text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredHistory.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-muted-foreground">No challenges match this filter.</td></tr>
                )}
                {filteredHistory.map(h => {
                  const hasSubmissions = h.attempts > 0
                  const statusKey = (h.status === 'accepted' ? 'accepted' : h.status === 'attempted' ? 'attempted' : 'not_started') as HistoryStatus
                  const sc = statusConfig[statusKey] || statusConfig.not_started
                  const StatusIcon = sc.icon
                  return (
                    <tr key={h.challengeId} className="hover:bg-muted/50 transition-colors">
                      <td className="px-4 py-3 text-sm font-medium text-foreground">
                        <span>{h.title}</span>
                        <span className="text-xs text-muted-foreground block">{h.topics?.join(', ') || 'Java'}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${diffStyle(h.difficulty)}`}>{h.difficulty}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                        {h.lastAttempted ? new Date(h.lastAttempted).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-foreground">{h.attempts || '—'}</td>
                      <td className="px-4 py-3 text-xs font-mono text-foreground">{h.bestRuntimeMs ? `${h.bestRuntimeMs}ms` : '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full w-fit ${sc.color}`}>
                          <StatusIcon className="w-3 h-3" /> {sc.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {hasSubmissions ? (
                          <button
                            onClick={() => { setSelectedChallengeId(h.challengeId); setSelectedSubmissionIdx(0); setTab('code') }}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-all">
                            <FileCode2 className="w-3.5 h-3.5" /> View
                          </button>
                        ) : (
                          <span className="text-xs text-muted-foreground px-2">—</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Code Submissions Tab */}
      {!loading && tab === 'code' && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-4">
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Submissions Log</label>
            <div className="flex flex-wrap gap-2">
              {submissions.length === 0 && (
                <p className="text-xs text-muted-foreground">No submissions available for this user.</p>
              )}
              {submissions.length > 0 && (
                <span className="text-xs text-muted-foreground">Select a submission from the list below to view code.</span>
              )}
            </div>
          </div>

          {submissions.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
              {/* Submission list */}
              <div className="bg-card border border-border rounded-xl p-4 space-y-2 max-h-[500px] overflow-y-auto">
                <h3 className="text-foreground text-xs font-semibold uppercase tracking-wide mb-3">Submissions ({submissions.length})</h3>
                {submissions.map((s, i) => {
                  const vs = verdictStyle(s.verdict)
                  const VIcon = vs.icon
                  return (
                    <button key={s.id} onClick={() => setSelectedSubmissionIdx(i)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all ${selectedSubmissionIdx === i ? 'border-primary bg-primary/5' : 'border-border bg-muted hover:border-primary/40'}`}>
                      <div className={`flex items-center gap-1.5 text-xs font-semibold ${vs.color}`}>
                        <VIcon className="w-3.5 h-3.5" /> {s.verdict}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">{s.language || 'Java'}</div>
                      <div className="text-xs text-muted-foreground">{new Date(s.submitted_at).toLocaleString()}</div>
                      {s.runtime_ms !== null && (
                        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-0.5"><Clock className="w-2.5 h-2.5" /> {s.runtime_ms}ms</span>
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Submission detail */}
              {activeSubmission && (
                <div className="lg:col-span-3 space-y-4">
                  {/* Verdict banner */}
                  {(() => {
                    const vs = verdictStyle(activeSubmission.verdict)
                    const VIcon = vs.icon
                    const passed = activeSubmission.test_results?.filter((t: any) => t.status === 'Passed').length || 0
                    const total = activeSubmission.test_results?.length || 0
                    return (
                      <div className={`flex items-center justify-between px-5 py-3 rounded-xl border ${vs.bg}`}>
                        <div className={`flex items-center gap-2 ${vs.color}`}>
                          <VIcon className="w-5 h-5" />
                          <span className="font-bold">{activeSubmission.verdict}</span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>{activeSubmission.runtime_ms !== null ? `Runtime: ${activeSubmission.runtime_ms}ms` : ''}</span>
                          <span className="text-foreground font-medium">Tests: {passed}/{total} passed</span>
                        </div>
                      </div>
                    )
                  })()}

                  {/* Code block */}
                  <div className="rounded-xl overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-2.5 border-b" style={{ background: '#161b22', borderColor: 'rgba(255,255,255,0.06)' }}>
                      <div className="flex items-center gap-2">
                        <FileCode2 className="w-3.5 h-3.5" style={{ color: '#64748b' }} />
                        <span className="text-xs font-mono" style={{ color: '#8b949e' }}>{activeSubmission.language || 'Java'}</span>
                      </div>
                      <span className="text-xs" style={{ color: '#64748b' }}>{new Date(activeSubmission.submitted_at).toLocaleString()}</span>
                    </div>
                    <div style={{ background: '#0d1117' }} className="relative">
                      <pre className="overflow-x-auto text-sm leading-relaxed p-5"
                        style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13, color: '#e2e8f0' }}>
                        {activeSubmission.code?.split('\n').map((line: string, li: number) => (
                          <div key={li} className="flex">
                            <span className="select-none text-right mr-5 flex-shrink-0"
                              style={{ color: '#374151', fontSize: 11, minWidth: '1.5rem', lineHeight: '1.7' }}>
                              {li + 1}
                            </span>
                            <span style={{ lineHeight: '1.7' }}>{line || ' '}</span>
                          </div>
                        ))}
                      </pre>
                    </div>
                  </div>

                  {/* Test results */}
                  {activeSubmission.test_results && activeSubmission.test_results.length > 0 && (() => {
                    const testResults = activeSubmission.test_results || [];
                    const sampleCases = testResults.filter((tr: any) => tr.isSample || (tr.input && tr.input !== '(hidden)' && !tr.caseType?.includes('Hidden') && tr.isSample !== false));
                    const hiddenCases = testResults.filter((tr: any) => !sampleCases.includes(tr));

                    return (
                      <div className="space-y-4">
                        {/* Sample Test Cases */}
                        {sampleCases.length > 0 && (
                          <div className="bg-card border border-border rounded-xl overflow-hidden">
                            <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                              <h3 className="text-foreground text-sm font-semibold flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-green-500" />
                                Sample Test Cases ({sampleCases.length})
                              </h3>
                            </div>
                            <table className="w-full text-xs">
                              <thead className="border-b border-border bg-muted/40">
                                <tr className="text-left text-muted-foreground">
                                  <th className="px-4 py-2">Type</th>
                                  <th className="px-4 py-2">Status</th>
                                  <th className="px-4 py-2">Input</th>
                                  <th className="px-4 py-2">Expected</th>
                                  <th className="px-4 py-2">Actual</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-border">
                                {sampleCases.map((tr: any, idx: number) => (
                                  <tr key={idx} className={tr.status === 'Failed' ? 'bg-red-500/5' : 'hover:bg-muted/50'}>
                                    <td className="px-4 py-2 font-medium">{tr.caseType || 'Normal'}</td>
                                    <td className="px-4 py-2">
                                      <span className={tr.status === 'Passed' ? 'text-green-500 font-semibold' : 'text-red-500 font-semibold'}>
                                        {tr.status}
                                      </span>
                                    </td>
                                    <td className="px-4 py-2 font-mono text-muted-foreground max-w-[120px] truncate" title={tr.input}>{tr.input}</td>
                                    <td className="px-4 py-2 font-mono text-muted-foreground max-w-[120px] truncate" title={tr.expected}>{tr.expected}</td>
                                    <td className="px-4 py-2 font-mono text-muted-foreground max-w-[120px] truncate" title={tr.actual}>{tr.actual}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        {/* Hidden Test Cases */}
                        {hiddenCases.length > 0 && (
                          <div className="bg-card border border-violet-500/20 dark:border-violet-500/30 rounded-xl overflow-hidden shadow-sm shadow-violet-500/5">
                            <div className="px-5 py-3 border-b border-border bg-violet-500/5 flex items-center justify-between">
                              <h3 className="text-foreground text-sm font-semibold flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-violet-500" />
                                Hidden Test Cases ({hiddenCases.length})
                              </h3>
                              <span className="text-[10px] px-2 py-0.5 rounded bg-violet-500/10 text-violet-600 dark:text-violet-400 font-medium border border-violet-500/20">Admin View Only</span>
                            </div>
                            <table className="w-full text-xs">
                              <thead className="border-b border-border bg-muted/40">
                                <tr className="text-left text-muted-foreground">
                                  <th className="px-4 py-2">Type</th>
                                  <th className="px-4 py-2">Status</th>
                                  <th className="px-4 py-2">Input</th>
                                  <th className="px-4 py-2">Expected</th>
                                  <th className="px-4 py-2">Actual</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-border bg-violet-500/[0.01]">
                                {hiddenCases.map((tr: any, idx: number) => (
                                  <tr key={idx} className={tr.status === 'Failed' ? 'bg-red-500/5 border-l-2 border-l-red-500' : 'hover:bg-muted/50'}>
                                    <td className="px-4 py-2 font-medium">{tr.caseType || 'Hidden'}</td>
                                    <td className="px-4 py-2">
                                      <span className={tr.status === 'Passed' ? 'text-green-500 font-semibold' : 'text-red-500 font-semibold'}>
                                        {tr.status}
                                      </span>
                                    </td>
                                    <td className="px-4 py-2 font-mono text-muted-foreground max-w-[120px] truncate" title={tr.input}>{tr.input}</td>
                                    <td className="px-4 py-2 font-mono text-muted-foreground max-w-[120px] truncate" title={tr.expected}>{tr.expected}</td>
                                    <td className="px-4 py-2 font-mono text-muted-foreground max-w-[120px] truncate" title={tr.actual}>{tr.actual}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Main AdminPanel ──────────────────────────────────────────────
export function AdminPanel() {
  const { logout } = useAuth()
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()
  const [section, setSection] = useState<Section>('overview')
  const [sideOpen, setSideOpen] = useState(true)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  // Overview states
  const [overviewData, setOverviewData] = useState<any>(null)
  const [dauData, setDauData] = useState<any[]>([])
  const [growthData, setGrowthData] = useState<any[]>([])

  // Users list
  const [users, setUsers] = useState<any[]>([])

  // Problems
  const [showProblemForm, setShowProblemForm] = useState(false)
  const [editingProblem, setEditingProblem] = useState<any>(null)
  const [problems, setProblems] = useState<any[]>([])

  // User detail inspection
  const [selectedUser, setSelectedUser] = useState<any | null>(null)

  // Study Materials
  const [materials, setMaterials] = useState<any[]>([])
  const [matTitle, setMatTitle] = useState('')
  const [matDiff, setMatDiff] = useState('Easy')
  const [matTime, setMatTime] = useState('30')
  const [matContent, setMatContent] = useState('')
  const [matLinks, setMatLinks] = useState<{ label: string; url: string; type: string }[]>([])
  const [newLinkVal, setNewLinkVal] = useState({ label: '', url: '', type: 'globe' })
  const [editingMaterial, setEditingMaterial] = useState<any | null>(null)

  // Scheduler
  const [todayConcept, setTodayConcept] = useState('')
  const [todayConceptId, setTodayConceptId] = useState('')
  const [todayChallenges, setTodayChallenges] = useState<any[]>([])
  const [showAddChallenge, setShowAddChallenge] = useState(false)
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [calendarData, setCalendarData] = useState<any[]>([])
  const [schedulingFor, setSchedulingFor] = useState<{ type: 'concept' | 'challenge', id: string, title: string } | null>(null)
  const [selectedCalDay, setSelectedCalDay] = useState<{ dateStr: string; item: any } | null>(null)

  const handleLogout = () => { logout(); navigate('/') }
  const axisColor = dark ? '#64748b' : '#94a3b8'
  const gridColor = dark ? '#1e1e30' : '#f1f5f9'

  // Fetch Overview Data
  useEffect(() => {
    if (section === 'overview') {
      const loadOverview = async () => {
        setLoading(true)
        try {
          const [ovRes, dauRes, groRes] = await Promise.all([
            adminService.getOverview(),
            adminService.getDau(),
            adminService.getGrowth()
          ])
          if (ovRes.success) setOverviewData(ovRes.data)
          if (dauRes.success) setDauData(dauRes.data.dau || dauRes.data || [])
          if (groRes.success) setGrowthData(groRes.data.growth || groRes.data || [])
        } catch (err) {
          console.error('Failed to load overview data:', err)
        } finally {
          setLoading(false)
        }
      }
      loadOverview()
    }
  }, [section, problems.length])

  // Fetch Users
  useEffect(() => {
    if (section === 'users') {
      const loadUsers = async () => {
        setLoading(true)
        try {
          const res = await adminService.listUsers({ search })
          if (res.success) {
            setUsers(res.data.users || [])
          }
        } catch (err) {
          console.error('Failed to load users list:', err)
        } finally {
          setLoading(false)
        }
      }
      loadUsers()
    }
  }, [section, search])

  // Fetch Problems
  const loadProblemsList = async () => {
    try {
      const res = await adminService.listProblems()
      if (res.success) setProblems(res.data.problems || [])
    } catch (err) {
      console.error('Failed to load problem bank:', err)
    }
  }
  useEffect(() => {
    if (section === 'problems' || section === 'scheduler') {
      loadProblemsList()
    }
  }, [section])

  // Fetch Study Materials
  const loadMaterialsList = async () => {
    try {
      const res = await adminService.listMaterials()
      if (res.success) setMaterials(res.data.materials || [])
    } catch (err) {
      console.error('Failed to load study materials:', err)
    }
  }
  useEffect(() => {
    if (section === 'materials' || section === 'scheduler') {
      loadMaterialsList()
    }
  }, [section])

  // Fetch Scheduler Today
  const loadScheduler = async () => {
    try {
      const res = await adminService.getTodayScheduler()
      if (res.success && res.data) {
        if (res.data.concept) {
          setTodayConcept(res.data.concept.title)
          setTodayConceptId(res.data.concept.id)
        } else {
          setTodayConcept('')
          setTodayConceptId('')
        }
        setTodayChallenges(res.data.challenges || [])
      }
      const calRes = await adminService.getCalendar()
      if (calRes.success) setCalendarData(calRes.data.calendar || [])
    } catch (err) {
      console.error('Failed to load scheduler details:', err)
    }
  }
  useEffect(() => {
    if (section === 'scheduler') {
      loadScheduler()
    }
  }, [section])

  // Actions: User Management
  const handleToggleUserStatus = async (userRow: any) => {
    const nextStatus = userRow.status === 'active' ? 'banned' : 'active'
    try {
      const res = await adminService.updateUserStatus(userRow.id, nextStatus)
      if (res.success) {
        setUsers(us => us.map(u => u.id === userRow.id ? { ...u, status: nextStatus } : u))
      }
    } catch (err) {
      alert('Failed to update user status.')
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    try {
      const res = await adminService.deleteUser(userId)
      if (res.success) {
        setUsers(us => us.filter(u => u.id !== userId))
      }
    } catch (err) {
      alert('Failed to delete user.')
    }
  }

  // Actions: Problem Management
  const handleDeleteProblem = async (probId: string) => {
    if (!confirm('Are you sure you want to delete this problem?')) return
    try {
      const res = await adminService.deleteProblem(probId)
      if (res.success) {
        setProblems(ps => ps.filter(p => p.id !== probId))
      }
    } catch (err) {
      alert('Failed to delete problem.')
    }
  }

  // Actions: Study Materials Management
  const resetMatForm = () => {
    setMatTitle('')
    setMatDiff('Easy')
    setMatTime('30')
    setMatContent('')
    setMatLinks([])
    setNewLinkVal({ label: '', url: '', type: 'globe' })
    setEditingMaterial(null)
  }

  const handleSaveMaterial = async (status: 'draft' | 'published') => {
    if (!matTitle.trim()) return alert('Topic Title is required.')
    try {
      let finalLinks = [...matLinks]
      if (newLinkVal.label.trim() && newLinkVal.url.trim()) {
        const formattedUrl = newLinkVal.url.startsWith('http') ? newLinkVal.url : `https://${newLinkVal.url}`
        finalLinks.push({ label: newLinkVal.label.trim(), url: formattedUrl, type: newLinkVal.type })
      }

      const payload = {
        title: matTitle,
        difficulty: matDiff,
        readTime: Number(matTime) || 30,
        description: matContent,
        links: finalLinks,
        status,
      }
      let res
      if (editingMaterial) {
        res = await adminService.updateMaterial(editingMaterial.id, payload)
      } else {
        res = await adminService.createMaterial(payload)
      }
      if (res.success) {
        alert(`Study topic successfully ${status === 'published' ? 'published' : 'saved as draft'}!`)
        resetMatForm()
        loadMaterialsList()
      }
    } catch (err) {
      alert('Failed to save study material topic.')
    }
  }

  const handleDeleteMaterial = async (matId: string) => {
    if (!confirm('Are you sure you want to delete this topic?')) return
    try {
      const res = await adminService.deleteMaterial(matId)
      if (res.success) {
        setMaterials(ms => ms.filter(m => m.id !== matId))
      }
    } catch (err) {
      alert('Failed to delete study material.')
    }
  }

  // Actions: Scheduler Today
  const handleAssignToday = async () => {
    try {
      const tasks: Promise<any>[] = []
      tasks.push(adminService.assignConcept(todayConceptId))
      tasks.push(adminService.assignChallenges(todayChallenges.map(p => p.id)))
      await Promise.all(tasks)
      alert("Today's concept and challenges have been successfully updated/assigned!")
      loadScheduler()
    } catch (err) {
      alert('Failed to assign for today.')
    }
  }

  const handleAssignTodayChallenges = async (updatedProblems: any[]) => {
    try {
      const ids = updatedProblems.map(p => p.id)
      const res = await adminService.assignChallenges(ids)
      if (res.success) {
        setTodayChallenges(updatedProblems)
      }
    } catch (err) {
      alert('Failed to update challenges list.')
    }
  }

  const openSchedule = (type: 'concept' | 'challenge', id: string, title: string) => {
    setSchedulingFor({ type, id, title })
    setShowScheduleModal(true)
  }

  const openScheduleBoth = () => {
    // Reuse the schedule modal; we'll signal "both" by setting type to null-ish
    setSchedulingFor({ type: 'concept', id: '__both__', title: 'Concept + Challenges' })
    setShowScheduleModal(true)
  }

  const handleConfirmSchedule = async (date: string) => {
    if (!schedulingFor) return
    try {
      if (schedulingFor.id === '__both__') {
        // Schedule both concept and all challenges for the picked date
        const tasks: Promise<any>[] = []
        tasks.push(adminService.assignConcept(todayConceptId, date))
        tasks.push(adminService.assignChallenges(todayChallenges.map(p => p.id), date))
        await Promise.all(tasks)
        alert(`Concept and challenges scheduled for ${date}!`)
      } else {
        const res = await adminService.scheduleItem(schedulingFor.type, schedulingFor.id, date)
        if (res.success) alert(`${schedulingFor.title} has been scheduled for ${date}!`)
      }
      loadScheduler()
    } catch (err) {
      alert('Failed to schedule.')
    } finally {
      setSchedulingFor(null)
    }
  }

  // Show problem form full-screen
  if (showProblemForm) {
    return (
      <div className="flex h-screen overflow-hidden bg-background">
        <aside className="hidden lg:flex flex-col w-14 bg-sidebar border-r border-border flex-shrink-0">
          <div className="flex justify-center py-4 border-b border-border">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center"><ShieldCheck style={{ width: 18, height: 18 }} className="text-primary-foreground" /></div>
          </div>
          <nav className="flex-1 px-2 py-3 space-y-0.5">
            {NAV.map(({ key, icon: Icon }) => (
              <button key={key} onClick={() => { setShowProblemForm(false); setSection(key) }}
                className={`flex items-center justify-center w-full p-2.5 rounded-lg transition-all ${key === 'problems' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent'}`}>
                <Icon style={{ width: 17, height: 17 }} />
              </button>
            ))}
          </nav>
        </aside>
        <div className="flex-1 overflow-hidden">
          <ProblemForm initialData={editingProblem} onClose={() => { setShowProblemForm(false); setEditingProblem(null); loadProblemsList() }}
            onSave={() => { setShowProblemForm(false); setEditingProblem(null); loadProblemsList() }} />
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Modals */}
      {showAddChallenge && (
        <AddChallengeModal
          current={todayChallenges.map(c => c.id)}
          availableProblems={problems}
          onAdd={p => handleAssignTodayChallenges([...todayChallenges, p])}
          onClose={() => setShowAddChallenge(false)}
        />
      )}
      {showScheduleModal && (
        <ScheduleCalendar
          onConfirm={(d) => handleConfirmSchedule(d)}
          onClose={() => { setShowScheduleModal(false); setSchedulingFor(null) }}
        />
      )}

      {/* Sidebar */}
      <aside className={`flex flex-col bg-sidebar border-r border-border transition-all duration-300 flex-shrink-0 ${sideOpen ? 'w-56' : 'w-14'}`}>
        <div className={`flex items-center gap-2.5 px-4 py-5 border-b border-border ${!sideOpen && 'justify-center'}`}>
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <ShieldCheck style={{ width: 18, height: 18 }} className="text-primary-foreground" />
          </div>
          {sideOpen && <span className="text-foreground font-bold text-sm">Admin Panel</span>}
        </div>
        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {NAV.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => { setSection(key); setSelectedUser(null) }}
              className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg transition-all text-left ${section === key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'} ${!sideOpen ? 'justify-center' : ''}`}
              title={!sideOpen ? label : undefined}>
              <Icon style={{ width: 17, height: 17 }} className="flex-shrink-0" />
              {sideOpen && <span className="text-xs font-medium">{label}</span>}
            </button>
          ))}
        </nav>
        <div className="border-t border-border p-3 space-y-1">
          {sideOpen && (
            <div className="flex items-center gap-2 px-2 py-2 rounded-lg bg-muted mb-1">
              <div className="w-7 h-7 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0"><span className="text-xs font-bold text-primary">A</span></div>
              <div className="min-w-0"><div className="text-xs font-medium text-foreground">Admin User</div><div className="text-xs text-muted-foreground">Super Admin</div></div>
            </div>
          )}
          <button onClick={handleLogout} className={`flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all text-xs ${!sideOpen ? 'justify-center' : ''}`}>
            <LogOut style={{ width: 16, height: 16 }} />{sideOpen && 'Logout'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 flex items-center justify-between px-5 border-b border-border bg-card flex-shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setSideOpen(s => !s)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition-all">
              <Menu style={{ width: 18, height: 18 }} />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground">{NAV.find(n => n.key === section)?.label || section}</span>
              {selectedUser && section === 'users' && (
                <>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{selectedUser.name}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggle} className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition-all text-base">{dark ? '☀️' : '🌙'}</button>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted">
              <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center"><span className="text-xs font-bold text-primary">A</span></div>
              <span className="text-xs text-foreground font-medium hidden sm:block">Admin</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {loading && !overviewData && section === 'overview' && (
            <div className="h-full flex items-center justify-center">
              <div className="flex flex-col items-center gap-2">
                <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                <span className="text-xs text-muted-foreground">Loading admin stats...</span>
              </div>
            </div>
          )}

          {/* ── OVERVIEW ── */}
          {section === 'overview' && overviewData && (
            <div className="space-y-5 max-w-5xl mx-auto">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Total Users', value: String(overviewData.totalUsers || 0), icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10', delta: 'Registered users' },
                  { label: 'Active Today', value: String(overviewData.activeToday || 0), icon: Activity, color: 'text-green-500', bg: 'bg-green-500/10', delta: 'DAU active count' },
                  { label: 'Total Problems', value: String(overviewData.totalProblems || 0), icon: Code2, color: 'text-violet-500', bg: 'bg-violet-500/10', delta: `${overviewData.publishedProblems || 0} published` },
                  { label: 'Submissions Today', value: String(overviewData.submissionsToday || 0), icon: TrendingUp, color: 'text-pink-500', bg: 'bg-pink-500/10', delta: `${overviewData.acceptedToday || 0} accepted` },
                ].map(({ label, value, icon: Icon, color, bg, delta }) => (
                  <div key={label} className="bg-card border border-border rounded-xl p-4">
                    <div className={`w-8 h-8 ${bg} rounded-lg flex items-center justify-center mb-2`}><Icon className={`w-4 h-4 ${color}`} /></div>
                    <div className="text-foreground font-bold">{value}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
                    <div className="text-xs text-green-500 mt-1">{delta}</div>
                  </div>
                ))}
              </div>

              {dauData.length > 0 && growthData.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="bg-card border border-border rounded-xl p-5">
                    <h3 className="text-foreground text-sm font-semibold mb-4">Daily Active Users</h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={dauData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                        <XAxis dataKey="day" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<ChartTip />} />
                        <Bar dataKey="users" fill="#818cf8" radius={[4,4,0,0]} name="Users" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="bg-card border border-border rounded-xl p-5">
                    <h3 className="text-foreground text-sm font-semibold mb-4">User Growth (Annual)</h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={growthData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                        <XAxis dataKey="month" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<ChartTip />} />
                        <Line type="monotone" dataKey="users" stroke="#818cf8" strokeWidth={2} dot={false} name="Users" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── USERS ── */}
          {section === 'users' && (
            selectedUser
              ? <UserDetailView user={selectedUser} onBack={() => { setSelectedUser(null); setSearch('') }} dark={dark} />
              : (
                <div className="space-y-4 max-w-5xl mx-auto">
                  <div className="flex items-center justify-between">
                    <div className="relative flex-1 max-w-xs">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..."
                        className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-secondary text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">Click a row to view detailed analytics, challenge history, and submitted code.</p>
                  <div className="bg-card border border-border rounded-xl overflow-hidden">
                    <table className="w-full">
                      <thead className="border-b border-border bg-muted/40">
                        <tr className="text-left text-xs font-semibold text-muted-foreground">
                          {['Name', 'Dept / Year', 'Solved', 'Acceptance', 'Streak', 'Status', 'Actions'].map(h => (
                            <th key={h} className="px-4 py-3">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {users.map(u => (
                          <tr key={u.id} onClick={() => setSelectedUser(u)}
                            className="hover:bg-muted/60 transition-colors cursor-pointer group text-xs text-foreground">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 bg-primary/15 rounded-full flex items-center justify-center flex-shrink-0">
                                  <span className="text-xs font-bold text-primary">{u.name?.[0] || 'U'}</span>
                                </div>
                                <div>
                                  <div className="font-medium group-hover:text-primary transition-colors">{u.name}</div>
                                  <div className="text-muted-foreground">@{u.username}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">{u.dept} · {u.year}yr</td>
                            <td className="px-4 py-3 font-medium">{u.solved}</td>
                            <td className="px-4 py-3">{u.acceptance}%</td>
                            <td className="px-4 py-3">{u.streak > 0 ? `🔥 ${u.streak}d` : '—'}</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-0.5 rounded-full font-medium ${u.status === 'active' ? 'bg-green-500/15 text-green-600 dark:text-green-400' : 'bg-muted text-muted-foreground'}`}>{u.status}</span>
                            </td>
                            <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                              <div className="flex items-center gap-1">
                                <button onClick={() => handleToggleUserStatus(u)} title={u.status === 'active' ? 'Ban' : 'Activate'}
                                  className="p-1.5 rounded text-muted-foreground hover:text-amber-500 hover:bg-amber-500/10 transition-colors">
                                  <UserX className="w-3.5 h-3.5" />
                                </button>
                                <button onClick={() => handleDeleteUser(u.id)} title="Delete"
                                  className="p-1.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )
          )}

          {/* ── PROBLEMS ── */}
          {section === 'problems' && (
            <div className="space-y-4 max-w-5xl mx-auto">
              <div className="flex items-center justify-between">
                <h2 className="text-foreground text-sm font-semibold">Problem Bank ({problems.length})</h2>
                <button onClick={() => { setEditingProblem(null); setShowProblemForm(true) }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all">
                  <Plus className="w-3.5 h-3.5" /> New Problem
                </button>
              </div>
              <div className="space-y-3">
                {problems.map(p => (
                  <div key={p.id} className="bg-card border border-border rounded-xl p-4 flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-sm font-medium text-foreground">{p.title}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${diffStyle(p.difficulty)}`}>{p.difficulty}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.status === 'published' ? 'bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-muted text-muted-foreground'}`}>{p.status}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                        <span>{p.submissions || 0} submissions</span>
                        <span className="text-green-500">{p.submissions > 0 ? Math.round((p.accepted / p.submissions) * 100) : 0}% accuracy</span>
                        <div className="flex gap-1">{(p.topics || []).map((t: string) => <span key={t} className="bg-muted px-1.5 py-0.5 rounded">{t}</span>)}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button onClick={() => { setEditingProblem(p); setShowProblemForm(true) }}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs text-primary bg-primary/10 hover:bg-primary/20 transition-all">
                        <Edit2 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button onClick={() => handleDeleteProblem(p.id)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── MATERIALS ── */}
          {section === 'materials' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h2 className="text-foreground text-sm font-semibold">
                    {editingMaterial ? `Editing: ${editingMaterial.title}` : 'Study Material Management'}
                  </h2>
                  {editingMaterial && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/15 text-primary font-semibold uppercase tracking-wide">Edit Mode</span>
                  )}
                </div>
                <button onClick={resetMatForm}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-border bg-muted text-muted-foreground hover:bg-muted/80 transition-all">
                  <X style={{ width: 12, height: 12 }} /> Reset Form
                </button>
              </div>
              <div className="bg-card border border-border rounded-xl p-5 space-y-4">
                <div><label className="block text-xs font-medium text-foreground mb-1.5">Topic Title</label><input value={matTitle} onChange={e => setMatTitle(e.target.value)} placeholder="e.g. Dynamic Programming" className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-secondary text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1.5">Difficulty</label>
                    <select value={matDiff} onChange={e => setMatDiff(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-secondary text-foreground text-sm focus:outline-none">
                      <option>Easy</option>
                      <option>Medium</option>
                      <option>Hard</option>
                    </select>
                  </div>
                  <div><label className="block text-xs font-medium text-foreground mb-1.5">Estimated Time (min)</label><input value={matTime} onChange={e => setMatTime(e.target.value)} placeholder="e.g. 45" className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-secondary text-foreground text-sm focus:outline-none" /></div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1.5">Content (Markdown)</label>
                  <MarkdownEditor value={matContent} onChange={setMatContent} />
                </div>
                
                {/* Links Management */}
                <div className="border border-border rounded-lg p-4 bg-muted/30 space-y-3">
                  <label className="block text-xs font-semibold text-foreground uppercase tracking-wide">Reference Links</label>
                  
                  {/* Link inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1.5">Link Label</label>
                      <input 
                        value={newLinkVal.label} 
                        onChange={e => setNewLinkVal(prev => ({ ...prev, label: e.target.value }))}
                        placeholder="e.g. GeeksforGeeks HashMap"
                        className="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1.5">URL</label>
                      <input 
                        value={newLinkVal.url} 
                        onChange={e => setNewLinkVal(prev => ({ ...prev, url: e.target.value }))}
                        placeholder="https://..."
                        className="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1.5">Type</label>
                      <select 
                        value={newLinkVal.type} 
                        onChange={e => setNewLinkVal(prev => ({ ...prev, type: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none"
                      >
                        <option value="globe">Globe (General)</option>
                        <option value="yt">YouTube</option>
                        <option value="gfg">GeeksforGeeks</option>
                        <option value="w3">W3Schools</option>
                      </select>
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      if (!newLinkVal.label.trim() || !newLinkVal.url.trim()) return;
                      const formattedUrl = newLinkVal.url.startsWith('http') ? newLinkVal.url : `https://${newLinkVal.url}`;
                      setMatLinks(prev => [...prev, { label: newLinkVal.label.trim(), url: formattedUrl, type: newLinkVal.type }]);
                      setNewLinkVal({ label: '', url: '', type: 'globe' });
                    }}
                    type="button"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Reference Link
                  </button>

                  {/* Added links list */}
                  {matLinks.length > 0 && (
                    <div className="space-y-2 mt-3 pt-3 border-t border-border">
                      <p className="text-xs font-semibold text-muted-foreground">Links to add ({matLinks.length}):</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {matLinks.map((link, idx) => (
                          <div key={idx} className="flex items-center justify-between px-3 py-2.5 bg-card rounded-xl border border-border text-xs">
                            <span className="truncate text-foreground font-medium flex-1 mr-2">{link.label} ({link.type})</span>
                            <button 
                              onClick={() => setMatLinks(prev => prev.filter((_, i) => i !== idx))}
                              type="button"
                              className="text-muted-foreground hover:text-destructive p-1 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-2 flex-wrap">
                  <button onClick={() => handleSaveMaterial('published')} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {editingMaterial ? 'Update & Publish' : 'Publish Now'}
                  </button>
                  <button onClick={() => handleSaveMaterial('draft')} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-muted border border-border text-xs text-muted-foreground hover:bg-muted/80 transition-all">
                    {editingMaterial ? 'Update Draft' : 'Save Draft'}
                  </button>
                  {editingMaterial && (
                    <button onClick={resetMatForm} className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all">
                      <X style={{ width: 12, height: 12 }} /> Cancel Edit
                    </button>
                  )}
                </div>
              </div>

              {/* List of existing study materials */}
              <div className="space-y-3">
                <h3 className="text-foreground text-sm font-semibold">Existing Topics ({materials.length})</h3>
                <div className="grid grid-cols-1 gap-3">
                  {materials.map(m => (
                    <div key={m.id} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between">
                      <div className="flex-1 min-w-0 pr-4">
                        <p className="text-sm font-medium text-foreground">{m.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{m.difficulty} · {m.readTime} min read · {m.status}</p>
                        {m.links && m.links.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {m.links.map((link: any, idx: number) => (
                              <span key={idx} className="text-[10px] px-2 py-0.5 bg-muted rounded border border-border text-muted-foreground">
                                {link.label} ({link.type})
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingMaterial(m)
                            setMatTitle(m.title || '')
                            setMatDiff(m.difficulty || 'Easy')
                            setMatTime(String(m.readTime || 30))
                            setMatContent(m.description || '')
                            setMatLinks(m.links || [])
                            setNewLinkVal({ label: '', url: '', type: 'globe' })
                            window.scrollTo({ top: 0, behavior: 'smooth' })
                          }}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-all">
                          <Edit2 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button onClick={() => openSchedule('concept', m.id, m.title)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs bg-muted border border-border text-foreground hover:bg-muted/80">
                          <Calendar className="w-3.5 h-3.5" /> Schedule
                        </button>
                        <button onClick={() => handleDeleteMaterial(m.id)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── SCHEDULER ── */}
          {section === 'scheduler' && (
            <div className="space-y-4 max-w-4xl mx-auto">
              <h2 className="text-foreground text-sm font-semibold">Daily Scheduler</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Today's Concept */}
                <div className="bg-card border border-border rounded-xl p-5">
                  <h3 className="text-foreground text-sm font-semibold mb-3">Today's Concept</h3>
                  <p className="text-xs text-muted-foreground mb-2">Select the study topic for today:</p>
                  <ConceptDropdown value={todayConcept} options={materials} onChange={(id, title) => { setTodayConcept(title); setTodayConceptId(id) }} />
                  {todayConcept && <div className="mt-3 flex items-center gap-2 text-xs"><span className="bg-accent text-accent-foreground px-2.5 py-1 rounded-full font-medium">{todayConcept}</span></div>}
                </div>
                {/* Challenges */}
                <div className="bg-card border border-border rounded-xl p-5">
                  <h3 className="text-foreground text-sm font-semibold mb-3">Challenges</h3>
                  <div className="space-y-2 mb-3">
                    {todayChallenges.map((c, i) => (
                      <div key={c.id} className="flex items-center justify-between text-xs bg-muted px-3 py-2.5 rounded-lg">
                        <span className="text-foreground flex-1 truncate pr-2">{c.title} ({c.difficulty})</span>
                        <button onClick={() => handleAssignTodayChallenges(todayChallenges.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive transition-colors flex-shrink-0"><X className="w-3.5 h-3.5" /></button>
                      </div>
                    ))}
                    {todayChallenges.length === 0 && <p className="text-xs text-muted-foreground text-center py-3">No challenges assigned yet.</p>}
                  </div>
                  <button onClick={() => setShowAddChallenge(true)}
                    className="w-full py-2 bg-primary text-primary-foreground rounded-lg text-xs font-medium hover:bg-primary/90 transition-all flex items-center justify-center gap-1.5">
                    <Plus className="w-3.5 h-3.5" /> Add Challenge
                  </button>
                </div>
              </div>

              {/* Assign / Schedule actions — below both cards */}
              <div className="flex flex-wrap gap-3">
                <button onClick={handleAssignToday}
                  className="flex-1 min-w-[160px] py-2.5 bg-primary text-primary-foreground rounded-lg text-xs font-semibold hover:bg-primary/90 transition-all">
                  Assign for Today
                </button>
                <button onClick={() => { setTodayConcept(''); setTodayConceptId(''); setTodayChallenges([]) }}
                  className="px-4 py-2.5 rounded-lg border border-border bg-muted hover:bg-destructive/10 hover:text-destructive hover:border-destructive/20 text-xs text-muted-foreground transition-all">
                  Reset Form
                </button>
                <button onClick={openScheduleBoth}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-muted border border-border text-xs text-foreground hover:bg-muted/80 transition-all">
                  <Calendar className="w-3.5 h-3.5" /> Schedule
                </button>
              </div>

              {/* Monthly calendar view */}
              <div className="bg-card border border-border rounded-xl p-5">
                <h3 className="text-foreground text-sm font-semibold mb-1">Monthly Schedule Logs</h3>
                <p className="text-xs text-muted-foreground mb-4">Click a highlighted date to view its scheduled content.</p>
                <div className="grid grid-cols-7 gap-1">
                  {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <div key={d} className="text-center text-xs text-muted-foreground py-1 font-medium">{d}</div>)}
                  {Array.from({length: 30}, (_, i) => {
                    const day = i+1;
                    const dateStr = `2026-06-${String(day).padStart(2,'0')}`
                    const isToday = new Date().toISOString().split('T')[0] === dateStr
                    const item = calendarData.find(c => c.date === dateStr)
                    const hasContent = !!item
                    return (
                      <div
                        key={day}
                        onClick={() => hasContent && setSelectedCalDay({ dateStr, item })}
                        className={`text-center text-xs py-2 rounded-lg transition-all relative ${
                          isToday ? 'bg-primary text-primary-foreground font-bold' :
                          hasContent ? 'bg-indigo-500/15 text-indigo-500 font-medium cursor-pointer hover:bg-indigo-500/25' :
                          'text-muted-foreground'
                        }`}
                      >
                        {day}
                        {item?.concept && <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Day detail popup */}
              {selectedCalDay && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setSelectedCalDay(null)}>
                  <div className="bg-card border border-border rounded-2xl p-6 w-96 shadow-2xl space-y-4" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-between">
                      <h3 className="text-foreground font-semibold text-sm">Schedule for {selectedCalDay.dateStr}</h3>
                      <button onClick={() => setSelectedCalDay(null)}><X className="w-4 h-4 text-muted-foreground" /></button>
                    </div>
                    {/* Concept */}
                    <div className="bg-muted/50 rounded-xl p-4">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Study Concept</p>
                      {selectedCalDay.item?.concept ? (
                        <div>
                          <p className="text-sm font-medium text-foreground">{selectedCalDay.item.concept.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{selectedCalDay.item.concept.difficulty} · {selectedCalDay.item.concept.readTime || 30} min read</p>
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground">No study concept scheduled.</p>
                      )}
                    </div>
                    {/* Challenges */}
                    <div className="bg-muted/50 rounded-xl p-4">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Challenges</p>
                      {selectedCalDay.item?.challenges && selectedCalDay.item.challenges.length > 0 ? (
                        <div className="space-y-2">
                          {selectedCalDay.item.challenges.map((ch: any, idx: number) => (
                            <div key={idx} className="flex items-center justify-between text-xs bg-card border border-border rounded-lg px-3 py-2">
                              <span className="text-foreground font-medium flex-1 truncate pr-2">{ch.title}</span>
                              <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                                ch.difficulty === 'Easy' ? 'bg-green-500/15 text-green-500' :
                                ch.difficulty === 'Medium' ? 'bg-amber-500/15 text-amber-500' :
                                'bg-red-500/15 text-red-500'
                              }`}>{ch.difficulty}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground">No challenges scheduled.</p>
                      )}
                    </div>
                    <button onClick={() => setSelectedCalDay(null)}
                      className="w-full py-2 rounded-lg bg-muted border border-border text-xs text-muted-foreground hover:bg-muted/80 transition-all">
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
