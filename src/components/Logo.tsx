import { cn } from '../lib/format'

export function LogoMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="RentaMusha logo"
      className={cn('shrink-0', className)}
    >
      <rect width="64" height="64" rx="16" fill="#0B6E4F" />
      <path
        d="M13 31.5 32 15l19 16.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 29.5V49h26V29.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 34.5c-2.4 0-4.2 1.8-4.2 4.1 0 1.7 1 3.1 2.5 3.8L28.6 49h6.8l-1.7-6.6c1.5-.7 2.5-2.1 2.5-3.8 0-2.3-1.8-4.1-4.2-4.1Z"
        fill="#F2B134"
      />
      <circle cx="47.5" cy="17" r="8.5" fill="#F2B134" stroke="#0B6E4F" strokeWidth="2.5" />
      <path
        d="m43.6 17.2 2.6 2.6 5-5.2"
        fill="none"
        stroke="#0B6E4F"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Logo({
  size = 38,
  className,
  showTagline = false,
  light = false
}: {
  size?: number
  className?: string
  showTagline?: boolean
  light?: boolean
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark size={size} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'text-[1.28rem] font-extrabold tracking-tight',
            light ? 'text-white' : 'text-green-900'
          )}
        >
          Renta<span className={light ? 'text-gold-300' : 'text-gold-500'}>Musha</span>
        </span>
        {showTagline && (
          <span
            className={cn(
              'mt-1 text-[10px] font-semibold tracking-wide',
              light ? 'text-white/70' : 'text-muted'
            )}
          >
            Real homes. Real landlords.
          </span>
        )}
      </span>
    </span>
  )
}
