import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  AlertTriangle,
  HandHeart,
  Heart,
  Home,
  Inbox,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  Search,
  ShieldCheck,
  User as UserIcon,
  Users
} from 'lucide-react'
import { useAuth } from '../lib/auth'
import { useUnreadCount } from '../lib/unread'
import { cn } from '../lib/format'
import { SITE } from '../lib/content'
import { Logo } from './Logo'
import { Avatar } from './ui'

const desktopLinks = [
  { to: '/search', label: 'Browse homes' },
  { to: '/list-your-property', label: 'For landlords' },
  { to: '/agents', label: 'Check an agent' },
  { to: '/recommend-tenant', label: 'Recommend tenant' },
  { to: '/sell-your-home', label: 'Sell your home' },
  { to: '/safety', label: 'Safety' }
]

function HeaderLink({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'rounded-full px-3.5 py-2 text-sm font-bold transition',
          isActive ? 'bg-green-50 text-green-800' : 'text-green-950/70 hover:bg-green-50 hover:text-green-800'
        )
      }
    >
      {label}
    </NavLink>
  )
}

function ProfileMenu({ unread }: { unread: number }) {
  const { profile, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  const isLandlord = profile?.role === 'landlord' || profile?.role === 'admin'

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-full bg-white p-1 pr-2.5 shadow-soft ring-1 ring-black/5 transition hover:ring-green-600/30"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <Avatar name={profile?.full_name} src={profile?.avatar_url} size={32} />
        <span className="hidden max-w-[92px] truncate text-xs font-extrabold text-green-950 sm:block">
          {profile?.full_name?.split(' ')[0] || 'Account'}
        </span>
      </button>

      {open && (
        <>
          <button
            className="fixed inset-0 z-40 cursor-default"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-2xl bg-white p-2 shadow-lift ring-1 ring-black/5">
            <div className="border-b border-black/5 px-3 pb-2.5 pt-1.5">
              <p className="truncate text-sm font-extrabold text-green-950">{profile?.full_name}</p>
              <p className="truncate text-xs capitalize text-muted">
                {profile?.role} account {profile?.verified ? '· verified' : ''}
              </p>
            </div>
            <MenuLink to="/profile" icon={<UserIcon size={15} />} label="My profile" />
            {isLandlord && (
              <MenuLink to="/dashboard" icon={<LayoutDashboard size={15} />} label="Landlord dashboard" />
            )}
            {!isLandlord && (
              <MenuLink to="/list-your-property" icon={<PlusCircle size={15} />} label="List a property" />
            )}
            <MenuLink to="/saved" icon={<Heart size={15} />} label="Saved homes" />
            <MenuLink to="/inbox" icon={<Inbox size={15} />} label="Messages" badge={unread} />
            <MenuLink to="/agents" icon={<ShieldCheck size={15} />} label="Check an agent" />
            <MenuLink to="/recommend-tenant" icon={<Users size={15} />} label="Recommend a tenant" />
            {profile?.role === 'admin' && (
              <MenuLink to="/admin" icon={<ShieldCheck size={15} />} label="Admin" />
            )}
            <button
              type="button"
              onClick={() => void signOut()}
              className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-red-700 transition hover:bg-red-50"
            >
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </>
      )}
    </div>
  )
}

function MenuLink({
  to,
  icon,
  label,
  badge = 0
}: {
  to: string
  icon: ReactNode
  label: string
  badge?: number
}) {
  return (
    <Link
      to={to}
      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-green-950 transition hover:bg-green-50"
    >
      <span className="relative text-green-700">
        {icon}
        {badge > 0 && (
          <span className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-gold-400 px-1 text-[9px] font-extrabold text-green-950">
            {badge > 9 ? '9+' : badge}
          </span>
        )}
      </span>
      {label}
    </Link>
  )
}

function MobileTab({
  to,
  icon,
  label,
  end,
  badge = 0
}: {
  to: string
  icon: ReactNode
  label: string
  end?: boolean
  badge?: number
}) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-bold transition',
          isActive ? 'text-green-700' : 'text-muted'
        )
      }
    >
      <span className="relative">
        {icon}
        {badge > 0 && (
          <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold-400 px-1 text-[9px] font-extrabold text-green-950">
            {badge > 9 ? '9+' : badge}
          </span>
        )}
      </span>
      <span>{label}</span>
    </NavLink>
  )
}

