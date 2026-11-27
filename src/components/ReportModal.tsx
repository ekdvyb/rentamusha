import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { submitReport } from '../lib/api'
import { REPORT_REASONS } from '../lib/content'
import { safeError } from '../lib/format'
import { useAuth } from '../lib/auth'
import { useToast } from '../lib/toast'
import { Field, Modal, inputClass } from './ui'

export function ReportModal({
  open,
  onClose,
  listingId
}: {
  open: boolean
  onClose: () => void
  listingId: string
}) {
  const { session } = useAuth()
  const toast = useToast()
  const [reason, setReason] = useState(REPORT_REASONS[0])
  const [details, setDetails] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!session) return
    setSaving(true)
    try {
      await submitReport({
        listing_id: listingId,
        reporter_id: session.user.id,
        reason,
        details: details.trim()
      })
      toast('Report sent. Thank you for keeping RentaMusha safe.')
      setDetails('')
      onClose()
    } catch (error) {
      toast(safeError(error), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Report this listing"
      subtitle="Our team reviews every report. Your name is not shown to the landlord."
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="What is wrong?" required>
          <select className={inputClass} value={reason} onChange={(event) => setReason(event.target.value)}>
            {REPORT_REASONS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </Field>
        <Field label="Details" hint="Add anything that will help us check, e.g. the landlord asked for money before a viewing.">
          <textarea
            className={inputClass}
            rows={4}
            value={details}
            maxLength={2000}
            onChange={(event) => setDetails(event.target.value)}
            placeholder="Tell us what happened…"
          />
        </Field>
        <div className="flex items-start gap-2 rounded-xl bg-gold-50 px-3 py-2.5 text-xs font-medium text-gold-900">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" />
          <span>If you have lost money, report the case to the Zimbabwe Republic Police as well.</span>
        </div>
        <button className="btn-primary w-full" disabled={saving}>
          {saving ? 'Sending…' : 'Send report'}
        </button>
      </form>
    </Modal>
  )
}
