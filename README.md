# EverNest Tools

Free PDF, image, QR-code and calculator tools that run entirely in your browser.
Your files are processed locally and never uploaded to a server.

**Live site:** https://www.evernesty.online/

## Tools
- Sign PDF (e-signature), Merge PDF, Split PDF, PDF to JPG, JPG to PDF, PDF to Word
- Image compressor
- QR code generator, Word counter, Password generator
- Age calculator, EMI calculator

## Privacy
All processing happens client-side. Open DevTools → Network and use any tool:
no file leaves your device.

Built by Muhammad Ibrahim, a web developer based in Pakistan.

---

# Everly Nest (Next.js)
1. `npm install` then `npm run dev` (works without a database using the starter posts).
2. Copy `.env.example` to `.env.local` and fill it in to enable the admin panel at `/admin`.
3. Supabase: create a project, run this in the SQL editor, then add the URL and service key to `.env.local`:
```sql
create table posts (slug text primary key, data jsonb not null, created_at timestamptz default now());
```
4. In `/admin` click "Import starter posts" once, then add your own.
5. Deploy to Vercel, add the same 3 environment variables, and connect evernesty.online.

## Pinterest sync

Pins become posts automatically (once a day, or with **Sync now** in `/admin`).

### Start (no approval needed)
1. In Supabase SQL editor, lock the table. The site uses the service key, so it keeps working:
   `alter table posts enable row level security;`
2. In Vercel → Settings → Environment Variables add `PINTEREST_USERNAME` and `CRON_SECRET`
   (and `PINTEREST_BOARDS` if you save other people's pins: list only boards with your own images).
3. Deploy, open `/admin`, press **Sync now**.
4. For each pin listed, paste its link on Pinterest once.

The public feed only holds the newest 25 pins.

### All pins and automatic linking (needs Pinterest approval)
1. Use a Pinterest business account and create an app at developers.pinterest.com.
2. Add `https://www.evernesty.online/` as a redirect link.
3. Ask for Standard access (Pinterest wants a short demo video). Changing a pin's link is a beta
   feature that not every app gets; if refused, the pin stays in the manual list.
4. Run `node scripts/pinterest-token.mjs APP_ID APP_SECRET`, follow the two steps, and add
   `PINTEREST_APP_ID`, `PINTEREST_APP_SECRET`, `PINTEREST_REFRESH_TOKEN` in Vercel.

### New posts written on the website → Pinterest
Claim the website in Pinterest, then Settings → Create Pins in bulk → Auto-publish, and enter
`https://www.evernesty.online/feed.xml`. Pinterest then creates the pins with the right link.

### Good to know
- Imported pins with under 60 words are hidden from Google until you add text in `/admin`.
- Deleting an imported post keeps it deleted. Your edits are never overwritten.

## AI descriptions (free)

1. Create a key at https://aistudio.google.com/apikey (no card needed on the free tier).
2. Add `GEMINI_API_KEY` in Vercel and redeploy.
3. In `/admin`, press **Write descriptions with AI**. New pins are also written during each sync.

Only imported pins with under 150 words that you have not edited are rewritten. The URL never changes.
Free limits change; if reached, the rest are written on a later run. Free-tier input may be used by
Google to improve its products. Read your posts and fix anything wrong: Google ranks helpful pages,
and can penalise large amounts of unchecked AI text.

## If Pinterest will not accept a link
1. Run `node scripts/check-links.mjs`. If links redirect, set `www.evernesty.online` as the primary domain in Vercel → Domains.
2. Claim the website in Pinterest (put the code in `PINTEREST_DOMAIN_VERIFY`, redeploy).
3. You can only change the link on pins you created, not pins saved from others.
4. "We blocked this link because it may lead to spam": stop retrying and appeal in the Pinterest Help Center.
5. Only publish images you own or may use, and add links a few at a time.
