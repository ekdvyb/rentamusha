import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Inbox as InboxIcon, MessageCircle } from 'lucide-react'
import { fetchConversations, photoUrl } from '../lib/api'
import { timeAgo } from '../lib/format'
import { useAuth } from '../lib/auth'
import type { Conversation } from '../lib/types'
import { SafeImage } from '../components/SafeImage'
import { Avatar, EmptyState, PageLoader } from '../components/ui'

export function InboxPage() {
  const { session } = useAuth()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [unread, setUnread] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'all' | 'tenant' | 'landlord'>('all')

  useEffect(() => {
    if (!session) return
    let active = true
    setLoading(true)
    fetchConversations(session.user.id)
      .then((result) => {
        if (!active) return
        setConversations(result.conversations)
        setUnread(result.unread)
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [session])

  const filtered = useMemo(() => {
    if (!session) return conversations
    if (tab === 'tenant') return conversations.filter((row) => row.tenant_id === session.user.id)
    if (tab === 'landlord') return conversations.filter((row) => row.landlord_id === session.user.id)
    return conversations
  }, [conversations, tab, session])

  if (!session || loading) return <PageLoader label="Opening your inbox…" />

  const totalUnread = Object.values(unread).reduce((sum, count) => sum + count, 0)

  return (
    <div className="container-x max-w-4xl py-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">Messages</p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-green-950">Your inbox</h1>
          <p className="mt-1 text-sm text-muted">
            {totalUnread > 0
              ? `${totalUnread} unread ${totalUnread === 1 ? 'message' : 'messages'}`
              : 'Your conversations with landlords and tenants.'}
          </p>
        </div>
      </div>

      <div className="mt-5 flex gap-2">
        {[
          { value: 'all', label: 'All' },
          { value: 'tenant', label: 'My enquiries' },
          { value: 'landlord', label: 'About my homes' }
        ].map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setTab(option.value as 'all' | 'tenant' | 'landlord')}
            className={`rounded-full px-3.5 py-2 text-xs font-extrabold transition ${
              tab === option.value ? 'bg-green-600 text-white' : 'bg-white text-green-900 ring-1 ring-black/5'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            icon={<InboxIcon size={24} />}
            title="No messages yet"
            body="When you contact a landlord, or a tenant contacts you, the conversation appears here."
            action={
              <Link to="/search" className="btn-primary btn-sm">
                <MessageCircle size={15} /> Browse homes
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-5 space-y-2">
          {filtered.map((conversation) => {
            const isTenant = conversation.tenant_id === session.user.id
            const other = isTenant ? conversation.landlord : conversation.tenant
            const count = unread[conversation.id] ?? 0
            return (
              <Link
                key={conversation.id}
                to={`/inbox/${conversation.id}`}
                className="card flex items-center gap-3 p-3 transition hover:shadow-lift sm:p-4"
              >
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-sand">
                  <SafeImage
                    src={photoUrl(conversation.listing?.listing_photos?.[0])}
                    alt={conversation.listing?.title || 'Listing'}
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-extrabold text-green-950">
                      {conversation.listing?.title || 'Listing'}
                    </p>
                    <span className="shrink-0 text-[10px] font-bold text-muted">
                      {timeAgo(conversation.last_message_at)}
                    </span>
                  </div>
                  <p className="truncate text-xs text-muted">
                    {conversation.listing?.suburb} · {isTenant ? 'Landlord' : 'Tenant'}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <Avatar name={other?.full_name} src={other?.avatar_url} size={22} />
                      <span className="truncate text-xs font-semibold text-green-900">
                        {other?.full_name || 'RentaMusha user'}
                      </span>
                    </div>
                    {count > 0 && (
                      <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold-400 px-1.5 text-[10px] font-extrabold text-green-950">
                        {count}
                      </span>
                    )}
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
