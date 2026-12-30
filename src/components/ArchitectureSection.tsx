import { useState } from 'react'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { useReveal } from '../hooks/useReveal'

const REPO_URL = 'https://github.com/chris-wozniczek/kanban-mac'

const SPECS = [
  { label: 'macOS 14 or later', value: 'Homebrew Cask or Xcode source build' },
  { label: 'iOS 17 or later', value: 'Xcode source build' },
  { label: 'Frameworks', value: 'SwiftUI and SwiftData' },
  { label: 'Persistence', value: 'Local on-disk SwiftData store' },
  { label: 'Network footprint', value: 'Zero accounts, zero backend requests' },
]

const COMMANDS = {
  brew: `brew tap chris-wozniczek/tap
brew trust chris-wozniczek/tap
brew install --cask kanban-mac`,
  xcode: `git clone https://github.com/chris-wozniczek/kanban-mac.git
cd kanban-mac
open KanbanMac.xcodeproj`,
  cli: `git clone https://github.com/chris-wozniczek/kanban-mac.git
cd kanban-mac
xcodebuild build -project KanbanMac.xcodeproj -scheme KanbanMac -destination 'platform=macOS'
xcodebuild test -project KanbanMac.xcodeproj -scheme KanbanMac -destination 'platform=macOS'`,
}

export function ArchitectureSection() {
  const { ref, visible } = useReveal()
  const [buildMode, setBuildMode] = useState<'brew' | 'xcode' | 'cli'>('brew')
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(COMMANDS[buildMode])
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section
      id="install"
      className="border-t border-[rgba(17,19,24,0.08)] bg-[#eceef2]/70 py-24 sm:py-32"
    >
      <div
        ref={ref}
        data-visible={visible}
        className="reveal-item mx-auto max-w-[1180px] px-5 sm:px-8"
      >
        <div className="grid gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <div>
            <h2 className="type-heading text-[#111318]">
              Install with Homebrew or build from source.
            </h2>
            <p className="type-body mt-4 max-w-[54ch] text-[#525866]">
              Install the universal macOS app with Homebrew, or build either app from source in Xcode. To run the iOS app, select the KanbanIOS scheme and an iPhone or iPhone simulator.
            </p>

            <dl className="mt-8 divide-y divide-[rgba(17,19,24,0.09)] border-y border-[rgba(17,19,24,0.09)]">
              {SPECS.map((spec) => (
                <div
                  key={spec.label}
                  className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                >
                  <dt className="type-sm font-medium text-[#525866]">{spec.label}</dt>
                  <dd className="type-sm font-medium text-[#111318] sm:text-right">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-9">
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 type-sm font-semibold no-underline"
              >
                <span>Explore the source on GitHub</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
              </a>
            </div>
          </div>

          <div className="silver-panel overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(17,19,24,0.08)] bg-[#f8f9fb] px-4 py-3">
              <div
                role="tablist"
                aria-label="Install method"
                className="inline-flex rounded-lg border border-[rgba(17,19,24,0.1)] bg-[#eceef2] p-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={buildMode === 'brew'}
                  onClick={() => setBuildMode('brew')}
                  className={`rounded-md px-3 py-1 type-sm font-medium transition-[background-color,color] duration-150 ${
                    buildMode === 'brew'
                      ? 'bg-white text-[#111318] shadow-xs'
                      : 'text-[#525866] hover:text-[#111318]'
                  }`}
                >
                  Homebrew
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={buildMode === 'xcode'}
                  onClick={() => setBuildMode('xcode')}
                  className={`rounded-md px-3 py-1 type-sm font-medium transition-[background-color,color] duration-150 ${
                    buildMode === 'xcode'
                      ? 'bg-white text-[#111318] shadow-xs'
                      : 'text-[#525866] hover:text-[#111318]'
                  }`}
                >
                  Xcode
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={buildMode === 'cli'}
                  onClick={() => setBuildMode('cli')}
                  className={`rounded-md px-3 py-1 type-sm font-medium transition-[background-color,color] duration-150 ${
                    buildMode === 'cli'
                      ? 'bg-white text-[#111318] shadow-xs'
                      : 'text-[#525866] hover:text-[#111318]'
                  }`}
                >
                  Terminal
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(17,19,24,0.12)] bg-white px-2.5 py-1 type-sm font-medium text-[#111318] transition-[background-color] duration-150 hover:bg-[#f1f3f6]"
              >
                {copied ? (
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

            <pre className="mac-scroll overflow-x-auto bg-[#16181d] p-5 font-mono text-[0.8125rem] leading-relaxed text-[#dbe1ec]">
              <code>{COMMANDS[buildMode]}</code>
            </pre>

            <div className="border-t border-[rgba(17,19,24,0.08)] bg-white px-5 py-4">
              {buildMode === 'brew' ? (
                <div className="space-y-2.5 type-sm text-[#525866]">
                  <p>
                    Installs <code className="font-mono text-[#111318]">Kanban.app</code> to{' '}
                    <code className="font-mono text-[#111318]">/Applications</code> and clears the quarantine flag automatically. Homebrew 7+ requires{' '}
                    <code className="font-mono text-[#111318]">brew trust</code> for third-party taps (older versions can skip it).
                  </p>
                  <p>
                    Ad-hoc signed (no Apple Developer ID). If macOS shows a &ldquo;Not Opened&rdquo; Gatekeeper warning, run:{' '}
                    <code className="rounded bg-[#f1f3f6] px-1.5 py-0.5 font-mono text-[0.78rem] text-[#111318]">
                      xattr -dr com.apple.quarantine /Applications/Kanban.app
                    </code>
                  </p>
                </div>
              ) : (
                <p className="type-sm text-[#525866]">
                  {buildMode === 'xcode'
                    ? 'Select the KanbanMac scheme for macOS or KanbanIOS for iOS. Press ⌘R to run, or ⌘U to run the unit test suite.'
                    : 'Builds the macOS target and runs KanbanMacTests covering sorting, reordering, filtering, archiving, and JSON/Markdown export.'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
