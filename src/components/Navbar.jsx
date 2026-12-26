import { useState } from 'react'
import { Box, Menu, Sparkles, X } from 'lucide-react'
import godsentLogo from '../assets/Godsent logo.png'

const navLinks = [
  { label: 'Profile', href: '#profile' },
  { label: 'Project Portal', href: '#project-portal' },
  { label: 'Meeting/Chat Room', href: '#meeting-room' },
  { label: 'Payment Status', href: '#payment-status' },
  { label: 'Sign In', href: '#signin', signIn: true },
]

const adminNavLinks = [
  { label: 'Dashboard', href: '#admin-home' },
  { label: 'Worker Accounts', href: '#choose-workers' },
  { label: 'Create Account', href: '#create-account' },
  { label: 'Projects', href: '#workers-project-portal' },
  { label: 'Meeting Room', href: '#admin-meeting-room' },
  { label: 'Invitations', href: '#worker-invitations' },
]

function AiToolsMenu({ open, onToggle, pageTitle }) {
  return (
    <div className={`relative ${pageTitle ? 'justify-self-end' : 'max600:px-2 max600:py-[5px]'}`}>
      <button
        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-blue px-[18px] text-[14px] font-bold text-white shadow-[0_2px_8px_rgb(18_96_245_/_18%)] transition-[background,transform] duration-[180ms] hover:-translate-y-px hover:bg-blue-dark max600:min-h-[44px] max600:w-full"
        type="button"
        aria-expanded={open}
        aria-controls="ai-tools-popover"
        onClick={onToggle}
      >
        <Box size={17} strokeWidth={2.4} aria-hidden="true" />
        <span>AI Tools</span>
      </button>
      {open && (
        <div id="ai-tools-popover" className="absolute top-[calc(100%+10px)] right-0 z-10 flex w-[280px] items-center gap-3 whitespace-normal rounded-lg border border-line bg-white p-4 text-[14px] leading-[1.5] text-[#44536a] shadow-[0_12px_32px_rgb(34_49_75_/_14%)] max600:top-[calc(100%+4px)] max600:right-2" role="status">
          <Sparkles className="shrink-0 text-blue" size={19} aria-hidden="true" />
          <span>AI tools are ready for your workspace.</span>
        </div>
      )}
    </div>
  )
}

function AdminNavigation({ currentPath }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="relative z-[5] mx-auto flex min-h-[120px] w-[min(90%,1280px)] items-center justify-start gap-[clamp(20px,3.5vw,50px)] min1100:min-h-[124px] max900:min-h-[112px] max900:w-[90%] max900:gap-5 max600:min-h-[76px]">
      <a className="inline-flex shrink-0 items-center" href="#admin-home" aria-label="Admin dashboard">
        <span className="grid size-[32px] place-items-center rounded-full bg-blue text-white shadow-[0_2px_8px_rgb(18_96_245_/_18%)] max600:size-[32px]" aria-hidden="true">
          <img src={godsentLogo} alt="" className="size-[19px] object-contain" />
        </span>
      </a>

      <button
        className="hidden size-[44px] place-items-center rounded-lg border border-line bg-white text-ink max900:ml-auto max900:grid max900:h-11 max900:w-11"
        type="button"
        aria-label={menuOpen ? 'Close admin navigation' : 'Open admin navigation'}
        aria-expanded={menuOpen}
        aria-controls="admin-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>
      <nav
        id="admin-navigation"
        className={`flex flex-1 items-center justify-between gap-[clamp(20px,2.8vw,40px)] whitespace-nowrap text-[14px] font-bold text-muted max700:gap-[clamp(14px,2vw,22px)] max700:text-[13px] max900:absolute max900:top-[64px] max900:right-0 max900:left-0 max900:items-stretch max900:gap-0 max900:rounded-xl max900:border max900:border-line max900:bg-white max900:p-3 max900:text-[14px] max900:shadow-[0_14px_34px_rgb(34_49_75_/_14%)] ${menuOpen ? 'max900:flex max900:flex-col' : 'max900:hidden'}`}
        aria-label="Admin navigation"
      >
        {adminNavLinks.map((link) => {
          const active = currentPath === link.href
          return (
            <a
              key={link.href}
              href={link.href}
              className={`transition-colors duration-[180ms] hover:text-blue max600:p-[12px] ${active ? 'text-blue' : ''}`.trim()}
              aria-current={active ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </a>
          )
        })}
      </nav>
    </header>
  )
}

