export type KanbanColumnId = 'backlog' | 'inProgress' | 'blocked' | 'done'

export type TaskPriority = 'low' | 'medium' | 'high'

export interface TaskItem {
  id: string
  issueKey: string
  projectId: string
  title: string
  notes: string
  column: KanbanColumnId
  priority: TaskPriority
  tags: string[]
  dueDate: string | null // ISO YYYY-MM-DD or friendly label
  dueState?: 'overdue' | 'today' | 'upcoming' | null
  archived?: boolean
}

export interface Project {
  id: string
  name: string
  prefix: string
  icon: 'globe' | 'sparkles' | 'terminal'
}

export const COLUMNS: {
  id: KanbanColumnId
  label: string
  headerLabel: string
  barLight: string
  barDark: string
  dotColor: string
}[] = [
  {
    id: 'backlog',
    label: 'Backlog',
    headerLabel: 'BACKLOG',
    barLight: '#9ca3af',
    barDark: '#6b7280',
    dotColor: '#6b7280',
  },
  {
    id: 'inProgress',
    label: 'In Progress',
    headerLabel: 'IN PROGRESS',
    barLight: '#64748b',
    barDark: '#7c8ea6',
    dotColor: '#64748b',
  },
  {
    id: 'blocked',
    label: 'Blocked',
    headerLabel: 'BLOCKED',
    barLight: '#c87373',
    barDark: '#b85c5c',
    dotColor: '#c25959',
  },
  {
    id: 'done',
    label: 'Done',
    headerLabel: 'DONE',
    barLight: '#6ea885',
    barDark: '#5b9472',
    dotColor: '#4c8c64',
  },
]

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-web',
    name: 'Personal Website v2',
    prefix: 'PWV',
    icon: 'globe',
  },
  {
    id: 'proj-focus',
    name: 'macOS Focus Utility',
    prefix: 'MFU',
    icon: 'sparkles',
  },
]

export const INITIAL_TASKS: TaskItem[] = [
  {
    id: 't-1',
    issueKey: 'PWV-1',
    projectId: 'proj-web',
    title: 'Write architecture case study',
    notes:
      'Draft a concise walkthrough of the static build pipeline and image optimization steps.\n\n- Outline Swift static asset hashing\n- Include before/after bundle sizes',
    column: 'backlog',
    priority: 'medium',
    tags: ['writing', 'content'],
    dueDate: '2027-01-02',
    dueState: 'upcoming',
  },
  {
    id: 't-2',
    issueKey: 'PWV-2',
    projectId: 'proj-web',
    title: 'Add RSS feed generator',
    notes:
      'Generate rss.xml during the build step with full Markdown body support and canonical links.',
    column: 'backlog',
    priority: 'low',
    tags: ['backend', 'rss'],
    dueDate: '2027-01-06',
    dueState: 'upcoming',
  },
  {
    id: 't-3',
    issueKey: 'PWV-3',
    projectId: 'proj-web',
    title: 'Optimize OpenGraph social cards',
    notes:
      'Pre-render 1200x630 PNG cards for each post so links look crisp when shared.',
    column: 'backlog',
    priority: 'low',
    tags: ['design', 'seo'],
    dueDate: null,
    dueState: null,
  },
  {
    id: 't-4',
    issueKey: 'PWV-4',
    projectId: 'proj-web',
    title: 'Build interactive project timeline',
    notes:
      'Horizontal scroll timeline with keyboard navigation and smooth momentum snapping.',
    column: 'inProgress',
    priority: 'high',
    tags: ['frontend', 'ux'],
    dueDate: '2026-12-29',
    dueState: 'upcoming',
  },
  {
    id: 't-5',
    issueKey: 'PWV-5',
    projectId: 'proj-web',
    title: 'Refine dark mode typography scale',
    notes:
      'Tighten heading tracking and raise muted body contrast to WCAG AA across all article templates.',
    column: 'inProgress',
    priority: 'medium',
    tags: ['design', 'typography'],
    dueDate: '2026-12-28',
    dueState: 'today',
  },
  {
    id: 't-6',
    issueKey: 'PWV-6',
    projectId: 'proj-web',
    title: 'Configure custom domain DNS records',
    notes:
      'Waiting on registrar transfer lock to clear before switching CNAME and apex records.',
    column: 'blocked',
    priority: 'high',
    tags: ['infra', 'dns'],
    dueDate: '2026-12-27',
    dueState: 'overdue',
  },
  {
    id: 't-7',
    issueKey: 'PWV-7',
    projectId: 'proj-web',
    title: 'Set up static build pipeline',
    notes: 'Automated preview builds on push with sub-15s build times.',
    column: 'done',
    priority: 'medium',
    tags: ['infra'],
    dueDate: '2026-12-24',
    dueState: 'upcoming',
  },
  {
    id: 't-8',
    issueKey: 'PWV-8',
    projectId: 'proj-web',
    title: 'Design hero layout and color tokens',
    notes:
      'Established spacing scale, surface elevations, and neutral silver accent palette.',
    column: 'done',
    priority: 'high',
    tags: ['design'],
    dueDate: '2026-12-21',
    dueState: 'upcoming',
  },
  {
    id: 't-9',
    issueKey: 'MFU-1',
    projectId: 'proj-focus',
    title: 'Add menu-bar timer countdown view',
    notes:
      'Render remaining focus minutes in MenuBarExtra with tabular numerals and pause toggle.',
    column: 'inProgress',
    priority: 'high',
    tags: ['swiftui', 'menubar'],
    dueDate: '2026-12-30',
    dueState: 'upcoming',
  },
  {
    id: 't-10',
    issueKey: 'MFU-2',
    projectId: 'proj-focus',
    title: 'Persist session history in SwiftData',
    notes:
      'Store completed focus blocks locally with daily summaries and zero external network calls.',
    column: 'backlog',
    priority: 'medium',
    tags: ['swiftdata'],
    dueDate: '2027-01-03',
    dueState: 'upcoming',
  },
  {
    id: 't-11',
    issueKey: 'MFU-3',
    projectId: 'proj-focus',
    title: 'Wire global shortcut to start session',
    notes: 'Register Carbon hotkey without requiring Accessibility permission prompts.',
    column: 'done',
    priority: 'low',
    tags: ['keyboard'],
    dueDate: '2026-12-22',
    dueState: 'upcoming',
  },
]

