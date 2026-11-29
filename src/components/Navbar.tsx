import { useState, useEffect } from 'react'
import { ArrowUpRight, Menu, X, Command } from 'lucide-react'
import { MobileLampButton } from './LampToggle'

export default function Navbar({
  hasExperience = false,
  hasGallery = false,
}: {
  hasExperience?: boolean
  hasGallery?: boolean
}) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  const navLinks = [
    { href: '#home', label: 'Home' },
    { href: '#projects', label: 'Projects' },
    { href: '#about', label: 'Stack' },
    ...(hasExperience ? [{ href: '#experience', label: 'Experience' }] : []),
    { href: '#education', label: 'Education' },
    { href: '#certifications', label: 'Certifications' },
    ...(hasGallery ? [{ href: '#gallery', label: 'Gallery' }] : []),
    { href: '#contact', label: 'Contact' },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const handleNavClick = (href: string) => {
    setOpen(false)
    setTimeout(() => {
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
    }, 40)
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 lg:px-10 pt-4 pointer-events-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Left: Minimalist MY monogram */}
        <a
          href="#home"
          className="pointer-events-auto inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-full bg-[var(--bg-glass)] backdrop-blur-md border border-[var(--border-strong)] hover:border-amber-500/45 transition-colors shadow-sm"
          aria-label="Mohammed Yousuf Home"
        >
          <span className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.8)]" />
          <span className="font-sans font-bold text-sm tracking-tight text-[var(--text-primary)]">
            MY
          </span>
        </a>

        {/* Center: Floating glass pill */}
        <nav
          aria-label="Primary"
          className={`pointer-events-auto hidden lg:flex items-center gap-1 px-2 py-1.5 rounded-full backdrop-blur-md border transition-all duration-300 ${
            scrolled
              ? 'bg-[var(--bg-glass)] border-[var(--border-strong)] shadow-lg'
              : 'bg-[var(--bg-glass)] border-[var(--border-hairline)]'
          }`}
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="px-3.5 py-1.5 rounded-full text-[0.8125rem] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-all duration-200 whitespace-nowrap"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Cmd+K trigger + CTA + Mobile Lamp & Hamburger */}
        <div className="pointer-events-auto flex items-center gap-2 md:mr-14 lg:mr-16">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('open-command-palette'))}
            title="Open Command Palette (Ctrl+K)"
            aria-label="Open Command Palette"
            className="hidden md:inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-full bg-[var(--bg-glass)] backdrop-blur-md border border-[var(--border-strong)] hover:border-amber-500/45 font-mono text-[0.7rem] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Command size={12} className="text-amber-600 dark:text-amber-400" />
            <span>K</span>
          </button>

          <a
            href="#contact"
            className="hidden sm:inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2 rounded-full bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#09090B] text-[0.8125rem] font-semibold hover:bg-amber-600 hover:text-white dark:hover:bg-amber-400 dark:hover:text-[#09090B] transition-colors duration-200 shadow-sm whitespace-nowrap"
          >
            Let&apos;s Connect
            <ArrowUpRight size={15} />
          </a>

          <MobileLampButton />

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-[var(--bg-glass)] backdrop-blur-md border border-[var(--border-strong)] text-[var(--text-primary)] hover:border-amber-500/45 transition-colors"
            style={{ touchAction: 'manipulation' }}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer / Sheet */}
      {open && (
        <div
          className="pointer-events-auto lg:hidden fixed inset-0 top-0 z-40 flex flex-col justify-between bg-[var(--bg-canvas)]/98 backdrop-blur-xl px-6 pt-24 pb-8"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close navigation menu"
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-[var(--bg-card)] border border-[var(--border-strong)] flex items-center justify-center text-[var(--text-primary)]"
          >
            <X size={18} />
          </button>

          <nav className="flex flex-col gap-1.5 overflow-y-auto">
            {navLinks.map((link, idx) => (
              <button
                key={link.href}
                type="button"
                onClick={() => handleNavClick(link.href)}
                className="flex items-center justify-between py-3 px-4 rounded-xl text-left border border-transparent hover:border-[var(--border-hairline)] hover:bg-[var(--bg-card)] transition-all min-h-[50px]"
                style={{ touchAction: 'manipulation' }}
              >
                <span className="font-sans text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  {link.label}
                </span>
                <span className="font-mono text-xs text-amber-600 dark:text-amber-500/75">
                  0{idx + 1}
                </span>
              </button>
            ))}
          </nav>

          <div className="pt-6 border-t border-[var(--border-hairline)] space-y-2.5">
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                setTimeout(() => window.dispatchEvent(new CustomEvent('open-command-palette')), 50)
              }}
              className="pill-cta-secondary w-full justify-center font-mono text-xs"
            >
              <Command size={14} className="text-amber-600 dark:text-amber-400" />
              Quick Command Menu
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('#contact')}
              className="pill-cta-primary w-full justify-center"
            >
              Let&apos;s Connect
              <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
