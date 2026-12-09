# Deployment Checklist (Beta Release)

## 1. Supabase Setup

1. Open **Supabase Dashboard -> SQL Editor** and execute [`supabase/schema.sql`](../supabase/schema.sql).
2. Confirm `exam_rooms` and `room_seats` appear under **Database -> Publications -> `supabase_realtime`**.
3. Go to **Authentication -> URL Configuration**:
   - Set **Site URL** to your production domain (for example, `https://servicesure.vercel.app`).
   - Add `https://your-production-domain/**` to **Redirect URLs**.
4. In **Authentication -> Providers -> Email**, verify **Email** is enabled (enable or disable **Confirm email** depending on your beta onboarding preference).

## 2. Hosting (Vercel / Node)

1. Import `https://github.com/tradzSE/ServiceSure` in Vercel.
2. Add environment variables from `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Deploy with default Next.js build settings (`npm run build`).

## 3. Caching & Verification

- [`next.config.ts`](../next.config.ts) serves `/models/*`, `/textures/*`, `/audio/*`, and `/img/*` with `Cache-Control: public, max-age=31536000, immutable` so returning users load 3D assets from browser disk cache.
- Before tagging a release, verify locally:

```bash
npm run lint
npm test
npm run build
```
