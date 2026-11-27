import { useEffect, useState } from 'react'
import { useAuth } from './auth'
import { supabase } from './supabase'

export function useUnreadCount() {
  const { session } = useAuth()
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!session) {
      setCount(0)
      return
    }

    let active = true
    let timer: number | undefined
    const userId = session.user.id

    async function load() {
      const { data: conversations } = await supabase
        .from('conversations')
        .select('id')
        .or(`tenant_id.eq.${userId},landlord_id.eq.${userId}`)

      const ids = (conversations ?? []).map((row) => row.id)
      if (!ids.length) {
        if (active) setCount(0)
        return
      }

      const { count: unread } = await supabase
        .from('messages')
        .select('id', { count: 'exact', head: true })
        .in('conversation_id', ids)
        .neq('sender_id', userId)
        .is('read_at', null)

      if (active) setCount(unread ?? 0)
    }

    const schedule = () => {
      if (timer) window.clearTimeout(timer)
      timer = window.setTimeout(() => void load(), 350)
    }

    void load()
    const channel = supabase
      .channel(`unread:${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, schedule)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, schedule)
      .subscribe()

    return () => {
      active = false
      if (timer) window.clearTimeout(timer)
      void supabase.removeChannel(channel)
    }
  }, [session])

  return count
}
