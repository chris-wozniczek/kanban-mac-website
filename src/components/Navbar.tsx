import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'

const REPO_URL = 'https://github.com/chris-wozniczek/kanban-mac'

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,border-color,backdrop-filter,box-shadow] duration-200 ${
        scrolled
          ? 'bg-[#f4f5f7]/88 backdrop-blur-md border-b border-[rgba(17,19,24,0.09)] shadow-[0_1px_12px_rgba(17,19,24,0.04)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between px-5 sm:px-8">
        <div className="flex items-center gap-3">
          <a
            href="#"
            className="flex items-center gap-2.5 text-[#111318] no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3b495e]"
          >
            <img
              src="/app-icon.png"
              alt="kanban-mac app icon"
              width={28}
              height={28}
              className="h-7 w-7 rounded-[7px] shadow-[0_1px_3px_rgba(17,19,24,0.18)]"
            />
            <span className="text-[1.0625rem] font-semibold tracking-[-0.025em]">
              kanban-mac
            </span>
          </a>
          <span className="hidden text-[#9ca3af] sm:inline" aria-hidden="true">
            /
          </span>
          <a
            href="https://x.com/Chris_Wozniczek"
            target="_blank"
            rel="noreferrer"
            className="hidden type-sm text-[#525866] no-underline transition-[color] duration-150 hover:text-[#111318] sm:inline"
          >
            by Chris Wozniczek
          </a>
        </div>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          <a
            href="#workflow"
            className="type-sm font-medium text-[#525866] no-underline transition-[color] duration-150 hover:text-[#111318]"
          >
            Workflow
          </a>
          <a
            href="#keyboard"
            className="type-sm font-medium text-[#525866] no-underline transition-[color] duration-150 hover:text-[#111318]"
          >
            Keyboard
          </a>
          <a
            href="#portability"
            className="type-sm font-medium text-[#525866] no-underline transition-[color] duration-150 hover:text-[#111318]"
          >
            Export
          </a>
          <a
            href="#install"
            className="type-sm font-medium text-[#525866] no-underline transition-[color] duration-150 hover:text-[#111318]"
          >
            Install
          </a>
        </nav>

        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(17,19,24,0.12)] bg-white/85 px-3.5 py-1.5 type-sm font-medium text-[#111318] no-underline shadow-[0_1px_2px_rgba(17,19,24,0.04)] transition-[background-color,border-color] duration-150 hover:border-[rgba(17,19,24,0.24)] hover:bg-white"
        >
          <span>GitHub</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[#525866]" strokeWidth={1.75} />
        </a>
      </div>
    </header>
  )
}
