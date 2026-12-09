import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { ApiError, request } from '../lib/api.js'

const STORAGE_KEY = 'minishop_admin'
const AdminAuthContext = createContext(null)

function loadSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    return parsed?.token ? parsed : null
  } catch {
    return null
  }
}

function saveSession(session) {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // penyimpanan tidak tersedia, sesi hanya hidup selama tab terbuka
  }
}

export function AdminAuthProvider({ children }) {
  const [session, setSession] = useState(loadSession)

  const login = useCallback(async (email, password) => {
    const res = await request('/admin/login', { method: 'POST', body: { email, password } })
    const next = { token: res.token, user: res.user }
    saveSession(next)
    setSession(next)
  }, [])

  const logout = useCallback(async () => {
    const token = session?.token
    saveSession(null)
    setSession(null)
    if (token) {
      try {
        await request('/admin/logout', { method: 'POST', token })
      } catch {
        // token sudah dibuang di sisi klien
      }
    }
  }, [session])

  // Pemanggil API admin: otomatis kirim token, dan keluar jika server menjawab 401.
  const call = useCallback(
    async (path, options = {}) => {
      try {
        return await request(path, { ...options, token: session?.token })
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          saveSession(null)
          setSession(null)
        }
        throw err
      }
    },
    [session],
  )

  const value = useMemo(
    () => ({ user: session?.user ?? null, isAuthed: !!session, login, logout, call }),
    [session, login, logout, call],
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAdmin() {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) throw new Error('useAdmin harus dipakai di dalam AdminAuthProvider')
  return ctx
}