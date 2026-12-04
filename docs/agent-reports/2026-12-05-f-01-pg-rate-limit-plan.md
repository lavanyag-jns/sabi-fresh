# Plan: PostgreSQL IP Rate Limiting & Frontend 429 Countdown (F-01)

- **Feature ID:** F-01 (Auth forms: Create account, Log in, Send/Resend code, Log out)
- **Approved Limits (per 15 min unless noted):**
  - Send/resend OTP: 10/IP/15m (+ 60s resend cooldown + 5/contact/hour)
  - Login: 20/IP/15m (+ 10/contact/15m + 5 wrong codes → 15m lockout)
  - Signup: 20/IP/15m (+ 10/contact/15m + 5 wrong codes → 15m lockout)
  - Logout: 30/IP/15m
  - Global auth ceiling: 60/IP/15m across all auth POST routes
- **Schema Change (approved):** Add `RateLimitEvent` table (`id`, `bucketKey`, `createdAt`, `expiresAt`) with indexes on `(bucketKey, createdAt)` and `(expiresAt)`. Zero changes to `User`, `OtpCode`, or `Session`.
- **IP Security:** Trust `x-vercel-forwarded-for` on Vercel (`VERCEL=1`), trust `x-real-ip`/rightmost `x-forwarded-for` only when `TRUST_PROXY_HEADERS=true`, ignore spoofed `X-Forwarded-For` otherwise, normalize `::ffff:` IPv4-mapped IPv6, and scope unknown IPs via hashed request metadata (`anon:<hash>`).
- **Frontend:** Show countdown in existing `role="status"` live region on HTTP 429, disable the relevant button during cooldown, and re-enable automatically when it reaches 0.
- **Paid calls needed:** None.
