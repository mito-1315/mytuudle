import { useState, createContext, useContext, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router'
import { LoginPage } from './components/LoginPage'
import { AdminLoginPage } from './components/AdminLoginPage'
import { RegisterPage } from './components/RegisterPage'
import { Layout } from './components/Layout'
import { HomePage } from './components/HomePage'
import { StudyMaterialPage } from './components/StudyMaterialPage'
import { ChallengesPage } from './components/ChallengesPage'
import { QuestionPage } from './components/QuestionPage'
import { ProfilePage } from './components/ProfilePage'
import { EditProfilePage } from './components/EditProfilePage'
import { AnalysisPage } from './components/AnalysisPage'
import { AdminPanel } from './components/AdminPanel'
import { userService } from './services/user.service'
import { authService } from './services/auth.service'
import { adminService } from './services/admin.service'

export type User = {
  id: string;
  name: string;
  username: string;
  email: string;
  role: 'student' | 'admin';
  college?: string;
  department?: string;
  year?: number;
  registerNumber?: string;
  section?: string;
  streak: number;
  xp: number;
  rank?: number;
  level?: string;
  preferredLang?: string;
  difficulty?: string;
  bio?: string;
  memberSince?: string;
  problemsSolved: number;
  acceptanceRate?: number;
  rating?: number;
  totalSubmissions?: number;
  longestStreak?: number;
  pfpLink?: string;
}

type ThemeCtx = { dark: boolean; toggle: () => void }
type AuthCtx = {
  user: User | null;
  login: (u: User) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

export const ThemeContext = createContext<ThemeCtx>({ dark: true, toggle: () => {} })
export const AuthContext = createContext<AuthCtx>({
  user: null,
  login: () => {},
  logout: () => {},
  updateUser: () => {},
})
export const useTheme = () => useContext(ThemeContext)
export const useAuth = () => useContext(AuthContext)

function ProtectedLayout() {
  const { user } = useContext(AuthContext)
  if (!user) return <Navigate to="/" replace />
  if (user.role === 'admin') return <Navigate to="/admin" replace />
  return <Layout />
}

function AdminRoute() {
  const { user } = useContext(AuthContext)
  if (!user) return <Navigate to="/superUserAdmin" replace />
  if (user.role !== 'admin') return <Navigate to="/home" replace />
  return <AdminPanel />
}

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('cl-theme') !== 'light')
  const [user, setUser] = useState<User | null>(null)
  const [checkingAuth, setCheckingAuth] = useState(true)

  useEffect(() => {
    const root = document.documentElement
    dark ? root.classList.add('dark') : root.classList.remove('dark')
    localStorage.setItem('cl-theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    const checkSession = async () => {
      const token = localStorage.getItem('accessToken')
      const adminToken = localStorage.getItem('adminAccessToken')

      if (token) {
        try {
          const res = await userService.getMe()
          setUser(res.data.user)
        } catch (err) {
          localStorage.removeItem('accessToken')
        }
      } else if (adminToken) {
        const adminUserStr = localStorage.getItem('adminUser')
        if (adminUserStr) {
          try {
            await adminService.getOverview()
            setUser(JSON.parse(adminUserStr))
          } catch (err) {
            localStorage.removeItem('adminAccessToken')
            localStorage.removeItem('adminUser')
          }
        }
      }
      setCheckingAuth(false)
    }

    checkSession()
  }, [])

  useEffect(() => {
    const handleUserLogoutEvent = () => {
      localStorage.removeItem('accessToken')
      setUser(null)
    }

    const handleAdminLogoutEvent = () => {
      localStorage.removeItem('adminAccessToken')
      localStorage.removeItem('adminUser')
      setUser(null)
    }

    window.addEventListener('auth-logout', handleUserLogoutEvent)
    window.addEventListener('admin-logout', handleAdminLogoutEvent)

    return () => {
      window.removeEventListener('auth-logout', handleUserLogoutEvent)
      window.removeEventListener('admin-logout', handleAdminLogoutEvent)
    }
  }, [])

  const handleLogin = (u: User) => {
    setUser(u)
  }

  const handleLogout = async () => {
    if (user?.role === 'admin') {
      try { await adminService.adminLogout() } catch (err) {}
      localStorage.removeItem('adminAccessToken')
      localStorage.removeItem('adminUser')
    } else {
      try { await authService.logout() } catch (err) {}
      localStorage.removeItem('accessToken')
    }
    setUser(null)
  }

  const handleUpdateUser = (updates: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null
      const updated = { ...prev, ...updates }
      if (prev.role === 'admin') {
        localStorage.setItem('adminUser', JSON.stringify(updated))
      }
      return updated
    })
  }

  if (checkingAuth) {
    return (
      <div className="h-screen w-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <span className="text-xs text-muted-foreground font-medium">Checking session...</span>
        </div>
      </div>
    )
  }

  return (
    <ThemeContext.Provider value={{ dark, toggle: () => setDark(d => !d) }}>
      <AuthContext.Provider value={{ user, login: handleLogin, logout: handleLogout, updateUser: handleUpdateUser }}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/home'} replace /> : <LoginPage />} />
            <Route path="/superUserAdmin" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/home'} replace /> : <AdminLoginPage />} />
            <Route path="/register" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/home'} replace /> : <RegisterPage />} />
            <Route element={<ProtectedLayout />}>
              <Route path="/home" element={<HomePage />} />
              <Route path="/study-material" element={<StudyMaterialPage />} />
              <Route path="/challenges" element={<ChallengesPage />} />
              <Route path="/question/:id" element={<QuestionPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/edit-profile" element={<EditProfilePage />} />
              <Route path="/analysis" element={<AnalysisPage />} />
              <Route path="*" element={<Navigate to="/home" replace />} />
            </Route>
            <Route path="/admin/*" element={<AdminRoute />} />
          </Routes>
        </BrowserRouter>
      </AuthContext.Provider>
    </ThemeContext.Provider>
  )
}
