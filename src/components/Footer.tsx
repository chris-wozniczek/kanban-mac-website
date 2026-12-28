export function Footer() {
  return (
    <footer className="border-t border-[rgba(17,19,24,0.09)] bg-[#f4f5f7] py-10">
      <div className="mx-auto flex max-w-[1180px] flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-center sm:px-8">
        <div className="flex items-center gap-2.5">
          <img
            src="/app-icon.png"
            alt="kanban-mac"
            width={22}
            height={22}
            className="h-5.5 w-5.5 rounded-[5px]"
          />
          <span className="type-sm font-semibold text-[#111318]">kanban-mac</span>
          <span className="type-sm text-[#525866]">
            Built by{' '}
            <a
              href="https://x.com/Chris_Wozniczek"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#111318] underline decoration-[rgba(17,19,24,0.28)] underline-offset-4 transition-[text-decoration-color] duration-150 hover:decoration-[#111318]"
            >
              Chris Wozniczek
            </a>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-6 type-sm text-[#525866]">
          <a
            href="https://github.com/chris-wozniczek/kanban-mac"
            target="_blank"
            rel="noreferrer"
            className="no-underline transition-[color] duration-150 hover:text-[#111318]"
          >
            App source
          </a>
          <a
            href="https://github.com/chris-wozniczek/kanban-mac-website"
            target="_blank"
            rel="noreferrer"
            className="no-underline transition-[color] duration-150 hover:text-[#111318]"
          >
            Website source
          </a>
          <a
            href="https://x.com/Chris_Wozniczek"
            target="_blank"
            rel="noreferrer"
            className="no-underline transition-[color] duration-150 hover:text-[#111318]"
          >
            @Chris_Wozniczek
          </a>
        </div>
      </div>
    </footer>
  )
}
