// Pulls pins from Pinterest, turns them into posts and (with API access) points each pin at its post.
import { seed, site, categories } from './seed';
import { storedSlugs, getState, saveState, savePost, pinPosts } from './db';
import { isThin } from './thin';

const API = 'https://api.pinterest.com/v5';
const WEB = 'https://www.pinterest.com';
const MAX_NEW = 60;    // new posts per run, so a serverless function does not time out
const MAX_LINKS = 25;  // pin links updated per run
const env = (k) => (process.env[k] || '').trim();

export function syncMode() {
  if (env('PINTEREST_ACCESS_TOKEN') || (env('PINTEREST_REFRESH_TOKEN') && env('PINTEREST_APP_ID') && env('PINTEREST_APP_SECRET'))) return 'api';
  return env('PINTEREST_USERNAME') ? 'rss' : 'off';
}

/* ---------- reading pins ---------- */
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s = '') => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
  if (e[0] !== '#') return entities[e.toLowerCase()] ?? m;
  const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return n <= 0x10ffff ? String.fromCodePoint(n) : m;
});
const clean = (s = '') => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'i'));
  return m ? decode(m[1].replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '')).trim() : '';
};

export function parseFeed(xml) {
  return (xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || []).map((item) => {
    const html = tag(item, 'description');
    const id = tag(item, 'link').match(/\/pin\/([^/?]+)/)?.[1];
    const src = html.match(/<img[^>]+src="([^"]+)"/i)?.[1] || '';
    return {
      id,
      title: clean(tag(item, 'title')),
      description: clean(decode(html)),
      image: src.replace(/(i\.pinimg\.com\/)\d+x(?=\/)/, '$1736x'),
      link: null, // the public feed does not say where a pin links
      date: new Date(tag(item, 'pubDate') || Date.now()),
    };
  }).filter((p) => p.id && p.image);
}

async function rssPins() {
  const user = env('PINTEREST_USERNAME').replace(/^@/, '');
  const boards = env('PINTEREST_BOARDS').split(',').map((b) => b.trim()).filter(Boolean);
  const urls = boards.length ? boards.map((b) => `${WEB}/${user}/${b}.rss`) : [`${WEB}/${user}/feed.rss`];
  const pins = new Map();
  for (const url of urls) {
    const r = await fetch(url, { cache: 'no-store', headers: { 'User-Agent': 'EverlyNestSync/1.0 (+' + site.url + ')' } });
    if (!r.ok) throw new Error(`Pinterest feed returned ${r.status} for ${url}. Check the username and board names, and that they are public.`);
    for (const p of parseFeed(await r.text())) pins.set(p.id, p);
  }
  return [...pins.values()];
}

