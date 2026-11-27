import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCheck,
  Inbox as InboxIcon,
  MessageCircle,
  RefreshCw,
  Search
} from 'lucide-react'
import { fetchConversations, photoUrl } from '../lib/api'
import { formatDate, formatTime, money, safeError, timeAgo } from '../lib/format'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { useToast } from '../lib/toast'
import type { Conversation } from '../lib/types'
import { SafeImage } from '../components/SafeImage'
import { Avatar, EmptyState, PageLoader, VerifiedBadge } from '../components/ui'

type Tab = 'all' | 'tenant' | 'landlord'

export function InboxPage() {
  const { session } = useAuth()
  const toast = useToast()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [unread, setUnread] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [tab, setTab] = useState<Tab>('all')
  const [query, setQuery] = useState('')

  const load = useCallback(
    async (showLoader = false) => {
      if (!session) return
      if (showLoader) setLoading(true)
      else setRefreshing(true)
      try {
        const result = await fetchConversations(session.user.id)
        setConversations(result.conversations)
        setUnread(result.unread)
      } catch (error) {
        toast(safeError(error), 'error')
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [session, toast]
  )

  useEffect(() => {
    if (!session) return
    void load(true)
  }, [session, load])

  useEffect(() => {
    if (!session) return
    let timer: number | undefined
    const schedule = () => {
      if (timer) window.clearTimeout(timer)
      timer = window.setTimeout(() => void load(), 350)
    }

    const channel = supabase
      .channel(`inbox:${session.user.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, schedule)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages' }, schedule)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'conversations' }, schedule)
      .subscribe()

    return () => {
      if (timer) window.clearTimeout(timer)
      void supabase.removeChannel(channel)
    }
  }, [session, load])

  const filtered = useMemo(() => {
    if (!session) return []
    const term = query.trim().toLowerCase()
    return conversations
      .filter((row) => {
        if (tab === 'tenant' && row.tenant_id !== session.user.id) return false
        if (tab === 'landlord' && row.landlord_id !== session.user.id) return false
        if (!term) return true
        const isTenant = row.tenant_id === session.user.id
        const other = isTenant ? row.landlord : row.tenant
        return [row.listing?.title, row.listing?.suburb, other?.full_name, row.last_message?.body]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(term))
      })
      .sort(
        (a, b) =>
          new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime()
      )
  }, [conversations, tab, query, session])

  if (!session || loading) return <PageLoader label="Opening your inbox…" />

  const totalUnread = Object.values(unread).reduce((sum, count) => sum + count, 0)

  return (
    <div className="container-x max-w-4xl py-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
            Messages
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-green-950">Your inbox</h1>
          <p className="mt-1 text-sm text-muted">
            {totalUnread > 0
              ? `${totalUnread} unread ${totalUnread === 1 ? 'message' : 'messages'}`
              : 'Your conversations with landlords and tenants.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={refreshing}
          className="btn-outline btn-sm"
        >
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {[
          { value: 'all', label: 'All' },
          { value: 'tenant', label: 'My enquiries' },
          { value: 'landlord', label: 'About my homes' }
        ].map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setTab(option.value as Tab)}
            className={`rounded-full px-3.5 py-2 text-xs font-extrabold transition ${
              tab === option.value
                ? 'bg-green-600 text-white'
                : 'bg-white text-green-900 ring-1 ring-black/5'
            }`}
          >
            {option.label}
          </button>
        ))}
        <label className="relative ml-auto w-full sm:w-64">
          <span className="sr-only">Search conversations</span>
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-green-700"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search messages"
            className="w-full rounded-full border border-green-900/10 bg-white py-2 pl-9 pr-3 text-xs font-medium outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/15"
          />
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            icon={<InboxIcon size={24} />}
            title={query ? 'No matching conversations' : 'No messages yet'}
            body={
              query
                ? 'Try another name, suburb or listing title.'
                : 'When you contact a landlord, or a tenant contacts you, the conversation appears here.'
            }
            action={
              query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="btn-outline btn-sm"
                >
                  Clear search
                </button>
              ) : (
                <Link to="/search" className="btn-primary btn-sm">
                  <MessageCircle size={15} /> Browse homes
                </Link>
              )
            }
          />
        </div>
      ) : (
        <div className="mt-5 space-y-2">
          {filtered.map((conversation) => {
            const isTenant = conversation.tenant_id === session.user.id
            const other = isTenant ? conversation.landlord : conversation.tenant
            const count = unread[conversation.id] ?? 0
            const last = conversation.last_message
            const photos = [...(conversation.listing?.listing_photos ?? [])].sort(
              (a, b) => a.sort_order - b.sort_order
            )
            const roleLabel = isTenant
              ? other?.account_type === 'agent'
                ? 'Agent'
                : 'Landlord'
              : 'Tenant'

            return (
              <Link
                key={conversation.id}
                to={`/inbox/${conversation.id}`}
                className={`card flex items-center gap-3 p-3 transition hover:shadow-lift sm:p-4 ${
                  count > 0 ? 'ring-2 ring-gold-400/40' : ''
                }`}
              >
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-sand">
                  <SafeImage
                    src={photoUrl(photos[0])}
                    alt={conversation.listing?.title || 'Listing'}
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-extrabold text-green-950">
                      {conversation.listing?.title || 'Listing'}
                    </p>
                    <span
                      className="shrink-0 text-[10px] font-bold text-muted"
                      title={formatDate(conversation.last_message_at)}
                    >
                      {timeAgo(conversation.last_message_at)}
                    </span>
                  </div>
                  <p className="truncate text-xs text-muted">
                    {[conversation.listing?.suburb, money(conversation.listing?.rent_usd), roleLabel]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <Avatar name={other?.full_name} src={other?.avatar_url} size={22} />
                      <span className="truncate text-xs font-semibold text-green-900">
                        {other?.full_name || 'RentaMusha user'}
                      </span>
                      {other?.verified && <VerifiedBadge verified small />}
                    </div>
                    {count > 0 && (
                      <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold-400 px-1.5 text-[10px] font-extrabold text-green-950">
                        {count}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5">
                    {last?.sender_id === session.user.id && (
                      <CheckCheck
                        size={13}
                        className={last.read_at ? 'shrink-0 text-green-600' : 'shrink-0 text-muted'}
                        aria-label={last.read_at ? 'Read' : 'Sent'}
                      />
                    )}
                    <p
                      className={`truncate text-xs ${
                        count > 0 ? 'font-bold text-ink' : 'text-muted'
                      }`}
                      title={last ? formatTime(last.created_at) : undefined}
                    >
                      {last
                        ? `${last.sender_id === session.user.id ? 'You: ' : ''}${last.body}`
                        : 'No messages yet. Say hello.'}
                    </p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
