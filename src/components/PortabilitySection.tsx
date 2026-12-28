import { useMemo, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import {
  serializeBoardToJson,
  serializeBoardToMarkdown,
  type Project,
  type TaskItem,
} from '../data/boardData'
import { useReveal } from '../hooks/useReveal'

interface PortabilitySectionProps {
  project: Project
  tasks: TaskItem[]
}

export function PortabilitySection({ project, tasks }: PortabilitySectionProps) {
  const { ref, visible } = useReveal()
  const [format, setFormat] = useState<'json' | 'markdown'>('json')
  const [copied, setCopied] = useState(false)

  const output = useMemo(
    () =>
      format === 'json'
        ? serializeBoardToJson(project, tasks)
        : serializeBoardToMarkdown(project, tasks),
    [format, project, tasks],
  )

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section id="portability" className="py-24 sm:py-32">
      <div
        ref={ref}
        data-visible={visible}
        className="reveal-item mx-auto max-w-[1180px] px-5 sm:px-8"
      >
        <div className="grid gap-12 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
          <div>
            <h2 className="type-heading text-[#111318]">
              Local storage with clean JSON and Markdown export.
            </h2>
            <p className="type-body mt-4 max-w-[52ch] text-[#525866]">
              All projects and tasks persist on disk through SwiftData with zero cloud accounts and zero background sync servers. Export any board to structured JSON or readable Markdown whenever you want a backup or a commit-ready checklist.
            </p>
            <p className="type-body mt-4 max-w-[52ch] text-[#525866]">
              The preview on the right reflects your live changes from the interactive board above, including dragged cards, edited notes, and newly captured tasks.
            </p>
          </div>

          <div className="silver-panel overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(17,19,24,0.08)] bg-[#f8f9fb] px-4 py-3">
              <div
                role="tablist"
                aria-label="Export format"
                className="inline-flex rounded-lg border border-[rgba(17,19,24,0.1)] bg-[#eceef2] p-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={format === 'json'}
                  onClick={() => setFormat('json')}
                  className={`rounded-md px-3 py-1 type-sm font-medium transition-[background-color,color] duration-150 ${
                    format === 'json'
                      ? 'bg-white text-[#111318] shadow-xs'
                      : 'text-[#525866] hover:text-[#111318]'
                  }`}
                >
                  JSON
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={format === 'markdown'}
                  onClick={() => setFormat('markdown')}
                  className={`rounded-md px-3 py-1 type-sm font-medium transition-[background-color,color] duration-150 ${
                    format === 'markdown'
                      ? 'bg-white text-[#111318] shadow-xs'
                      : 'text-[#525866] hover:text-[#111318]'
                  }`}
                >
                  Markdown
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono type-sm text-[#525866]">
                  {project.prefix.toLowerCase()}-board.{format === 'json' ? 'json' : 'md'}
                </span>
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
            </div>

            <pre className="mac-scroll max-h-[380px] overflow-auto bg-[#16181d] p-5 font-mono text-[0.8125rem] leading-relaxed text-[#dbe1ec]">
              <code>{output}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  )
}