async function accessToken(state) {
  const refresh = env('PINTEREST_REFRESH_TOKEN');
  if (!refresh) return env('PINTEREST_ACCESS_TOKEN');
  // A new token in the environment (you logged in again) replaces the stored one.
  if (!state.auth || state.auth.from !== refresh.slice(-12)) state.auth = { from: refresh.slice(-12), refresh };
  if (state.auth.access && state.auth.expires > Date.now() + 86400000) return state.auth.access;
  const r = await fetch(`${API}/oauth/token`, {
    method: 'POST', cache: 'no-store',
    headers: {
      Authorization: 'Basic ' + Buffer.from(`${env('PINTEREST_APP_ID')}:${env('PINTEREST_APP_SECRET')}`).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: state.auth.refresh }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Pinterest login failed (${r.status}): ${j.message || 'run scripts/pinterest-token.mjs again'}`);
  state.auth.access = j.access_token;
  state.auth.expires = Date.now() + (j.expires_in || 2592000) * 1000;
  if (j.refresh_token) state.auth.refresh = j.refresh_token;
  await saveState(state); // the old refresh token may stop working, so keep the new one at once
  return state.auth.access;
}

async function apiPins(token) {
  const pins = [];
  let bookmark = '';
  for (let page = 0; page < 40; page++) {
    const r = await fetch(`${API}/pins?page_size=100${bookmark ? `&bookmark=${encodeURIComponent(bookmark)}` : ''}`, { cache: 'no-store', headers: { Authorization: `Bearer ${token}` } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`Pinterest API ${r.status}: ${j.message || 'could not list pins'}`);
    for (const x of j.items || []) {
      if (x.is_owner === false) continue; // saved from someone else: not ours to republish
      const media = x.media?.items?.[0] || x.media || {};
      const image = media.images?.['1200x']?.url || media.images?.['600x']?.url || media.cover_image_url || '';
      if (image) pins.push({ id: x.id, title: clean(x.title || ''), description: clean(x.description || ''), image, link: x.link || '', date: new Date(x.created_at || Date.now()) });
    }
    bookmark = j.bookmark;
    if (!bookmark) break;
  }
  return pins;
}

/* ---------- pin -> post ---------- */
const words = {
  kitchen: /kitchen|dining|cabinet|pantry|countertop|backsplash|tableware/i,
  bedroom: /bedroom|bedding|\bbed\b|pillow|duvet|headboard|nightstand|linen/i,
  'living-room': /living room|sofa|couch|coffee table|lounge|fireplace|lighting|armchair/i,
  'home-accessories': /vase|candle|\btray\b|accessor|shelf|shelves|mirror|wall art|ceramic/i,
};
const guessCategory = (text) => Object.keys(words).find((k) => words[k].test(text)) || 'cozy-home';
const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70).replace(/-$/, '');
const cut = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');

export function toPost(pin) {
  const hashless = pin.description.replace(/#[^\s#]+/g, '').replace(/\s+/g, ' ').trim();
  const category = guessCategory(`${pin.title} ${pin.description}`);
  const title = cut(pin.title || hashless.split(/[.!?|]/)[0] || `${categories[category]} idea`, 100);
  const intro = hashless || `${title}. Saved from our ${categories[category]} inspiration on Pinterest.`;
  return {
    slug: `${slugify(title) || 'pin'}-${pin.id.slice(-6).toLowerCase()}`,
    title, category, image: pin.image, intro,
    excerpt: cut(intro, 160), items: [], faqs: [],
    date: pin.date.toISOString().slice(0, 10),
    pinId: pin.id,
  };
}

// Pins made from this website already have a post: find it instead of creating a copy.
const norm = (s) => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
function existingSlug(pin, posts) {
  const title = norm(pin.title), text = norm(pin.description);
  return posts.find((p) => {
    const t = norm(p.title);
    return t && (title === t || text.startsWith(t) || (title.length > 30 && t.startsWith(title)));
  })?.slug;
}

const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const ours = host(site.url);
const external = (link) => link && host(link) !== ours && !/(^|\.)pinterest\.[a-z.]+$|^pin\.it$/.test(host(link));
const postUrl = (slug) => `${site.url}/posts/${slug}`;

// Pinterest blocks links to thin pages, so these posts get no link until they have more text.
const thinSlugs = async () => new Set((await pinPosts()).filter(isThin).map((x) => x.slug));

/* ---------- the sync ---------- */
export async function syncPinterest() {
  const mode = syncMode();
  if (mode === 'off') throw new Error('Set PINTEREST_USERNAME (or the Pinterest API keys) first.');
  let { slugs, posts } = await storedSlugs(); // throws if the database cannot be read
  const state = await getState();

  // The site shows built-in starter posts only while the database is empty. Save them
  // first, otherwise the first imported pin would make all of them disappear.
  if (!posts.length) {
    for (const p of seed) { await savePost(p); slugs.add(p.slug); }
    posts = [...seed];
  }

  const token = mode === 'api' ? await accessToken(state) : null;
  const pins = (mode === 'api' ? await apiPins(token) : await rssPins()).sort((a, b) => a.date - b.date);
  const result = { mode, found: pins.length, created: 0, matched: 0, skippedExternal: 0, linked: 0, waiting: 0, errors: [] };

  for (const pin of pins) {
    let rec = state.pins[pin.id];
    if (!rec) {
      if (external(pin.link)) { result.skippedExternal++; continue; }
      const fromLink = host(pin.link) === ours ? pin.link.match(/\/posts\/([^/?#]+)/)?.[1] : null;
      let slug = fromLink && slugs.has(fromLink) ? fromLink : existingSlug(pin, posts);
      if (slug) result.matched++;
      else {
        if (result.created >= MAX_NEW) { result.waiting++; continue; }
        const post = toPost(pin);
        slug = post.slug;
        if (!slugs.has(slug)) { // never overwrite a post you have edited
          await savePost(post, pin.date.toISOString());
          slugs.add(slug); posts.push(post); result.created++;
        }
      }
      rec = state.pins[pin.id] = { slug, linked: false };
    }
    if (mode === 'api') rec.linked = pin.link === postUrl(rec.slug);
  }
  await saveState(state);

  if (mode === 'api') {
    const thin = await thinSlugs();
    const todo = pins.filter((p) => {
      const rec = state.pins[p.id];
      return rec && !rec.linked && slugs.has(rec.slug) && !thin.has(rec.slug) && !external(p.link);
    }).sort((a, b) => (state.pins[a.id].tried || 0) - (state.pins[b.id].tried || 0));
    for (const pin of todo.slice(0, MAX_LINKS)) {
      const rec = state.pins[pin.id];
      rec.tried = Date.now();
      const r = await fetch(`${API}/pins/${pin.id}`, {
        method: 'PATCH', cache: 'no-store',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ link: postUrl(rec.slug) }),
      });
      if (r.ok) { rec.linked = true; result.linked++; continue; }
      const j = await r.json().catch(() => ({}));
      result.errors.push(`Pinterest refused to change a pin link (${r.status}): ${j.message || 'no reason given'}`);
      if ([401, 403, 429].includes(r.status)) break; // same answer for every other pin
    }
    await saveState(state);
  }
  return result;
}

export async function pinStatus() {
  const [{ slugs }, state, thin] = await Promise.all([storedSlugs(), getState(), thinSlugs()]);
  const list = Object.entries(state.pins).filter(([, r]) => slugs.has(r.slug));
  return {
    mode: syncMode(), lastRun: state.lastRun || null, total: list.length,
    needText: list.filter(([, r]) => !r.linked && thin.has(r.slug)).length,
    needLink: list.filter(([, r]) => !r.linked && !thin.has(r.slug)).map(([id, r]) => ({ id, pin: `${WEB}/pin/${id}/`, url: postUrl(r.slug) })),
  };
}

export async function markLinked(id) {
  const state = await getState();
  if (state.pins[id]) { state.pins[id].linked = true; state.pins[id].manual = true; await saveState(state); }
}
