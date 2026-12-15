# Super admin setup (one time)

The founder account is `elviskwaramba@gmail.com`. It is a normal Supabase
email/password account with a protected `is_super_admin` flag, so it gets full
admin access and cannot be demoted or banned by another admin.

## 1. Apply the migration

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

The new file is `supabase/migrations/20261127220000_super_admin.sql`. It:

- adds `profiles.is_super_admin`;
- makes the founder email become `admin` + `is_super_admin` when the auth user
  is created — no metadata from a browser can grant this;
- adds the `super_admin_account_exists()` and `is_super_admin()` helpers;
- stops other admins from changing the founder's role, flag or ban state.

## 2. Create the account from the login screen

1. Open `/#/login`.
2. Enter `elviskwaramba@gmail.com` and click **Log in**.
3. Because the account does not exist yet, the screen changes to
   **Create the super admin account**.
4. Choose a password with at least eight characters, including a letter and a
   number. The account is created with that password and you land at `/#/admin`.
5. Use **Change super admin password** later if you need to update it.

Store the chosen password in a password manager.

If Supabase email confirmation is enabled: confirm the link, sign in with
the password you chose. The change form is available in the admin console.

## 3. Emergency bootstrap from a machine

If you need to create or repair the account without the browser flow:

```bash
SUPABASE_URL=https://YOUR-PROJECT.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key \
ADMIN_EMAIL=elviskwaramba@gmail.com \
ADMIN_PASSWORD='a-strong-password' \
ADMIN_NAME='Elvis Kwaramba' \
npm run seed
```

The service role key stays on your machine. It is never shipped in the web or
Android build. Sign in and change the password in `/#/admin` straight away.
Store the new password in a password manager — there is no self-service
password reset in the app.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| Login never offers to create the account | Migration not applied, or the account already exists | Apply the migration; sign in with the current password; use `npm run seed` to repair |
| "Confirm your email" message | Supabase email confirmation is on | Open the confirmation link, then sign in with the password you chose |
| Password does not work | It may have been changed or entered incorrectly | Use the current password or the service-role seed procedure |
| Admin console redirects home | Profile still has role `tenant` | Re-run `npm run seed`, or check `profiles.role` / `is_super_admin` in the SQL editor |
| Cannot change founder role or ban | Intentional protection | Use the service role in SQL only if you really must demote the founder |
| Another admin cannot be changed | They may be a super admin | Only the service role can change super admin profiles |

## Safety notes

- Never put the service role key in `.env.local` used by Vite; any value
  prefixed with `VITE_` is public in the bundle.
- The login screen only checks whether the public founder email exists; it
  cannot enumerate other users' accounts.
- The admin activity log records profile changes, so keep the audit trail.
- The login flow asks the founder to choose a password. No default admin
  password is included in the website source.
