/**
 * Super admin onboarding for the founder email.
 *
 * The first sign-in creates the account with the starter password below. The
 * admin console then offers a change-password form so the founder can replace
 * it immediately. The database trigger in
 * supabase/migrations/20261127220000_super_admin.sql promotes this one email
 * to a protected admin; browser metadata cannot grant admin rights.
 *
 * SECURITY: the starter password is temporary by design. Change it on first
 * login and remove STARTER_SUPER_ADMIN_PASSWORD from this file after launch.
 */

import { SITE } from './content'
import { siteUrl, supabase } from './supabase'

export const SUPER_ADMIN_EMAIL = SITE.founder.email.toLowerCase()
export const STARTER_SUPER_ADMIN_PASSWORD = '[REDACTED]'
const STARTER_FLAG_KEY = 'rentamusha:starter-password'

export function isSuperAdminEmail(value?: string | null): boolean {
  return (value ?? '').trim().toLowerCase() === SUPER_ADMIN_EMAIL
}

export function adminPasswordError(password: string): string | null {
  if (password.length < 8) return 'Use at least 8 characters.'
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Include at least one letter and one number.'
  }
  return null
}

export function isStarterPasswordActive(): boolean {
  try {
    return localStorage.getItem(STARTER_FLAG_KEY) === 'active'
  } catch {
    return false
  }
}

export function markStarterPasswordActive() {
  try {
    localStorage.setItem(STARTER_FLAG_KEY, 'active')
  } catch {
    // Private browsing can block storage; the change form still works.
  }
}

export function clearStarterPasswordFlag() {
  try {
    localStorage.removeItem(STARTER_FLAG_KEY)
  } catch {
    // Ignore.
  }
}

/**
 * True when the founder account already exists (normal password flow).
 * If the migration has not been applied, assume it exists so login is not
 * trapped in a setup step that cannot complete.
 */
export async function superAdminAccountExists(email: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('super_admin_account_exists', { p_email: email.trim() })
  if (error) {
    if (error.code === '42883' || error.message.includes('super_admin_account_exists')) return true
    throw error
  }
  return Boolean(data)
}

/** Creates the founder auth user with the starter password. Returns true if signed in. */
export async function createSuperAdminAccount(): Promise<boolean> {
  const { data, error } = await supabase.auth.signUp({
    email: SUPER_ADMIN_EMAIL,
    password: STARTER_SUPER_ADMIN_PASSWORD,
    options: {
      data: { full_name: SITE.founder.name },
      emailRedirectTo: siteUrl
    }
  })
  if (error) throw error
  markStarterPasswordActive()
  return Boolean(data.session)
}

/** Replaces the current session's password. */
export async function changeAdminPassword(next: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password: next })
  if (error) throw error
  clearStarterPasswordFlag()
}
