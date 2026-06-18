import { useState, useRef, useEffect } from 'react'
import {
  Save, Send, Archive, X, Plus, Trash2, Eye, Check, FileCode2, Upload, ChevronDown, ChevronUp, AlertCircle, Copy
} from 'lucide-react'
import { adminService } from '../services/admin.service'

const EXAMPLE_JSON = `{
  "title": "Missing Number",
  "difficulty": "Easy",
  "visibility": "Published",
  "estimatedTime": 20,
  "topics": ["Arrays", "Bit Manipulation"],
  "tags": ["array", "math", "xor"],
  "statement": "Given an array \`nums\` containing \`n\` distinct numbers in the range \`[0, n]\`, return the only number in the range that is missing from the array.\\n\\n**Example 1:**\\n\`\`\`java\\nInput: nums = [3,0,1]\\nOutput: 2\\nExplanation: n = 3, range [0,3], 2 is missing.\\n\`\`\`\\n\\n**Example 2:**\\n\`\`\`java\\nInput: nums = [0,1]\\nOutput: 2\\nExplanation: n = 2, range [0,2], 2 is missing.\\n\`\`\`",
  "inputFormat": "First line: integer n\\nSecond line: n space-separated integers",
  "outputFormat": "Print the single missing integer.",
  "constraints": [
    { "variable": "n", "min": "1", "max": "10^4", "type": "int" },
    { "variable": "nums[i]", "min": "0", "max": "n", "type": "int" }
  ],
  "samples": [
    {
      "input": "3\\n3 0 1",
      "output": "2",
      "explanation": "Numbers 0,1,3 are present. 2 is missing from range [0,3]."
    },
    {
      "input": "8\\n9 6 4 2 3 5 7 0 1",
      "output": "8",
      "explanation": "8 is the only number absent from the range [0,9]."
    }
  ],
  "className": "Solution",
  "methodName": "missingNumber",
  "returnType": "int",
  "parameters": [
    { "name": "nums", "type": "int[]" }
  ],
  "starterCode": "class Solution {\\n    public int missingNumber(int[] nums) {\\n        // Write your code here\\n        return 0;\\n    }\\n}",
  "hiddenCases": [
    { "input": "1\\n0", "output": "1", "weight": 10, "caseType": "Boundary" },
    { "input": "1\\n1", "output": "0", "weight": 10, "caseType": "Boundary" },
    { "input": "5\\n0 1 2 3 4", "output": "5", "weight": 20, "caseType": "Normal" },
    { "input": "9\\n9 6 4 2 3 5 7 0 1", "output": "8", "weight": 20, "caseType": "Normal" },
    { "input": "10\\n0 1 2 3 4 5 6 7 8 9", "output": "10", "weight": 20, "caseType": "Edge" },
    { "input": "6\\n3 0 1 4 6 2", "output": "5", "weight": 20, "caseType": "Normal" }
  ],
  "timeLimit": 2,
  "memoryLimit": 256,
  "maxOutputSize": 64,
  "ignoreTrailingSpaces": true,
  "ignoreEmptyLines": false,
  "caseSensitive": true
}`;

const AI_PROMPT = `You are a coding challenge JSON generator for the MyTuudle online judge admin panel.

I will describe a coding problem and you must output a SINGLE valid JSON object that exactly matches the MyTuudle Problem Script Framework. This JSON will be pasted directly into the admin panel's "Import from Script" textarea to auto-fill all problem form fields.

════════════════════════════════════════════════
STRICT OUTPUT RULES
════════════════════════════════════════════════
- Output ONLY the raw JSON object. No explanation, no markdown fences, no extra text.
- All string values that contain newlines MUST use the escaped \\\\n character.
- All numeric fields (estimatedTime, weight, timeLimit, memoryLimit, maxOutputSize) must be numbers, NOT strings.
- "difficulty" must be exactly: Easy, Medium, or Hard
- "visibility" must be exactly: Draft, Published, or Archived
- "caseType" must be exactly: Normal, Edge, Boundary, or Stress
- "topics" must only contain values from this allowed list:
  Arrays, Strings, Hashing, Sorting, Binary Search, Linked List,
  Stack, Queue, Trees, BST, Heap, Graph, Dynamic Programming,
  Greedy, Backtracking, Bit Manipulation, Recursion, Sliding Window,
  Two Pointers, Divide & Conquer
- Hidden test case weights should ideally sum to 100.
- Include at least 5 hidden test cases covering Normal, Edge, Boundary, and Stress types.
- Include exactly 2 sample test cases.
- starterCode must be valid Java with \\\\n for newlines (no actual newlines in the JSON string).

════════════════════════════════════════════════
REQUIRED JSON SCHEMA
════════════════════════════════════════════════

{
  "title": "<Problem Title>",
  "difficulty": "<Easy | Medium | Hard>",
  "visibility": "Published",
  "estimatedTime": 30,
  "topics": ["<topic1>", "<topic2>"],
  "tags": ["<tag1>", "<tag2>"],
  "statement": "<Full Markdown problem description using \\\\n for newlines>",
  "inputFormat": "<How input is provided line by line>",
  "outputFormat": "<What the program must print>",
  "constraints": [
    { "variable": "<var>", "min": "<min>", "max": "<max>", "type": "<java type>" }
  ],
  "samples": [
    { "input": "<raw input using \\\\n>", "output": "<expected output>", "explanation": "<explanation>" },
    { "input": "<raw input using \\\\n>", "output": "<expected output>", "explanation": "<explanation>" }
  ],
  "className": "Solution",
  "methodName": "<camelCase method name>",
  "returnType": "<Java return type>",
  "parameters": [
    { "name": "<param name>", "type": "<Java type>" }
  ],
  "starterCode": "class Solution {\\\\\\\\n    public <returnType> <methodName>(<params>) {\\\\\\\\n        // Write your code here\\\\\\\\n        return <default return value>;\\\\\\\\n    }\\\\\\\\n}",
  "hiddenCases": [
    { "input": "<raw input>", "output": "<expected output>", "weight": 20, "caseType": "<Normal|Edge|Boundary|Stress>" }
  ],
  "timeLimit": 2,
  "memoryLimit": 256,
  "maxOutputSize": 64,
  "ignoreTrailingSpaces": true,
  "ignoreEmptyLines": false,
  "caseSensitive": true
}

════════════════════════════════════════════════
THE PROBLEM TO CONVERT
════════════════════════════════════════════════

[INSERT YOUR PROBLEM DESCRIPTION HERE]`;


