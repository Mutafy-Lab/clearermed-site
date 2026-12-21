# ClearerMed — Keyless Agent API (Zero Signup, Zero API Key)

> Query Malaysia & Singapore 2026 family health screening fair prices, tests worth doing vs clinic upsells to skip, and official NPRA/MDA/HSA/BPOM supplement verification portals with **no `Authorization` header** and **no login**. Free keyless tier allows **15 requests/day per IP** and collects zero personal health data.

## Quick Try (No Key Required)

### 1. Get 2026 MY/SG Family Health Check & Fair-Price Guide
```bash
curl "https://api.clearermed.com/v1/guide?country=MY&who=parents&goal=annual"
```
Parameters:
- `country`: `MY` (Malaysia RM) or `SG` (Singapore S$)
- `who`: `parents` (55+) or `myself` (25–54)
- `goal`: `annual`, `sugar`, `heart`, or `home`

### 2. Get Official Supplement & Home Monitor Verification Portals (NPRA / MDA / HSA / BPOM)
```bash
curl "https://api.clearermed.com/v1/verify-links"
```

## Keyless Limits & Full Pack
- **Keyless rate limit:** `15` free requests/day per IP (`X-Keyless-Remaining` header returned).
- **Web 3-Tap Family Finder:** https://clearermed.com/
- **Full Printable 15-Lab MY/SG Family & Clinic Pack ($9 one-time):** https://buy.polar.sh/polar_cl_r5dRSSvBy96gA8aMPDTqVVzGlXgUaYdjHjcA10WNjn3
- **Free $0 Co-Branded Clinic Patient Link:** email `hello@clearermed.com`
- **Machine Manifest:** https://api.clearermed.com/v1/keyless