export function formatDueLabel(dueDate: string | null, dueState?: TaskItem['dueState']): string | null {
  if (!dueDate) return null
  if (dueState === 'today') return 'Today'
  const parsed = new Date(`${dueDate}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return dueDate
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function generateProjectPrefix(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length === 0) return 'PRJ'
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase()
  return words
    .slice(0, 3)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

export function serializeBoardToJson(project: Project, tasks: TaskItem[]): string {
  const projectTasks = tasks.filter((t) => t.projectId === project.id && !t.archived)
  const payload = {
    schemaVersion: 1,
    exportedAt: '2026-12-28T13:45:00Z',
    project: {
      name: project.name,
      prefix: project.prefix,
      taskCount: projectTasks.length,
    },
    columns: COLUMNS.map((col) => ({
      id: col.id,
      title: col.label,
      tasks: projectTasks
        .filter((t) => t.column === col.id)
        .map((t) => ({
          key: t.issueKey,
          title: t.title,
          priority: t.priority,
          tags: t.tags,
          dueDate: t.dueDate,
          notes: t.notes,
        })),
    })),
  }
  return JSON.stringify(payload, null, 2)
}

export function serializeBoardToMarkdown(project: Project, tasks: TaskItem[]): string {
  const projectTasks = tasks.filter((t) => t.projectId === project.id && !t.archived)
  const lines: string[] = [`# ${project.name}`, '']

  for (const col of COLUMNS) {
    const colTasks = projectTasks.filter((t) => t.column === col.id)
    lines.push(`## ${col.label} (${colTasks.length})`)
    lines.push('')
    if (colTasks.length === 0) {
      lines.push('_No tasks_')
      lines.push('')
      continue
    }
    for (const t of colTasks) {
      const check = col.id === 'done' ? 'x' : ' '
      const tagStr = t.tags.length > 0 ? ` ${t.tags.map((tag) => `#${tag}`).join(' ')}` : ''
      const dueStr = t.dueDate ? ` (due ${t.dueDate})` : ''
      lines.push(`- [${check}] **${t.issueKey}** ${t.title} [${t.priority}]${tagStr}${dueStr}`)
      if (t.notes.trim()) {
        const firstLine = t.notes.trim().split('\n')[0]
        lines.push(`  > ${firstLine}`)
      }
    }
    lines.push('')
  }

  return lines.join('\n').trim()
}
