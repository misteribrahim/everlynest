// RSS feed for Pinterest "auto-publish": new website posts become pins with the correct link.
import { allPosts, getState } from '../../lib/db';
import { abs, site } from '../../lib/seed';

export const dynamic = 'force-dynamic';
const FROM = '2026-12-14'; // older posts are left out so pins you already made are not repeated

const esc = (s) => String(s || '').replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));
const type = (u) => (/\.png($|\?)/i.test(u) ? 'image/png' : /\.webp($|\?)/i.test(u) ? 'image/webp' : 'image/jpeg');

export async function GET() {
  let pinned;
  try { pinned = new Set(Object.values((await getState()).pins).map((r) => r.slug)); }
  catch { return new Response('Feed unavailable', { status: 503 }); } // better empty than duplicate pins
  const posts = (await allPosts()).filter((p) => !p.pinId && !pinned.has(p.slug) && p.date >= FROM);
  const items = posts.map((p) => {
    const url = `${site.url}/posts/${p.slug}`, image = abs(p.image);
    return `<item><title>${esc(p.title)}</title><link>${url}</link><guid>${url}</guid><description>${esc(p.excerpt)}</description><pubDate>${new Date(p.date).toUTCString()}</pubDate><enclosure url="${esc(image)}" length="0" type="${type(image)}"/></item>`;
  }).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(site.name)}</title><link>${site.url}</link><description>Cozy home decor ideas</description>${items}</channel></rss>`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
