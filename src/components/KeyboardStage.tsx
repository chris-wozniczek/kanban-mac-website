import { useState } from 'react'
import { useReveal } from '../hooks/useReveal'

interface ShortcutSpec {
  id: string
  keys: string[]
  action: string
  demoTitle: string
  demoDetail: string
  activeCol: number
  highlightSearch?: boolean
  showQuickAdd?: boolean
  showArchiveToast?: boolean
}

const SHORTCUTS: ShortcutSpec[] = [
  {
    id: 'add',
    keys: ['⌘', 'N'],
    action: 'Quick-add task sheet',
    demoTitle: 'Quick-add sheet opens immediately',
    demoDetail: 'Type a title, set priority or tags, and press Return to drop it into Backlog.',
    activeCol: 0,
    showQuickAdd: true,
  },
  {
    id: 'filter',
    keys: ['⌘', 'F'],
    action: 'Focus search and filter bar',
    demoTitle: 'Filter by title, notes, tag, or issue key',
    demoDetail: 'Narrow the board to PWV-4, #design, or High priority without touching the trackpad.',
    activeCol: 1,
    highlightSearch: true,
  },
  {
    id: 'move',
    keys: ['⌘', '1-4'],
    action: 'Move selected card to Backlog, In Progress, Blocked, or Done',
    demoTitle: 'Jump directly to any column',
    demoDetail: 'Press ⌘1 through ⌘4 to move the active card straight to its destination column.',
    activeCol: 3,
  },
  {
    id: 'step',
    keys: ['⌘', '⇧', '←/→'],
    action: 'Move selected card to adjacent column',
    demoTitle: 'Step cards across workflow stages',
    demoDetail: 'Nudge a task one column left or right as work progresses.',
    activeCol: 2,
  },
  {
    id: 'edit',
    keys: ['⌘', 'E'],
    action: 'Edit selected card (or press Return)',
    demoTitle: 'Open the two-column Markdown editor',
    demoDetail: 'Update notes, labels, status, or due date and press ⌘↩ to save.',
    activeCol: 1,
  },
  {
    id: 'archive',
    keys: ['⌘', '⇧', 'A'],
    action: 'Archive completed Done cards',
    demoTitle: 'Clear finished tasks in one keystroke',
    demoDetail: 'Moves all Done cards into the project Archive drawer with instant restore.',
    activeCol: 3,
    showArchiveToast: true,
  },
]

const ALL_SHORTCUT_ROWS = [
  { keys: '⌘N', action: 'Quick-add task sheet' },
  { keys: '⌘⇧N', action: 'New project' },
  { keys: '⌘F', action: 'Focus search and filter bar' },
  { keys: '⌘E / ↩', action: 'Edit selected card' },
  { keys: '⌘1 .. ⌘4', action: 'Move selected card to column 1 through 4' },
  { keys: '⌘⇧← / →', action: 'Move selected card to adjacent column' },
  { keys: '⌘⇧A', action: 'Archive completed Done cards' },
  { keys: 'Esc', action: 'Clear card selection' },
]

const MINI_COLS = ['Backlog', 'In Progress', 'Blocked', 'Done']