const TOPICS_OPTIONS = [
  'Arrays', 'Strings', 'Hashing', 'Sorting', 'Binary Search',
  'Linked List', 'Stack', 'Queue', 'Trees', 'BST', 'Heap', 'Graph',
  'Dynamic Programming', 'Greedy', 'Backtracking', 'Bit Manipulation',
  'Recursion', 'Sliding Window', 'Two Pointers', 'Divide & Conquer',
]

const DATA_TYPES = ['int', 'long', 'float', 'double', 'String', 'char', 'boolean', 'int[]']
const TEST_TYPES = ['Normal', 'Edge', 'Boundary', 'Stress']

type Constraint = { variable: string; min: string; max: string; type: string }
type SampleCase = { input: string; output: string; explanation: string }
type HiddenCase = { input: string; output: string; weight: number; caseType: string }
type Parameter = { name: string; type: string }

type ProblemData = {
  title: string; difficulty: 'Easy' | 'Medium' | 'Hard'; visibility: 'Draft' | 'Published' | 'Archived'
  estimatedTime: string; topics: string[]; tags: string[]; statement: string
  inputFormat: string; outputFormat: string; constraints: Constraint[]
  samples: SampleCase[]; starterCode: string; hiddenCases: HiddenCase[]
  timeLimit: number; memoryLimit: number; maxOutputSize: number
  ignoreTrailingSpaces: boolean; ignoreEmptyLines: boolean; caseSensitive: boolean
  className: string; methodName: string; returnType: string; parameters: Parameter[]
}

function generateStarterCode(className: string, methodName: string, returnType: string, parameters: Parameter[]) {
  const cName = className || 'Solution';
  const mName = methodName || 'solve';
  const rType = returnType || 'int[]';
  const paramsStr = (parameters || []).map(p => `${p.type || 'int[]'} ${p.name || 'nums'}`).join(', ');
  
  let retVal = 'return;';
  if (rType !== 'void') {
    if (rType === 'boolean') retVal = 'return false;';
    else if (['int', 'long', 'short', 'byte'].includes(rType)) retVal = 'return 0;';
    else if (['double', 'float'].includes(rType)) retVal = 'return 0.0;';
    else if (rType === 'char') retVal = "return ' ';";
    else if (rType.endsWith('[]')) retVal = `return new ${rType.slice(0, -2)}{};`;
    else retVal = 'return null;';
  }

  return `class ${cName} {\n    public ${rType} ${mName}(${paramsStr}) {\n        // Write your code here\n        ${retVal}\n    }\n}`;
}

