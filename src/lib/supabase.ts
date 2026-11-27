import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)

// Google sign-in only appears once the provider is configured in Supabase and
// this flag is turned on at build time. Until then the button is hidden rather
// than sending people to a provider error page.
export const googleAuthEnabled = import.meta.env.VITE_GOOGLE_AUTH === 'true'

if (!isSupabaseConfigured) {
  console.warn(
    'Supabase is not configured. Copy .env.example to .env.local and add your project URL and anon key.'
  )
}

export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  anonKey || 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      // PKCE puts `?code=` in the query string, which keeps the hash router working.
      flowType: 'pkce'
    }
  }
)

export function publicStorageUrl(bucket: string, path: string) {
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}

export const siteUrl = new URL(import.meta.env.BASE_URL || '/', window.location.origin).toString()
