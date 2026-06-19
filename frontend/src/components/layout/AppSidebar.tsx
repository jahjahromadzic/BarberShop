import { NavLink } from 'react-router-dom'
import type { NavigationGroup } from '../../types/navigation'

interface AppSidebarProps {
  navigationGroups: NavigationGroup[]
  isOpen: boolean
  onClose: () => void
  workspaceLabel: string
}

function AppSidebar({
  navigationGroups,
  isOpen,
  onClose,
  workspaceLabel,
}: AppSidebarProps) {
  const sidebarContent = (
    <>
      <div className="shrink-0">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-amber-200/25 bg-amber-100/10 text-lg font-black text-amber-100 shadow-[0_0_30px_rgba(245,213,145,0.12)]">
            CC
          </span>
          <span className="min-w-0">
            <span className="block truncate text-lg font-semibold tracking-wide text-stone-50">
              Classic Cuts
            </span>
            <span className="block truncate text-xs uppercase tracking-[0.28em] text-amber-200/70">
              {workspaceLabel}
            </span>
          </span>
        </div>
      </div>

      <nav className="mt-8 grid flex-1 content-start gap-4">
        {navigationGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 text-xs font-semibold uppercase tracking-[0.2em] text-amber-200/55">
              {group.label}
            </p>
            <div className="mt-2 grid gap-1">
              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `block min-h-11 rounded-2xl border px-4 py-2.5 text-sm font-medium transition-all duration-300 ${
                      isActive
                        ? 'border-amber-200/35 bg-amber-100/10 text-amber-100 shadow-[0_0_28px_rgba(245,213,145,0.08)]'
                        : 'border-transparent text-stone-300 hover:border-amber-200/25 hover:bg-amber-100/10 hover:text-amber-100'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-5 shrink-0 border-t border-amber-200/10 pt-5 text-xs leading-5 text-stone-500">
        Classic Cuts aplikacija
      </div>
    </>
  )

  return (
    <>
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-[280px] flex-col border-r border-amber-200/10 bg-black/35 p-5 backdrop-blur-xl lg:flex xl:w-[280px]">
        {sidebarContent}
      </aside>

      <div
        className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
      >
        <aside
          className={`flex h-full w-[min(86vw,340px)] flex-col overflow-y-auto border-r border-amber-200/10 bg-[#07110d] p-5 shadow-[20px_0_60px_rgba(0,0,0,0.45)] transition-transform duration-300 ${
            isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          onClick={(event) => event.stopPropagation()}
        >
          {sidebarContent}
        </aside>
      </div>
    </>
  )
}

export default AppSidebar
