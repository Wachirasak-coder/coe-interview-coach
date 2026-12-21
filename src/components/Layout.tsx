import { NavLink, Outlet } from 'react-router-dom'
import { Search, FolderKanban, ListChecks, Dumbbell, Library, Settings } from 'lucide-react'
import ThemePicker from './ThemePicker'

const NAV = [
  { to: '/', label: 'หน้าแรก', icon: Search, end: true },
  { to: '/works', label: 'ผลงานของฉัน', icon: FolderKanban },
  { to: '/questions', label: 'คำถาม', icon: ListChecks },
  { to: '/practice', label: 'โหมดซ้อม', icon: Dumbbell },
  { to: '/library', label: 'คลังคำถาม', icon: Library },
]

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Top header: logo, centred tabs on desktop, settings on the right */}
      <header
        className="no-print sticky top-0 z-20 border-b"
        style={{ background: 'var(--header-bg)', borderColor: 'var(--border)' }}
      >
        <div className="max-w-6xl mx-auto h-16 px-4 md:px-6 flex items-center gap-4">
          <NavLink to="/" className="text-xl font-bold shrink-0" style={{ color: 'var(--primary)' }}>
            COE Coach
          </NavLink>
          <nav className="hidden md:flex flex-1 justify-center gap-1">
            {NAV.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-full text-sm transition hover:bg-[var(--surface-alt)] ${
                    isActive ? 'font-semibold' : 'text-[var(--text-muted)]'
                  }`
                }
              >
                {({ isActive }) => (
                  <span className="relative">
                    {label}
                    {isActive && (
                      <span className="absolute left-0 right-0 -bottom-2 h-0.5 rounded" style={{ background: 'var(--primary)' }} />
                    )}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
          <ThemePicker />
          <NavLink
            to="/settings"
            aria-label="ตั้งค่า"
            className={({ isActive }) =>
              ` w-10 h-10 rounded-full grid place-items-center border transition hover:shadow ${
                isActive ? 'font-semibold' : ''
              }`
            }
            style={{ borderColor: 'var(--border)' }}
          >
            <Settings size={18} />
          </NavLink>
        </div>
      </header>

      <main className="flex-1 pb-20 md:pb-0">
        <Outlet />
      </main>

      {/* Mobile bottom tab bar: grey icons, active in coral */}
      <nav
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-20 flex justify-around items-center pt-2 pb-3 border-t"
        style={{ background: 'var(--header-bg)', borderColor: 'var(--border)' }}
      >
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 text-[10px] px-2 min-w-11 ${isActive ? 'font-semibold' : ''}`
            }
            style={({ isActive }) => ({ color: isActive ? 'var(--primary)' : 'var(--text-muted)' })}
          >
            <Icon size={22} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
