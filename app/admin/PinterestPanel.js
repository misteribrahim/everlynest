'use client';
import { useEffect, useState } from 'react';

export default function PinterestPanel({ pw, onSynced }) {
  const [status, setStatus] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const call = async (url, options = {}) => {
    const r = await fetch(url, { ...options, headers: { 'x-admin-password': pw } });
    const j = await r.json().catch(() => ({ error: `Request failed (${r.status})` }));
    if (!r.ok) throw new Error(j.error);
    return j;
  };
  const refresh = () => call('/api/pinterest').then(setStatus).catch((e) => setMsg(e.message));
  useEffect(() => { refresh(); }, []);

  async function sync() {
    setBusy(true); setMsg('Reading your pins…');
    try {
      const s = await call('/api/pinterest', { method: 'POST' });
      setMsg(`Checked ${s.found} pins: ${s.created} new posts, ${s.matched} matched to existing posts, ${s.linked} pin links updated.`
        + (s.skippedExternal ? ` ${s.skippedExternal} link to other websites and were left alone.` : '')
        + (s.waiting ? ` ${s.waiting} more are waiting: press Sync again.` : '')
        + (s.errors[0] ? ` ${s.errors[0]}` : ''));
      await refresh(); onSynced();
    } catch (e) { setMsg(e.message); }
    finally { setBusy(false); }
  }
  async function enhance() {
    setBusy(true);
    let total = 0;
    try {
      let s;
      do {
        setMsg(`AI is writing descriptions… ${total} done. Keep this page open.`);
        s = await call('/api/pinterest?enhance=1', { method: 'POST' });
        total += s.written;
      } while (s.written > 0 && s.remaining > 0);
      setMsg(`AI wrote ${total} posts. ${s.remaining} still waiting. ${s.error}`);
      onSynced();
    } catch (e) { setMsg(`${e.message} (${total} posts written)`); }
    finally { setBusy(false); }
  }
  async function done(id) {
    try { await call('/api/pinterest?linked=' + encodeURIComponent(id), { method: 'POST' }); await refresh(); }
    catch (e) { setMsg(e.message); }
  }

  const off = status?.mode === 'off';
  return (
    <section style={{ margin: '0 0 30px' }}>
      <h2>Pinterest sync</h2>
      {off && <p>Not set up yet. Add PINTEREST_USERNAME in your hosting settings, then redeploy.</p>}
      {status && !off && <p>{status.mode === 'api' ? 'API connected: all your pins, links updated automatically.' : 'Public feed: your newest 25 pins. Pin links are pasted by hand.'} {status.total} pins connected to posts.</p>}
      <button type="button" className="btn" onClick={sync} disabled={busy || off}>{busy ? 'Working…' : 'Sync now'}</button>{' '}
      {status?.ai && <button type="button" className="chip" onClick={enhance} disabled={busy}>Write descriptions with AI</button>}
      {status && !status.ai && <p>For AI descriptions, add GEMINI_API_KEY in your hosting settings.</p>}
      {msg && <p>{msg}</p>}
      {status?.needText > 0 && <p>{status.needText} pins are waiting for more text (at least 60 words). Edit those posts or use the AI button, then add their links.</p>}
      {status?.needLink.length > 0 && <>
        <p><b>{status.needLink.length} pins still need their link.</b> Copy the link, open the pin, choose Edit, paste it into the link field, save, then press Done.</p>
        <ul>{status.needLink.map((p) => <li key={p.id}>
          <a href={p.url} target="_blank">{p.url.split('/posts/')[1]}</a>
          <span>
            <button type="button" className="chip" onClick={() => navigator.clipboard.writeText(p.url).then(() => setMsg('Link copied.'))}>Copy link</button>{' '}
            <a className="chip" href={p.pin} target="_blank" rel="noopener">Open pin</a>{' '}
            <button type="button" className="chip" onClick={() => done(p.id)}>Done</button>
          </span>
        </li>)}</ul>
      </>}
    </section>
  );
}
