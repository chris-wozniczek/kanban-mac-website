import { useEffect, useRef, useState } from 'react'
import {
  Archive, ArrowDown, ArrowUpRight, Check, Code2, Copy, FileText, Github,
  Keyboard, Laptop, Layers3, MonitorSmartphone, Moon, Smartphone, Sun, Tags, Terminal,
} from 'lucide-react'

const REPO_URL = 'https://github.com/chris-wozniczek/kanban-mac'
const RELEASES_URL = `${REPO_URL}/releases/latest`
const BREW_COMMAND = 'brew install --cask kanban-mac'
const BREW_SETUP = 'brew tap chris-wozniczek/tap\nbrew trust chris-wozniczek/tap'
const NAV = [
  ['#overview', 'Overview'],
  ['#platforms', 'iPhone & Mac'],
  ['#features', 'Features'],
  ['#install', 'Install'],
]

const FEATURES = [
  { icon: Layers3, title: 'Native SwiftUI & SwiftData', description: 'Fast startup, familiar controls, and the same data model on Mac and iPhone.' },
  { icon: Keyboard, title: 'Keyboard-First on Mac', description: 'Capture a task, filter your board, or move a card without leaving the keyboard.' },
  { icon: FileText, title: 'Full Markdown Notes', description: 'Keep checklists, links, and project notes right on the card. Switch between Write and Preview anytime.' },
  { icon: Tags, title: 'Priorities, Labels & Due Dates', description: 'See what needs attention with priority markers, custom labels, and due date badges.' },
  { icon: Archive, title: 'Local-First & Portable', description: 'Archive finished work and export your board as Markdown or JSON. Your data stays on your device.' },
  { icon: Code2, title: 'Open Source & Free', description: 'No subscription or account. Browse the code and follow development on GitHub.' },
]

function Brand() {
  return (
    <a href="#overview" className="brand">
      <img src="/app-icon.png" alt="" width={32} height={32} />
      <span>Kanban Mac</span>
    </a>
  )
}

function CopyCommand({ hero = false }: { hero?: boolean }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timeout = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timeout.current), [])

  async function copy() {
    window.clearTimeout(timeout.current)
    try {
      await navigator.clipboard.writeText(BREW_COMMAND)
      setStatus('copied')
      timeout.current = window.setTimeout(() => setStatus('idle'), 2500)
    } catch {
      setStatus('failed')
    }
  }

  return (
    <div className="copy-action">
      <button
        type="button"
        className={`button copy-button ${hero ? 'button-primary' : ''}`}
        onClick={copy}
        aria-label={`Copy command: ${BREW_COMMAND}`}
      >
        <Terminal size={17} aria-hidden="true" />
        <code>{BREW_COMMAND}</code>
        <span className="copy-indicator" aria-hidden="true">
          {status === 'copied' ? <><Check size={15} /> Copied</> : <Copy size={15} />}
        </span>
      </button>
      <span className={status === 'failed' ? 'copy-error' : 'sr-only'} role="status">
        {status === 'copied' ? 'Copied' : status === 'failed' ? <>Copy unavailable. Run <code>{BREW_COMMAND}</code> in Terminal.</> : ''}
      </span>
    </div>
  )
}

function MacScreen({ dark = false, lazy = false }: { dark?: boolean; lazy?: boolean }) {
  return (
    <img
      className={`mac-screen ${dark ? 'mac-screen-dark' : ''}`}
      src={dark ? '/screenshots/macos-board-dark.png' : '/screenshots/macos-board.png'}
      alt={`Kanban on macOS in ${dark ? 'dark' : 'light'} mode, showing the project sidebar and all four columns of the Personal Website v2 board`}
      width={1280}
      height={800}
      loading={lazy ? 'lazy' : 'eager'}
    />
  )
}

const PHONE_SCREENS = {
  light: 'ios-board',
  dark: 'ios-board-dark',
  detail: 'ios-detail',
}

