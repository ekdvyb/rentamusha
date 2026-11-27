// Bootstraps the RentaMusha admin account.
//
// Usage:
//   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=... npm run seed
//
// Normally the founder signs in with elviskwaramba@gmail.com on the login
// screen; the app creates the account with the starter password [REDACTED]
// and the admin console offers a password change. This script is the
// emergency/CI path and promotes that email to a protected super admin. Apply
// the super admin migration first (supabase db push).
//
// This script does NOT create fake listings or upload stock photos.
// Real landlords create their own accounts and listings through the site.

import { createClient } from '@supabase/supabase-js'

const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const email = process.env.ADMIN_EMAIL
const password = process.env.ADMIN_PASSWORD
const fullName = process.env.ADMIN_NAME || 'RentaMusha Admin'

if (!url || !serviceKey) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.')
  process.exit(1)
}

if (!email || !password) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 8 characters).')
  process.exit(1)
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false }
})

async function main() {
  const { data: list, error: listError } = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 200
  })
  if (listError) throw listError

  let user = list.users.find((row) => row.email?.toLowerCase() === email.toLowerCase())

  if (!user) {
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, role: 'tenant' }
    })
    if (error) throw error
    user = data.user
    console.log(`created auth user ${email}`)
  } else {
    console.log(`auth user ${email} already exists`)
  }

  const founder = email.toLowerCase() === 'elviskwaramba@gmail.com'
  const { error: profileError } = await admin
    .from('profiles')
    .update({
      full_name: fullName,
      role: 'admin',
      verified: true,
      is_super_admin: founder
    })
    .eq('id', user.id)
  if (profileError) throw profileError

  console.log(`\n${email} is now a verified RentaMusha ${founder ? 'super admin' : 'admin'}.`)
  console.log('Sign in at the site, then open /#/admin.')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
