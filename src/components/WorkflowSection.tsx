import { useState } from 'react'
import { useReveal } from '../hooks/useReveal'

const CAPABILITIES = [
  {
    title: 'Separate project boards in a native sidebar',
    body: 'Switch between personal projects in a standard macOS NavigationSplitView. Create, rename, customize icons, and delete boards without leaving the main window.',
  },
  {
    title: 'Structured cards with Markdown notes',
    body: 'Every task gets an auto-numbered issue key, top label chips, priority level, due date indicator, and a two-column detail editor with Write and Preview tabs.',
  },
  {
    title: 'Menu-bar Quick Capture from any app',
    body: 'Drop a task directly into your active project Backlog from the macOS menu bar, complete with priority, tags, due date presets, and live column counts.',
  },
  {
    title: 'One-click Done archive with restore drawer',
    body: 'Clear finished cards out of the Done column in a single click while keeping them recoverable inside the Archive drawer whenever you need to look back.',
  },
]

export function WorkflowSection() {
  const { ref, visible } = useReveal()
  const [spotlight, setSpotlight] = useState<'editor' | 'capture'>('editor')

  return (
    <section id="workflow" className="py-24 sm:py-32">
      <div
        ref={ref}
        data-visible={visible}
        className="reveal-item mx-auto max-w-[1180px] px-5 sm:px-8"
      >
        <div className="mb-14 max-w-[44rem]">
          <h2 className="type-heading text-[#111318]">
            Built for personal projects, not enterprise overhead.
          </h2>
          <p className="type-body mt-4 max-w-[58ch] text-[#525866]">
            Jira-style issue keys and Trello-style visual scanning, pared down to a fast native macOS utility that stays out of your way.
          </p>
        </div>

        <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.08fr] lg:gap-16">
          {/* Left: Hairline-divided capability list */}
          <div className="divide-y divide-[rgba(17,19,24,0.09)] border-y border-[rgba(17,19,24,0.09)]">
            {CAPABILITIES.map((item) => (
              <div key={item.title} className="py-6">
                <h3 className="type-body font-semibold text-[#111318]">{item.title}</h3>
                <p className="type-body mt-1.5 max-w-[54ch] text-[#525866]">{item.body}</p>
              </div>
            ))}
          </div>

          {/* Right: Interactive Spotlight Panel */}
          <div className="silver-panel rounded-2xl p-6 sm:p-7">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <span className="type-body font-semibold text-[#111318]">
                {spotlight === 'editor' ? 'Card detail editor' : 'Menu-bar Quick Capture'}
              </span>

              <div
                role="tablist"
                aria-label="Workflow preview"
                className="inline-flex shrink-0 rounded-lg border border-[rgba(17,19,24,0.1)] bg-[#eceef2] p-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={spotlight === 'editor'}
                  onClick={() => setSpotlight('editor')}
                  className={`whitespace-nowrap rounded-md px-3 py-1 type-sm font-medium transition-[background-color,color] duration-150 ${
                    spotlight === 'editor'
                      ? 'bg-white text-[#111318] shadow-xs'
                      : 'text-[#525866] hover:text-[#111318]'
                  }`}
                >
                  Card editor
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={spotlight === 'capture'}
                  onClick={() => setSpotlight('capture')}
                  className={`whitespace-nowrap rounded-md px-3 py-1 type-sm font-medium transition-[background-color,color] duration-150 ${
                    spotlight === 'capture'
                      ? 'bg-white text-[#111318] shadow-xs'
                      : 'text-[#525866] hover:text-[#111318]'
                  }`}
                >
                  Quick capture
                </button>
              </div>
            </div>

            {spotlight === 'editor' ? (
              <div className="overflow-hidden rounded-xl border border-[rgba(17,19,24,0.1)] bg-[#f8f9fb]">
                <div className="flex items-center justify-between border-b border-[rgba(17,19,24,0.08)] bg-white px-4 py-2.5">
                  <span className="font-mono type-sm font-medium text-[#111318]">
                    Personal Website v2 / PWV-5
                  </span>
                  <span className="type-sm text-[#525866]">Write · Preview</span>
                </div>
                <div className="grid sm:grid-cols-[1.25fr_0.85fr]">
                  <div className="p-4">
                    <div className="type-body font-semibold text-[#111318]">
                      Refine dark mode typography scale
                    </div>
                    <div className="mt-3 rounded-lg border border-[rgba(17,19,24,0.08)] bg-white p-3 font-mono type-sm text-[#3d4451]">
                      Tighten heading tracking and raise muted body contrast to WCAG AA across all article templates.
                    </div>
                    <p className="mt-3 font-mono type-sm text-[#525866]">
                      ⌘↩ saves and returns to the board
                    </p>
                  </div>
                  <div className="border-t border-[rgba(17,19,24,0.08)] bg-[#f2f4f7] p-4 sm:border-t-0 sm:border-l">
                    <dl className="space-y-3 type-sm">
                      <div>
                        <dt className="text-[#525866]">Status</dt>
                        <dd className="font-medium text-[#111318]">In Progress</dd>
                      </div>
                      <div>
                        <dt className="text-[#525866]">Priority</dt>
                        <dd className="font-medium text-[#111318]">Medium</dd>
                      </div>
                      <div>
                        <dt className="text-[#525866]">Due date</dt>
                        <dd className="font-medium tabular-nums text-[#111318]">28/12/2026</dd>
                      </div>
                      <div>
                        <dt className="text-[#525866]">Labels</dt>
                        <dd className="font-mono text-[#111318]">#design #typography</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[rgba(17,19,24,0.12)] bg-[#1c2026] p-5 text-[#f2f4f7]">
                <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="type-sm font-semibold">Quick Capture</span>
                  <span className="font-mono type-sm text-[#9ba3af]">
                    Personal Website v2 → Backlog
                  </span>
                </div>
                <div className="space-y-2.5">
                  <div className="rounded-lg border border-white/12 bg-[#14171c] px-3 py-2 type-sm text-[#f2f4f7]">
                    Review final launch checklist
                  </div>
                  <div className="rounded-lg border border-white/8 bg-[#14171c] px-3 py-2 type-sm text-[#9ba3af]">
                    Verify OpenGraph cards and DNS propagation before tagging v1.0
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 type-sm text-[#9ba3af]">
                    <span>Priority: Medium</span>
                    <span>Due: Today</span>
                    <span className="font-mono text-[#c9d0dc]">#release</span>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-4 gap-2 border-t border-white/10 pt-3.5 text-center tabular-nums">
                  <div>
                    <div className="type-body font-semibold text-white">4</div>
                    <div className="type-sm text-[#9ba3af]">Backlog</div>
                  </div>
                  <div>
                    <div className="type-body font-semibold text-white">2</div>
                    <div className="type-sm text-[#9ba3af]">In Progress</div>
                  </div>
                  <div>
                    <div className="type-body font-semibold text-white">1</div>
                    <div className="type-sm text-[#9ba3af]">Blocked</div>
                  </div>
                  <div>
                    <div className="type-body font-semibold text-white">2</div>
                    <div className="type-sm text-[#9ba3af]">Done</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
