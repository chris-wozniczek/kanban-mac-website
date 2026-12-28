import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Archive,
  ArrowDown,
  ArrowUp,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  LayoutGrid,
  Minus,
  Moon,
  PanelLeft,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Share,
  Sparkles,
  Sun,
  Tag,
  Terminal,
  Trash2,
  X,
} from 'lucide-react'
import {
  COLUMNS,
  formatDueLabel,
  generateProjectPrefix,
  serializeBoardToJson,
  serializeBoardToMarkdown,
  type KanbanColumnId,
  type Project,
  type TaskItem,
  type TaskPriority,
} from '../data/boardData'

interface InteractiveMacAppProps {
  projects: Project[]
  activeProjectId: string
  tasks: TaskItem[]
  onSelectProject: (id: string) => void
  onCreateProject: (name: string) => void
  onAddTask: (task: Omit<TaskItem, 'id' | 'issueKey'>) => TaskItem
  onUpdateTask: (task: TaskItem) => void
  onDeleteTask: (id: string) => void
  onMoveTask: (taskId: string, toColumn: KanbanColumnId, targetTaskId?: string) => void
  onArchiveDone: () => number
  onRestoreTask: (taskId: string) => void
  onClearArchive: () => void
}

function renderSimpleMarkdown(md: string, dark: boolean) {
  const lines = md.split('\n')
  return lines.map((line, i) => {
    const trimmed = line.trim()
    if (!trimmed) return <div key={i} className="h-2" />
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      return (
        <div key={i} className="flex items-start gap-2 type-sm">
          <span className={dark ? 'text-[#8e96a4]' : 'text-[#6b7280]'}>•</span>
          <span>{trimmed.slice(2)}</span>
        </div>
      )
    }
    if (trimmed.startsWith('## ')) {
      return (
        <p key={i} className="font-semibold type-sm mt-1">
          {trimmed.slice(3)}
        </p>
      )
    }
    return (
      <p key={i} className="type-sm leading-relaxed">
        {trimmed}
      </p>
    )
  })
}

