import { NavLink, Outlet } from 'react-router-dom'
import { Home, FolderKanban, ListChecks, Dumbbell, Library, Settings } from 'lucide-react'

const NAV = [
  { to: '/', label: 'หน้าแรก', icon: Home, end: true },
  { to: '/works', label: 'ผลงานของฉัน', icon: FolderKanban },
  { to: '/questions', label: 'คำถาม', icon: ListChecks },
  { to: '/practice', label: 'โหมดซ้อม', icon: Dumbbell },
  { to: '/library', label: 'คลังคำถาม', icon: Library },
  { to: '/settings', label: 'ตั้งค่า', icon: Settings },
]

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <nav className="no-print hidden md:flex md:flex-col md:w-60 shrink-0 p-4 gap-1" style={{ background: 'var(--surface)' }}>
        <div className="px-3 py-4 text-xl font-bold" style={{ color: 'var(--primary)' }}>COE Coach</div>
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-full transition ${
                isActive ? 'bg-[var(--surface-alt)] font-semibold' : 'hover:bg-[var(--surface-alt)]'
              }`
            }
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <main className="flex-1 pb-20 md:pb-0 overflow-y-auto">
        <Outlet />
      </main>

      <nav
        className="no-print md:hidden fixed bottom-0 left-0 right-0 flex justify-around items-center py-2 border-t"
        style={{ background: 'var(--surface)', borderColor: 'var(--surface-alt)' }}
      >
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 text-[10px] px-2 ${isActive ? 'font-semibold' : 'opacity-70'}`
            }
            style={({ isActive }) => ({ color: isActive ? 'var(--primary)' : 'var(--text)' })}
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
