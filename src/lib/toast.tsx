import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { CheckCircle2, AlertTriangle, X } from 'lucide-react'
import { cn } from './format'

type ToastKind = 'success' | 'error'
interface ToastItem {
  id: string
  message: string
  kind: ToastKind
}

const ToastContext = createContext<(message: string, kind?: ToastKind) => void>(() => undefined)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])

  const push = useCallback((message: string, kind: ToastKind = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
    setItems((current) => [...current, { id, message, kind }])
    window.setTimeout(() => {
      setItems((current) => current.filter((item) => item.id !== id))
    }, 4500)
  }, [])

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[200] flex flex-col items-center gap-2 px-4 sm:bottom-6">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              'pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl px-4 py-3 text-sm font-semibold shadow-lift animate-fade-up',
              item.kind === 'success' ? 'bg-green-900 text-white' : 'bg-red-700 text-white'
            )}
            role="status"
          >
            {item.kind === 'success' ? (
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-gold-300" />
            ) : (
              <AlertTriangle size={18} className="mt-0.5 shrink-0 text-gold-300" />
            )}
            <span className="flex-1">{item.message}</span>
            <button
              aria-label="Dismiss"
              className="rounded-full p-1 opacity-70 transition hover:bg-white/10 hover:opacity-100"
              onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))}
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
