import { useState, useRef, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Clock, BookOpen, Code, ExternalLink, Youtube, Globe, ChevronDown, Calendar } from 'lucide-react'
import { api } from '../services/api'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

type SyntaxToken = { type: 'keyword' | 'string' | 'comment' | 'number' | 'type' | 'plain'; text: string }

function highlightJava(code: string): SyntaxToken[][] {
  if (!code) return []
  const keywords = new Set(['public', 'static', 'int', 'void', 'return', 'for', 'while', 'if', 'else', 'new', 'class', 'import', 'boolean', 'true', 'false', 'null', 'char', 'String'])
  const types = new Set(['Map', 'HashMap', 'List', 'ArrayList', 'Arrays', 'Math', 'StringBuilder', 'System', 'Integer', 'Map.Entry'])
  return code.split('\n').map(line => {
    const tokens: SyntaxToken[] = []
    let i = 0
    while (i < line.length) {
      if (line[i] === '/' && line[i + 1] === '/') {
        tokens.push({ type: 'comment', text: line.slice(i) }); break
      } else if (line[i] === '"') {
        let j = i + 1
        while (j < line.length && line[j] !== '"') j++
        tokens.push({ type: 'string', text: line.slice(i, j + 1) }); i = j + 1
      } else if (/\d/.test(line[i])) {
        let j = i; while (j < line.length && /[\d.]/.test(line[j])) j++
        tokens.push({ type: 'number', text: line.slice(i, j) }); i = j
      } else if (/[a-zA-Z_]/.test(line[i])) {
        let j = i; while (j < line.length && /[\w.]/.test(line[j])) j++
        const word = line.slice(i, j)
        tokens.push({ type: keywords.has(word) ? 'keyword' : types.has(word) ? 'type' : 'plain', text: word }); i = j
      } else {
        tokens.push({ type: 'plain', text: line[i] }); i++
      }
    }
    return tokens
  })
}

const tokenStyle = (t: SyntaxToken['type']) => {
  switch (t) {
    case 'keyword': return '#818cf8'
    case 'string': return '#4ade80'
    case 'comment': return '#64748b'
    case 'number': return '#fb923c'
    case 'type': return '#38bdf8'
    default: return 'inherit'
  }
}

const linkIcon = (type: string) => {
  if (type === 'yt') return { bg: 'bg-red-500/10 border-red-500/20', text: 'text-red-500', icon: Youtube }
  if (type === 'gfg') return { bg: 'bg-green-500/10 border-green-500/20', text: 'text-green-600 dark:text-green-400', icon: Globe }
  if (type === 'w3') return { bg: 'bg-blue-500/10 border-blue-500/20', text: 'text-blue-500', icon: Globe }
  return { bg: 'bg-violet-500/10 border-violet-500/20', text: 'text-violet-500', icon: Globe }
}

// Calendar dropdown component
function CalendarDropdown({
  dates, selectedIdx, onChange,
}: { dates: string[]; selectedIdx: number; onChange: (i: number) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  if (dates.length === 0) return null

  const selected = new Date(dates[selectedIdx] || new Date())
  const year = selected.getFullYear()
  const month = selected.getMonth()
  const [viewYear, setViewYear] = useState(year)
  const [viewMonth, setViewMonth] = useState(month)

  const monthName = (m: number) => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m]
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const firstDay = new Date(viewYear, viewMonth, 1).getDay()

  const dateMap = new Set(dates)
  const fmt = (d: string) => {
    if (!d) return ''
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-3 py-2 border border-border rounded-lg text-sm text-foreground bg-card hover:bg-muted transition-all">
        <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
        {fmt(dates[selectedIdx])}
        <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 z-50 bg-card border border-border rounded-2xl shadow-xl p-4 w-72">
          {/* Month nav */}
          <div className="flex items-center justify-between mb-3">
            <button onClick={() => { if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1) } else setViewMonth(m => m - 1) }}
              className="p-1.5 rounded-lg hover:bg-muted text-foreground transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold text-foreground">{monthName(viewMonth)} {viewYear}</span>
            <button onClick={() => { if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1) } else setViewMonth(m => m + 1) }}
              className="p-1.5 rounded-lg hover:bg-muted text-foreground transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 mb-1">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
              <div key={d} className="text-center text-xs text-muted-foreground py-1">{d}</div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-0.5">
            {Array.from({ length: firstDay }, (_, i) => <div key={`e${i}`} />)}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1
              const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
              const hasContent = dateMap.has(iso)
              const isSelected = dates[selectedIdx] === iso
              return (
                <button key={day} disabled={!hasContent}
                  onClick={() => { onChange(dates.indexOf(iso)); setOpen(false) }}
                  className={`text-xs py-1.5 rounded-lg transition-all ${
                    isSelected ? 'bg-primary text-primary-foreground font-bold' :
                    hasContent ? 'bg-accent text-accent-foreground hover:bg-primary/20 cursor-pointer font-medium' :
                    'text-muted-foreground cursor-default'
                  }`}>
                  {day}
                </button>
              )
            })}
          </div>

          <p className="text-xs text-muted-foreground mt-3 text-center">Highlighted dates have study material.</p>
        </div>
      )}
    </div>
  )
}