function Navbar({ currentPath = '#signin', pageTitle, variant = 'worker' }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)

  if (variant === 'admin') {
    return <AdminNavigation currentPath={currentPath} />
  }

  const workerId = new URLSearchParams(window.location.hash.split('?')[1] || '').get('worker')

  return (
    <header className={`relative z-[5] mx-auto flex min-h-[120px] w-[min(90%,1280px)] items-center ${pageTitle ? 'justify-between' : 'justify-start'} gap-[clamp(20px,3.5vw,50px)] min1100:min-h-[124px] max900:min-h-[112px] max900:w-[90%] max900:gap-5 max600:min-h-[76px] ${pageTitle ? 'min-h-[120px] w-[min(90%,1280px)] max600:min-h-[112px] max380:min-h-[92px]' : ''}`}>
      <a className="inline-flex shrink-0 items-center" href="#signin" aria-label="Home">
        <span className="grid size-[32px] place-items-center rounded-full bg-blue text-white shadow-[0_2px_8px_rgb(18_96_245_/_18%)] max600:size-[32px]" aria-hidden="true">
          <img src={godsentLogo} alt="" className="size-[19px] object-contain" />
        </span>
      </a>

      {pageTitle ? (
        <>
          <h1 id="worker-upload-title" className="absolute left-1/2 m-0 -translate-x-1/2 whitespace-nowrap font-display text-[30px] font-extrabold leading-[1.12] tracking-[-.05em] text-[#203247] max600:text-[20px] max460:text-[16px] max380:text-[13px]">
            {pageTitle.split(' ').map((word, index) => (
              <span className={index === 2 || word.toLowerCase() === 'portal' ? 'text-blue' : undefined} key={`${word}-${index}`}>{index ? ' ' : ''}{word}</span>
            ))}
          </h1>
          <AiToolsMenu open={toolsOpen} onToggle={() => setToolsOpen((open) => !open)} pageTitle={pageTitle} />
        </>
      ) : (
        <>
          <button
            className="hidden size-[44px] place-items-center rounded-lg border border-line bg-white text-ink max900:ml-auto max900:grid max900:h-11 max900:w-11"
            type="button"
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <nav
            id="primary-navigation"
            className={`flex flex-1 items-center justify-between gap-[clamp(20px,2.8vw,40px)] whitespace-nowrap text-[14px] font-bold text-muted max700:gap-[clamp(14px,2vw,22px)] max700:text-[13px] max900:absolute max900:top-[64px] max900:right-0 max900:left-0 max900:items-stretch max900:gap-0 max900:rounded-xl max900:border max900:border-line max900:bg-white max900:p-3 max900:text-[14px] max900:shadow-[0_14px_34px_rgb(34_49_75_/_14%)] ${menuOpen ? 'max900:flex max900:flex-col' : 'max900:hidden'}`}
            aria-label="Main navigation"
          >
            {navLinks.map((link) => {
              const href = link.href === '#project-portal' && workerId
                ? `#project-portal?worker=${encodeURIComponent(workerId)}`
                : link.href
              return (
                <a
                  key={link.href}
                  href={href}
                  className={`transition-colors duration-[180ms] hover:text-blue max600:p-[12px] ${link.signIn ? 'text-[#1f2d40]' : ''} ${currentPath === link.href ? 'text-blue' : ''}`.trim()}
                  aria-current={currentPath === link.href ? 'page' : undefined}
                >
                  {link.label}
                </a>
              )
            })}
            <AiToolsMenu open={toolsOpen} onToggle={() => setToolsOpen((open) => !open)} />
          </nav>
        </>
      )}
    </header>
  )
}

export default Navbar
