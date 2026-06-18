import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router'
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'
import Editor from '@monaco-editor/react'
import {
  Play, Send, RotateCcw, ChevronLeft, Settings,
  Lightbulb, Clock, CheckCircle2, XCircle, AlertCircle, History, Terminal
} from 'lucide-react'
import { useAuth, useTheme } from '../App'
import { api } from '../services/api'

type Verdict = 'accepted' | 'wrong_answer' | 'runtime_error' | 'compilation_error' | 'tle' | 'memory_limit_exceeded' | null

const verdictConfig = {
  accepted: { label: 'Accepted', color: 'text-green-500', bg: 'bg-green-500/10 border-green-500/30', icon: CheckCircle2 },
  wrong_answer: { label: 'Wrong Answer', color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/30', icon: XCircle },
  runtime_error: { label: 'Runtime Error', color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/30', icon: AlertCircle },
  compilation_error: { label: 'Compilation Error', color: 'text-amber-500', bg: 'bg-amber-500/10 border-amber-500/30', icon: AlertCircle },
  tle: { label: 'Time Limit Exceeded', color: 'text-amber-500', bg: 'bg-amber-500/10 border-amber-500/30', icon: Clock },
  memory_limit_exceeded: { label: 'Memory Limit Exceeded', color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/30', icon: AlertCircle },
}

const diffStyle = (d: string) => {
  if (d === 'Easy') return 'text-green-600 dark:text-green-400 bg-green-500/10 border-green-500/20'
  if (d === 'Medium') return 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20'
  return 'text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/20'
}

const formatTimeAgo = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000)
  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

/** Decode HTML entities that may have been inadvertently stored in the DB */
function decodeHtml(str: string): string {
  if (!str) return str
  return str
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
}

const compareOutputs = (actual: string, expected: string) => {
  const act = (actual || '').trim().replace(/\r/g, '');
  const exp = (expected || '').trim().replace(/\r/g, '');
  if (act === exp) return true;
  try {
    const actObj = JSON.parse(act);
    const expObj = JSON.parse(exp);
    const deepEqual = (a: any, b: any): boolean => {
      if (a === b) return true;
      if (typeof a !== typeof b) return false;
      if (typeof a === 'number' && typeof b === 'number') {
        return Math.abs(a - b) < 1e-5;
      }
      if (a && b && typeof a === 'object') {
        if (Array.isArray(a)) {
          if (!Array.isArray(b) || a.length !== b.length) return false;
          for (let i = 0; i < a.length; i++) {
            if (!deepEqual(a[i], b[i])) return false;
          }
          return true;
        }
        const keysA = Object.keys(a);
        const keysB = Object.keys(b);
        if (keysA.length !== keysB.length) return false;
        for (const k of keysA) {
          if (!Object.prototype.hasOwnProperty.call(b, k)) return false;
          if (!deepEqual(a[k], b[k])) return false;
        }
        return true;
      }
      return false;
    };
    return deepEqual(actObj, expObj);
  } catch (e) {
    return false;
  }
};

export function QuestionPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { dark } = useTheme()

  const [problem, setProblem] = useState<any>(null)
  const [code, setCode] = useState('')
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error' | null>('saved')
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [isDirty, setIsDirty] = useState(false)
  const initialCodeRef = useRef('')
  const editorRef = useRef<any>(null)
  const [tab, setTab] = useState<'cases' | 'custom' | 'result'>('cases')
  const [caseTab, setCaseTab] = useState(0)
  const [customInput, setCustomInput] = useState('')
  const [running, setRunning] = useState(false)
  const [customRunning, setCustomRunning] = useState(false)
  const [customRunResult, setCustomRunResult] = useState<any>(null)
  const [verdict, setVerdict] = useState<Verdict>(null)
  const [runDetails, setRunDetails] = useState<any>(null)
  const [history, setHistory] = useState<any[]>([])

  const [loading, setLoading] = useState(true)
  const [fontSize, setFontSize] = useState(14)
  const [leftTab, setLeftTab] = useState<'description' | 'hints'>('description')

  const defaultJavaTemplate = `class Solution {
    public static void main(String[] args) {
        // Write your code here
    }
}`;

  // 1. Fetch problem and initial state on mount
  useEffect(() => {
    const fetchProblem = async () => {
      try {
        const res = await api.get(`/problems/${id}`)
        const p = res.data.data.problem
        setProblem(p)
        
        let startCode = decodeHtml(p.starterCode || p.starter_code || defaultJavaTemplate)
        try {
          const draftRes = await api.get(`/problems/${id}/draft`)
          const draft = draftRes.data.data?.draft
          if (draftRes.data.success && draft?.draft_code) {
            startCode = decodeHtml(draft.draft_code)
          }
        } catch (draftErr) {
          console.warn('Failed to retrieve problem draft:', draftErr)
        }
        
        setCode(startCode)
        initialCodeRef.current = startCode
        
        // Load history immediately
        fetchHistory()
      } catch (err) {
        console.error('Failed to load problem details:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchProblem()
  }, [id])

  const triggerImmediateSave = async (currentCode: string) => {
    if (currentCode === initialCodeRef.current) return
    setSaveStatus('saving')
    try {
      await api.post(`/problems/${id}/draft`, { draftCode: currentCode })
      setSaveStatus('saved')
      setLastSaved(new Date())
      setIsDirty(false)
      initialCodeRef.current = currentCode
    } catch (err) {
      console.error('Failed to save draft:', err)
      setSaveStatus('error')
    }
  }

  // Auto-save debounce effect
  useEffect(() => {
    if (!problem || !code) return
    if (code === initialCodeRef.current) {
      setIsDirty(false)
      return
    }
    setIsDirty(true)
    setSaveStatus('saving')

    const timer = setTimeout(async () => {
      try {
        await api.post(`/problems/${id}/draft`, { draftCode: code })
        setSaveStatus('saved')
        setLastSaved(new Date())
        setIsDirty(false)
        initialCodeRef.current = code
      } catch (err) {
        console.error('Failed to auto-save draft:', err)
        setSaveStatus('error')
      }
    }, 5000)

    return () => clearTimeout(timer)
  }, [code, id, problem])

  // Before unload warning
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault()
        e.returnValue = 'You have unsaved changes in your editor. Are you sure you want to leave?'
        return e.returnValue
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isDirty])

  const fetchHistory = async () => {
    try {
      const res = await api.get(`/submissions/history/${id}`)
      setHistory(res.data.data.submissions || [])
    } catch (err) {
      console.error('Failed to fetch submission history:', err)
    }
  }

  // Map backend verdicts to frontend keys
  const mapVerdict = (v: string): Verdict => {
    if (!v) return null
    const lower = v.toLowerCase().replace(/ /g, '_')
    if (lower === 'time_limit_exceeded') return 'tle'
    return lower as Verdict
  }

  const run = async () => {
    if (!problem) return
    await triggerImmediateSave(code)

    if (tab === 'custom') {
      setCustomRunning(true)
      setCustomRunResult(null)
      try {
        const res = await api.post('/submissions/run', {
          problemId: id,
          code,
          language: 'Java',
          stdin: customInput
        })
        const r = res.data.data
        setCustomRunResult({
          verdict: r.verdict,
          stdout: r.stdout,
          stderr: r.stderr,
          runtimeMs: r.runtimeMs
        })
      } catch (err: any) {
        setCustomRunResult({
          verdict: 'Compilation Error',
          stderr: err.response?.data?.message || 'Execution failed.',
          runtimeMs: 0
        })
      } finally {
        setCustomRunning(false)
      }
    } else {
      setRunning(true)
      setTab('result')
      setVerdict(null)
      setRunDetails(null)

      try {
        // Run ALL sample cases
        const results = await Promise.all(sampleCases.map(async (sc: any, index: number) => {
          try {
            const res = await api.post('/submissions/run', {
              problemId: id,
              code,
              language: 'Java',
              stdin: sc.input || ''
            })
            const r = res.data.data
            let tcVerdict = r.verdict
            if (tcVerdict === 'Accepted') {
              const isCorrect = compareOutputs(r.stdout, sc.output)
              tcVerdict = isCorrect ? 'Accepted' : 'Wrong Answer'
            }
            return {
              caseNumber: index + 1,
              input: sc.input || '',
              expected: sc.output || '',
              actual: r.stdout || '',
              stderr: r.stderr || '',
              runtimeMs: r.runtimeMs || 0,
              verdict: tcVerdict
            }
          } catch (err: any) {
            return {
              caseNumber: index + 1,
              input: sc.input || '',
              expected: sc.output || '',
              actual: '',
              stderr: err.response?.data?.message || 'Execution failed.',
              runtimeMs: 0,
              verdict: 'Compilation Error'
            }
          }
        }))

        // Compute overall verdict
        let overallVerdict: Verdict = 'accepted'
        let maxRuntimeMs = 0
        for (const r of results) {
          if (r.runtimeMs > maxRuntimeMs) maxRuntimeMs = r.runtimeMs
          if (r.verdict === 'Compilation Error') {
            overallVerdict = 'compilation_error'
          } else if (r.verdict === 'Runtime Error' && overallVerdict !== 'compilation_error') {
            overallVerdict = 'runtime_error'
          } else if (r.verdict === 'Wrong Answer' && overallVerdict === 'accepted') {
            overallVerdict = 'wrong_answer'
          } else if (r.verdict === 'Time Limit Exceeded' && overallVerdict !== 'compilation_error' && overallVerdict !== 'runtime_error') {
            overallVerdict = 'tle'
          }
        }

        setVerdict(overallVerdict)
        setRunDetails({
          isRun: true,
          runtimeMs: maxRuntimeMs,
          results
        })
      } catch (err: any) {
        setVerdict('compilation_error')
        setRunDetails({
          stderr: 'Failed to execute sample test cases.'
        })
      } finally {
        setRunning(false)
      }
    }
  }

  const submit = async () => {
    if (!problem) return
    await triggerImmediateSave(code)
    setRunning(true); setTab('result'); setVerdict(null); setRunDetails(null)

    try {
      const res = await api.post('/submissions/submit', {
        problemId: id,
        code,
        language: 'Java'
      })

      const r = res.data.data
      setVerdict(mapVerdict(r.verdict))
      setRunDetails({
        passedCases: r.passedCases,
        totalCases: r.totalCases,
        runtimeMs: r.runtimeMs,
        testResults: r.testResults
      })

      // Refresh history list
      fetchHistory()
    } catch (err: any) {
      setVerdict('compilation_error')
      setRunDetails({
        stderr: err.response?.data?.message || 'Submission failed.'
      })
    } finally {
      setRunning(false)
    }
  }

  if (loading) {
    return (
      <div className="h-full w-full bg-background flex flex-col items-center justify-center gap-3" style={{ height: 'calc(100vh - 56px)' }}>
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <p className="text-xs text-muted-foreground">Loading coding workspace...</p>
      </div>
    )
  }

  if (!problem) {
    return (
      <div className="h-full w-full bg-background flex flex-col items-center justify-center gap-3 text-center" style={{ height: 'calc(100vh - 56px)' }}>
        <AlertCircle className="w-12 h-12 text-destructive" />
        <h2 className="text-foreground text-sm font-semibold">Problem Not Found</h2>
        <button onClick={() => navigate('/challenges')} className="px-4 py-2 bg-primary text-primary-foreground text-xs rounded-lg font-medium">Return to Challenges</button>
      </div>
    )
  }

  const sampleCases = problem?.sampleCases || problem?.sample_cases || []
  const currentSample = sampleCases[caseTab] || {}
  const vc = verdict ? verdictConfig[verdict] : null

  return (
    <div className="h-full flex flex-col bg-background" style={{ height: 'calc(100vh - 56px)' }}>
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-card flex-shrink-0">
        <button onClick={() => {
          if (isDirty) {
            if (!window.confirm('You have unsaved changes in your editor. Are you sure you want to leave?')) {
              return
            }
          }
          navigate('/challenges')
        }}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">{problem.title}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${diffStyle(problem.difficulty)}`}>{problem.difficulty}</span>
        </div>
        <button onClick={() => { setTab('result'); }}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
          <History className="w-3.5 h-3.5" /> History
        </button>
      </div>

      <PanelGroup direction="horizontal" className="flex-1 overflow-hidden">
        {/* Left: Problem Statement */}
        <Panel defaultSize={42} minSize={30} className="flex flex-col overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-border bg-card flex-shrink-0">
            {(['description', 'hints'] as const).map(t => (
              <button key={t} onClick={() => setLeftTab(t)}
                className={`px-4 py-2.5 text-xs font-medium capitalize transition-colors border-b-2 -mb-px ${
                  leftTab === t ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}>
                {t === 'hints' ? `Hints (${(problem.hints || []).length})` : 'Description'}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {leftTab === 'description' ? (
              <>
                {/* Description */}
                <div>
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{problem.statement}</p>
                </div>

                {/* Topics */}
                {problem.topics && problem.topics.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap">
                    {problem.topics.map((t: any, idx: number) => {
                      const name = typeof t === 'string' ? t : t?.name;
                      const key = typeof t === 'string' ? `${t}-${idx}` : (t?.id || idx);
                      return (
                        <span key={key} className="text-xs bg-accent text-accent-foreground px-2.5 py-1 rounded-lg font-medium">{name}</span>
                      );
                    })}
                  </div>
                )}

                {/* Input/Output */}
                <div className="space-y-3">
                  {[
                    { label: 'Input Format', text: problem.inputFormat || problem.input_format },
                    { label: 'Output Format', text: problem.outputFormat || problem.output_format },
                  ].map(({ label, text }) => (
                    text ? (
                      <div key={label} className="bg-muted rounded-xl p-4">
                        <p className="text-xs font-semibold text-foreground mb-1.5">{label}</p>
                        <p className="text-xs text-muted-foreground leading-relaxed">{text}</p>
                      </div>
                    ) : null
                  ))}
                </div>

                {/* Constraints */}
                {problem.constraints && problem.constraints.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-foreground mb-2">Constraints</p>
                    <ul className="space-y-1">
                      {problem.constraints.map((c: any, i: number) => {
                        const displayText = typeof c === 'string'
                          ? c
                          : c && typeof c === 'object'
                            ? `${c.min || '0'} ≤ ${c.variable || '?'} ≤ ${c.max || '10^5'}`
                            : JSON.stringify(c);
                        return (
                          <li key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="w-1 h-1 bg-muted-foreground rounded-full flex-shrink-0" />
                            <code className="font-mono bg-secondary px-1 py-0.5 rounded">{displayText}</code>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {/* Sample Case */}
                {currentSample.input && (
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-foreground mb-1.5">Sample Input</p>
                      <pre className="bg-muted rounded-xl p-4 text-xs font-mono text-foreground overflow-x-auto">{currentSample.input}</pre>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-foreground mb-1.5">Sample Output</p>
                      <pre className="bg-muted rounded-xl p-4 text-xs font-mono text-foreground overflow-x-auto">{currentSample.output}</pre>
                    </div>
                    {currentSample.explanation && (
                      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                        <p className="text-xs font-semibold text-foreground mb-1">Explanation</p>
                        <p className="text-xs text-muted-foreground leading-relaxed">{currentSample.explanation}</p>
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-3">
                {problem.hints && problem.hints.length > 0 ? (
                  problem.hints.map((h: string, i: number) => (
                    <div key={i} className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-1.5">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                        <span className="text-xs font-semibold text-foreground">Hint {i + 1}</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{h}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground py-6 text-center">No hints available for this problem.</p>
                )}
              </div>
            )}
          </div>
        </Panel>

        <PanelResizeHandle className="w-1 bg-border hover:bg-primary/50 cursor-col-resize transition-colors" />

        {/* Right: Editor */}
        <Panel defaultSize={58} minSize={40} className="flex flex-col overflow-hidden">
          <PanelGroup direction="vertical">
            {/* Code editor panel */}
            <Panel defaultSize={62} minSize={30} className="flex flex-col overflow-hidden">
              {/* Editor toolbar */}
              <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-card flex-shrink-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded">Java Only</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center gap-1 bg-muted rounded-lg px-2 py-1 border border-border">
                    <button onClick={() => setFontSize(s => Math.max(10, s - 1))} className="text-xs text-muted-foreground hover:text-foreground w-4 text-center">−</button>
                    <span className="text-xs text-foreground font-mono w-6 text-center">{fontSize}</span>
                    <button onClick={() => setFontSize(s => Math.min(20, s + 1))} className="text-xs text-muted-foreground hover:text-foreground w-4 text-center">+</button>
                  </div>
                  <button onClick={() => setCode(problem.starterCode || problem.starter_code || defaultJavaTemplate)}
                    className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-muted border border-border text-xs text-muted-foreground hover:text-foreground transition-colors">
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>
              </div>

              {/* Code area with Monaco Editor */}
              <div className="flex-1 overflow-hidden bg-[#1e1e1e]">
                <Editor
                  height="100%"
                  language="java"
                  theme={dark ? "vs-dark" : "light"}
                  value={code}
                  onChange={(val) => setCode(decodeHtml(val || ''))}
                  onMount={(editor) => {
                    editorRef.current = editor
                    editor.onDidBlurEditorText(() => {
                      triggerImmediateSave(editor.getValue())
                    })
                  }}
                  options={{
                    fontSize,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    tabSize: 4,
                  }}
                />
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between px-4 py-2.5 border-t border-border bg-card flex-shrink-0">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">
                    {code.split('\n').length} lines · {code.length} chars
                  </span>
                  {saveStatus === 'saving' && <span className="text-xs text-amber-500 animate-pulse">Saving...</span>}
                  {saveStatus === 'saved' && lastSaved && (
                    <span className="text-xs text-green-500 font-medium">
                      Saved {formatTimeAgo(lastSaved.toISOString())}
                    </span>
                  )}
                  {saveStatus === 'saved' && !lastSaved && <span className="text-xs text-muted-foreground/60">Draft restored</span>}
                  {saveStatus === 'error' && <span className="text-xs text-red-500 font-medium">Error saving draft</span>}
                  {isDirty && saveStatus === 'saved' && <span className="text-xs text-amber-500 font-medium">Unsaved changes</span>}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={run} disabled={running}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-muted border border-border text-sm font-medium text-foreground hover:bg-muted/80 disabled:opacity-60 transition-all">
                    <Play className="w-3.5 h-3.5" />
                    Run
                  </button>
                  <button onClick={submit} disabled={running}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-60 transition-all">
                    {running
                      ? <span className="w-3.5 h-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      : <Send className="w-3.5 h-3.5" />}
                    Submit
                  </button>
                </div>
              </div>
            </Panel>

            <PanelResizeHandle className="h-1 bg-border hover:bg-primary/50 cursor-row-resize transition-colors" />

            {/* Output panel */}
            <Panel defaultSize={38} minSize={20} className="flex flex-col overflow-hidden bg-card">
              {/* Output tabs */}
              <div className="flex border-b border-border flex-shrink-0">
                {[
                  { key: 'cases', label: 'Test Cases' },
                  { key: 'custom', label: 'Custom Input' },
                  { key: 'result', label: 'Result' },
                ].map(({ key, label }) => (
                  <button key={key} onClick={() => setTab(key as typeof tab)}
                    className={`px-4 py-2.5 text-xs font-medium transition-colors border-b-2 -mb-px ${
                      tab === key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}>
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {tab === 'cases' && (
                  <div className="space-y-3">
                    {sampleCases.length > 0 ? (
                      <>
                        <div className="flex gap-2 mb-3">
                          {sampleCases.map((_: any, i: number) => (
                            <button key={i} onClick={() => setCaseTab(i)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                                caseTab === i ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                              }`}>
                              Case {i + 1}
                            </button>
                          ))}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-foreground mb-1.5">Input</p>
                          <pre className="text-xs font-mono bg-muted rounded-lg p-3 text-foreground whitespace-pre-wrap">{
                            sampleCases[caseTab]?.input || '(empty)'
                          }</pre>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-foreground mb-1.5">Expected Output</p>
                          <pre className="text-xs font-mono bg-muted rounded-lg p-3 text-foreground whitespace-pre-wrap">{
                            sampleCases[caseTab]?.output || '(empty)'
                          }</pre>
                        </div>
                      </>
                    ) : (
                      <p className="text-xs text-muted-foreground py-6 text-center">No sample test cases configured.</p>
                    )}
                  </div>
                )}

                {tab === 'custom' && (
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-foreground mb-1.5">Custom Input</p>
                      <textarea value={customInput} onChange={e => setCustomInput(e.target.value)}
                        placeholder="Enter your test input here..."
                        className="w-full h-28 bg-muted rounded-lg p-3 text-xs font-mono text-foreground resize-none focus:outline-none focus:ring-1 focus:ring-primary border border-border"
                      />
                    </div>
                    <button onClick={run} disabled={customRunning} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all font-mono">
                      {customRunning ? (
                        <span className="w-3.5 h-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      ) : (
                        <Terminal className="w-3.5 h-3.5" />
                      )}
                      Run with Custom Input
                    </button>

                    {customRunning && (
                      <div className="flex items-center gap-3 text-sm text-muted-foreground mt-3">
                        <span className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                        Executing custom input...
                      </div>
                    )}

                    {!customRunning && customRunResult && (
                      <div className="space-y-3 mt-4 border-t border-border pt-4">
                        <p className="text-xs font-semibold text-foreground">Custom Input Result</p>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-muted rounded-xl p-3">
                            <p className="text-xs text-muted-foreground">Verdict</p>
                            <p className={`text-sm font-bold ${customRunResult.verdict === 'Accepted' ? 'text-green-500' : 'text-red-500'}`}>{customRunResult.verdict}</p>
                          </div>
                          <div className="bg-muted rounded-xl p-3">
                            <p className="text-xs text-muted-foreground">Runtime</p>
                            <p className="text-sm font-bold text-foreground">{customRunResult.runtimeMs} ms</p>
                          </div>
                        </div>

                        {customRunResult.stderr && (
                          <div>
                            <p className="text-xs font-semibold text-destructive mb-1">Errors</p>
                            <pre className="text-xs font-mono bg-red-500/5 text-red-400 border border-red-500/10 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">{customRunResult.stderr}</pre>
                          </div>
                        )}
                        
                        {customRunResult.stdout !== undefined && (
                          <div>
                            <p className="text-xs font-semibold text-foreground mb-1">Output (stdout)</p>
                            <pre className="text-xs font-mono bg-muted rounded-lg p-3 text-foreground overflow-x-auto whitespace-pre-wrap">{customRunResult.stdout || '(no output)'}</pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {tab === 'result' && (
                  <div className="space-y-3">
                    {running && (
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <span className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                        Executing Java solution...
                      </div>
                    )}
                    {!running && vc && (
                      <>
                        <div className={`flex items-center gap-2 px-4 py-3 rounded-xl border ${vc.bg}`}>
                          <vc.icon className={`w-4 h-4 ${vc.color}`} />
                          <span className={`text-sm font-bold ${vc.color}`}>{vc.label}</span>
                        </div>

                        {/* Submission statistics */}
                        {runDetails && runDetails.totalCases !== undefined && (
                          <div className="grid grid-cols-2 gap-3">
                            <div className="bg-muted rounded-xl p-3">
                              <p className="text-xs text-muted-foreground">Passed Cases</p>
                              <p className="text-sm font-bold text-foreground">{runDetails.passedCases} / {runDetails.totalCases}</p>
                            </div>
                            <div className="bg-muted rounded-xl p-3">
                              <p className="text-xs text-muted-foreground">Runtime</p>
                              <p className="text-sm font-bold text-foreground">{runDetails.runtimeMs} ms</p>
                            </div>
                          </div>
                        )}

                        {/* Run stats */}
                        {runDetails && runDetails.isRun && runDetails.runtimeMs !== undefined && (
                          <div className="bg-muted rounded-xl p-3 max-w-xs">
                            <p className="text-xs text-muted-foreground">Runtime</p>
                            <p className="text-sm font-bold text-foreground">{runDetails.runtimeMs} ms</p>
                          </div>
                        )}

                        {/* Test Cases Details in Result Section */}
                        {runDetails && (runDetails.results || runDetails.testResults) && (
                          <div className="space-y-4 mt-3">
                            <p className="text-xs font-semibold text-foreground">Test Case Details</p>
                            {(runDetails.results || runDetails.testResults).map((tc: any, index: number) => {
                              const caseNum = tc.caseNumber || (index + 1);
                              const isPassed = tc.verdict === 'Accepted' || tc.status === 'Passed';
                              const inputVal = tc.input;
                              const expectedVal = tc.expected !== undefined ? tc.expected : tc.expected_output;
                              const actualVal = tc.actual !== undefined ? tc.actual : tc.stdout;

                              return (
                                <div key={index} className="border border-border rounded-xl p-4 bg-muted/40 space-y-3">
                                  <div className="flex flex-col gap-1 border-b border-border/50 pb-2 mb-2">
                                    <span className="text-xs font-bold text-foreground">Test Case Number: {caseNum}</span>
                                    <span className={`text-[10px] w-fit px-1.5 py-0.5 rounded border font-medium ${
                                      isPassed ? 'text-green-600 dark:text-green-400 bg-green-500/10 border-green-500/20' : 'text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/20'
                                    }`}>
                                      {isPassed ? 'Passed' : (tc.verdict || 'Failed')}
                                    </span>
                                  </div>

                                  <div>
                                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Input</p>
                                    <pre className="text-xs font-mono bg-muted rounded-lg p-2.5 text-foreground overflow-x-auto whitespace-pre-wrap">{inputVal || '(empty)'}</pre>
                                  </div>

                                  <div>
                                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Expected Output</p>
                                    <pre className="text-xs font-mono bg-muted rounded-lg p-2.5 text-foreground overflow-x-auto whitespace-pre-wrap">{expectedVal || '(empty)'}</pre>
                                  </div>

                                  <div>
                                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Received Output</p>
                                    <pre className={`text-xs font-mono rounded-lg p-2.5 overflow-x-auto whitespace-pre-wrap ${
                                      isPassed ? 'bg-muted text-foreground' : 'bg-red-500/5 text-red-400 border border-red-500/15'
                                    }`}>{actualVal || tc.stderr || '(empty)'}</pre>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Stderr / Stdout fallback */}
                        {runDetails && !runDetails.results && !runDetails.testResults && (runDetails.stdout || runDetails.stderr) && (
                          <div className="space-y-2">
                            {runDetails.stderr && (
                              <div>
                                <p className="text-xs font-semibold text-destructive mb-1">Errors</p>
                                <pre className="text-xs font-mono bg-red-500/5 text-red-400 border border-red-500/10 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">{runDetails.stderr}</pre>
                              </div>
                            )}
                            {runDetails.stdout && (
                              <div>
                                <p className="text-xs font-semibold text-foreground mb-1">Output (stdout)</p>
                                <pre className="text-xs font-mono bg-muted rounded-lg p-3 text-foreground overflow-x-auto whitespace-pre-wrap">{runDetails.stdout}</pre>
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    )}
                    {!running && !vc && (
                      <p className="text-xs text-muted-foreground">Run or submit your code to see results.</p>
                    )}

                    {/* Submission history */}
                    <div className="mt-4 border-t border-border pt-4">
                      <p className="text-xs font-semibold text-foreground mb-2">Recent Submissions</p>
                      {history.length > 0 ? (
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {history.map((h, i) => {
                            const subVerdict = mapVerdict(h.verdict)
                            const hv = subVerdict ? verdictConfig[subVerdict] : { label: h.verdict, color: 'text-muted-foreground' }
                            return (
                              <div key={h.id || i} className="flex items-center justify-between text-xs bg-muted rounded-lg px-3 py-2">
                                <div className="flex items-center gap-2">
                                  <span className={`font-medium ${hv.color}`}>{hv.label}</span>
                                </div>
                                <div className="flex items-center gap-3 text-muted-foreground">
                                  {h.runtimeMs !== null && <span>{h.runtimeMs} ms</span>}
                                  <span>{formatTimeAgo(h.submittedAt)}</span>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground">No submissions found for this problem.</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </Panel>
          </PanelGroup>
        </Panel>
      </PanelGroup>
    </div>
  )
}
