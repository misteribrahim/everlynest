# Everly Nest (Next.js)
1. `npm install` then `npm run dev` (works without a database using the starter posts).
2. Copy `.env.example` to `.env.local` and fill it in to enable the admin panel at `/admin`.
3. Supabase: create a project, run this in the SQL editor, then add the URL and service key to `.env.local`:
```sql
create table posts (slug text primary key, data jsonb not null, created_at timestamptz default now());
```
4. In `/admin` click "Import starter posts" once, then add your own.
5. Deploy to Vercel, add the same 3 environment variables, and connect evernesty.online.