export function KeyboardStage() {
  const { ref, visible } = useReveal()
  const [activeId, setActiveId] = useState<string>('move')
  const current = SHORTCUTS.find((s) => s.id === activeId) ?? SHORTCUTS[0]

  return (
    <section
      id="keyboard"
      className="bg-[#141619] py-24 text-[#f2f4f7] sm:py-32"
    >
      <div
        ref={ref}
        data-visible={visible}
        className="reveal-item mx-auto max-w-[1180px] px-5 sm:px-8"
      >
        <div className="mb-14 max-w-[44rem]">
          <h2 className="type-heading text-[#f2f4f7]">
            Keep your hands on the keyboard.
          </h2>
          <p className="type-body mt-4 max-w-[58ch] text-[#9ba3af]">
            Every core board action has a native macOS command shortcut. Select a shortcut below to preview how the board responds.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          {/* Interactive Shortcut Selector List */}
          <div
            role="tablist"
            aria-label="Keyboard shortcut preview"
            className="divide-y divide-white/10 border-y border-white/10"
          >
            {SHORTCUTS.map((s) => {
              const selected = s.id === current.id
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveId(s.id)}
                  className={`flex w-full items-center justify-between gap-4 px-3 py-4 text-left transition-[background-color] duration-150 ${
                    selected ? 'bg-white/7' : 'hover:bg-white/4'
                  }`}
                >
                  <span
                    className={`type-body ${
                      selected ? 'font-medium text-white' : 'text-[#c3cad6]'
                    }`}
                  >
                    {s.action}
                  </span>
                  <span className="flex shrink-0 items-center gap-1">
                    {s.keys.map((k) => (
                      <kbd
                        key={k}
                        className={`keycap-dark inline-flex min-w-[28px] items-center justify-center rounded-md px-2 py-1 font-mono text-[0.8125rem] ${
                          selected ? 'text-white' : 'text-[#c3cad6]'
                        }`}
                      >
                        {k}
                      </kbd>
                    ))}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Live Animated Mini-Board Response */}
          <div className="rounded-2xl border border-white/10 bg-[#1c1f25] p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="type-body font-semibold text-white">{current.demoTitle}</h3>
                <p className="type-sm mt-1 text-[#9ba3af]">{current.demoDetail}</p>
              </div>
            </div>

            {/* Simulated mini search bar */}
            <div
              className={`mb-4 flex items-center justify-between rounded-lg border px-3 py-2 font-mono type-sm transition-[border-color,background-color] duration-200 ${
                current.highlightSearch
                  ? 'border-white/45 bg-[#252a33] text-white'
                  : 'border-white/8 bg-[#16191e] text-[#7c8492]'
              }`}
            >
              <span>{current.highlightSearch ? 'PWV-5 #typography' : 'Search tasks, notes, or tags...'}</span>
              <span>⌘F</span>
            </div>

            {/* 4 mini columns showing live card position */}
            <div className="grid grid-cols-4 gap-2.5">
              {MINI_COLS.map((label, idx) => {
                const hasActiveCard = current.activeCol === idx
                return (
                  <div
                    key={label}
                    className={`min-h-[146px] rounded-xl border p-2.5 transition-[border-color,background-color] duration-200 ${
                      hasActiveCard
                        ? 'border-white/25 bg-[#232730]'
                        : 'border-white/8 bg-[#171a1f]'
                    }`}
                  >
                    <div className="mb-2.5 font-mono text-[0.75rem] text-[#9ba3af]">{label}</div>
                    {hasActiveCard && (
                      <div className="rounded-lg border border-white/20 bg-[#2c313c] p-2.5 shadow-[0_8px_20px_rgba(0,0,0,0.35)] transition-[transform,opacity] duration-200">
                        <div className="font-mono text-[0.75rem] text-[#9ba3af]">PWV-5</div>
                        <div className="mt-1 text-[0.8125rem] font-medium text-white leading-snug">
                          {current.showQuickAdd
                            ? 'New task in Backlog'
                            : 'Refine dark mode scale'}
                        </div>
                      </div>
                    )}
                    {current.showArchiveToast && idx === 3 && (
                      <div className="mt-2 rounded-md bg-[#24362c] px-2 py-1 text-[0.75rem] text-[#8fd0a7]">
                        Archived 2 Done cards
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Full Reference Table */}
        <div className="mt-16 border-t border-white/10 pt-10">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left type-sm">
              <thead>
                <tr className="border-b border-white/10 text-[#9ba3af]">
                  <th className="py-3 pr-6 font-medium">Shortcut</th>
                  <th className="py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {ALL_SHORTCUT_ROWS.map((row) => (
                  <tr key={row.keys}>
                    <td className="py-3 pr-6 font-mono text-[#f2f4f7] whitespace-nowrap">
                      {row.keys}
                    </td>
                    <td className="py-3 text-[#c3cad6]">{row.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}
