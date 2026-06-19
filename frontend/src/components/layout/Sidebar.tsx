import { useEffect, useState } from 'react'

type SectionId = 'home' | 'about' | 'gallery' | 'contact'
type NavLinkItem = { label: string; section: SectionId; highlight?: 'login' | 'register' }

const sectionLinks: NavLinkItem[] = [
  { label: 'Home', section: 'home' },
  { label: 'Services', section: 'gallery' },
  { label: 'About', section: 'about' },
  { label: 'Reviews', section: 'about' },
  { label: 'Contact', section: 'contact' },
  { label: 'Login', section: 'home', highlight: 'login' },
  { label: 'Register', section: 'home', highlight: 'register' },
]

function Sidebar() {
  const [activeSection, setActiveSection] = useState<SectionId>('home')
  const [isOpen, setIsOpen] = useState(false)

  const updateActiveSection = () => {
    const scrollPosition = window.scrollY + 160
    let currentSection: SectionId = 'home'

    sectionLinks.forEach((link) => {
      const section = document.getElementById(link.section)

      if (section && section.offsetTop <= scrollPosition) {
        currentSection = link.section
      }
    })

    setActiveSection(currentSection)
  }

  const scrollToSection = (link: NavLinkItem) => {
    setActiveSection(link.section)
    setIsOpen(false)
    document.getElementById(link.section)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
    window.history.pushState(null, '', `#${link.section}`)

    if (link.highlight) {
      window.setTimeout(() => {
        window.dispatchEvent(new Event('highlight-login-card'))
      }, 450)
    }
  }

  useEffect(() => {
    const frameId = window.requestAnimationFrame(updateActiveSection)
    window.addEventListener('scroll', updateActiveSection, { passive: true })
    window.addEventListener('resize', updateActiveSection)

    return () => {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('scroll', updateActiveSection)
      window.removeEventListener('resize', updateActiveSection)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''

    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const renderContent = () => (
    <>
      <div>
        <button
          type="button"
          onClick={() => scrollToSection(sectionLinks[0])}
          className="flex min-h-12 min-w-0 items-center gap-3 text-left"
        >
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-amber-200/25 bg-amber-100/10 text-xl font-black text-amber-100 shadow-[0_0_30px_rgba(245,213,145,0.12)]">
            CC
          </span>
          <span className="min-w-0">
            <span className="block truncate text-lg font-semibold tracking-wide text-stone-50">
              Classic Cuts
            </span>
            <span className="block truncate text-xs uppercase tracking-[0.28em] text-amber-200/70">
              BarberShop
            </span>
          </span>
        </button>

        <nav className="mt-8 grid gap-2">
          {sectionLinks.map((link) => {
            const isActive = activeSection === link.section && !link.highlight

            return (
              <button
                key={`${link.label}-${link.section}`}
                type="button"
                onClick={() => scrollToSection(link)}
                className={`min-h-11 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition hover:border-amber-200/40 hover:bg-amber-100/10 hover:text-amber-100 ${
                  isActive
                    ? 'border-amber-200/30 bg-amber-100/10 text-amber-100'
                    : 'border-transparent text-stone-300'
                }`}
              >
                {link.label}
              </button>
            )
          })}
        </nav>
      </div>

      <div className="mt-8 rounded-2xl border border-amber-200/20 bg-emerald-950/60 p-4 shadow-[0_0_35px_rgba(20,83,45,0.25)]">
        <p className="text-xs uppercase tracking-[0.24em] text-amber-200/70">
          Radno vrijeme
        </p>

        <div className="mt-3 space-y-2 text-sm text-stone-300">
          <div className="flex justify-between gap-4">
            <span>Pon - Pet</span>
            <span>08:00 - 20:00</span>
          </div>
          <div className="flex justify-between gap-4">
            <span>Subota</span>
            <span>09:00 - 18:00</span>
          </div>
          <div className="flex justify-between gap-4">
            <span>Nedjelja</span>
            <span>Zatvoreno</span>
          </div>
        </div>
      </div>
    </>
  )

  return (
    <>
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-amber-200/10 bg-[#06110d]/90 px-4 py-3 backdrop-blur-xl lg:hidden">
        <button
          type="button"
          onClick={() => scrollToSection(sectionLinks[0])}
          className="flex min-h-11 min-w-0 items-center gap-3 text-left"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-amber-200/25 bg-amber-100/10 text-lg font-black text-amber-100">
            CC
          </span>
          <span className="min-w-0">
            <span className="block truncate text-base font-semibold tracking-wide text-stone-50">
              Classic Cuts
            </span>
            <span className="block truncate text-[11px] uppercase tracking-[0.22em] text-amber-200/70">
              BarberShop
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => setIsOpen((current) => !current)}
          className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-amber-200/20 bg-black/30 text-amber-100 transition hover:border-amber-200/40 hover:bg-amber-100/10"
          aria-label="Otvori navigaciju"
          aria-expanded={isOpen}
        >
          <span
            className={`absolute h-0.5 w-5 rounded-full bg-current transition duration-300 ${
              isOpen ? 'translate-y-0 rotate-45' : '-translate-y-1.5'
            }`}
          />
          <span
            className={`absolute h-0.5 w-5 rounded-full bg-current transition duration-300 ${
              isOpen ? 'opacity-0' : 'opacity-100'
            }`}
          />
          <span
            className={`absolute h-0.5 w-5 rounded-full bg-current transition duration-300 ${
              isOpen ? 'translate-y-0 -rotate-45' : 'translate-y-1.5'
            }`}
          />
        </button>
      </header>

      <aside className="hidden h-full w-full flex-col justify-between border-b border-amber-200/10 bg-black/25 p-5 backdrop-blur-xl lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:border-b-0 lg:border-r">
        {renderContent()}
      </aside>

      <div
        className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={() => setIsOpen(false)}
      >
        <aside
          className={`flex h-full w-[min(86vw,340px)] flex-col justify-between overflow-y-auto border-r border-amber-200/10 bg-[#07110d] p-5 shadow-[20px_0_60px_rgba(0,0,0,0.45)] transition-transform duration-300 ${
            isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          onClick={(event) => event.stopPropagation()}
        >
          {renderContent()}
        </aside>
      </div>
    </>
  )
}

export default Sidebar
