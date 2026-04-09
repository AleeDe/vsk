# send-password-reset (Supabase Edge Function)

Sends password reset links via Supabase Auth email flow.

## What it does
- Accepts `POST` JSON payload: `{ "email": "user@example.com", "redirectTo": "https://yourapp.com/auth/reset-password" }`
- Triggers `supabase.auth.resetPasswordForEmail(...)`
- Returns success/error JSON

## One-time URL behavior
Supabase password recovery links are single-use and time-limited by default.
After the token is consumed once, it cannot be reused.

## Deploy
```bash
supabase functions deploy send-password-reset
```

## Local test
```bash
supabase functions serve send-password-reset --env-file .env.local
```

## Invoke from frontend
```ts
await supabase.functions.invoke('send-password-reset', {
  body: {
    email,
    redirectTo: `${window.location.origin}/auth/reset-password`,
  },
});
```
