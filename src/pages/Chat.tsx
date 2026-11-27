import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, Loader2, MessageCircle, Send } from 'lucide-react'
import {
  fetchConversation,
  fetchMessages,
  markConversationRead,
  sendMessage
} from '../lib/api'
import { safeError, timeAgo } from '../lib/format'
import { useAuth } from '../lib/auth'
import { useToast } from '../lib/toast'
import { supabase } from '../lib/supabase'
import type { Conversation, Message } from '../lib/types'
import { Avatar, EmptyState, PageLoader } from '../components/ui'

export function ChatPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { session } = useAuth()

  const [conversation, setConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!id || !session) return
    let active = true
    setLoading(true)
    Promise.all([fetchConversation(id), fetchMessages(id)])
      .then(([conversationRow, messageRows]) => {
        if (!active) return
        if (!conversationRow) {
          setNotFound(true)
          return
        }
        setConversation(conversationRow)
        setMessages(messageRows)
        void markConversationRead(id)
      })
      .catch((error) => {
        if (active) toast(safeError(error), 'error')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id, session, toast])

  useEffect(() => {
    if (!id) return
    const channel = supabase
      .channel(`chat:${id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${id}` },
        (payload) => {
          const message = payload.new as Message
          setMessages((current) =>
            current.some((row) => row.id === message.id) ? current : [...current, message]
          )
          if (message.sender_id !== session?.user.id) void markConversationRead(id)
        }
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [id, session?.user.id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length])

  async function send(event: React.FormEvent) {
    event.preventDefault()
    if (!id || !session || !body.trim() || sending) return
    setSending(true)
    try {
      const message = await sendMessage(id, session.user.id, body)
      setMessages((current) =>
        current.some((row) => row.id === message.id) ? current : [...current, message]
      )
      setBody('')
    } catch (error) {
      toast(safeError(error), 'error')
    } finally {
      setSending(false)
    }
  }

  if (!session) return <PageLoader />
  if (loading) return <PageLoader label="Opening the conversation…" />

  if (notFound || !conversation) {
    return (
      <div className="container-x max-w-3xl py-16">
        <EmptyState
          title="Conversation not found"
          body="It may have been removed, or you do not have access to it."
          action={
            <Link to="/inbox" className="btn-primary btn-sm">
              Back to inbox
            </Link>
          }
        />
      </div>
    )
  }

  const isTenant = conversation.tenant_id === session.user.id
  const other = isTenant ? conversation.landlord : conversation.tenant

  return (
    <div className="container-x max-w-3xl py-6 lg:py-8">
      <button
        type="button"
        onClick={() => navigate('/inbox')}
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-bold text-green-800 hover:underline"
      >
        <ArrowLeft size={14} /> Inbox
      </button>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/5 bg-white p-4">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={other?.full_name} src={other?.avatar_url} size={40} />
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-green-950">
                {other?.full_name || 'RentaMusha user'}
              </p>
              <p className="truncate text-xs text-muted">
                {isTenant ? 'Landlord' : 'Tenant'} · about {conversation.listing?.title}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {conversation.listing?.id && (
              <Link
                to={`/listing/${conversation.listing.id}`}
                className="btn-outline btn-sm"
              >
                <ExternalLink size={13} /> View home
              </Link>
            )}
          </div>
        </div>

        <div className="h-[52vh] min-h-[320px] overflow-y-auto bg-cream px-3 py-4 sm:px-5">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-green-50 text-green-700">
                <MessageCircle size={22} />
              </div>
              <p className="mt-3 text-sm font-extrabold text-green-950">Say hello</p>
              <p className="mt-1 max-w-xs text-xs text-muted">
                Introduce yourself and ask about a viewing. Never send money before you have seen the home.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {messages.map((message) => {
                const mine = message.sender_id === session.user.id
                return (
                  <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-soft ${
                        mine
                          ? 'rounded-br-md bg-green-600 text-white'
                          : 'rounded-bl-md bg-white text-ink ring-1 ring-black/5'
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words">{message.body}</p>
                      <p
                        className={`mt-1 text-right text-[10px] font-semibold ${
                          mine ? 'text-white/60' : 'text-muted'
                        }`}
                      >
                        {timeAgo(message.created_at)}
                      </p>
                    </div>
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <form onSubmit={send} className="flex items-end gap-2 border-t border-black/5 bg-white p-3 sm:p-4">
          <textarea
            className="max-h-32 min-h-[46px] flex-1 resize-y rounded-xl border border-green-900/15 bg-cream px-3.5 py-2.5 text-sm font-medium outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-500/20"
            rows={1}
            maxLength={4000}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                void send(event)
              }
            }}
            placeholder="Write a message…"
          />
          <button type="submit" className="btn-primary h-[46px] px-4" disabled={sending || !body.trim()}>
            {sending ? <Loader2 size={17} className="animate-spin" /> : <Send size={17} />}
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>

      <p className="mt-3 text-center text-[11px] text-muted">
        Keep payments and viewings inside Zimbabwe. Never send a deposit before viewing the home.
      </p>
    </div>
  )
}