export function Layout() {
  const { session, profile, loading, configured } = useAuth()
  const unread = useUnreadCount()
  const isLandlord = profile?.role === 'landlord' || profile?.role === 'admin'
  const listTarget = isLandlord ? '/dashboard/new' : '/list-your-property'
  const listLabel = isLandlord ? 'Add property' : 'List your property'

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-green-950/10 bg-cream/90 backdrop-blur">
        {!configured && (
          <div className="bg-gold-400 px-4 py-2 text-center text-xs font-bold text-green-950">
            <AlertTriangle size={13} className="mr-1 inline" />
            Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
          </div>
        )}
        <div className="container-x flex h-16 items-center justify-between gap-3">
          <Link to="/" className="shrink-0" aria-label="RentaMusha home">
            <Logo size={36} showTagline />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {desktopLinks.map((link) => (
              <HeaderLink key={link.to} {...link} />
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {loading ? (
              <span className="h-9 w-24 animate-pulse rounded-full bg-sand" />
            ) : session ? (
              <ProfileMenu unread={unread} />
            ) : (
              <>
                <Link to="/login" className="btn-ghost btn-sm hidden sm:inline-flex">
                  Log in
                </Link>
                <Link to={listTarget} className="btn-primary btn-sm whitespace-nowrap">
                  <PlusCircle size={15} />
                  <span className="hidden xs:inline">{listLabel}</span>
                  <span className="xs:hidden">List</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 pb-24 md:pb-0">
        <Outlet />
      </main>

      <footer className="border-t border-white/10 bg-green-950 pb-24 text-white md:pb-0">
        <div className="container-x grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo light showTagline />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">
              A free rental site for Harare. Landlords list their own homes, tenants contact
              them directly, and nobody pays commission.
            </p>
            <p className="mt-4 text-xs font-semibold text-gold-300">Musha means home.</p>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-white/45">Explore</h3>
            <ul className="mt-3 space-y-2 text-sm font-semibold">
              <FooterLink to="/search">Browse homes</FooterLink>
              <FooterLink to="/saved">Saved homes</FooterLink>
              <FooterLink to="/inbox">Messages</FooterLink>
              <FooterLink to="/agents">Check an agent</FooterLink>
              <FooterLink to="/recommend-tenant">Recommend a tenant</FooterLink>
              <FooterLink to="/safety">Scam safety guide</FooterLink>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-white/45">Landlords</h3>
            <ul className="mt-3 space-y-2 text-sm font-semibold">
              <FooterLink to="/list-your-property">List a property free</FooterLink>
              <FooterLink to="/sell-your-home">Sell your home</FooterLink>
              <FooterLink to="/dashboard">Landlord dashboard</FooterLink>
              <FooterLink to="/support">Why it is free</FooterLink>
              <FooterLink to="/agents">Register as an agent</FooterLink>
              <FooterLink to="/list-your-property">Landlord FAQ</FooterLink>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-white/45">RentaMusha</h3>
            <ul className="mt-3 space-y-2 text-sm font-semibold">
              <FooterLink to="/support">Support RentaMusha</FooterLink>
              <FooterLink to="/legal">Terms & privacy</FooterLink>
              {profile?.role === 'admin' && <FooterLink to="/admin">Admin console</FooterLink>}
              <li>
                <a
                  className="text-white/75 transition hover:text-gold-300"
                  href={`mailto:${SITE.founder.email}`}
                >
                  Contact us
                </a>
              </li>
              <li className="flex items-center gap-1.5 pt-2 text-xs font-bold text-gold-300">
                <HandHeart size={14} /> Free while we grow
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 px-4 py-5 text-center text-xs font-medium text-white/45">
          © {new Date().getFullYear()} RentaMusha · Harare, Zimbabwe
        </div>
      </footer>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-black/5 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <div className="grid grid-cols-5">
          <MobileTab to="/" end icon={<Home size={20} />} label="Home" />
          <MobileTab to="/search" icon={<Search size={20} />} label="Browse" />
          <Link
            to={listTarget}
            className="relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-extrabold text-green-900"
          >
            <span className="-mt-4 grid h-12 w-12 place-items-center rounded-full bg-gold-400 text-green-950 shadow-lift ring-4 ring-white">
              <PlusCircle size={22} />
            </span>
            <span>List</span>
          </Link>
          <MobileTab to="/inbox" icon={<Inbox size={20} />} label="Inbox" badge={unread} />
          <MobileTab
            to={session ? '/profile' : '/login'}
            icon={<UserIcon size={20} />}
            label={session ? 'Profile' : 'Log in'}
          />
        </div>
      </nav>
    </div>
  )
}

function FooterLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <li>
      <Link to={to} className="text-white/75 transition hover:text-gold-300">
        {children}
      </Link>
    </li>
  )
}
