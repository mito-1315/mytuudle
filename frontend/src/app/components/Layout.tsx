import { useState } from 'react'
import { Outlet, Link, useLocation, useNavigate } from 'react-router'
import {
  Code2, Home, BookOpen, Swords, BarChart3, User, LogOut,
  Sun, Moon, Menu, ChevronRight, Flame, Star
} from 'lucide-react'
import { useAuth, useTheme } from '../App'

const NAV_ITEMS = [
  { label: 'Home', path: '/home', icon: Home },
  { label: 'Study Materials', path: '/study-material', icon: BookOpen },
  { label: 'Challenges', path: '/challenges', icon: Swords },
  { label: 'Analysis', path: '/analysis', icon: BarChart3 },
  { label: 'Profile', path: '/profile', icon: User },
]

export function Layout() {
  const { user, logout } = useAuth()
  const { dark, toggle } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => { logout(); navigate('/') }

  const pageTitle = NAV_ITEMS.find(n => n.path === location.pathname)?.label ?? 'CodeLearn'

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-border ${!sidebarOpen && 'justify-center'}`}>
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
          <Code2 className="w-5 h-5 text-primary-foreground" />
        </div>
        {sidebarOpen && <span className="text-foreground font-bold tracking-tight">CodeLearn</span>}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ label, path, icon: Icon }) => {
          const active = location.pathname === path
          return (
            <Link key={path} to={path} onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group ${
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              } ${!sidebarOpen ? 'justify-center' : ''}`}
              title={!sidebarOpen ? label : undefined}
            >
              <Icon className="w-4.5 h-4.5 flex-shrink-0" style={{ width: 18, height: 18 }} />
              {sidebarOpen && <span className="text-sm font-medium">{label}</span>}
              {sidebarOpen && active && <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-60" />}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className="border-t border-border p-3 space-y-1">
        {/* Quick stats */}
        {sidebarOpen && user && (
          <div className="px-2 py-2 mb-1 flex items-center gap-4">
            <div className="flex items-center gap-1 text-orange-500">
              <Flame className="w-3.5 h-3.5" />
              <span className="text-xs font-medium">{user.streak}</span>
            </div>
            <div className="flex items-center gap-1 text-yellow-500">
              <Star className="w-3.5 h-3.5" />
              <span className="text-xs font-medium">{user.xp.toLocaleString()} XP</span>
            </div>
          </div>
        )}

        {/* User */}
        {sidebarOpen && user ? (
          <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg bg-muted">
            <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold text-primary">{user.name.charAt(0)}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium text-foreground truncate">{user.name}</div>
              <div className="text-xs text-muted-foreground truncate">{user.level}</div>
            </div>
          </div>
        ) : !sidebarOpen && user ? (
          <div className="flex justify-center py-1">
            <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
              <span className="text-xs font-bold text-primary">{user.name.charAt(0)}</span>
            </div>
          </div>
        ) : null}

        <button onClick={handleLogout}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all ${!sidebarOpen ? 'justify-center' : ''}`}
          title={!sidebarOpen ? 'Logout' : undefined}
        >
          <LogOut className="w-4.5 h-4.5 flex-shrink-0" style={{ width: 17, height: 17 }} />
          {sidebarOpen && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex flex-col bg-sidebar border-r border-border transition-all duration-300 flex-shrink-0 ${sidebarOpen ? 'w-56' : 'w-16'}`}>
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-56 h-full bg-sidebar border-r border-border flex flex-col">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-14 flex items-center justify-between px-6 border-b border-border bg-card flex-shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => { setSidebarOpen(s => !s); setMobileOpen(s => !s) }}
              className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-all">
              <Menu className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
            </button>
            <h1 className="text-foreground" style={{ fontSize: '1rem', fontWeight: 600, lineHeight: 1.5 }}>{pageTitle}</h1>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggle}
              className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-all">
              {dark ? <Sun className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} /> : <Moon className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />}
            </button>
            <Link to="/profile"
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full bg-muted hover:bg-accent transition-all">
              <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-primary">{user?.name.charAt(0)}</span>
              </div>
              <span className="text-xs font-medium text-foreground hidden sm:block">{user?.name}</span>
            </Link>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
