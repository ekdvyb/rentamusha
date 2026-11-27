import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  CheckCheck,
  ExternalLink,
  Loader2,
  MessageCircle,
  Send
} from 'lucide-react'
import {
  fetchConversation,
  fetchMessages,
  markConversationRead,
  sendMessage
} from '../lib/api'
import { dayLabel, formatDate, formatTime, money, safeError, timeAgo } from '../lib/format'
import { useAuth } from '../lib/auth'
import { useToast } from '../lib/toast'
import { supabase } from '../lib/supabase'
import type { Conversation, Message } from '../lib/types'
import { Avatar, EmptyState, PageLoader, VerifiedBadge } from '../components/ui'

const QUICK_REPLIES = [
  'Is this house still available?',
  'Can I arrange a viewing?',
  'What is included in the rent?'
]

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

  const scrollRef = useRef<HTMLDivElement | null>(null)
  const bottomRef = useRef<HTMLDivElement | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const initialScrollRef = useRef(true)

  useEffect(() => {
    if (!id || !session) return
    let active = true
    setLoading(true)
    initialScrollRef.current = true
    Promise.all([fetchConversation(id), fetchMessages(id)])
      .then(([conversationRow, messageRows]) => {
        if (!active) return
        if (!conversationRow) {
          setNotFound(true)
          return
        }
        setConversation(conversationRow)
        setMessages(messageRows)
        void markConversationRead(id).catch(() => undefined)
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
    if (!id || !session) return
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
          if (message.sender_id !== session.user.id) {
            void markConversationRead(id).catch(() => undefined)
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages', filter: `conversation_id=eq.${id}` },
        (payload) => {
          const message = payload.new as Message
          setMessages((current) =>
            current.map((row) => (row.id === message.id ? { ...row, read_at: message.read_at } : row))
          )
        }
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [id, session])

  useEffect(() => {
    const element = scrollRef.current
    if (!element) return
    const nearBottom =
      initialScrollRef.current || element.scrollHeight - element.scrollTop - element.clientHeight < 180
    if (!nearBottom) return
    requestAnimationFrame(() => {
      bottomRef.current?.scrollIntoView({
        behavior: initialScrollRef.current ? 'auto' : 'smooth',
        block: 'end'
      })
      initialScrollRef.current = false
    })
  }, [messages.length])

  useEffect(() => {
    const element = textareaRef.current
    if (!element) return
    element.style.height = 'auto'
    element.style.height = `${Math.min(element.scrollHeight, 128)}px`
  }, [body])

  const send = useCallback(
    async (override?: string) => {
      const text = (override ?? body).trim()
      if (!id || !session || !text || sending) return
      setSending(true)
      try {
        const message = await sendMessage(id, session.user.id, text)
        setMessages((current) =>
          current.some((row) => row.id === message.id) ? current : [...current, message]
        )
        if (override === undefined || !body.trim()) setBody('')
        textareaRef.current?.focus()
      } catch (error) {
        toast(safeError(error), 'error')
      } finally {
        setSending(false)
      }
    },
    [id, session, body, sending, toast]
  )

  const grouped = useMemo(() => {
    let previousDay = ''
    return messages.map((message) => {
      const label = dayLabel(message.created_at)
      const showDay = label !== previousDay
      previousDay = label
      return { message, label, showDay }
    })
  }, [messages])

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
  const roleLabel = isTenant
    ? other?.account_type === 'agent'
      ? 'Registered agent'
      : 'Landlord'
    : 'Tenant'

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
              <div className="flex items-center gap-1.5">
                <p className="truncate text-sm font-extrabold text-green-950">
                  {other?.full_name || 'RentaMusha user'}
                </p>
                {other?.verified && <VerifiedBadge verified small />}
              </div>
              <p className="truncate text-xs text-muted">{roleLabel}</p>
            </div>
          </div>
          {conversation.listing?.id && (
            <Link to={`/listing/${conversation.listing.id}`} className="btn-outline btn-sm">
              <ExternalLink size={13} /> View home
            </Link>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/5 bg-sand/60 px-4 py-2 text-xs">
          <span className="min-w-0 truncate font-semibold text-green-900">
            About {conversation.listing?.title || 'this home'}
            {conversation.listing?.suburb ? ` · ${conversation.listing.suburb}` : ''}
          </span>
          <span className="shrink-0 font-extrabold text-green-950">
            {money(conversation.listing?.rent_usd)}
          </span>
        </div>

        <div ref={scrollRef} className="h-[52vh] min-h-[320px] overflow-y-auto bg-cream px-3 py-4 sm:px-5">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-green-50 text-green-700">
                <MessageCircle size={22} />
              </div>
              <p className="mt-3 text-sm font-extrabold text-green-950">Say hello</p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">
                Introduce yourself and ask about a viewing. Do not send money before you have seen
                the house.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {grouped.map(({ message, label, showDay }) => {
                const mine = message.sender_id === session.user.id
                return (
                  <div key={message.id}>
                    {showDay && (
                      <div className="my-4 flex items-center gap-2">
                        <span className="h-px flex-1 bg-black/5" />
                        <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-extrabold text-muted ring-1 ring-black/5">
                          {label}
                        </span>
                        <span className="h-px flex-1 bg-black/5" />
                      </div>
                    )}
                    <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-soft ${
                          mine
                            ? 'rounded-br-md bg-green-600 text-white'
                            : 'rounded-bl-md bg-white text-ink ring-1 ring-black/5'
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">{message.body}</p>
                        <p
                          className={`mt-1 flex items-center justify-end gap-1 text-[10px] font-semibold ${
                            mine ? 'text-white/70' : 'text-muted'
                          }`}
                          title={`${formatDate(message.created_at)} at ${formatTime(message.created_at)}`}
                        >
                          {formatTime(message.created_at)}
                          {mine &&
                            (message.read_at ? (
                              <CheckCheck size={13} aria-label="Read" />
                            ) : (
                              <Check size={13} aria-label="Sent" />
                            ))}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <div className="border-t border-black/5 bg-white px-3 pb-2 pt-3 sm:px-4">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {QUICK_REPLIES.map((reply) => (
              <button
                key={reply}
                type="button"
                disabled={sending}
                onClick={() => void send(reply)}
                className="rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-bold text-green-800 transition hover:bg-green-100 disabled:opacity-50"
              >
                {reply}
              </button>
            ))}
          </div>
          <form onSubmit={(event) => void send()} className="flex items-end gap-2">
            <textarea
              ref={textareaRef}
              className="max-h-32 min-h-[46px] flex-1 resize-none rounded-xl border border-green-900/15 bg-cream px-3.5 py-2.5 text-sm font-medium outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-500/20"
              rows={1}
              maxLength={4000}
              value={body}
              onChange={(event) => setBody(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  void send()
                }
              }}
              placeholder="Write a message…"
            />
            <button
              type="submit"
              className="btn-primary h-[46px] px-4"
              disabled={sending || !body.trim()}
            >
              {sending ? <Loader2 size={17} className="animate-spin" /> : <Send size={17} />}
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
          <div className="mt-1 flex items-center justify-between text-[10px] text-muted">
            <span>Enter sends. Shift plus Enter adds a new line.</span>
            {body.length > 2000 && <span>{body.length} of 4,000</span>}
          </div>
        </div>
      </div>

      <p className="mt-3 text-center text-[11px] text-muted">
        Last activity {timeAgo(conversation.last_message_at)}. Never send a deposit before you have
        viewed the house.
      </p>
    </div>
  )
}
