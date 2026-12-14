// Checks that every page you might pin opens directly: no redirect, no error, not hidden.
// Run: node scripts/check-links.mjs   (or pass another address, such as http://localhost:3000)
const base = (process.argv[2] || 'https://www.evernesty.online').replace(/\/$/, '');
const get = (url) => fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000) });

const map = await get(`${base}/sitemap.xml`);
if (!map.ok) {
  console.log(`Sitemap returned ${map.status}${map.headers.get('location') ? ` -> ${map.headers.get('location')}` : ''}. Fix this first.`);
  process.exit(1);
}
const urls = [...(await map.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace('https://www.evernesty.online', base));
let bad = 0;
for (const url of urls) {
  let problem = '';
  try {
    const r = await get(url);
    if (r.status >= 300 && r.status < 400) problem = `redirects to ${r.headers.get('location')}`;
    else if (!r.ok) problem = `returns ${r.status}`;
    else if (/<meta name="robots" content="noindex/i.test(await r.text())) problem = 'is marked noindex';
  } catch (e) { problem = e.message; }
  if (problem) { bad++; console.log(`PROBLEM  ${url} ${problem}`); }
}
console.log(`Checked ${urls.length} links, ${bad} with problems.`);
process.exit(bad ? 1 : 0);
