import { useCallback, useState } from 'react'
import { ArrowUpRight, Check, Copy, Terminal } from 'lucide-react'
import {
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  generateProjectPrefix,
  type KanbanColumnId,
  type Project,
  type TaskItem,
} from './data/boardData'
import { Navbar } from './components/Navbar'
import { InteractiveMacApp } from './components/InteractiveMacApp'
import { WorkflowSection } from './components/WorkflowSection'
import { KeyboardStage } from './components/KeyboardStage'
import { PortabilitySection } from './components/PortabilitySection'
import { ArchitectureSection } from './components/ArchitectureSection'
import { Footer } from './components/Footer'

const REPO_URL = 'https://github.com/chris-wozniczek/kanban-mac'
const BREW_COMMAND = `brew tap chris-wozniczek/tap
brew trust chris-wozniczek/tap
brew install --cask kanban-mac`

export function App() {
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS)
  const [activeProjectId, setActiveProjectId] = useState<string>(INITIAL_PROJECTS[0].id)
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS)
  const [copiedHeroBrew, setCopiedHeroBrew] = useState(false)

  const handleCopyHeroBrew = async () => {
    try {
      await navigator.clipboard.writeText(BREW_COMMAND)
      setCopiedHeroBrew(true)
      window.setTimeout(() => setCopiedHeroBrew(false), 2000)
    } catch {
      setCopiedHeroBrew(false)
    }
  }

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? projects[0]

  const handleCreateProject = useCallback((name: string) => {
    const prefix = generateProjectPrefix(name)
    const id = `proj-${Date.now()}`
    const created: Project = { id, name, prefix, icon: 'terminal' }
    setProjects((prev) => [...prev, created])
    setActiveProjectId(id)
  }, [])

  const handleAddTask = useCallback(
    (input: Omit<TaskItem, 'id' | 'issueKey'>): TaskItem => {
      const proj = projects.find((p) => p.id === input.projectId) ?? activeProject
      const existingNums = tasks
        .filter((t) => t.projectId === proj.id)
        .map((t) => Number(t.issueKey.split('-')[1]) || 0)
      const nextNum = (existingNums.length > 0 ? Math.max(...existingNums) : 0) + 1
      const created: TaskItem = {
        ...input,
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        issueKey: `${proj.prefix}-${nextNum}`,
      }
      setTasks((prev) => [...prev, created])
      return created
    },
    [activeProject, projects, tasks],
  )

  const handleUpdateTask = useCallback((updated: TaskItem) => {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
  }, [])

  const handleDeleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const handleMoveTask = useCallback(
    (taskId: string, toColumn: KanbanColumnId, targetTaskId?: string) => {
      setTasks((prev) => {
        const moving = prev.find((t) => t.id === taskId)
        if (!moving) return prev
        const without = prev.filter((t) => t.id !== taskId)
        const updated: TaskItem = { ...moving, column: toColumn }

        if (targetTaskId) {
          const targetIdx = without.findIndex((t) => t.id === targetTaskId)
          if (targetIdx !== -1) {
            const copy = [...without]
            copy.splice(targetIdx, 0, updated)
            return copy
          }
        }
        return [...without, updated]
      })
    },
    [],
  )

  const handleArchiveDone = useCallback(() => {
    let archivedCount = 0
    setTasks((prev) =>
      prev.map((t) => {
        if (t.projectId === activeProject.id && t.column === 'done' && !t.archived) {
          archivedCount += 1
          return { ...t, archived: true }
        }
        return t
      }),
    )
    return archivedCount
  }, [activeProject.id])

  const handleRestoreTask = useCallback((taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, archived: false, column: 'done' } : t)),
    )
  }, [])

  const handleClearArchive = useCallback(() => {
    setTasks((prev) => prev.filter((t) => !(t.projectId === activeProject.id && t.archived)))
  }, [activeProject.id])

  return (
    <div className="min-h-screen bg-[#f4f5f7] text-[#111318]">
      <Navbar />

      <main>
        {/* Opening Hero: Centered Monumental Headline + Wide Interactive macOS Stage bleeding to y = 0 */}
        <section className="hero-atmosphere pt-28 pb-20 sm:pt-32 sm:pb-28">
          <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
            <div className="mx-auto max-w-[54rem] text-center">
              <h1 className="animate-hero-1 text-[clamp(2.9rem,6.8vw,5.4rem)] font-bold leading-[0.98] tracking-[-0.038em] text-[#111318]">
                Native Kanban for macOS and iOS.
              </h1>

              <p className="animate-hero-2 type-body mx-auto mt-6 max-w-[46ch] text-[#525866]">
                A local-first SwiftUI and SwiftData task board for personal projects. Instant launch, zero backend, completely open source.
              </p>

              <div className="animate-hero-3 mx-auto mt-8 max-w-[33rem]">
                <div className="silver-panel overflow-hidden rounded-2xl text-left shadow-[0_12px_32px_rgba(17,19,24,0.08)]">
                  <div className="flex items-center justify-between border-b border-[rgba(17,19,24,0.08)] bg-[#f8f9fb] px-4 py-2.5">
                    <span className="inline-flex items-center gap-1.5 type-sm font-medium text-[#525866]">
                      <Terminal className="h-3.5 w-3.5 text-[#525866]" strokeWidth={1.8} />
                      <span>Install for macOS via Homebrew</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyHeroBrew}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(17,19,24,0.12)] bg-white px-2.5 py-1 type-sm font-medium text-[#111318] transition-[background-color] duration-150 hover:bg-[#f1f3f6]"
                    >
                      {copiedHeroBrew ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#4c8c64]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#525866]" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="mac-scroll overflow-x-auto bg-[#16181d] px-4 py-3.5 font-mono text-[0.8125rem] leading-relaxed text-[#dbe1ec]">
                    <code>{BREW_COMMAND}</code>
                  </pre>
                  <div className="border-t border-[rgba(17,19,24,0.08)] bg-white px-4 py-2.5 text-[0.75rem] leading-relaxed text-[#525866]">
                    Ad-hoc signed (no Apple Developer ID). If macOS warns &ldquo;Not Opened&rdquo;, run{' '}
                    <code className="rounded bg-[#f1f3f6] px-1.5 py-0.5 font-mono text-[0.72rem] text-[#111318]">
                      xattr -dr com.apple.quarantine /Applications/Kanban.app
                    </code>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
                  <a
                    href={REPO_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 type-sm font-semibold no-underline"
                  >
                    <span>View on GitHub</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
                  </a>
                  <a
                    href={`${REPO_URL}/releases/latest`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(17,19,24,0.12)] bg-white/85 px-4 py-2.5 type-sm font-medium text-[#111318] no-underline shadow-[0_1px_2px_rgba(17,19,24,0.04)] transition-[background-color,border-color] duration-150 hover:border-[rgba(17,19,24,0.24)] hover:bg-white"
                  >
                    <span>Download macOS .zip</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#525866]" strokeWidth={1.75} />
                  </a>
                </div>
                <p className="mt-4 type-sm text-[#525866]">
                  On iPhone? <a href="#install" className="font-medium text-[#111318] underline underline-offset-4">Build the iOS app with Xcode.</a>
                </p>
              </div>
            </div>

            <div className="animate-hero-stage mt-12 sm:mt-14">
              <InteractiveMacApp
                projects={projects}
                activeProjectId={activeProject.id}
                tasks={tasks}
                onSelectProject={setActiveProjectId}
                onCreateProject={handleCreateProject}
                onAddTask={handleAddTask}
                onUpdateTask={handleUpdateTask}
                onDeleteTask={handleDeleteTask}
                onMoveTask={handleMoveTask}
                onArchiveDone={handleArchiveDone}
                onRestoreTask={handleRestoreTask}
                onClearArchive={handleClearArchive}
              />
            </div>
          </div>
        </section>

        <WorkflowSection />
        <KeyboardStage />
        <PortabilitySection project={activeProject} tasks={tasks} />
        <ArchitectureSection />
      </main>

      <Footer />
    </div>
  )
}

export default App
