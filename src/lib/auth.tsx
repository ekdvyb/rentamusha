import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from 'react'
import { useNavigate } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from './supabase'
import type { Profile } from './types'

const RETURN_KEY = 'rentamusha:returnTo'

interface AuthValue {
  session: Session | null
  profile: Profile | null
  loading: boolean
  profileLoading: boolean
  configured: boolean
  refreshProfile: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [profileLoading, setProfileLoading] = useState(false)
  const navigate = useNavigate()
  const mounted = useRef(true)

  const loadProfile = useCallback(async (userId: string) => {
    if (!isSupabaseConfigured) return
    setProfileLoading(true)
    try {
      for (let attempt = 0; attempt < 4; attempt += 1) {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle()
        if (!mounted.current) return
        if (!error && data) {
          setProfile(data as Profile)
          return
        }
        await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)))
      }
      setProfile(null)
    } finally {
      if (mounted.current) setProfileLoading(false)
    }
  }, [])

  useEffect(() => {
    mounted.current = true
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted.current) return
      setSession(data.session)
      if (data.session) {
        void loadProfile(data.session.user.id).finally(() => {
          if (mounted.current) setLoading(false)
        })
      } else {
        setLoading(false)
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted.current) return
      setSession(nextSession)

      if (nextSession) {
        // Supabase recommends deferring other calls out of this callback.
        setTimeout(() => {
          if (mounted.current) void loadProfile(nextSession.user.id)
        }, 0)

        if (event === 'SIGNED_IN') {
          const target = sessionStorage.getItem(RETURN_KEY)
          if (target) {
            sessionStorage.removeItem(RETURN_KEY)
            navigate(target, { replace: true })
          }
        }
      } else {
        setProfile(null)
      }
    })

    return () => {
      mounted.current = false
      listener.subscription.unsubscribe()
    }
  }, [loadProfile, navigate])

  const refreshProfile = useCallback(async () => {
    if (session?.user.id) await loadProfile(session.user.id)
  }, [session, loadProfile])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setProfile(null)
    navigate('/', { replace: true })
  }, [navigate])

  const value = useMemo(
    () => ({
      session,
      profile,
      loading,
      profileLoading,
      configured: isSupabaseConfigured,
      refreshProfile,
      signOut
    }),
    [session, profile, loading, profileLoading, refreshProfile, signOut]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}

export function rememberReturnTo(path: string) {
  sessionStorage.setItem(RETURN_KEY, path)
}

export function clearReturnTo() {
  sessionStorage.removeItem(RETURN_KEY)
}
