/**
 * Super admin onboarding for the founder email.
 *
 * The first sign-in lets the founder choose a password for the new account.
 * The database trigger in
 * supabase/migrations/20261127220000_super_admin.sql promotes this one email
 * to a protected admin; browser metadata cannot grant admin rights.
 */

import { SITE } from './content'
import { siteUrl, supabase } from './supabase'

export const SUPER_ADMIN_EMAIL = SITE.founder.email.toLowerCase()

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

/** Creates the founder auth user with the password they choose. */
export async function createSuperAdminAccount(password: string): Promise<boolean> {
  const { data, error } = await supabase.auth.signUp({
    email: SUPER_ADMIN_EMAIL,
    password,
    options: {
      data: { full_name: SITE.founder.name },
      emailRedirectTo: siteUrl
    }
  })
  if (error) throw error
  return Boolean(data.session)
}

/** Replaces the current session's password. */
export async function changeAdminPassword(next: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password: next })
  if (error) throw error
}
