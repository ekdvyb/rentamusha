import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { fetchSavedIds, saveListing, unsaveListing } from './api'
import { useAuth } from './auth'
import { useToast } from './toast'
import { safeError } from './format'

interface SavedValue {
  ids: Set<string>
  loading: boolean
  toggle: (listingId: string) => Promise<void>
  isSaved: (listingId: string) => boolean
}

const SavedContext = createContext<SavedValue | null>(null)

export function SavedProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const toast = useToast()
  const [ids, setIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let active = true
    if (!session) {
      setIds(new Set())
      return
    }
    setLoading(true)
    fetchSavedIds(session.user.id)
      .then((rows) => {
        if (active) setIds(new Set(rows))
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [session])

  const toggle = useCallback(
    async (listingId: string) => {
      if (!session) return
      const saved = ids.has(listingId)
      const next = new Set(ids)
      if (saved) next.delete(listingId)
      else next.add(listingId)
      setIds(next)
      try {
        if (saved) await unsaveListing(session.user.id, listingId)
        else await saveListing(session.user.id, listingId)
        toast(saved ? 'Removed from saved homes' : 'Saved for later')
      } catch (error) {
        setIds(ids)
        toast(safeError(error), 'error')
      }
    },
    [ids, session, toast]
  )

  const value = useMemo(
    () => ({ ids, loading, toggle, isSaved: (id: string) => ids.has(id) }),
    [ids, loading, toggle]
  )

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>
}

export function useSaved() {
  const value = useContext(SavedContext)
  if (!value) throw new Error('useSaved must be used inside SavedProvider')
  return value
}