export function InteractiveMacApp({
  projects,
  activeProjectId,
  tasks,
  onSelectProject,
  onCreateProject,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onMoveTask,
  onArchiveDone,
  onRestoreTask,
  onClearArchive,
}: InteractiveMacAppProps) {
  const [appearance, setAppearance] = useState<'light' | 'dark'>('light')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all')
  const [tagFilter, setTagFilter] = useState<string>('all')
  const [tagMenuOpen, setTagMenuOpen] = useState(false)
  const [exportMenuOpen, setExportMenuOpen] = useState(false)
  const [exportFeedback, setExportFeedback] = useState<string | null>(null)

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>('t-5')
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null)
  const [editorTab, setEditorTab] = useState<'write' | 'preview'>('write')
  const [newLabelInput, setNewLabelInput] = useState('')

  const [archiveOpen, setArchiveOpen] = useState(false)
  const [quickCaptureOpen, setQuickCaptureOpen] = useState(false)
  const [qcTitle, setQcTitle] = useState('')
  const [qcNotes, setQcNotes] = useState('')
  const [qcPriority, setQcPriority] = useState<TaskPriority>('medium')
  const [qcTags, setQcTags] = useState('')
  const [qcDuePreset, setQcDuePreset] = useState<'none' | 'today' | 'tomorrow' | '+3d'>('none')
  const [qcFeedback, setQcFeedback] = useState<string | null>(null)

  const [inlineAddCol, setInlineAddCol] = useState<KanbanColumnId | null>(null)
  const [inlineAddTitle, setInlineAddTitle] = useState('')

  const [creatingProject, setCreatingProject] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')

  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dragOverCol, setDragOverCol] = useState<KanbanColumnId | null>(null)

  const searchRef = useRef<HTMLInputElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)

  const dark = appearance === 'dark'
  const activeProject = projects.find((p) => p.id === activeProjectId) ?? projects[0]

  const projectTasks = useMemo(
    () => tasks.filter((t) => t.projectId === activeProject.id && !t.archived),
    [tasks, activeProject.id],
  )

  const archivedTasks = useMemo(
    () => tasks.filter((t) => t.projectId === activeProject.id && t.archived),
    [tasks, activeProject.id],
  )

  const allTags = useMemo(() => {
    const set = new Set<string>()
    for (const t of projectTasks) {
      for (const tag of t.tags) set.add(tag)
    }
    return Array.from(set).sort()
  }, [projectTasks])

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return projectTasks.filter((t) => {
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false
      if (tagFilter !== 'all' && !t.tags.includes(tagFilter)) return false
      if (!q) return true
      return (
        t.title.toLowerCase().includes(q) ||
        t.notes.toLowerCase().includes(q) ||
        t.issueKey.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
      )
    })
  }, [projectTasks, priorityFilter, tagFilter, searchQuery])

  const totalOpenTasks = useMemo(
    () => tasks.filter((t) => !t.archived && t.column !== 'done').length,
    [tasks],
  )

  const activeCount = projectTasks.filter((t) => t.column !== 'done').length
  const doneCount = projectTasks.filter((t) => t.column === 'done').length

  // Keyboard shortcuts scoped when the user interacts inside or focuses the board
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const insideStage = stageRef.current?.contains(target)
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable

      if (e.key === 'Escape') {
        if (editingTask) {
          setEditingTask(null)
          return
        }
        if (archiveOpen) {
          setArchiveOpen(false)
          return
        }
        if (quickCaptureOpen) {
          setQuickCaptureOpen(false)
          return
        }
        if (insideStage) {
          setSelectedTaskId(null)
          setInlineAddCol(null)
        }
        return
      }

      if (!insideStage) return

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault()
        searchRef.current?.focus()
        return
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault()
        setQuickCaptureOpen(true)
        return
      }

      if (isInput) return

      if (selectedTaskId) {
        const current = projectTasks.find((t) => t.id === selectedTaskId)
        if (!current) return

        if ((e.metaKey || e.ctrlKey) && ['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault()
          const idx = Number(e.key) - 1
          onMoveTask(selectedTaskId, COLUMNS[idx].id)
          return
        }

        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'e') {
          e.preventDefault()
          setEditingTask(current)
          setEditorTab('write')
          return
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [archiveOpen, editingTask, onMoveTask, projectTasks, quickCaptureOpen, selectedTaskId])

  const handleQuickCaptureSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!qcTitle.trim()) return
    const parsedTags = qcTags
      .split(/[\s,]+/)
      .map((t) => t.replace(/^#/, '').trim().toLowerCase())
      .filter(Boolean)

    let dueDate: string | null = null
    let dueState: TaskItem['dueState'] = null
    if (qcDuePreset === 'today') {
      dueDate = '2026-12-28'
      dueState = 'today'
    } else if (qcDuePreset === 'tomorrow') {
      dueDate = '2026-12-29'
      dueState = 'upcoming'
    } else if (qcDuePreset === '+3d') {
      dueDate = '2026-12-31'
      dueState = 'upcoming'
    }

    const created = onAddTask({
      projectId: activeProject.id,
      title: qcTitle.trim(),
      notes: qcNotes.trim(),
      column: 'backlog',
      priority: qcPriority,
      tags: parsedTags,
      dueDate,
      dueState,
    })

    setQcFeedback(`Added "${created.title}" to Backlog`)
    setQcTitle('')
    setQcNotes('')
    setQcTags('')
    setQcDuePreset('none')
    setSelectedTaskId(created.id)
    window.setTimeout(() => setQcFeedback(null), 3200)
  }

  const handleInlineAdd = (colId: KanbanColumnId) => {
    if (!inlineAddTitle.trim()) {
      setInlineAddCol(null)
      return
    }
    const created = onAddTask({
      projectId: activeProject.id,
      title: inlineAddTitle.trim(),
      notes: '',
      column: colId,
      priority: 'medium',
      tags: [],
      dueDate: null,
      dueState: null,
    })
    setSelectedTaskId(created.id)
    setInlineAddTitle('')
    setInlineAddCol(null)
  }

  const handleCreateProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newProjectName.trim()) {
      setCreatingProject(false)
      return
    }
    onCreateProject(newProjectName.trim())
    setNewProjectName('')
    setCreatingProject(false)
  }

  const handleCopyExport = async (format: 'json' | 'markdown') => {
    const content =
      format === 'json'
        ? serializeBoardToJson(activeProject, tasks)
        : serializeBoardToMarkdown(activeProject, tasks)
    try {
      await navigator.clipboard.writeText(content)
      setExportFeedback(format === 'json' ? 'Copied JSON' : 'Copied Markdown')
      window.setTimeout(() => setExportFeedback(null), 2200)
    } catch {
      setExportFeedback('See export below')
      window.setTimeout(() => setExportFeedback(null), 2200)
    }
    setExportMenuOpen(false)
  }

  const stepColumn = (task: TaskItem, delta: -1 | 1) => {
    const idx = COLUMNS.findIndex((c) => c.id === task.column)
    const nextIdx = idx + delta
    if (nextIdx >= 0 && nextIdx < COLUMNS.length) {
      onMoveTask(task.id, COLUMNS[nextIdx].id)
    }
  }

  const ProjectIcon = ({ icon }: { icon: Project['icon'] }) => {
    if (icon === 'sparkles') return <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
    if (icon === 'terminal') return <Terminal className="h-3.5 w-3.5" strokeWidth={1.75} />
    return <Globe className="h-3.5 w-3.5" strokeWidth={1.75} />
  }

  const PriorityGlyph = ({ priority }: { priority: TaskPriority }) => {
    if (priority === 'high') {
      return (
        <span
          title="High priority"
          className={`inline-flex h-5 w-5 items-center justify-center rounded-full ${
            dark ? 'bg-[#3d2326] text-[#f08383]' : 'bg-[#fdecec] text-[#c54646]'
          }`}
        >
          <ArrowUp className="h-3 w-3" strokeWidth={2} />
        </span>
      )
    }
    if (priority === 'medium') {
      return (
        <span
          title="Medium priority"
          className={`inline-flex h-5 w-5 items-center justify-center rounded-full ${
            dark ? 'bg-[#362f20] text-[#d9a84e]' : 'bg-[#f8f1df] text-[#a57622]'
          }`}
        >
          <Minus className="h-3 w-3" strokeWidth={2} />
        </span>
      )
    }
    return (
      <span
        title="Low priority"
        className={`inline-flex h-5 w-5 items-center justify-center rounded-full ${
          dark ? 'bg-[#2a2e36] text-[#9aa2b1]' : 'bg-[#eff1f4] text-[#667085]'
        }`}
      >
        <ArrowDown className="h-3 w-3" strokeWidth={2} />
      </span>
    )
  }

  return (
    <div ref={stageRef} className="relative mx-auto w-full max-w-[1180px]" tabIndex={-1}>
      {/* Interactive macOS Menu Bar Strip above window */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="type-sm text-[#525866]">
          Interactive board preview. Drag cards across columns, edit notes, or open Quick Capture.
        </p>

        <div className="flex items-center gap-2.5">
          {/* Quick Capture Menu-Bar Trigger */}
          <button
            type="button"
            onClick={() => setQuickCaptureOpen((prev) => !prev)}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-1.5 type-sm font-medium transition-[background-color,border-color,color] duration-150 ${
              quickCaptureOpen
                ? 'border-[#1d2129] bg-[#1d2129] text-white'
                : 'border-[rgba(17,19,24,0.12)] bg-white text-[#111318] hover:border-[rgba(17,19,24,0.24)]'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span className="hidden sm:inline">Menu-bar Quick Capture</span>
            <span className="sm:hidden">Quick Capture</span>
          </button>

          {/* Connected Segmented Light / Dark Appearance Switch */}
          <div
            role="radiogroup"
            aria-label="macOS appearance"
            className="inline-flex rounded-lg border border-[rgba(17,19,24,0.12)] bg-[#e9ecef] p-0.5"
          >
            <button
              type="button"
              role="radio"
              aria-checked={!dark}
              onClick={() => setAppearance('light')}
              className={`inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 type-sm font-medium transition-[background-color,color,box-shadow] duration-150 ${
                !dark
                  ? 'bg-white text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.1)]'
                  : 'text-[#525866] hover:text-[#111318]'
              }`}
            >
              <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Light</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={dark}
              onClick={() => setAppearance('dark')}
              className={`inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 type-sm font-medium transition-[background-color,color,box-shadow] duration-150 ${
                dark
                  ? 'bg-[#1d2129] text-white shadow-[0_1px_2px_rgba(0,0,0,0.25)]'
                  : 'text-[#525866] hover:text-[#111318]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Dark</span>
            </button>
          </div>
        </div>
      </div>

      {/* Menu-Bar Quick Capture Popover */}
      {quickCaptureOpen && (
        <div
          className={`animate-popover absolute right-0 top-12 z-40 w-[340px] max-w-[calc(100vw-2.5rem)] rounded-2xl border p-4 ${
            dark
              ? 'border-white/12 bg-[#1c2026]/96 text-[#f2f4f7] shadow-[0_24px_48px_rgba(0,0,0,0.55)] backdrop-blur-xl'
              : 'border-[rgba(17,19,24,0.12)] bg-white/96 text-[#111318] shadow-[0_24px_48px_rgba(17,19,24,0.18)] backdrop-blur-xl'
          }`}
        >
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold type-sm">
              <LayoutGrid className="h-4 w-4" strokeWidth={1.75} />
              <span>Quick Capture</span>
            </div>
            <button
              type="button"
              onClick={() => setQuickCaptureOpen(false)}
              aria-label="Close Quick Capture"
              className={`rounded-md p-1 transition-[background-color] duration-150 ${
                dark ? 'text-[#9ba3af] hover:bg-white/10' : 'text-[#525866] hover:bg-black/5'
              }`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div
            className={`mb-2.5 flex items-center justify-between type-sm ${
              dark ? 'text-[#9ba3af]' : 'text-[#525866]'
            }`}
          >
            <span>Into {activeProject.name}</span>
            <span className="font-mono text-[0.8125rem]">→ Backlog</span>
          </div>

          <form onSubmit={handleQuickCaptureSubmit} className="space-y-2.5">
            <input
              type="text"
              value={qcTitle}
              onChange={(e) => setQcTitle(e.target.value)}
              placeholder="Capture a task..."
              autoFocus
              className={`w-full rounded-lg border px-3 py-2 type-sm outline-none transition-[border-color] duration-150 ${
                dark
                  ? 'border-white/12 bg-[#14171c] text-white placeholder:text-[#7c8492] focus:border-white/35'
                  : 'border-[rgba(17,19,24,0.14)] bg-[#f7f8fa] text-[#111318] placeholder:text-[#7a8291] focus:border-[#3b495e]'
              }`}
            />
            <input
              type="text"
              value={qcNotes}
              onChange={(e) => setQcNotes(e.target.value)}
              placeholder="Optional note (Markdown)..."
              className={`w-full rounded-lg border px-3 py-1.5 type-sm outline-none transition-[border-color] duration-150 ${
                dark
                  ? 'border-white/10 bg-[#14171c] text-white placeholder:text-[#7c8492] focus:border-white/30'
                  : 'border-[rgba(17,19,24,0.12)] bg-[#f7f8fa] text-[#111318] placeholder:text-[#7a8291] focus:border-[#3b495e]'
              }`}
            />

            <div className="flex items-center gap-2">
              <div
                className={`inline-flex rounded-lg p-0.5 ${
                  dark ? 'bg-[#14171c]' : 'bg-[#eceef2]'
                }`}
              >
                {(['low', 'medium', 'high'] as TaskPriority[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setQcPriority(p)}
                    className={`rounded-md px-2 py-1 text-[0.8125rem] font-medium capitalize transition-[background-color,color] duration-150 ${
                      qcPriority === p
                        ? dark
                          ? 'bg-[#2c313a] text-white'
                          : 'bg-white text-[#111318] shadow-xs'
                        : dark
                          ? 'text-[#8e96a4]'
                          : 'text-[#525866]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={qcTags}
                onChange={(e) => setQcTags(e.target.value)}
                placeholder="#tags"
                className={`min-w-0 flex-1 rounded-lg border px-2.5 py-1 text-[0.8125rem] outline-none ${
                  dark
                    ? 'border-white/10 bg-[#14171c] text-white placeholder:text-[#7c8492]'
                    : 'border-[rgba(17,19,24,0.12)] bg-[#f7f8fa] text-[#111318] placeholder:text-[#7a8291]'
                }`}
              />
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <div className="flex items-center gap-1">
                {(
                  [
                    ['none', 'No date'],
                    ['today', 'Today'],
                    ['tomorrow', 'Tomorrow'],
                    ['+3d', '+3d'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setQcDuePreset(key)}
                    className={`rounded-md px-2 py-1 text-[0.8125rem] transition-[background-color,color] duration-150 ${
                      qcDuePreset === key
                        ? dark
                          ? 'bg-white/14 text-white font-medium'
                          : 'bg-[#e4e7ec] text-[#111318] font-medium'
                        : dark
                          ? 'text-[#8e96a4] hover:text-white'
                          : 'text-[#525866] hover:text-[#111318]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className={`rounded-lg px-3 py-1 text-[0.8125rem] font-semibold transition-[opacity] duration-150 ${
                  dark ? 'bg-white text-[#111318]' : 'bg-[#1d2129] text-white'
                } ${!qcTitle.trim() ? 'opacity-50' : 'hover:opacity-90'}`}
              >
                Add
              </button>
            </div>

            {qcFeedback && (
              <div className="flex items-center gap-1.5 pt-1 text-[0.8125rem] text-[#4c8c64]">
                <Check className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{qcFeedback}</span>
              </div>
            )}
          </form>

          {/* Live 4-column counts */}
          <div
            className={`mt-3.5 grid grid-cols-4 gap-1 border-t pt-3 text-center ${
              dark ? 'border-white/10' : 'border-[rgba(17,19,24,0.08)]'
            }`}
          >
            {COLUMNS.map((col) => {
              const count = projectTasks.filter((t) => t.column === col.id).length
              return (
                <div key={col.id}>
                  <div className="font-semibold tabular-nums type-sm">{count}</div>
                  <div
                    className={`text-[0.75rem] ${
                      dark ? 'text-[#8e96a4]' : 'text-[#525866]'
                    }`}
                  >
                    {col.label}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Authentic macOS 14+ Window */}
      <div
        className={`relative overflow-hidden rounded-[18px] transition-[background-color,color,box-shadow] duration-200 ${
          dark
            ? 'bg-[#181a1f] text-[#f2f4f7] macos-window-shadow-dark'
            : 'bg-[#f6f7f9] text-[#111318] macos-window-shadow-light'
        }`}
      >
        <div className="flex min-h-[590px] flex-col lg:flex-row">
          {/* NavigationSplitView Sidebar */}
          {sidebarOpen && (
            <aside
              className={`flex w-full shrink-0 flex-col justify-between border-b p-3.5 lg:w-[228px] lg:border-b-0 lg:border-r ${
                dark
                  ? 'border-white/8 bg-[#1e2127]'
                  : 'border-[rgba(17,19,24,0.08)] bg-[#eef0f3]'
              }`}
            >
              <div>
                {/* Window traffic lights + sidebar toggle */}
                <div className="mb-5 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2" aria-hidden="true">
                    <span className="h-3 w-3 rounded-full bg-[#ff5f57] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
                    <span className="h-3 w-3 rounded-full bg-[#febc2e] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
                    <span className="h-3 w-3 rounded-full bg-[#28c840] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Collapse projects sidebar"
                    className={`rounded-md p-1 transition-[background-color] duration-150 ${
                      dark ? 'text-[#9ba3af] hover:bg-white/8' : 'text-[#525866] hover:bg-black/5'
                    }`}
                  >
                    <PanelLeft className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                </div>

                {/* Projects heading */}
                <div className="mb-2 flex items-center justify-between px-1.5">
                  <span
                    className={`text-[0.8125rem] font-semibold tracking-[0.02em] ${
                      dark ? 'text-[#9ba3af]' : 'text-[#525866]'
                    }`}
                  >
                    Projects
                  </span>
                  <button
                    type="button"
                    onClick={() => setCreatingProject(true)}
                    aria-label="Create project"
                    className={`rounded-md p-1 transition-[background-color] duration-150 ${
                      dark ? 'text-[#9ba3af] hover:bg-white/10' : 'text-[#525866] hover:bg-black/5'
                    }`}
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                </div>

                {/* Project List */}
                <div className="space-y-1">
                  {projects.map((proj) => {
                    const isActive = proj.id === activeProject.id
                    const count = tasks.filter(
                      (t) => t.projectId === proj.id && !t.archived && t.column !== 'done',
                    ).length
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => {
                          onSelectProject(proj.id)
                          setTagFilter('all')
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left type-sm transition-[background-color,color] duration-150 ${
                          isActive
                            ? dark
                              ? 'bg-white/11 font-medium text-white'
                              : 'bg-white font-medium text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.06)]'
                            : dark
                              ? 'text-[#b4bcc8] hover:bg-white/6'
                              : 'text-[#525866] hover:bg-black/4'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${
                              dark ? 'bg-white/8 text-[#c9d0dc]' : 'bg-[#e6e9ee] text-[#3d4451]'
                            }`}
                          >
                            <ProjectIcon icon={proj.icon} />
                          </span>
                          <span className="truncate">{proj.name}</span>
                        </span>
                        <span
                          className={`ml-2 shrink-0 rounded-full px-1.5 py-0.5 text-[0.75rem] tabular-nums ${
                            dark ? 'bg-white/10 text-[#c9d0dc]' : 'bg-[#e5e8ed] text-[#475060]'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    )
                  })}

                  {creatingProject && (
                    <form onSubmit={handleCreateProjectSubmit} className="pt-1">
                      <input
                        type="text"
                        value={newProjectName}
                        onChange={(e) => setNewProjectName(e.target.value)}
                        onBlur={() => {
                          if (!newProjectName.trim()) setCreatingProject(false)
                        }}
                        placeholder="Project name..."
                        autoFocus
                        className={`w-full rounded-lg border px-2.5 py-1.5 type-sm outline-none ${
                          dark
                            ? 'border-white/20 bg-[#14171c] text-white'
                            : 'border-[#3b495e] bg-white text-[#111318]'
                        }`}
                      />
                    </form>
                  )}
                </div>
              </div>

              {/* Sidebar Footer Status */}
              <div
                className={`mt-6 border-t pt-3 ${
                  dark ? 'border-white/8 text-[#8e96a4]' : 'border-[rgba(17,19,24,0.08)] text-[#525866]'
                }`}
              >
                <div className="mb-1.5 flex items-center gap-1.5 text-[0.8125rem] tabular-nums">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#64748b]" />
                  <span>{totalOpenTasks} open tasks</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[0.75rem] opacity-85">
                  <span>⌘N Add</span>
                  <span>⌘F Filter</span>
                  <span>⌘1-4 Move</span>
                </div>
              </div>
            </aside>
          )}

          {/* Main Workspace Canvas */}
          <div className="flex min-w-0 flex-1 flex-col">
            {/* Project Toolbar */}
            <div
              className={`flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-5 ${
                dark ? 'border-white/8 bg-[#1a1d23]' : 'border-[rgba(17,19,24,0.07)] bg-[#f4f5f7]'
              }`}
            >
              <div className="flex items-center gap-3">
                {!sidebarOpen && (
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(true)}
                    aria-label="Expand projects sidebar"
                    className={`rounded-md p-1.5 transition-[background-color] duration-150 ${
                      dark ? 'text-[#9ba3af] hover:bg-white/10' : 'text-[#525866] hover:bg-black/5'
                    }`}
                  >
                    <PanelLeft className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                )}
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                    dark
                      ? 'border-white/10 bg-white/6 text-[#d5dbe6]'
                      : 'border-[rgba(17,19,24,0.08)] bg-white text-[#3d4451]'
                  }`}
                >
                  <ProjectIcon icon={activeProject.icon} />
                </div>
                <div>
                  <div className="font-semibold leading-tight tracking-[-0.015em] type-body">
                    {activeProject.name}
                  </div>
                  <div
                    className={`text-[0.8125rem] tabular-nums ${
                      dark ? 'text-[#8e96a4]' : 'text-[#525866]'
                    }`}
                  >
                    {activeCount} active · {doneCount} done
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Archive Drawer Trigger */}
                <button
                  type="button"
                  onClick={() => setArchiveOpen(true)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[0.8125rem] font-medium transition-[background-color] duration-150 ${
                    dark
                      ? 'border-white/10 bg-[#23272f] text-[#dce1ea] hover:bg-[#2a2f39]'
                      : 'border-[rgba(17,19,24,0.1)] bg-white text-[#111318] hover:bg-[#f1f3f6]'
                  }`}
                >
                  <Archive className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>Archive{archivedTasks.length > 0 ? ` (${archivedTasks.length})` : ''}</span>
                </button>

                {/* Export Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setExportMenuOpen((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[0.8125rem] font-medium transition-[background-color] duration-150 ${
                      dark
                        ? 'border-white/10 bg-[#23272f] text-[#dce1ea] hover:bg-[#2a2f39]'
                        : 'border-[rgba(17,19,24,0.1)] bg-white text-[#111318] hover:bg-[#f1f3f6]'
                    }`}
                  >
                    <Share className="h-3.5 w-3.5" strokeWidth={1.7} />
                    <span>{exportFeedback ?? 'Export'}</span>
                    <ChevronDown className="h-3 w-3 opacity-70" />
                  </button>
                  {exportMenuOpen && (
                    <div
                      className={`animate-popover absolute right-0 top-10 z-30 w-44 rounded-xl border p-1 ${
                        dark
                          ? 'border-white/12 bg-[#23272f] text-[#f2f4f7] shadow-xl'
                          : 'border-[rgba(17,19,24,0.1)] bg-white text-[#111318] shadow-lg'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleCopyExport('json')}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[0.8125rem] ${
                          dark ? 'hover:bg-white/8' : 'hover:bg-[#f2f4f7]'
                        }`}
                      >
                        <span>Copy JSON</span>
                        <span className="font-mono text-[0.75rem] opacity-60">.json</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyExport('markdown')}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[0.8125rem] ${
                          dark ? 'hover:bg-white/8' : 'hover:bg-[#f2f4f7]'
                        }`}
                      >
                        <span>Copy Markdown</span>
                        <span className="font-mono text-[0.75rem] opacity-60">.md</span>
                      </button>
                      <a
                        href="#portability"
                        onClick={() => setExportMenuOpen(false)}
                        className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-[0.8125rem] no-underline ${
                          dark ? 'text-[#c9d0dc] hover:bg-white/8' : 'text-[#525866] hover:bg-[#f2f4f7]'
                        }`}
                      >
                        Inspect live output
                      </a>
                    </div>
                  )}
                </div>

                {/* New Task Button */}
                <button
                  type="button"
                  onClick={() => setQuickCaptureOpen(true)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[0.8125rem] font-semibold transition-[opacity] duration-150 ${
                    dark
                      ? 'bg-[#f2f4f7] text-[#111318] hover:opacity-90'
                      : 'bg-[#1d2129] text-white hover:opacity-92'
                  }`}
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>New Task</span>
                </button>
              </div>
            </div>

            {/* Filter Bar */}
            <div
              className={`flex flex-wrap items-center gap-2.5 border-b px-4 py-2.5 sm:px-5 ${
                dark ? 'border-white/8 bg-[#181b21]' : 'border-[rgba(17,19,24,0.07)] bg-[#f4f5f7]'
              }`}
            >
              {/* Search input */}
              <div className="relative min-w-[200px] flex-1">
                <Search
                  className={`pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${
                    dark ? 'text-[#7c8492]' : 'text-[#6b7280]'
                  }`}
                />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks, notes, or keys (e.g. PWV-4)..."
                  className={`w-full rounded-lg border py-1.5 pl-8 pr-10 text-[0.8125rem] outline-none transition-[border-color] duration-150 ${
                    dark
                      ? 'border-white/10 bg-[#21252d] text-white placeholder:text-[#7c8492] focus:border-white/25'
                      : 'border-[rgba(17,19,24,0.1)] bg-white text-[#111318] placeholder:text-[#7a8291] focus:border-[#3b495e]'
                  }`}
                />
                <span
                  className={`pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 font-mono text-[0.75rem] ${
                    dark ? 'bg-white/8 text-[#9ba3af]' : 'bg-[#eff1f4] text-[#525866]'
                  }`}
                >
                  ⌘F
                </span>
              </div>

              {/* Priority Segmented Filter */}
              <div
                role="radiogroup"
                aria-label="Filter by priority"
                className={`inline-flex items-center rounded-lg border p-0.5 ${
                  dark
                    ? 'border-white/10 bg-[#21252d]'
                    : 'border-[rgba(17,19,24,0.1)] bg-[#eaedf1]'
                }`}
              >
                {(
                  [
                    ['all', 'All', null],
                    ['high', 'High', '#d15a5a'],
                    ['medium', 'Medium', '#c5922d'],
                    ['low', 'Low', '#7a8394'],
                  ] as const
                ).map(([val, label, dot]) => (
                  <button
                    key={val}
                    type="button"
                    role="radio"
                    aria-checked={priorityFilter === val}
                    onClick={() => setPriorityFilter(val)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[0.8125rem] font-medium transition-[background-color,color] duration-150 ${
                      priorityFilter === val
                        ? dark
                          ? 'bg-[#323844] text-white'
                          : 'bg-white text-[#111318] shadow-xs'
                        : dark
                          ? 'text-[#9ba3af] hover:text-white'
                          : 'text-[#525866] hover:text-[#111318]'
                    }`}
                  >
                    {dot && (
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: dot }}
                        aria-hidden="true"
                      />
                    )}
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {/* Custom Tag Filter Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setTagMenuOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[0.8125rem] font-medium transition-[background-color] duration-150 ${
                    tagFilter !== 'all'
                      ? dark
                        ? 'border-white/25 bg-white/14 text-white'
                        : 'border-[#1d2129] bg-[#1d2129] text-white'
                      : dark
                        ? 'border-white/10 bg-[#21252d] text-[#dce1ea] hover:bg-[#2a2f39]'
                        : 'border-[rgba(17,19,24,0.1)] bg-white text-[#111318] hover:bg-[#f1f3f6]'
                  }`}
                >
                  <Tag className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span>{tagFilter === 'all' ? 'Tag' : `#${tagFilter}`}</span>
                  <ChevronDown className="h-3 w-3 opacity-70" />
                </button>
                {tagMenuOpen && (
                  <div
                    className={`animate-popover absolute right-0 top-10 z-30 max-h-56 w-40 overflow-y-auto rounded-xl border p-1 ${
                      dark
                        ? 'border-white/12 bg-[#23272f] text-[#f2f4f7] shadow-xl'
                        : 'border-[rgba(17,19,24,0.1)] bg-white text-[#111318] shadow-lg'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setTagFilter('all')
                        setTagMenuOpen(false)
                      }}
                      className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-[0.8125rem] ${
                        dark ? 'hover:bg-white/8' : 'hover:bg-[#f2f4f7]'
                      }`}
                    >
                      All tags
                    </button>
                    {allTags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          setTagFilter(tag)
                          setTagMenuOpen(false)
                        }}
                        className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-[0.8125rem] ${
                          dark ? 'hover:bg-white/8' : 'hover:bg-[#f2f4f7]'
                        }`}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 4-Column Kanban Board */}
            <div className="mac-scroll flex-1 overflow-x-auto p-4 sm:p-5">
              <div className="grid min-w-[840px] grid-cols-4 gap-3.5">
                {COLUMNS.map((col) => {
                  const colTasks = filteredTasks.filter((t) => t.column === col.id)
                  const isDragOver = dragOverCol === col.id
                  return (
                    <div
                      key={col.id}
                      onDragOver={(e) => {
                        e.preventDefault()
                        if (dragOverCol !== col.id) setDragOverCol(col.id)
                      }}
                      onDragLeave={() => {
                        if (dragOverCol === col.id) setDragOverCol(null)
                      }}
                      onDrop={(e) => {
                        e.preventDefault()
                        const dragged = e.dataTransfer.getData('text/plain') || draggingId
                        if (dragged) onMoveTask(dragged, col.id)
                        setDraggingId(null)
                        setDragOverCol(null)
                      }}
                      className={`flex min-h-[440px] flex-col overflow-hidden rounded-xl border transition-[background-color,border-color] duration-150 ${
                        isDragOver
                          ? dark
                            ? 'border-white/30 bg-[#232730]'
                            : 'border-[#3b495e]/45 bg-[#e8ecf2]'
                          : dark
                            ? 'border-white/8 bg-[#1e2127]'
                            : 'border-[rgba(17,19,24,0.08)] bg-[#eceef1]'
                      }`}
                    >
                      {/* Top Status Accent Bar */}
                      <div
                        className="h-[2.5px] w-full"
                        style={{ backgroundColor: dark ? col.barDark : col.barLight }}
                      />

                      {/* Column Header */}
                      <div className="flex items-center justify-between px-3 pt-2.5 pb-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[0.75rem] font-semibold tracking-[0.04em] ${
                              dark ? 'text-[#c2c8d4]' : 'text-[#475060]'
                            }`}
                          >
                            {col.headerLabel}
                          </span>
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[0.75rem] font-medium tabular-nums ${
                              dark ? 'bg-white/8 text-[#9ba3af]' : 'bg-black/6 text-[#525866]'
                            }`}
                          >
                            {colTasks.length}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          {col.id === 'done' && colTasks.length > 0 && (
                            <button
                              type="button"
                              onClick={() => onArchiveDone()}
                              title="Archive completed tasks"
                              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[0.75rem] font-medium transition-[background-color] duration-150 ${
                                dark
                                  ? 'border-white/10 bg-white/6 text-[#c9d0dc] hover:bg-white/12'
                                  : 'border-[rgba(17,19,24,0.1)] bg-white text-[#475060] hover:bg-[#f7f8fa]'
                              }`}
                            >
                              <Archive className="h-3 w-3" />
                              <span>Archive</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setInlineAddCol(col.id)
                              setInlineAddTitle('')
                            }}
                            aria-label={`Add card to ${col.label}`}
                            className={`rounded-md p-1 transition-[background-color] duration-150 ${
                              dark
                                ? 'text-[#8e96a4] hover:bg-white/10 hover:text-white'
                                : 'text-[#525866] hover:bg-black/6 hover:text-[#111318]'
                            }`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Cards List */}
                      <div className="flex flex-1 flex-col gap-2.5 px-2.5 pb-2.5">
                        {colTasks.map((task) => {
                          const isSelected = selectedTaskId === task.id
                          const dueLabel = formatDueLabel(task.dueDate, task.dueState)
                          const colIdx = COLUMNS.findIndex((c) => c.id === task.column)
                          return (
                            <div
                              key={task.id}
                              draggable
                              onDragStart={(e) => {
                                setDraggingId(task.id)
                                e.dataTransfer.setData('text/plain', task.id)
                                e.dataTransfer.effectAllowed = 'move'
                              }}
                              onDragEnd={() => {
                                setDraggingId(null)
                                setDragOverCol(null)
                              }}
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={(e) => {
                                e.preventDefault()
                                e.stopPropagation()
                                const dragged = e.dataTransfer.getData('text/plain') || draggingId
                                if (dragged && dragged !== task.id) {
                                  onMoveTask(dragged, col.id, task.id)
                                }
                                setDraggingId(null)
                                setDragOverCol(null)
                              }}
                              onClick={() => setSelectedTaskId(task.id)}
                              onDoubleClick={() => {
                                setEditingTask(task)
                                setEditorTab('write')
                              }}
                              className={`group cursor-grab rounded-[10px] border p-3 transition-[transform,border-color,box-shadow,opacity] duration-150 active:cursor-grabbing ${
                                draggingId === task.id ? 'opacity-45' : 'opacity-100'
                              } ${
                                isSelected
                                  ? dark
                                    ? 'border-white/32 bg-[#262b34] shadow-[0_4px_14px_rgba(0,0,0,0.3)]'
                                    : 'border-[#3b495e]/45 bg-white shadow-[0_4px_14px_rgba(17,19,24,0.08)]'
                                  : dark
                                    ? 'border-white/8 bg-[#23272f] hover:border-white/18'
                                    : 'border-[rgba(17,19,24,0.08)] bg-white hover:border-[rgba(17,19,24,0.18)]'
                              }`}
                            >
                              {/* Trello-style top label chips + Edit icon */}
                              <div className="mb-1.5 flex items-start justify-between gap-2">
                                <div className="flex flex-wrap gap-1">
                                  {task.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className={`rounded px-1.5 py-0.5 text-[0.75rem] font-medium ${
                                        dark
                                          ? 'bg-white/8 text-[#b5becd]'
                                          : 'bg-[#eff1f5] text-[#4d5666]'
                                      }`}
                                    >
                                      #{tag}
                                    </span>
                                  ))}
                                </div>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setEditingTask(task)
                                    setEditorTab('write')
                                  }}
                                  aria-label={`Edit ${task.issueKey}`}
                                  className={`rounded p-0.5 opacity-0 transition-[opacity,background-color] duration-150 group-hover:opacity-100 focus-visible:opacity-100 ${
                                    dark ? 'text-[#9ba3af] hover:bg-white/10' : 'text-[#525866] hover:bg-black/6'
                                  }`}
                                >
                                  <Pencil className="h-3 w-3" />
                                </button>
                              </div>

                              {/* Title */}
                              <div className="mb-1 text-[0.875rem] font-semibold leading-snug">
                                {task.title}
                              </div>

                              {/* Note excerpt */}
                              {task.notes && (
                                <p
                                  className={`mb-2.5 line-clamp-2 text-[0.8125rem] leading-snug ${
                                    dark ? 'text-[#9ba3af]' : 'text-[#5a6270]'
                                  }`}
                                >
                                  {task.notes}
                                </p>
                              )}

                              {/* Card Footer: Issue key + Due date + Priority / Move controls (zero layout shift on hover) */}
                              <div className="flex min-h-[22px] items-center justify-between gap-2 pt-0.5">
                                <span
                                  className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-mono text-[0.75rem] ${
                                    dark ? 'text-[#8e96a4]' : 'text-[#646d7c]'
                                  }`}
                                >
                                  <span
                                    className="inline-block h-2 w-2 shrink-0 rounded-[2px]"
                                    style={{
                                      backgroundColor:
                                        col.id === 'done'
                                          ? '#4c8c64'
                                          : dark
                                            ? '#667085'
                                            : '#98a2b3',
                                    }}
                                  />
                                  {task.issueKey}
                                </span>

                                <div className="relative flex shrink-0 items-center justify-end">
                                  {/* Default metadata (fades out on hover so card size never shifts) */}
                                  <div className="flex items-center gap-1.5 transition-[opacity] duration-150 group-hover:opacity-0">
                                    {dueLabel && (
                                      <span
                                        className={`inline-flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-0.5 text-[0.75rem] font-medium tabular-nums ${
                                          task.dueState === 'overdue'
                                            ? dark
                                              ? 'bg-[#3d2326] text-[#f08383]'
                                              : 'bg-[#fdecec] text-[#b93838]'
                                            : task.dueState === 'today'
                                              ? dark
                                                ? 'bg-[#362f20] text-[#dfb15b]'
                                                : 'bg-[#f8f1df] text-[#9b6d1b]'
                                              : dark
                                                ? 'bg-white/8 text-[#a6aebd]'
                                                : 'bg-[#eff1f4] text-[#525866]'
                                        }`}
                                      >
                                        <Calendar className="h-3 w-3 shrink-0" strokeWidth={1.7} />
                                        {dueLabel}
                                      </span>
                                    )}

                                    <PriorityGlyph priority={task.priority} />
                                  </div>

                                  {/* Hover quick-move arrows overlaid in place */}
                                  <div className="pointer-events-none absolute right-0 top-1/2 flex -translate-y-1/2 items-center gap-0.5 opacity-0 transition-[opacity] duration-150 group-hover:pointer-events-auto group-hover:opacity-100">
                                    {colIdx > 0 && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation()
                                          stepColumn(task, -1)
                                        }}
                                        aria-label={`Move ${task.issueKey} left`}
                                        className={`rounded p-0.5 transition-[background-color] duration-150 ${
                                          dark ? 'hover:bg-white/12' : 'hover:bg-black/8'
                                        }`}
                                      >
                                        <ChevronLeft className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                    {colIdx < COLUMNS.length - 1 && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation()
                                          stepColumn(task, 1)
                                        }}
                                        aria-label={`Move ${task.issueKey} right`}
                                        className={`rounded p-0.5 transition-[background-color] duration-150 ${
                                          dark ? 'hover:bg-white/12' : 'hover:bg-black/8'
                                        }`}
                                      >
                                        <ChevronRight className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          )
                        })}

                        {/* Inline Add Card Composer */}
                        {inlineAddCol === col.id ? (
                          <div
                            className={`rounded-[10px] border p-2.5 ${
                              dark ? 'border-white/20 bg-[#23272f]' : 'border-[#3b495e]/40 bg-white'
                            }`}
                          >
                            <input
                              type="text"
                              value={inlineAddTitle}
                              onChange={(e) => setInlineAddTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleInlineAdd(col.id)
                                if (e.key === 'Escape') setInlineAddCol(null)
                              }}
                              placeholder="Card title..."
                              autoFocus
                              className={`mb-2 w-full bg-transparent text-[0.875rem] outline-none ${
                                dark ? 'text-white placeholder:text-[#7c8492]' : 'text-[#111318]'
                              }`}
                            />
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setInlineAddCol(null)}
                                className={`rounded-md px-2 py-1 text-[0.75rem] ${
                                  dark ? 'text-[#9ba3af]' : 'text-[#525866]'
                                }`}
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleInlineAdd(col.id)}
                                className={`rounded-md px-2.5 py-1 text-[0.75rem] font-semibold ${
                                  dark ? 'bg-white text-[#111318]' : 'bg-[#1d2129] text-white'
                                }`}
                              >
                                Add
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setInlineAddCol(col.id)
                              setInlineAddTitle('')
                            }}
                            className={`mt-auto flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-[0.8125rem] font-medium transition-[background-color,color] duration-150 ${
                              dark
                                ? 'text-[#8e96a4] hover:bg-white/6 hover:text-white'
                                : 'text-[#5a6270] hover:bg-black/5 hover:text-[#111318]'
                            }`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Add a card</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Two-Column Jira-Style Card Detail Editor Sheet */}
        {editingTask && (
          <div
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
            onClick={() => setEditingTask(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`animate-popover w-full max-w-[680px] overflow-hidden rounded-2xl border ${
                dark
                  ? 'border-white/12 bg-[#1e2128] text-[#f2f4f7] shadow-2xl'
                  : 'border-[rgba(17,19,24,0.12)] bg-white text-[#111318] shadow-2xl'
              }`}
            >
              {/* Modal Top Bar */}
              <div
                className={`flex items-center justify-between border-b px-5 py-3.5 ${
                  dark ? 'border-white/10' : 'border-[rgba(17,19,24,0.08)]'
                }`}
              >
                <div className="flex items-center gap-2 text-[0.875rem]">
                  <ProjectIcon icon={activeProject.icon} />
                  <span className={dark ? 'text-[#9ba3af]' : 'text-[#525866]'}>
                    {activeProject.name}
                  </span>
                  <span className="opacity-40">/</span>
                  <span className="font-mono font-semibold">{editingTask.issueKey}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateTask({ ...editingTask, archived: true })
                      setEditingTask(null)
                    }}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[0.8125rem] font-medium ${
                      dark
                        ? 'border-white/12 bg-white/6 hover:bg-white/12'
                        : 'border-[rgba(17,19,24,0.1)] bg-[#f7f8fa] hover:bg-[#eceef2]'
                    }`}
                  >
                    <Archive className="h-3.5 w-3.5" />
                    <span>Archive</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteTask(editingTask.id)
                      setEditingTask(null)
                    }}
                    aria-label="Delete task"
                    className={`rounded-lg border p-1.5 text-[#c54646] ${
                      dark
                        ? 'border-white/10 bg-[#3a2024] hover:bg-[#49272c]'
                        : 'border-[#f4d4d4] bg-[#fdf2f2] hover:bg-[#fae4e4]'
                    }`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTask(null)}
                    aria-label="Close editor"
                    className={`rounded-lg p-1.5 ${
                      dark ? 'text-[#9ba3af] hover:bg-white/10' : 'text-[#525866] hover:bg-black/6'
                    }`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Two-Column Body */}
              <div className="grid gap-0 md:grid-cols-[1fr_230px]">
                {/* Left Column: Title + Markdown Write/Preview */}
                <div className="p-5">
                  <input
                    type="text"
                    value={editingTask.title}
                    onChange={(e) =>
                      setEditingTask({ ...editingTask, title: e.target.value })
                    }
                    className={`mb-4 w-full rounded-lg border border-transparent px-2 py-1 text-[1.125rem] font-semibold outline-none ${
                      dark
                        ? 'bg-transparent text-white focus:border-white/20 focus:bg-white/4'
                        : 'bg-transparent text-[#111318] focus:border-[rgba(17,19,24,0.16)] focus:bg-[#f7f8fa]'
                    }`}
                  />

                  <div className="mb-2 flex items-center justify-between">
                    <span
                      className={`text-[0.8125rem] font-medium ${
                        dark ? 'text-[#9ba3af]' : 'text-[#525866]'
                      }`}
                    >
                      Description (Markdown)
                    </span>
                    <div
                      className={`inline-flex rounded-lg p-0.5 ${
                        dark ? 'bg-[#14171c]' : 'bg-[#eceef2]'
                      }`}
                    >
                      {(['write', 'preview'] as const).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setEditorTab(tab)}
                          className={`rounded-md px-2.5 py-0.5 text-[0.8125rem] font-medium capitalize ${
                            editorTab === tab
                              ? dark
                                ? 'bg-[#2c313b] text-white'
                                : 'bg-white text-[#111318] shadow-xs'
                              : dark
                                ? 'text-[#8e96a4]'
                                : 'text-[#525866]'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>
                  </div>

                  {editorTab === 'write' ? (
                    <textarea
                      rows={7}
                      value={editingTask.notes}
                      onChange={(e) =>
                        setEditingTask({ ...editingTask, notes: e.target.value })
                      }
                      className={`w-full resize-none rounded-xl border p-3 font-mono text-[0.8125rem] leading-relaxed outline-none ${
                        dark
                          ? 'border-white/10 bg-[#14171c] text-[#e5e9f0] focus:border-white/25'
                          : 'border-[rgba(17,19,24,0.12)] bg-[#f8f9fb] text-[#111318] focus:border-[#3b495e]'
                      }`}
                    />
                  ) : (
                    <div
                      className={`min-h-[168px] rounded-xl border p-3.5 ${
                        dark
                          ? 'border-white/10 bg-[#14171c] text-[#dce1ea]'
                          : 'border-[rgba(17,19,24,0.1)] bg-[#f8f9fb] text-[#111318]'
                      }`}
                    >
                      {editingTask.notes.trim()
                        ? renderSimpleMarkdown(editingTask.notes, dark)
                        : 'No description yet.'}
                    </div>
                  )}
                </div>

                {/* Right Column: Details */}
                <div
                  className={`border-t p-5 md:border-t-0 md:border-l ${
                    dark ? 'border-white/10 bg-[#191c22]' : 'border-[rgba(17,19,24,0.08)] bg-[#f9fafb]'
                  }`}
                >
                  <div className="mb-3 text-[0.8125rem] font-semibold">Details</div>

                  {/* Status */}
                  <div className="mb-4">
                    <div
                      className={`mb-1.5 text-[0.8125rem] ${
                        dark ? 'text-[#9ba3af]' : 'text-[#525866]'
                      }`}
                    >
                      Status
                    </div>
                    <div className="space-y-1">
                      {COLUMNS.map((c) => {
                        const active = editingTask.column === c.id
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setEditingTask({ ...editingTask, column: c.id })}
                            className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-[0.8125rem] font-medium ${
                              active
                                ? dark
                                  ? 'border-white/25 bg-white/10 text-white'
                                  : 'border-[rgba(17,19,24,0.18)] bg-white text-[#111318]'
                                : dark
                                  ? 'border-transparent text-[#9ba3af] hover:bg-white/5'
                                  : 'border-transparent text-[#525866] hover:bg-black/4'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: c.dotColor }}
                              />
                              {c.label}
                            </span>
                            {active && <Check className="h-3.5 w-3.5" />}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Priority */}
                  <div className="mb-4">
                    <div
                      className={`mb-1.5 text-[0.8125rem] ${
                        dark ? 'text-[#9ba3af]' : 'text-[#525866]'
                      }`}
                    >
                      Priority
                    </div>
                    <div
                      className={`grid grid-cols-3 rounded-lg p-0.5 ${
                        dark ? 'bg-[#14171c]' : 'bg-[#eaedf1]'
                      }`}
                    >
                      {(['low', 'medium', 'high'] as TaskPriority[]).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setEditingTask({ ...editingTask, priority: p })}
                          className={`rounded-md py-1 text-[0.8125rem] font-medium capitalize ${
                            editingTask.priority === p
                              ? dark
                                ? 'bg-[#2c313b] text-white'
                                : 'bg-white text-[#111318] shadow-xs'
                              : dark
                                ? 'text-[#8e96a4]'
                                : 'text-[#525866]'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Labels */}
                  <div>
                    <div
                      className={`mb-1.5 text-[0.8125rem] ${
                        dark ? 'text-[#9ba3af]' : 'text-[#525866]'
                      }`}
                    >
                      Labels
                    </div>
                    <div className="mb-2 flex flex-wrap gap-1">
                      {editingTask.tags.map((tag) => (
                        <span
                          key={tag}
                          className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[0.75rem] ${
                            dark ? 'bg-white/10 text-[#dce1ea]' : 'bg-[#eaedf1] text-[#3d4451]'
                          }`}
                        >
                          #{tag}
                          <button
                            type="button"
                            onClick={() =>
                              setEditingTask({
                                ...editingTask,
                                tags: editingTask.tags.filter((t) => t !== tag),
                              })
                            }
                            aria-label={`Remove ${tag}`}
                            className="opacity-70 hover:opacity-100"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={newLabelInput}
                      onChange={(e) => setNewLabelInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newLabelInput.trim()) {
                          e.preventDefault()
                          const cleaned = newLabelInput.replace(/^#/, '').trim().toLowerCase()
                          if (cleaned && !editingTask.tags.includes(cleaned)) {
                            setEditingTask({
                              ...editingTask,
                              tags: [...editingTask.tags, cleaned],
                            })
                          }
                          setNewLabelInput('')
                        }
                      }}
                      placeholder="Add label + Return..."
                      className={`w-full rounded-lg border px-2.5 py-1.5 text-[0.8125rem] outline-none ${
                        dark
                          ? 'border-white/10 bg-[#14171c] text-white placeholder:text-[#7c8492]'
                          : 'border-[rgba(17,19,24,0.12)] bg-white text-[#111318]'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div
                className={`flex items-center justify-between border-t px-5 py-3 ${
                  dark ? 'border-white/10' : 'border-[rgba(17,19,24,0.08)]'
                }`}
              >
                <span className="font-mono text-[0.75rem] opacity-65">
                  ⌘↩ to save changes
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingTask(null)}
                    className={`rounded-lg border px-3 py-1.5 text-[0.8125rem] font-medium ${
                      dark
                        ? 'border-white/12 text-[#dce1ea] hover:bg-white/8'
                        : 'border-[rgba(17,19,24,0.12)] text-[#111318] hover:bg-[#f2f4f7]'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateTask(editingTask)
                      setEditingTask(null)
                    }}
                    className={`rounded-lg px-3.5 py-1.5 text-[0.8125rem] font-semibold ${
                      dark ? 'bg-white text-[#111318]' : 'bg-[#1d2129] text-white'
                    }`}
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Archive Restore Drawer */}
        {archiveOpen && (
          <div
            className="absolute inset-0 z-30 flex justify-end bg-black/30 backdrop-blur-[2px]"
            onClick={() => setArchiveOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`animate-popover flex h-full w-full max-w-[340px] flex-col border-l p-5 ${
                dark
                  ? 'border-white/12 bg-[#1c2026] text-[#f2f4f7]'
                  : 'border-[rgba(17,19,24,0.1)] bg-white text-[#111318]'
              }`}
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <div className="font-semibold type-body">Archived Cards</div>
                  <div className={`text-[0.8125rem] ${dark ? 'text-[#9ba3af]' : 'text-[#525866]'}`}>
                    {activeProject.name}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setArchiveOpen(false)}
                  aria-label="Close archive drawer"
                  className={`rounded-lg p-1.5 ${
                    dark ? 'hover:bg-white/10' : 'hover:bg-black/5'
                  }`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-2 overflow-y-auto">
                {archivedTasks.length === 0 ? (
                  <p className={`type-sm ${dark ? 'text-[#8e96a4]' : 'text-[#525866]'}`}>
                    No archived cards yet. Click Archive on the Done column to clear completed tasks here.
                  </p>
                ) : (
                  archivedTasks.map((t) => (
                    <div
                      key={t.id}
                      className={`flex items-start justify-between gap-2 rounded-xl border p-3 ${
                        dark ? 'border-white/10 bg-[#23272f]' : 'border-[rgba(17,19,24,0.08)] bg-[#f7f8fa]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[0.75rem] opacity-70">{t.issueKey}</div>
                        <div className="truncate text-[0.875rem] font-medium">{t.title}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRestoreTask(t.id)}
                        className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-[0.75rem] font-medium ${
                          dark
                            ? 'border-white/12 bg-white/8 hover:bg-white/14'
                            : 'border-[rgba(17,19,24,0.12)] bg-white hover:bg-[#eef0f3]'
                        }`}
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Restore</span>
                      </button>
                    </div>
                  ))
                )}
              </div>

              {archivedTasks.length > 0 && (
                <button
                  type="button"
                  onClick={onClearArchive}
                  className="mt-4 w-full rounded-lg border border-[#c54646]/30 py-2 text-[0.8125rem] font-medium text-[#c54646] transition-[background-color] duration-150 hover:bg-[#c54646]/8"
                >
                  Clear archive
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export { generateProjectPrefix }
