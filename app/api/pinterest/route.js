import { revalidatePath } from 'next/cache';
import { enhancePosts, aiReady } from '../../../lib/ai';
import { syncPinterest, pinStatus, markLinked } from '../../../lib/pinterest';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const admin = (r) => !!process.env.ADMIN_PASSWORD && r.headers.get('x-admin-password') === process.env.ADMIN_PASSWORD;
const cron = (r) => !!process.env.CRON_SECRET && r.headers.get('authorization') === `Bearer ${process.env.CRON_SECRET}`;
const denied = () => Response.json({ error: 'Not allowed' }, { status: 401 });

async function run(work) {
  try { return Response.json(await work()); }
  catch (e) { return Response.json({ error: e.message || 'Pinterest sync failed' }, { status: 500 }); }
}
const sync = () => run(async () => {
  const result = await syncPinterest();
  result.ai = await enhancePosts().catch((e) => ({ written: 0, remaining: 0, error: e.message }));
  revalidatePath('/', 'layout');
  return result;
});

// Vercel Cron calls GET with the cron secret. The admin panel calls GET for status.
export async function GET(r) {
  if (cron(r)) return sync();
  if (admin(r)) return run(async () => ({ ...(await pinStatus()), ai: aiReady() }));
  return denied();
}
export async function POST(r) {
  if (!admin(r) && !cron(r)) return denied();
  const done = new URL(r.url).searchParams.get('linked');
  if (done) return run(async () => { await markLinked(done); return { ok: true }; });
  if (new URL(r.url).searchParams.has('enhance')) return run(async () => {
    const result = await enhancePosts();
    revalidatePath('/', 'layout');
    return result;
  });
  return sync();
}