export function StudyMaterialPage() {
  const [materials, setMaterials] = useState<any[]>([])
  const [topicIdx, setTopicIdx] = useState<number>(-1)
  const [detail, setDetail] = useState<any>(null)

  const [loading, setLoading] = useState(true)
  const [loadingDetail, setLoadingDetail] = useState(false)

  // 1. Load scheduled materials listing
  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        const res = await api.get('/study-materials')
        const items = res.data.data.materials || []
        // Sort ascending by scheduled_date for chronological calendar nav
        const sorted = [...items].sort((a: any, b: any) => a.scheduled_date.localeCompare(b.scheduled_date))
        setMaterials(sorted)

        if (sorted.length > 0) {
          // Find today's index or default to last index
          const todayStr = new Date().toISOString().split('T')[0]
          const todayIdx = sorted.findIndex((m: any) => m.scheduled_date === todayStr)
          setTopicIdx(todayIdx !== -1 ? todayIdx : sorted.length - 1)
        } else {
          setLoading(false)
        }
      } catch (err) {
        console.error('Failed to load study materials:', err)
        setLoading(false)
      }
    }
    fetchMaterials()
  }, [])

  // 2. Fetch full detail for selected topic index
  const topic = materials[topicIdx]
  useEffect(() => {
    if (!topic) return
    const fetchDetail = async () => {
      setLoadingDetail(true)
      try {
        const res = await api.get(`/study-materials/date/${topic.scheduled_date}`)
        setDetail(res.data.data.material)
      } catch (err) {
        console.error('Failed to fetch study material detail:', err)
      } finally {
        setLoadingDetail(false)
        setLoading(false)
      }
    }
    fetchDetail()
  }, [topicIdx, topic])

  const dates = materials.map(t => t.scheduled_date)

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <p className="text-xs text-muted-foreground">Loading study materials...</p>
      </div>
    )
  }

  if (materials.length === 0) {
    return (
      <div className="p-6 max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[50vh] text-center">
        <BookOpen className="w-12 h-12 text-muted-foreground opacity-30 mb-2" />
        <h2 className="text-foreground text-sm font-semibold">No Study Materials</h2>
        <p className="text-xs text-muted-foreground mt-1 max-w-md">
          There are no study materials scheduled yet. Access the admin portal to schedule topics.
        </p>
      </div>
    )
  }

  const codeStr = detail?.code_example || ''
  const highlighted = highlightJava(codeStr)

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Study Material</p>
          <h1 className="text-foreground" style={{ fontSize: '1.4rem', fontWeight: 700 }}>{topic.title}</h1>
          <div className="flex items-center gap-3 mt-2">
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
              topic.difficulty === 'Beginner' ? 'text-green-600 bg-green-500/10 border-green-500/20 dark:text-green-400' :
              topic.difficulty === 'Intermediate' ? 'text-amber-600 bg-amber-500/10 border-amber-500/20 dark:text-amber-400' :
              'text-red-600 bg-red-500/10 border-red-500/20 dark:text-red-400'
            }`}>{topic.difficulty}</span>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3.5 h-3.5" /> {topic.read_time || 30} min read
            </div>
          </div>
        </div>

        {/* Calendar date selector */}
        <div className="flex items-center gap-2">
          <button disabled={topicIdx === 0} onClick={() => setTopicIdx(i => i - 1)}
            className="p-2 rounded-lg border border-border hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-all text-foreground">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <CalendarDropdown dates={dates} selectedIdx={topicIdx} onChange={setTopicIdx} />
          <button disabled={topicIdx === materials.length - 1} onClick={() => setTopicIdx(i => i + 1)}
            className="p-2 rounded-lg border border-border hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-all text-foreground">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loadingDetail ? (
        <div className="flex flex-col items-center justify-center py-20 gap-2">
          <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-xs text-muted-foreground">Loading topic details...</p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Content / Description rendered as Markdown */}
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="w-4 h-4 text-primary" />
              <h3 className="text-foreground text-sm font-semibold">Content</h3>
            </div>
            {detail?.description ? (
              <div className="markdown-body">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ children }) => <h1 className="text-foreground text-xl font-bold mb-3 mt-4 border-b border-border pb-2 first:mt-0">{children}</h1>,
                    h2: ({ children }) => <h2 className="text-foreground text-lg font-semibold mb-2 mt-5 first:mt-0">{children}</h2>,
                    h3: ({ children }) => <h3 className="text-foreground text-base font-semibold mb-2 mt-4 first:mt-0">{children}</h3>,
                    p: ({ children }) => <p className="text-foreground text-sm leading-relaxed mb-3">{children}</p>,
                    strong: ({ children }) => <strong className="text-foreground font-semibold">{children}</strong>,
                    em: ({ children }) => <em className="text-muted-foreground italic">{children}</em>,
                    code: ({ inline, children }: any) => inline
                      ? <code className="bg-muted text-primary px-1.5 py-0.5 rounded text-xs font-mono">{children}</code>
                      : <code className="block bg-[#0d1117] text-green-400 px-4 py-3 rounded-lg text-xs font-mono overflow-x-auto mb-3 whitespace-pre">{children}</code>,
                    pre: ({ children }) => <pre className="bg-[#0d1117] rounded-lg overflow-x-auto mb-3 p-0">{children}</pre>,
                    ul: ({ children }) => <ul className="text-foreground text-sm list-disc pl-5 mb-3 space-y-1">{children}</ul>,
                    ol: ({ children }) => <ol className="text-foreground text-sm list-decimal pl-5 mb-3 space-y-1">{children}</ol>,
                    li: ({ children }) => <li className="text-foreground text-sm leading-relaxed">{children}</li>,
                    blockquote: ({ children }) => <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground text-sm my-3 bg-primary/5 py-2 pr-3 rounded-r-lg">{children}</blockquote>,
                    hr: () => <hr className="border-border my-5" />,
                    a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">{children}</a>,
                    table: ({ children }) => (
                      <div className="overflow-x-auto mb-4 rounded-lg border border-border">
                        <table className="w-full text-xs border-collapse">{children}</table>
                      </div>
                    ),
                    th: ({ children }) => <th className="px-3 py-2 bg-muted text-foreground font-semibold text-left border-b border-border">{children}</th>,
                    td: ({ children }) => <td className="px-3 py-2 text-foreground border-b border-border/50">{children}</td>,
                  }}
                >{detail.description}</ReactMarkdown>
              </div>
            ) : (
              <p className="text-muted-foreground text-sm italic">No content provided for this topic.</p>
            )}
          </div>

          {/* Code Example */}
          {codeStr && (
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-muted/40">
                <div className="flex items-center gap-2">
                  <Code className="w-4 h-4 text-primary" />
                  <h3 className="text-foreground text-sm font-semibold">Code Example</h3>
                </div>
                <span className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-md font-mono border border-border">Java</span>
              </div>
              <div className="p-5 overflow-x-auto bg-[#0d1117]">
                <pre className="text-sm leading-relaxed" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                  {highlighted.map((line, li) => (
                    <div key={li} className="flex">
                      <span className="select-none mr-4 text-right" style={{ minWidth: '2rem', fontSize: '0.7rem', color: '#374151', lineHeight: '1.7' }}>
                        {li + 1}
                      </span>
                      <span>
                        {line.map((tok, ti) => (
                          <span key={ti} style={{ color: tokenStyle(tok.type) }}>{tok.text}</span>
                        ))}
                      </span>
                    </div>
                  ))}
                </pre>
              </div>
            </div>
          )}

          {/* Reference Links from Admin Panel */}
          {detail?.reference_links && detail.reference_links.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <ExternalLink className="w-4 h-4 text-primary" />
                <h3 className="text-foreground text-sm font-semibold">Reference Materials</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {detail.reference_links.map((link: any, i: number) => {
                  const { bg, text, icon: Icon } = linkIcon(link.type || 'globe')
                  return (
                    <a key={i} href={link.url} target="_blank" rel="noopener noreferrer"
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${bg} hover:scale-[1.01] transition-all group`}>
                      <Icon className={`w-4 h-4 flex-shrink-0 ${text}`} />
                      <span className={`text-sm font-medium flex-1 ${text} group-hover:underline`}>{link.label}</span>
                      <ExternalLink className={`w-3.5 h-3.5 flex-shrink-0 opacity-60 ${text}`} />
                    </a>
                  )
                })}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-2 pb-4">
            <button disabled={topicIdx === 0} onClick={() => setTopicIdx(i => i - 1)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-all text-sm text-foreground">
              <ChevronLeft className="w-4 h-4" /> Previous Day
            </button>
            <button disabled={topicIdx === materials.length - 1} onClick={() => setTopicIdx(i => i + 1)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-all text-sm text-foreground">
              Next Day <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