function renderMd(text: string): string {
  return text
    .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre style="background:var(--muted);padding:10px;border-radius:6px;font-size:12px;overflow-x:auto;margin:6px 0"><code>$2</code></pre>')
    .replace(/^# (.+)$/gm, '<h1 style="font-size:1.15em;font-weight:700;margin:10px 0 4px">$1</h1>')
    .replace(/^## (.+)$/gm, '<h2 style="font-size:1.05em;font-weight:600;margin:8px 0 3px">$1</h2>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code style="background:var(--muted);padding:1px 5px;border-radius:3px;font-size:0.85em;font-family:monospace">$1</code>')
    .replace(/\$(.+?)\$/g, '<code style="font-style:italic;font-family:monospace">$1</code>')
    .replace(/^- (.+)$/gm, '<li style="margin-left:16px;list-style:disc">$1</li>')
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>')
}

const Toggle = ({ value, onChange }: { value: boolean; onChange: () => void }) => (
  <button onClick={onChange}
    className={`relative rounded-full transition-colors flex-shrink-0 ${value ? 'bg-primary' : 'bg-muted border border-border'}`}
    style={{ width: 40, height: 22 }}>
    <span className={`absolute top-[3px] w-4 h-4 bg-white rounded-full shadow transition-all ${value ? 'left-[20px]' : 'left-[3px]'}`} />
  </button>
)

export function ProblemForm({ initialData, onClose, onSave }: {
  initialData?: any
  onClose: () => void
  onSave?: (d: any) => void
}) {
  const problemId = initialData?.id ? `PROB-${String(initialData.id).slice(0, 8)}` : 'PROB-NEW'

  const [data, setData] = useState<ProblemData>({
    title: initialData?.title ?? '',
    difficulty: initialData?.difficulty ?? 'Easy',
    visibility: initialData?.status === 'published' ? 'Published' : 'Draft',
    estimatedTime: '30',
    topics: initialData?.topics ?? [],
    tags: [],
    statement: '',
    inputFormat: '',
    outputFormat: '',
    constraints: [{ variable: 'n', min: '1', max: '10^5', type: 'int' }],
    samples: [{ input: '', output: '', explanation: '' }],
    starterCode: 'class Solution {\n    public int[] solve(int[] nums, int target) {\n        // Write your code here\n        return new int[]{};\n    }\n}',
    hiddenCases: [{ input: '', output: '', weight: 10, caseType: 'Normal' }],
    timeLimit: 2, memoryLimit: 256, maxOutputSize: 64,
    ignoreTrailingSpaces: true, ignoreEmptyLines: false, caseSensitive: true,
    className: initialData?.class_name ?? 'Solution',
    methodName: initialData?.method_name ?? 'solve',
    returnType: initialData?.return_type ?? 'int[]',
    parameters: initialData?.parameters ?? [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }],
  })

  const [mdMode, setMdMode] = useState<'edit' | 'preview'>('edit')
  const [tagInput, setTagInput] = useState('')
  const [topicSearch, setTopicSearch] = useState('')
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const statementRef = useRef<HTMLTextAreaElement>(null)

  // ── Script Import ──────────────────────────────────────────
  const [scriptOpen, setScriptOpen] = useState(false)
  const [scriptText, setScriptText] = useState('')
  const [scriptMsg, setScriptMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const [showExampleJson, setShowExampleJson] = useState(false)
  const [showAiPrompt, setShowAiPrompt] = useState(false)
  const [copiedExample, setCopiedExample] = useState(false)
  const [copiedPrompt, setCopiedPrompt] = useState(false)

  const copyToClipboard = (text: string, setCopied: (b: boolean) => void) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const parseAndFill = () => {
    setScriptMsg(null)
    try {
      const raw = JSON.parse(scriptText)
      const d: Partial<ProblemData> = {}

      if (raw.title)           d.title           = String(raw.title)
      if (raw.difficulty && ['Easy','Medium','Hard'].includes(raw.difficulty))
                               d.difficulty      = raw.difficulty
      if (raw.visibility && ['Draft','Published','Archived'].includes(raw.visibility))
                               d.visibility      = raw.visibility
      if (raw.estimatedTime)   d.estimatedTime   = String(raw.estimatedTime)
      if (Array.isArray(raw.topics))   d.topics  = raw.topics
      if (Array.isArray(raw.tags))     d.tags    = raw.tags
      if (raw.statement)       d.statement       = String(raw.statement)
      if (raw.inputFormat)     d.inputFormat     = String(raw.inputFormat)
      if (raw.outputFormat)    d.outputFormat    = String(raw.outputFormat)
      if (Array.isArray(raw.constraints) && raw.constraints.length)
                               d.constraints     = raw.constraints
      if (Array.isArray(raw.samples) && raw.samples.length)
                               d.samples         = raw.samples
      if (raw.className)       d.className       = String(raw.className)
      if (raw.methodName)      d.methodName      = String(raw.methodName)
      if (raw.returnType)      d.returnType      = String(raw.returnType)
      if (Array.isArray(raw.parameters)) d.parameters = raw.parameters
      if (raw.starterCode)     d.starterCode     = String(raw.starterCode)
      if (Array.isArray(raw.hiddenCases) && raw.hiddenCases.length)
                               d.hiddenCases     = raw.hiddenCases
      if (raw.timeLimit)       d.timeLimit       = Number(raw.timeLimit)
      if (raw.memoryLimit)     d.memoryLimit     = Number(raw.memoryLimit)
      if (raw.maxOutputSize)   d.maxOutputSize   = Number(raw.maxOutputSize)
      if (raw.ignoreTrailingSpaces !== undefined) d.ignoreTrailingSpaces = Boolean(raw.ignoreTrailingSpaces)
      if (raw.ignoreEmptyLines !== undefined)     d.ignoreEmptyLines     = Boolean(raw.ignoreEmptyLines)
      if (raw.caseSensitive    !== undefined)     d.caseSensitive        = Boolean(raw.caseSensitive)

      setData(prev => ({ ...prev, ...d }))
      setScriptMsg({ type: 'ok', text: `✓ Form filled successfully from script! ${Object.keys(d).length} fields imported.` })
      setScriptOpen(false)
    } catch (e: any) {
      setScriptMsg({ type: 'err', text: `✗ Parse error: ${e.message}` })
    }
  }

  const upd = (field: keyof ProblemData, val: any) => setData(d => ({ ...d, [field]: val }))

  useEffect(() => {
    if (initialData?.id) {
      const fetchProblemDetails = async () => {
        setLoading(true)
        try {
          const res = await adminService.getProblem(initialData.id)
          if (res.success && res.data?.problem) {
            const p = res.data.problem
            setData({
              title: p.title || '',
              difficulty: p.difficulty || 'Easy',
              visibility: p.visibility === 'published' ? 'Published' : p.visibility === 'archived' ? 'Archived' : 'Draft',
              estimatedTime: String(p.estimated_time || '30'),
              topics: (p.topics || []).map((t: any) => typeof t === 'string' ? t : t.name),
              tags: p.tags || [],
              statement: p.statement || '',
              inputFormat: p.input_format || '',
              outputFormat: p.output_format || '',
              constraints: p.constraints?.length ? p.constraints : [{ variable: 'n', min: '1', max: '10^5', type: 'int' }],
              samples: p.sample_cases?.length ? p.sample_cases : [{ input: '', output: '', explanation: '' }],
              starterCode: p.starter_code || 'class Solution {\n    public int[] solve(int[] nums, int target) {\n        // Write your code here\n        return new int[]{};\n    }\n}',
              hiddenCases: p.testCases?.filter((tc: any) => !tc.is_sample).map((tc: any) => ({
                input: tc.input || '',
                output: tc.expected_output || '',
                weight: tc.weight || 10,
                caseType: tc.case_type || 'Normal'
              })) || [{ input: '', output: '', weight: 10, caseType: 'Normal' }],
              timeLimit: p.time_limit || 2,
              memoryLimit: p.memory_limit || 256,
              maxOutputSize: p.max_output_size || 64,
              ignoreTrailingSpaces: p.ignore_trailing_spaces !== false,
              ignoreEmptyLines: !!p.ignore_empty_lines,
              caseSensitive: p.case_sensitive !== false,
              className: p.class_name || 'Solution',
              methodName: p.method_name || 'solve',
              returnType: p.return_type || 'int[]',
              parameters: p.parameters || [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }],
            })
          }
        } catch (err: any) {
          setErrorMsg('Failed to load problem detailed configuration.')
        } finally {
          setLoading(false)
        }
      }
      fetchProblemDetails()
    }
  }, [initialData])

  const insertMd = (prefix: string, suffix = '') => {
    const ta = statementRef.current
    if (!ta) return
    const s = ta.selectionStart, e = ta.selectionEnd
    const sel = data.statement.slice(s, e)
    upd('statement', data.statement.slice(0, s) + prefix + sel + suffix + data.statement.slice(e))
    setTimeout(() => { ta.selectionStart = s + prefix.length; ta.selectionEnd = s + prefix.length + sel.length; ta.focus() }, 0)
  }

  const TOOLBAR: { label: string; title: string; action: () => void }[] = [
    { label: 'B', title: 'Bold', action: () => insertMd('**', '**') },
    { label: 'I', title: 'Italic', action: () => insertMd('*', '*') },
    { label: 'H1', title: 'Heading 1', action: () => insertMd('\n# ') },
    { label: 'H2', title: 'Heading 2', action: () => insertMd('\n## ') },
    { label: '`c`', title: 'Inline Code', action: () => insertMd('`', '`') },
    { label: '```', title: 'Code Block', action: () => insertMd('\n```java\n', '\n```\n') },
    { label: '$x$', title: 'Math', action: () => insertMd('$', '$') },
    { label: '•', title: 'Bullet', action: () => insertMd('\n- ') },
    { label: '1.', title: 'Numbered', action: () => insertMd('\n1. ') },
    { label: '|T|', title: 'Table', action: () => insertMd('\n| Col 1 | Col 2 |\n|-------|-------|\n| val   | val   |\n') },
  ]

  const addConstraint = () => setData(d => ({ ...d, constraints: [...d.constraints, { variable: '', min: '', max: '', type: 'int' }] }))
  const updC = (i: number, f: keyof Constraint, v: string) => setData(d => ({ ...d, constraints: d.constraints.map((c, j) => j === i ? { ...c, [f]: v } : c) }))
  const delC = (i: number) => setData(d => ({ ...d, constraints: d.constraints.filter((_, j) => j !== i) }))

  const addSample = () => setData(d => ({ ...d, samples: [...d.samples, { input: '', output: '', explanation: '' }] }))
  const updS = (i: number, f: keyof SampleCase, v: string) => setData(d => ({ ...d, samples: d.samples.map((s, j) => j === i ? { ...s, [f]: v } : s) }))
  const delS = (i: number) => setData(d => ({ ...d, samples: d.samples.filter((_, j) => j !== i) }))

  const addHidden = () => setData(d => ({ ...d, hiddenCases: [...d.hiddenCases, { input: '', output: '', weight: 10, caseType: 'Normal' }] }))
  const updH = (i: number, f: keyof HiddenCase, v: any) => setData(d => ({ ...d, hiddenCases: d.hiddenCases.map((h, j) => j === i ? { ...h, [f]: v } : h) }))
  const delH = (i: number) => setData(d => ({ ...d, hiddenCases: d.hiddenCases.filter((_, j) => j !== i) }))

  const toggleTopic = (t: string) => setData(d => ({ ...d, topics: d.topics.includes(t) ? d.topics.filter(x => x !== t) : [...d.topics, t] }))
  const addTag = (e: React.KeyboardEvent) => { if (e.key === 'Enter' && tagInput.trim()) { setData(d => ({ ...d, tags: [...new Set([...d.tags, tagInput.trim()])] })); setTagInput('') } }

  const handleSaveOrPublish = async (isPublish: boolean) => {
    if (!data.title.trim()) {
      setErrorMsg('Problem title is required.')
      return
    }
    setLoading(true)
    setErrorMsg('')
    try {
      const payload = {
        title: data.title,
        difficulty: data.difficulty,
        visibility: isPublish ? 'published' : data.visibility.toLowerCase(),
        estimatedTime: Number(data.estimatedTime) || 30,
        topics: data.topics,
        tags: data.tags,
        statement: data.statement,
        inputFormat: data.inputFormat,
        outputFormat: data.outputFormat,
        constraints: data.constraints,
        sampleCases: data.samples,
        starterCode: data.starterCode,
        testCases: data.hiddenCases,
        timeLimit: data.timeLimit,
        memoryLimit: data.memoryLimit,
        maxOutputSize: data.maxOutputSize,
        ignoreTrailingSpaces: data.ignoreTrailingSpaces,
        ignoreEmptyLines: data.ignoreEmptyLines,
        caseSensitive: data.caseSensitive,
        className: data.className,
        methodName: data.methodName,
        returnType: data.returnType,
        parameters: data.parameters,
      }

      let res
      if (initialData?.id) {
        res = await adminService.updateProblem(initialData.id, payload)
      } else {
        res = await adminService.createProblem(payload)
      }

      if (res.success) {
        setSaved(true)
        setTimeout(() => {
          setSaved(false)
          onSave?.(res.data)
          onClose()
        }, 1500)
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to save problem configuration.')
    } finally {
      setLoading(false)
    }
  }

  const inp = 'w-full px-3.5 py-2.5 rounded-lg border border-border bg-secondary text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all disabled:opacity-50'
  const sec = 'bg-card border border-border rounded-xl p-6 space-y-4'
  const lbl = 'block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5'
  const num = (n: number) => <span className="w-5 h-5 bg-primary/10 text-primary rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{n}</span>

  if (loading && !data.statement) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <span className="text-xs text-muted-foreground font-medium">Loading problem details...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Sticky header */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-border bg-card flex-shrink-0">
        <div>
          <h2 className="text-foreground font-bold text-sm">{initialData ? 'Edit Problem' : 'New Problem'}</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            ID: <code className="font-mono text-primary text-xs">{problemId}</code>
            {data.title && <span> · {data.title}</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {saved && <span className="flex items-center gap-1 text-xs text-green-500 bg-green-500/10 px-2.5 py-1 rounded-lg"><Check className="w-3 h-3" /> Saved</span>}
          <button onClick={() => handleSaveOrPublish(false)} disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted border border-border text-xs text-foreground hover:bg-muted/80 transition-all">
            <Save className="w-3.5 h-3.5" /> Save Draft
          </button>
          <button onClick={() => setMdMode(m => m === 'preview' ? 'edit' : 'preview')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted border border-border text-xs text-foreground hover:bg-muted/80 transition-all">
            <Eye className="w-3.5 h-3.5" /> {mdMode === 'edit' ? 'Preview' : 'Edit'}
          </button>
          <button onClick={() => handleSaveOrPublish(true)} disabled={loading}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all">
            <Send className="w-3.5 h-3.5" /> Publish
          </button>
          <button onClick={onClose} className="p-1.5 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex-shrink-0 mx-6 mt-4 rounded-lg">
          {errorMsg}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-6 space-y-5">

        {/* ── Import from Script Panel ── */}
        <div className="border border-primary/30 bg-primary/5 rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setScriptOpen(o => !o)}
            className="w-full flex items-center justify-between px-5 py-3 hover:bg-primary/10 transition-all"
          >
            <div className="flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-primary">Import from Script</span>
              <span className="text-xs text-muted-foreground">— paste a JSON script to auto-fill all fields instantly</span>
            </div>
            {scriptOpen ? <ChevronUp className="w-4 h-4 text-primary" /> : <ChevronDown className="w-4 h-4 text-primary" />}
          </button>

          {scriptOpen && (
            <div className="px-5 pb-5 space-y-3 border-t border-primary/20">
              <p className="text-xs text-muted-foreground pt-3">
                Paste a valid <strong>MyTuudle Problem JSON script</strong> below. Refer to{' '}
                <code className="text-primary text-xs font-mono">@Docs/problemFramework.txt</code>{' '}
                for the exact format, or use{' '}
                <code className="text-primary text-xs font-mono">@Docs/problemPrompt.txt</code>{' '}
                to generate one via ChatGPT / any AI.
              </p>

              {/* Collapsible references inline */}
              <div className="flex gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => { setShowExampleJson(prev => !prev); setShowAiPrompt(false) }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    showExampleJson ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                  }`}
                >
                  {showExampleJson ? 'Hide Example JSON' : 'Show Example JSON'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowAiPrompt(prev => !prev); setShowExampleJson(false) }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    showAiPrompt ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                  }`}
                >
                  {showAiPrompt ? 'Hide AI Prompt' : 'Show AI Prompt'}
                </button>
              </div>

              {showExampleJson && (
                <div className="border border-border rounded-lg bg-card p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">Example JSON: Missing Number</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(EXAMPLE_JSON, setCopiedExample)}
                      className="flex items-center gap-1 px-2.5 py-1 text-xs bg-muted border border-border rounded hover:bg-muted/80 text-foreground transition-all"
                    >
                      {copiedExample ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                      {copiedExample ? 'Copied!' : 'Copy JSON'}
                    </button>
                  </div>
                  <pre className="text-[10px] font-mono bg-muted p-2 rounded max-h-48 overflow-y-auto text-foreground whitespace-pre">{EXAMPLE_JSON}</pre>
                </div>
              )}

              {showAiPrompt && (
                <div className="border border-border rounded-lg bg-card p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">AI Generation Prompt</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(AI_PROMPT, setCopiedPrompt)}
                      className="flex items-center gap-1 px-2.5 py-1 text-xs bg-muted border border-border rounded hover:bg-muted/80 text-foreground transition-all"
                    >
                      {copiedPrompt ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                      {copiedPrompt ? 'Copied!' : 'Copy Prompt'}
                    </button>
                  </div>
                  <pre className="text-[10px] font-mono bg-muted p-2 rounded max-h-48 overflow-y-auto text-foreground whitespace-pre">{AI_PROMPT}</pre>
                </div>
              )}

              <textarea
                value={scriptText}
                onChange={e => { setScriptText(e.target.value); setScriptMsg(null) }}
                rows={12}
                spellCheck={false}
                placeholder={'Paste your JSON script here...\n\nExample:\n{\n  "title": "Two Sum",\n  "difficulty": "Easy",\n  ...\n}'}
                className="w-full px-4 py-3 rounded-xl border border-border bg-card text-foreground text-xs font-mono resize-y focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={parseAndFill}
                  disabled={!scriptText.trim()}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 disabled:opacity-40 transition-all"
                >
                  <Upload className="w-3.5 h-3.5" /> Parse & Fill All Fields
                </button>
                <button
                  type="button"
                  onClick={() => { setScriptText(''); setScriptMsg(null) }}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-muted border border-border text-xs text-muted-foreground hover:bg-muted/80 transition-all"
                >
                  <X className="w-3.5 h-3.5" /> Clear
                </button>
              </div>
              {scriptMsg && (
                <div className={`flex items-start gap-2 px-3 py-2.5 rounded-lg text-xs font-medium ${
                  scriptMsg.type === 'ok'
                    ? 'bg-green-500/10 text-green-500 border border-green-500/20'
                    : 'bg-red-500/10 text-red-500 border border-red-500/20'
                }`}>
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                  <span>{scriptMsg.text}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* §1 Basic Information */}
        <div className={sec}>
          <h3 className="text-foreground font-semibold text-sm flex items-center gap-2">{num(1)} Basic Information</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className={lbl}>Problem Title <span className="text-destructive normal-case">*</span></label>
              <input className={inp} value={data.title} onChange={e => upd('title', e.target.value)} placeholder="e.g. Two Sum" />
            </div>
            <div>
              <label className={lbl}>Problem ID (auto)</label>
              <input className={`${inp} opacity-50 cursor-not-allowed`} value={problemId} readOnly />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={lbl}>Difficulty</label>
              <div className="flex gap-2">
                {(['Easy', 'Medium', 'Hard'] as const).map(d => (
                  <button key={d} onClick={() => upd('difficulty', d)}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all ${
                      data.difficulty === d
                        ? d === 'Easy' ? 'bg-green-500/15 text-green-600 dark:text-green-400 border-green-500/30'
                          : d === 'Medium' ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
                          : 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30'
                        : 'bg-muted text-muted-foreground border-border hover:border-primary'
                    }`}>{d}</button>
                ))}
              </div>
            </div>
            <div>
              <label className={lbl}>Visibility</label>
              <div className="flex gap-2">
                {(['Draft', 'Published', 'Archived'] as const).map(v => (
                  <button key={v} onClick={() => upd('visibility', v)}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all ${data.visibility === v ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border hover:border-primary'}`}>{v}</button>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={lbl}>Estimated Time (min)</label>
              <input type="number" className={inp} value={data.estimatedTime} onChange={e => upd('estimatedTime', e.target.value)} placeholder="30" />
            </div>
            <div>
              <label className={lbl}>Tags (Enter to add)</label>
              <input className={inp} value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={addTag} placeholder="e.g. interview, amazon" />
              {data.tags.length > 0 && (
                <div className="flex gap-1.5 flex-wrap mt-2">
                  {data.tags.map(t => (
                    <span key={t} className="flex items-center gap-1 text-xs bg-accent text-accent-foreground px-2 py-0.5 rounded-full">
                      {t} <button onClick={() => setData(d => ({ ...d, tags: d.tags.filter(x => x !== t) }))}><X className="w-2.5 h-2.5" /></button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div>
            <label className={lbl}>Topics (multi-select)</label>
            <input className={`${inp} mb-2`} value={topicSearch} onChange={e => setTopicSearch(e.target.value)} placeholder="Search topics..." />
            <div className="flex flex-wrap gap-1.5">
              {TOPICS_OPTIONS.filter(t => t.toLowerCase().includes(topicSearch.toLowerCase())).map(t => (
                <button key={t} onClick={() => toggleTopic(t)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${data.topics.includes(t) ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border hover:border-primary'}`}>{t}</button>
              ))}
            </div>
          </div>
        </div>

        {/* §2 Problem Statement */}
        <div className={sec}>
          <div className="flex items-center justify-between">
            <h3 className="text-foreground font-semibold text-sm flex items-center gap-2">{num(2)} Problem Statement</h3>
            <div className="flex gap-0.5 bg-muted rounded-lg p-0.5 border border-border">
              {(['edit', 'preview'] as const).map(m => (
                <button key={m} onClick={() => setMdMode(m)}
                  className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-all ${mdMode === m ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}>{m}</button>
              ))}
            </div>
          </div>
          {mdMode === 'edit' ? (
            <>
              <div className="flex flex-wrap gap-1 p-2 bg-muted rounded-lg border border-border">
                {TOOLBAR.map(btn => (
                  <button key={btn.title} onClick={btn.action} title={btn.title}
                    className="px-2.5 py-1 rounded text-xs font-mono font-bold text-muted-foreground hover:bg-card hover:text-foreground border border-transparent hover:border-border transition-all">
                    {btn.label}
                  </button>
                ))}
              </div>
              <textarea ref={statementRef} value={data.statement} onChange={e => upd('statement', e.target.value)}
                className={`${inp} font-mono resize-none leading-relaxed`} rows={10}
                placeholder="Write the problem statement in Markdown...&#10;&#10;# Problem Name&#10;Given an array `nums` and an integer `target`...&#10;&#10;**Example:**&#10;```java&#10;Input: nums = [2,7,11], target = 9&#10;Output: [0,1]&#10;```"
              />
              <p className="text-xs text-muted-foreground">Supports: **bold**, *italic*, `code`, ```blocks```, # headings, $math$, - lists, tables</p>
            </>
          ) : (
            <div className="min-h-40 p-4 bg-muted rounded-lg border border-border text-sm text-foreground leading-relaxed overflow-auto"
              dangerouslySetInnerHTML={{ __html: data.statement ? renderMd(data.statement) : '<em style="color:var(--muted-foreground)">Nothing to preview yet…</em>' }}
            />
          )}
        </div>

        {/* §3 Input & Output */}
        <div className={sec}>
          <h3 className="text-foreground font-semibold text-sm flex items-center gap-2">{num(3)} Input & Output Format</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={lbl}>Input Format</label>
              <textarea className={`${inp} font-mono resize-none`} rows={5} value={data.inputFormat}
                onChange={e => upd('inputFormat', e.target.value)} placeholder="First line: n (size)&#10;Second line: n space-separated integers" />
            </div>
            <div>
              <label className={lbl}>Output Format</label>
              <textarea className={`${inp} font-mono resize-none`} rows={5} value={data.outputFormat}
                onChange={e => upd('outputFormat', e.target.value)} placeholder="Print two space-separated 0-based indices" />
            </div>
          </div>
        </div>

        {/* §4 Constraints */}
        <div className={sec}>
          <div className="flex items-center justify-between">
            <h3 className="text-foreground font-semibold text-sm flex items-center gap-2">{num(4)} Constraints</h3>
            <button onClick={addConstraint} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all">
              <Plus className="w-3.5 h-3.5" /> Add Constraint
            </button>
          </div>
          <div className="space-y-2">
            <div className="grid grid-cols-12 gap-2 px-1 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              <div className="col-span-3">Variable</div><div className="col-span-3">Min Value</div>
              <div className="col-span-3">Max Value</div><div className="col-span-2">Data Type</div><div className="col-span-1" />
            </div>
            {data.constraints.map((c, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 items-center">
                <div className="col-span-3"><input className={inp} value={c.variable} onChange={e => updC(i, 'variable', e.target.value)} placeholder="n" /></div>
                <div className="col-span-3"><input className={inp} value={c.min} onChange={e => updC(i, 'min', e.target.value)} placeholder="1" /></div>
                <div className="col-span-3"><input className={inp} value={c.max} onChange={e => updC(i, 'max', e.target.value)} placeholder="10^5" /></div>
                <div className="col-span-2">
                  <select className={inp} value={c.type} onChange={e => updC(i, 'type', e.target.value)}>
                    {DATA_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="col-span-1 flex justify-center">
                  <button onClick={() => delC(i)} disabled={data.constraints.length === 1}
                    className="p-1.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all disabled:opacity-30">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="p-3 bg-muted rounded-lg text-xs text-muted-foreground font-mono">
            {data.constraints.map((c, i) => <span key={i}>{i > 0 ? ',  ' : ''}{c.min} ≤ {c.variable || '?'} ≤ {c.max}</span>)}
          </div>
        </div>

        {/* §5 Sample Test Cases */}
        <div className={sec}>
          <div className="flex items-center justify-between">
            <h3 className="text-foreground font-semibold text-sm flex items-center gap-2">{num(5)} Sample Test Cases</h3>
            <button onClick={addSample} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all">
              <Plus className="w-3.5 h-3.5" /> Add Sample
            </button>
          </div>
          <div className="space-y-4">
            {data.samples.map((s, i) => (
              <div key={i} className="bg-muted rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">Sample {i + 1}</span>
                  <button onClick={() => delS(i)} disabled={data.samples.length === 1}
                    className="p-1 rounded text-muted-foreground hover:text-destructive transition-colors disabled:opacity-30">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Input</label>
                    <textarea className={`${inp} font-mono resize-none`} rows={3} value={s.input} onChange={e => updS(i, 'input', e.target.value)} placeholder="Sample input..." />
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Expected Output</label>
                    <textarea className={`${inp} font-mono resize-none`} rows={3} value={s.output} onChange={e => updS(i, 'output', e.target.value)} placeholder="Expected output..." />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">Explanation</label>
                  <textarea className={`${inp} resize-none`} rows={2} value={s.explanation} onChange={e => updS(i, 'explanation', e.target.value)} placeholder="Explain this sample..." />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* §5.5 Method Signature Settings */}
        <div className={sec}>
          <div className="flex items-center justify-between">
            <h3 className="text-foreground font-semibold text-sm flex items-center gap-2">Method Signature Definition</h3>
            <button
              onClick={() => {
                const generated = generateStarterCode(data.className, data.methodName, data.returnType, data.parameters)
                upd('starterCode', generated)
              }}
              type="button"
              className="px-3 py-1.5 rounded-lg border border-border bg-muted/20 text-foreground text-xs hover:bg-muted font-medium transition-all"
            >
              Generate Starter Code
            </button>
          </div>
          <div className="grid grid-cols-3 gap-4 bg-muted/50 p-4 rounded-xl mt-3 border border-border/50">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Class Name</label>
              <input
                type="text"
                className={inp}
                value={data.className || ''}
                onChange={e => upd('className', e.target.value)}
                placeholder="Solution"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Method Name</label>
              <input
                type="text"
                className={inp}
                value={data.methodName || ''}
                onChange={e => upd('methodName', e.target.value)}
                placeholder="solve"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Return Type</label>
              <input
                type="text"
                className={inp}
                value={data.returnType || ''}
                onChange={e => upd('returnType', e.target.value)}
                placeholder="int[]"
              />
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wide">Method Parameters</label>
              <button
                type="button"
                onClick={() => {
                  upd('parameters', [...(data.parameters || []), { name: '', type: 'int[]' }])
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all"
              >
                <Plus className="w-3 h-3" /> Add Parameter
              </button>
            </div>
            <div className="space-y-2">
              {data.parameters?.map((p, i) => (
                <div key={i} className="flex items-center gap-2 bg-muted/30 border border-border p-2 rounded-lg">
                  <div className="flex-1">
                    <input
                      type="text"
                      className={`${inp} text-xs py-1.5`}
                      value={p.name}
                      onChange={e => {
                        const newParams = [...(data.parameters || [])]
                        newParams[i] = { ...newParams[i], name: e.target.value }
                        upd('parameters', newParams)
                      }}
                      placeholder="Param Name (e.g. nums)"
                    />
                  </div>
                  <div className="flex-1">
                    <input
                      type="text"
                      className={`${inp} text-xs py-1.5`}
                      value={p.type}
                      onChange={e => {
                        const newParams = [...(data.parameters || [])]
                        newParams[i] = { ...newParams[i], type: e.target.value }
                        upd('parameters', newParams)
                      }}
                      placeholder="Param Type (e.g. int[])"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      upd('parameters', (data.parameters || []).filter((_, idx) => idx !== i))
                    }}
                    className="p-1 rounded text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {(!data.parameters || data.parameters.length === 0) && (
                <div className="text-center py-4 border border-dashed border-border rounded-lg text-xs text-muted-foreground">
                  No parameters defined. Method will be called with no arguments.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* §6 Starter Code */}
        <div className={sec}>
          <h3 className="text-foreground font-semibold text-sm flex items-center gap-2">{num(6)} Starter Code (Java Only)</h3>
          <div className="rounded-xl overflow-hidden" style={{ background: '#0d1117' }}>
            <div className="px-4 py-2 border-b flex items-center gap-2" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
              <span className="text-xs font-mono" style={{ color: '#818cf8' }}>Java</span>
            </div>
            <textarea
              className="w-full bg-transparent p-4 resize-none focus:outline-none leading-relaxed"
              style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13, color: '#e2e8f0', height: 200 }}
              value={data.starterCode}
              onChange={e => upd('starterCode', e.target.value)}
              placeholder="class Solution {&#10;    public int[] solve(int[] nums, int target) {&#10;        // Write your code here&#10;        return new int[]{};&#10;    }&#10;}"
              spellCheck={false}
            />
          </div>
        </div>

        {/* §7 Hidden Test Cases */}
        <div className={sec}>
          <div className="flex items-center justify-between">
            <h3 className="text-foreground font-semibold text-sm flex items-center gap-2">{num(7)} Hidden Test Cases</h3>
            <button onClick={addHidden} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all">
              <Plus className="w-3.5 h-3.5" /> Add Test Case
            </button>
          </div>
          <div className="space-y-2">
            <div className="grid grid-cols-12 gap-2 px-1 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              <div className="col-span-3">Input</div><div className="col-span-3">Expected Output</div>
              <div className="col-span-2">Weight</div><div className="col-span-3">Type</div><div className="col-span-1" />
            </div>
            {data.hiddenCases.map((h, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 items-start bg-muted p-3 rounded-lg">
                <div className="col-span-3"><textarea className={`${inp} font-mono resize-none text-xs`} rows={2} value={h.input} onChange={e => updH(i, 'input', e.target.value)} placeholder="Input..." /></div>
                <div className="col-span-3"><textarea className={`${inp} font-mono resize-none text-xs`} rows={2} value={h.output} onChange={e => updH(i, 'output', e.target.value)} placeholder="Output..." /></div>
                <div className="col-span-2"><input type="number" className={inp} value={h.weight} onChange={e => updH(i, 'weight', Number(e.target.value))} min={1} max={100} /></div>
                <div className="col-span-3">
                  <select className={inp} value={h.caseType} onChange={e => updH(i, 'caseType', e.target.value)}>
                    {TEST_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="col-span-1 flex justify-center pt-2">
                  <button onClick={() => delH(i)} disabled={data.hiddenCases.length === 1}
                    className="p-1.5 rounded text-muted-foreground hover:text-destructive transition-colors disabled:opacity-30">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* §8 Judge Configuration */}
        <div className={sec}>
          <h3 className="text-foreground font-semibold text-sm flex items-center gap-2">{num(8)} Judge Configuration</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className={lbl}>Active Language</label>
              <div className="flex flex-wrap gap-2">
                <span className="px-4 py-2 rounded-lg text-xs font-semibold bg-primary text-primary-foreground border border-primary">
                  Java Only
                </span>
              </div>
            </div>
            <div className="space-y-3">
              {([
                { label: 'Time Limit (s)', field: 'timeLimit' as const, step: 1, min: 1, max: 30 },
                { label: 'Memory Limit (MB)', field: 'memoryLimit' as const, step: 32, min: 16, max: 1024 },
                { label: 'Max Output (KB)', field: 'maxOutputSize' as const, step: 8, min: 1, max: 512 },
              ]).map(({ label, field, step, min, max }) => (
                <div key={field} className="flex items-center justify-between">
                  <label className="text-xs text-muted-foreground">{label}</label>
                  <div className="flex items-center gap-2">
                    <button onClick={() => upd(field, Math.max(min, data[field] - step))}
                      className="w-7 h-7 rounded-lg bg-muted border border-border text-foreground text-sm hover:bg-muted/80 transition-all">−</button>
                    <span className="w-10 text-center text-sm font-bold text-foreground">{data[field]}</span>
                    <button onClick={() => upd(field, Math.min(max, data[field] + step))}
                      className="w-7 h-7 rounded-lg bg-muted border border-border text-foreground text-sm hover:bg-muted/80 transition-all">+</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="sm:col-span-2 space-y-3 border-t border-border pt-4">
              <label className={lbl}>Comparison Settings</label>
              {([
                { label: 'Ignore Trailing Spaces', field: 'ignoreTrailingSpaces' as const },
                { label: 'Ignore Empty Lines', field: 'ignoreEmptyLines' as const },
                { label: 'Case Sensitive Comparison', field: 'caseSensitive' as const },
              ]).map(({ label, field }) => (
                <div key={field} className="flex items-center justify-between py-1.5">
                  <span className="text-sm text-foreground">{label}</span>
                  <Toggle value={data[field]} onChange={() => upd(field, !data[field])} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* §9 Preview & Publishing */}
        <div className={sec}>
          <h3 className="text-foreground font-semibold text-sm flex items-center gap-2">{num(9)} Preview & Publishing</h3>
          {/* Live preview */}
          <div className="rounded-xl border border-border overflow-hidden">
            <div className="px-4 py-2.5 border-b border-border bg-muted flex items-center gap-2">
              <Eye className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-semibold text-foreground">Student View Preview</span>
            </div>
            <div className="p-5 bg-card space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-foreground font-bold">{data.title || 'Untitled Problem'}</h2>
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${data.difficulty === 'Easy' ? 'text-green-600 bg-green-500/10 border-green-500/20' : data.difficulty === 'Medium' ? 'text-amber-600 bg-amber-500/10 border-amber-500/20' : 'text-red-600 bg-red-500/10 border-red-500/20'}`}>{data.difficulty}</span>
                {data.topics.slice(0, 4).map(t => <span key={t} className="text-xs bg-accent text-accent-foreground px-2 py-0.5 rounded-lg">{t}</span>)}
              </div>
              <div className="text-sm text-muted-foreground leading-relaxed font-sans"
                dangerouslySetInnerHTML={{ __html: data.statement ? renderMd(data.statement) : '<em>Problem statement will appear here…</em>' }}
              />
              {data.constraints.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-foreground mb-1.5">Constraints</p>
                  <div className="space-y-1">
                    {data.constraints.map((c, i) => (
                      <p key={i} className="text-xs font-mono text-muted-foreground">• {c.min} ≤ {c.variable || '?'} ≤ {c.max}</p>
                    ))}
                  </div>
                </div>
              )}
              {data.samples[0]?.input && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-foreground">Sample Input</p>
                  <pre className="bg-muted rounded-lg p-3 text-xs font-mono text-foreground whitespace-pre-wrap">{data.samples[0].input}</pre>
                  <p className="text-xs font-semibold text-foreground">Sample Output</p>
                  <pre className="bg-muted rounded-lg p-3 text-xs font-mono text-foreground whitespace-pre-wrap">{data.samples[0].output}</pre>
                  {data.samples[0].explanation && <p className="text-xs text-muted-foreground">{data.samples[0].explanation}</p>}
                </div>
              )}
            </div>
          </div>
          {/* Action buttons */}
          <div className="flex items-center gap-3">
            <button onClick={() => handleSaveOrPublish(false)} disabled={loading}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-muted border border-border text-sm text-foreground hover:bg-muted/80 transition-all disabled:opacity-50">
              <Save className="w-4 h-4" /> Save Draft
            </button>
            <button onClick={() => handleSaveOrPublish(true)} disabled={loading}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all disabled:opacity-50">
              <Send className="w-4 h-4" /> Publish
            </button>
            <button onClick={onClose} disabled={loading}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-border text-muted-foreground text-sm hover:bg-destructive/10 hover:text-destructive transition-all ml-auto">
              <X className="w-4 h-4" /> Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