function PhoneScreen({ variant = 'light', lazy = false }: { variant?: keyof typeof PHONE_SCREENS; lazy?: boolean }) {
  return (
    <div className="phone">
      <img
        src={`/screenshots/${PHONE_SCREENS[variant]}.png`}
        alt={variant === 'detail' ? 'Kanban task editor on iPhone with Markdown notes, status, priority, due date and labels' : `Kanban board on iPhone in ${variant} mode with four status tabs and three Backlog cards`}
        width={1206}
        height={2622}
        loading={lazy ? 'lazy' : 'eager'}
      />
      <span className="phone-island" aria-hidden="true" />
    </div>
  )
}

function Hero() {
  const [theme, setTheme] = useState<'Light' | 'Dark'>('Light')
  const dark = theme === 'Dark'
  return (
    <section className="hero" id="overview" aria-labelledby="hero-title">
      <div className="wrap">
        <div className="hero-intro">
          <p className="pill"><span aria-hidden="true" />Native for macOS 14+ &amp; iOS 17+</p>
          <h1 id="hero-title">Your Kanban board,<br className="desktop-break" /> native on Mac and iPhone.</h1>
          <p className="hero-description">
            A fast, local-first task board built with SwiftUI and SwiftData. Mac and iPhone share the same data model, with no Electron overhead and no cloud account.
          </p>
          <div className="hero-actions">
            <CopyCommand hero />
            <a className="button" href={REPO_URL}><Github size={17} aria-hidden="true" /> View on GitHub <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
          <a className="quiet-link" href="#install">All installation options <ArrowDown size={13} aria-hidden="true" /></a>
        </div>

        <div className="hero-stage">
          <div className="stage-bar">
            <span className="stage-label"><MonitorSmartphone size={16} aria-hidden="true" /> macOS &amp; iOS preview</span>
            <div className="theme-toggle" role="group" aria-label="macOS &amp; iOS preview appearance">
              {(['Light', 'Dark'] as const).map((option) => {
                const Icon = option === 'Light' ? Sun : Moon
                return (
                  <button type="button" key={option} aria-pressed={theme === option} onClick={() => setTheme(option)}>
                    <Icon size={13} aria-hidden="true" /> {option}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="stage-devices">
            <div className="stage-mac"><MacScreen dark={dark} /></div>
            <div className="stage-phone"><PhoneScreen variant={dark ? 'dark' : 'light'} /></div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Platforms() {
  return (
    <section className="section platforms" id="platforms" aria-labelledby="platforms-title">
      <div className="wrap">
        <div className="section-intro">
          <p className="eyebrow">The native apps</p>
          <h2 id="platforms-title">Designed for iPhone, built for Mac.</h2>
          <p>Check what’s next on your iPhone, or spread out across four columns on your Mac. Each app fits the way you work on that device.</p>
        </div>

        <div className="phone-gallery">
          <figure className="phone-card">
            <div className="phone-card-stage"><PhoneScreen lazy /></div>
            <figcaption>
              <p className="eyebrow">01 / iPhone board</p>
              <h3>See what’s next at a glance.</h3>
              <p>Switch between Backlog, In Progress, Blocked, and Done. Search tasks, spot priority and due-date badges, or tap <strong>+ Add a card</strong>.</p>
            </figcaption>
          </figure>
          <figure className="phone-card">
            <div className="phone-card-stage"><PhoneScreen variant="detail" lazy /></div>
            <figcaption>
              <p className="eyebrow">02 / iPhone task editor</p>
              <h3>Keep the details on the card.</h3>
              <p>Write and preview Markdown notes. Set status, priority, and due date, and organize cards with <strong>#labels</strong>.</p>
            </figcaption>
          </figure>
        </div>

        <div className="dark-band">
          <div className="dark-band-copy">
            <p className="eyebrow"><Moon size={15} aria-hidden="true" /> macOS · Dark Mode</p>
            <h3>Keep moving, hands on the keys.</h3>
            <p>Manage your board with Mac shortcuts, then archive finished cards or export your work.</p>
            <ul className="shortcut-list">
              <li><kbd>⌘N</kbd> New Task</li>
              <li><kbd>⌘F</kbd> Instant Filter</li>
              <li><kbd>⌘1–4</kbd> Move Columns</li>
              <li><span className="shortcut-icon"><Archive size={15} aria-hidden="true" /></span> Archive &amp; Export</li>
            </ul>
          </div>
          <MacScreen dark lazy />
        </div>
      </div>
    </section>
  )
}

function Features() {
  return (
    <section className="section" id="features" aria-labelledby="features-title">
      <div className="wrap">
        <div className="section-intro">
          <p className="eyebrow">Features</p>
          <h2 id="features-title">A board that stays out of your way.</h2>
          <p>Capture, organize, and finish your tasks without an account or a browser tab.</p>
        </div>
        <div className="feature-grid">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <article className="feature-card" key={title}>
              <span className="icon-tile"><Icon size={21} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Install() {
  return (
    <section className="section install-section" id="install" aria-labelledby="install-title">
      <div className="wrap">
        <div className="section-intro">
          <p className="eyebrow">Installation</p>
          <h2 id="install-title">Get started with Kanban.</h2>
          <p>Download the Mac app or build Kanban for iPhone from source.</p>
        </div>
        <div className="install-grid">
          <article className="install-card">
            <span className="icon-tile"><Laptop size={22} aria-hidden="true" /></span>
            <h3>macOS <span className="version">14+</span></h3>
            <p>Install with Homebrew or download the latest release ZIP.</p>
            <CopyCommand />
            <details>
              <summary>First time using the Homebrew tap?</summary>
              <p>Run these before the install command. Older versions of Homebrew can skip <code>brew trust</code>.</p>
              <pre><code>{BREW_SETUP}</code></pre>
            </details>
            <a className="text-link" href={RELEASES_URL}>GitHub Releases <ArrowUpRight size={15} aria-hidden="true" /></a>
          </article>
          <article className="install-card">
            <span className="icon-tile"><Smartphone size={22} aria-hidden="true" /></span>
            <h3>iOS <span className="version">17+</span></h3>
            <p>Build the iPhone app from source with Xcode.</p>
            <ol className="install-steps">
              <li>Clone the repo and open <code>KanbanMac.xcodeproj</code>.</li>
              <li>Select the <code>KanbanIOS</code> scheme.</li>
              <li>Choose an iPhone simulator or device running iOS 17+ and press Run.</li>
            </ol>
            <a className="text-link" href={`${REPO_URL}#build--run`}>View build instructions <ArrowUpRight size={15} aria-hidden="true" /></a>
          </article>
        </div>
      </div>
    </section>
  )
}

export function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="wrap header-inner">
          <Brand />
          <nav className="site-nav" aria-label="Primary">
            {NAV.map(([href, title]) => <a href={href} key={href}>{title}</a>)}
          </nav>
          <a className="button nav-github" href={REPO_URL}><Github size={16} aria-hidden="true" /> GitHub</a>
        </div>
      </header>
      <main id="main">
        <Hero />
        <Platforms />
        <Features />
        <Install />
      </main>
      <footer className="site-footer">
        <div className="wrap footer-inner">
          <div>
            <Brand />
            <p>Built by <a href="https://x.com/Chris_Wozniczek">Chris Wozniczek</a>.</p>
          </div>
          <nav aria-label="Footer">
            <a href={REPO_URL}>GitHub</a>
            <a href={RELEASES_URL}>Releases</a>
            <a href="https://opensource.org/license/mit">MIT License</a>
            <a href="https://github.com/chris-wozniczek/kanban-mac-website">Website source</a>
          </nav>
        </div>
      </footer>
    </>
  )
}
