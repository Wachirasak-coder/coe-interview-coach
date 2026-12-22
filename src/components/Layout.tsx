import { NavLink, Outlet } from 'react-router-dom'
import { House as HomeIcon, FolderKanban, ListChecks, Mic, Library, Settings } from 'lucide-react'
import Logo from './Logo'
import { useTheme } from '../lib/appState'
import { useAppStyle } from '../lib/styles'

const NAV = [
  { to: '/', label: 'หน้าแรก', icon: HomeIcon, end: true },
  { to: '/works', label: 'ผลงานของฉัน', icon: FolderKanban },
  { to: '/questions', label: 'คำถาม', icon: ListChecks },
  { to: '/practice', label: 'โหมดซ้อม', icon: Mic },
  { to: '/library', label: 'คลังคำถาม', icon: Library },
]

export default function Layout() {
  useTheme() // applies light / dark on every page, not only in Settings
  const [style] = useAppStyle()
  const gradientHeader = style === 'studio'
  const wordmark = style === 'cinema' ? 'COE COACH' : 'COE Interview Coach'

  return (
    <div className="min-h-screen flex flex-col w-full overflow-x-clip">
      <header
        className="no-print sticky top-0 z-20"
        style={
          gradientHeader
            ? { background: 'var(--primary-gradient)', color: '#FFFFFF' }
            : { background: 'var(--bg)', borderBottom: '1px solid var(--border)' }
        }
      >
        <div className="max-w-6xl mx-auto h-16 px-4 md:px-6 flex items-center gap-3">
          <NavLink to="/" className="flex items-center gap-2.5 shrink-0" aria-label="หน้าแรก">
            <Logo size={34} />
            <span
              className="text-lg md:text-xl font-bold font-head"
              style={{ color: gradientHeader ? '#FFFFFF' : style === 'cinema' ? 'var(--primary)' : 'var(--text)' }}
            >
              {wordmark}
            </span>
          </NavLink>
          <nav className="hidden md:flex flex-1 justify-center gap-1" aria-label="เมนูหลัก">
            {NAV.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className="px-4 py-2 rounded-full text-sm transition"
                style={({ isActive }) => ({
                  fontWeight: isActive ? 700 : 400,
                  color: gradientHeader ? '#FFFFFF' : isActive ? 'var(--text)' : 'var(--text-muted)',
                  background: isActive ? (gradientHeader ? 'rgba(255,255,255,.18)' : 'var(--surface-alt)') : 'transparent',
                })}
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <NavLink
            to="/settings"
            aria-label="ตั้งค่า"
            className="ml-auto md:ml-0 w-11 h-11 rounded-full grid place-items-center"
            style={{
              border: `1px solid ${gradientHeader ? 'rgba(255,255,255,.5)' : 'var(--border)'}`,
              color: gradientHeader ? '#FFFFFF' : 'var(--text)',
            }}
          >
            <Settings size={18} />
          </NavLink>
        </div>
      </header>

      <main className="flex-1 min-w-0 pb-20 md:pb-0">
        <Outlet />
      </main>

      <nav
        aria-label="เมนูหลัก"
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-20 flex justify-around items-center pt-2 pb-3 border-t"
        style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
      >
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className="flex flex-col items-center gap-0.5 text-[11px] px-2 min-w-11"
            style={({ isActive }) => ({
              color: isActive ? (style === 'stories' ? 'var(--text)' : 'var(--primary)') : 'var(--text-muted)',
              fontWeight: isActive ? 700 : 400,
            })}
          >
            <Icon size={22} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
