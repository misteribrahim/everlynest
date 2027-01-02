'use client';
import { useState } from 'react';
import ESignature from './ESignature';
import {CompressPdf,OrganizePdf,AddPageNumbers,WatermarkPdf,CropPdf,PdfToPng,TextToPdf,ImageConverter,ResizeImage,CropImage} from './NewToolWidgets';

function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
async function pdfjs() { const m = await import('pdfjs-dist'); m.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${m.version}/pdf.worker.min.mjs`; return m; }

export function MergePdf() {
  const [files, setFiles] = useState([]); const [busy, setBusy] = useState(false);
  async function run() { setBusy(true); const { PDFDocument } = await import('pdf-lib'); const out = await PDFDocument.create();
    for (const f of files) { const src = await PDFDocument.load(await f.arrayBuffer()); const pages = await out.copyPages(src, src.getPageIndices()); pages.forEach(p => out.addPage(p)); }
    download(new Blob([await out.save()], { type: 'application/pdf' }), 'merged.pdf'); setBusy(false); }
  return (<div className="widget"><label className="drop">Select PDF files<input type="file" accept="application/pdf" multiple onChange={e => setFiles([...e.target.files])} /></label>
    {files.length > 0 && <ul className="flist">{files.map((f, i) => <li key={i}>{f.name}</li>)}</ul>}
    <button className="btn" disabled={files.length < 2 || busy} onClick={run}>{busy ? 'Merging…' : 'Merge PDFs'}</button></div>);
}

export function SplitPdf() {
  const [file, setFile] = useState(null); const [range, setRange] = useState(''); const [busy, setBusy] = useState(false);
  async function run() { setBusy(true); const { PDFDocument } = await import('pdf-lib'); const src = await PDFDocument.load(await file.arrayBuffer());
    let idx = src.getPageIndices();
    if (range.trim()) { idx = []; range.split(',').forEach(part => { const [a, b] = part.split('-').map(x => parseInt(x)); if (b) { for (let i = a; i <= b; i++) idx.push(i - 1); } else if (a) idx.push(a - 1); }); idx = idx.filter(i => i >= 0 && i < src.getPageCount()); }
    const out = await PDFDocument.create(); const pages = await out.copyPages(src, idx); pages.forEach(p => out.addPage(p));
    download(new Blob([await out.save()], { type: 'application/pdf' }), 'split.pdf'); setBusy(false); }
  return (<div className="widget"><label className="drop">Select a PDF file<input type="file" accept="application/pdf" onChange={e => setFile(e.target.files[0])} /></label>
    {file && <p className="flist">{file.name}</p>}
    <input className="inp" placeholder="Pages to extract, e.g. 1-3,5 (leave empty for all)" value={range} onChange={e => setRange(e.target.value)} />
    <button className="btn" disabled={!file || busy} onClick={run}>{busy ? 'Splitting…' : 'Split PDF'}</button></div>);
}

export function PdfToJpg() {
  const [busy, setBusy] = useState(false); const [imgs, setImgs] = useState([]);
  async function run(e) { const file = e.target.files[0]; if (!file) return; setBusy(true); setImgs([]);
    const m = await pdfjs(); const doc = await m.getDocument({ data: await file.arrayBuffer() }).promise; const out = [];
    for (let i = 1; i <= doc.numPages; i++) { const page = await doc.getPage(i); const vp = page.getViewport({ scale: 2 }); const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; out.push(c.toDataURL('image/jpeg', 0.92)); }
    setImgs(out); setBusy(false); }
  return (<div className="widget"><label className="drop">Select a PDF file<input type="file" accept="application/pdf" onChange={run} /></label>
    {busy && <p>Converting pages…</p>}
    <div className="imggrid">{imgs.map((src, i) => (<div key={i}><img src={src} alt={`Page ${i + 1}`} /><a className="btn small" href={src} download={`page-${i + 1}.jpg`}>Download page {i + 1}</a></div>))}</div></div>);
}

export function JpgToPdf() {
  const [files, setFiles] = useState([]); const [busy, setBusy] = useState(false);
  async function run() { setBusy(true); const { PDFDocument } = await import('pdf-lib'); const out = await PDFDocument.create();
    for (const f of files) { const bytes = await f.arrayBuffer(); const img = f.type.includes('png') ? await out.embedPng(bytes) : await out.embedJpg(bytes); const page = out.addPage([img.width, img.height]); page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height }); }
    download(new Blob([await out.save()], { type: 'application/pdf' }), 'images.pdf'); setBusy(false); }
  return (<div className="widget"><label className="drop">Select JPG or PNG images<input type="file" accept="image/jpeg,image/png" multiple onChange={e => setFiles([...e.target.files])} /></label>
    {files.length > 0 && <ul className="flist">{files.map((f, i) => <li key={i}>{f.name}</li>)}</ul>}
    <button className="btn" disabled={!files.length || busy} onClick={run}>{busy ? 'Creating…' : 'Create PDF'}</button></div>);
}

async function extractText(file) { const m = await pdfjs(); const doc = await m.getDocument({ data: await file.arrayBuffer() }).promise; let text = '';
  for (let i = 1; i <= doc.numPages; i++) { const page = await doc.getPage(i); const tc = await page.getTextContent(); text += tc.items.map(it => it.str).join(' ') + '\n\n'; } return text; }

export function PdfToText() {
  const [text, setText] = useState(''); const [busy, setBusy] = useState(false);
  async function run(e) { const f = e.target.files[0]; if (!f) return; setBusy(true); setText(await extractText(f)); setBusy(false); }
  return (<div className="widget"><label className="drop">Select a PDF file<input type="file" accept="application/pdf" onChange={run} /></label>
    {busy && <p>Extracting text…</p>}
    {text && <><textarea className="ta" rows={12} value={text} onChange={e => setText(e.target.value)} /><button className="btn" onClick={() => download(new Blob([text], { type: 'text/plain' }), 'extracted.txt')}>Download TXT</button></>}</div>);
}

export function PdfToWord() {
  const [busy, setBusy] = useState(false); const [done, setDone] = useState(false);
  async function run(e) { const f = e.target.files[0]; if (!f) return; setBusy(true); const text = await extractText(f);
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"></head><body>${text.split(/\n\n+/).map(p => `<p>${p.replace(/</g, '&lt;')}</p>`).join('')}</body></html>`;
    download(new Blob(['\ufeff' + html], { type: 'application/msword' }), f.name.replace(/\.pdf$/i, '') + '.doc'); setBusy(false); setDone(true); }
  return (<div className="widget"><label className="drop">Select a PDF file<input type="file" accept="application/pdf" onChange={run} /></label>
    {busy && <p>Converting to Word…</p>}{done && <p>✅ Your Word document has downloaded. It opens in Microsoft Word, Google Docs and LibreOffice.</p>}</div>);
}

export function CompressImage() {
  const [q, setQ] = useState(70); const [out, setOut] = useState(null);
  function run(e) { const f = e.target.files[0]; if (!f) return; const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0); c.toBlob(b => setOut({ url: URL.createObjectURL(b), size: b.size, orig: f.size }), 'image/jpeg', q / 100); }; img.src = URL.createObjectURL(f); }
  return (<div className="widget"><label className="drop">Select an image<input type="file" accept="image/*" onChange={run} /></label>
    <label>Quality: {q}%<input type="range" min="10" max="95" value={q} onChange={e => setQ(e.target.value)} /></label>
    {out && <><p>Original: {(out.orig / 1024).toFixed(0)} KB → Compressed: {(out.size / 1024).toFixed(0)} KB</p><img src={out.url} alt="Compressed" style={{ maxWidth: '100%' }} /><a className="btn" href={out.url} download="compressed.jpg">Download compressed image</a></>}</div>);
}

export function QrGenerator() {
  const [text, setText] = useState('https://www.evernesty.online'); const [url, setUrl] = useState('');
  async function run() { const QR = (await import('qrcode')).default; setUrl(await QR.toDataURL(text, { width: 512, margin: 2 })); }
  return (<div className="widget"><input className="inp" value={text} onChange={e => setText(e.target.value)} placeholder="Enter link or text" />
    <button className="btn" onClick={run}>Generate QR Code</button>
    {url && <><img src={url} alt="QR code" width={256} /><a className="btn" href={url} download="qr-code.png">Download PNG</a></>}</div>);
}

export function WordCounter() {
  const [text, setText] = useState('');
  const words = text.trim() ? text.trim().split(/\s+/).length : 0; const chars = text.length; const charsNoSpaces = text.replace(/\s/g, '').length; const sentences = (text.match(/[.!?]+/g) || []).length; const paras = text.trim() ? text.trim().split(/\n+/).length : 0;
  return (<div className="widget"><textarea className="ta" rows={10} placeholder="Paste or type your text here — words and characters are counted instantly…" aria-label="Text to count words and characters" value={text} onChange={e => setText(e.target.value)} />
    <div className="stats"><span><b>{words}</b> words</span><span><b>{chars}</b> characters</span><span><b>{charsNoSpaces}</b> characters (no spaces)</span><span><b>{sentences}</b> sentences</span><span><b>{paras}</b> paragraphs</span><span><b>{words ? Math.max(1, Math.round(words / 200)) : 0}</b> min read</span><span><b>{words ? Math.max(1, Math.round(words / 130)) : 0}</b> min speaking</span></div></div>);
}

export function PasswordGenerator() {
  const [len, setLen] = useState(16); const [pw, setPw] = useState('');
  function run() { const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*'; const arr = new Uint32Array(len); crypto.getRandomValues(arr); setPw([...arr].map(n => chars[n % chars.length]).join('')); }
  return (<div className="widget"><label>Length: {len}<input type="range" min="8" max="40" value={len} onChange={e => setLen(+e.target.value)} /></label>
    <button className="btn" onClick={run}>Generate Password</button>
    {pw && <><input className="inp" readOnly value={pw} /><button className="btn" onClick={() => navigator.clipboard.writeText(pw)}>Copy password</button></>}</div>);
}

export function AgeCalculator() {
  const [dob, setDob] = useState(''); const [res, setRes] = useState('');
  function run() { if (!dob) return; const b = new Date(dob), now = new Date(); let y = now.getFullYear() - b.getFullYear(), m = now.getMonth() - b.getMonth(), d = now.getDate() - b.getDate(); if (d < 0) { m--; d += 30; } if (m < 0) { y--; m += 12; } const days = Math.floor((now - b) / 86400000); setRes(`You are ${y} years, ${m} months and ${d} days old — ${days.toLocaleString()} days in total.`); }
  return (<div className="widget"><label>Your date of birth<input className="inp" type="date" value={dob} onChange={e => setDob(e.target.value)} /></label>
    <button className="btn" onClick={run}>Calculate Age</button>{res && <p className="result">{res}</p>}</div>);
}

export function EmiCalculator() {
  const [p, setP] = useState(1000000); const [r, setR] = useState(12); const [y, setY] = useState(5);
  const n = y * 12, mr = r / 1200; const emi = mr ? p * mr * Math.pow(1 + mr, n) / (Math.pow(1 + mr, n) - 1) : p / n; const total = emi * n;
  const fmt = v => Math.round(v).toLocaleString();
  return (<div className="widget">
    <label>Loan amount<input className="inp" type="number" value={p} onChange={e => setP(+e.target.value)} /></label>
    <label>Annual interest rate (%)<input className="inp" type="number" step="0.1" value={r} onChange={e => setR(+e.target.value)} /></label>
    <label>Tenure (years)<input className="inp" type="number" value={y} onChange={e => setY(+e.target.value)} /></label>
    <div className="stats"><span>Monthly EMI <b>{fmt(emi)}</b></span><span>Total interest <b>{fmt(total - p)}</b></span><span>Total payable <b>{fmt(total)}</b></span></div></div>);
}

export function RotatePdf() {
  const [file, setFile] = useState(null); const [angle, setAngle] = useState(90); const [range, setRange] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  async function run() { setBusy(true); setErr('');
    try { const { PDFDocument, degrees } = await import('pdf-lib'); const doc = await PDFDocument.load(await file.arrayBuffer());
      let idx = doc.getPageIndices();
      if (range.trim()) { idx = []; range.split(',').forEach(part => { const [a, b] = part.split('-').map(x => parseInt(x)); if (b) { for (let i = a; i <= b; i++) idx.push(i - 1); } else if (a) idx.push(a - 1); }); idx = [...new Set(idx.filter(i => i >= 0 && i < doc.getPageCount()))]; }
      if (!idx.length) throw new Error('No valid pages selected — check the page numbers.');
      idx.forEach(i => { const page = doc.getPage(i); page.setRotation(degrees((page.getRotation().angle + angle) % 360)); });
      download(new Blob([await doc.save()], { type: 'application/pdf' }), file.name.replace(/\.pdf$/i, '') + '-rotated.pdf');
    } catch (e) { setErr(e.message || 'Could not rotate this PDF. It may be password-protected.'); }
    setBusy(false); }
  return (<div className="widget"><label className="drop">Select a PDF file<input type="file" accept="application/pdf" onChange={e => { setFile(e.target.files[0] || null); setErr(''); }} /></label>
    {file && <p className="flist">{file.name}</p>}
    <label>Rotate by<select className="inp" value={angle} onChange={e => setAngle(+e.target.value)}><option value={90}>90° clockwise</option><option value={180}>180° (upside down → upright)</option><option value={270}>270° counter-clockwise</option></select></label>
    <input className="inp" placeholder="Pages to rotate, e.g. 1,3-5 (leave empty for all pages)" value={range} onChange={e => setRange(e.target.value)} />
    <button className="btn" disabled={!file || busy} onClick={run}>{busy ? 'Rotating…' : 'Rotate PDF'}</button>
    {err && <p className="result">{err}</p>}</div>);
}


export function PdfPageRemover() {
  const [file, setFile] = useState(null); const [thumbs, setThumbs] = useState([]); const [remove, setRemove] = useState(new Set());
  const [range, setRange] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [done, setDone] = useState('');
  async function load(e) { const f = e.target.files[0]; if (!f) return; setFile(f); setRemove(new Set()); setRange(''); setErr(''); setDone(''); setBusy(true);
    try { const m = await pdfjs(); const doc = await m.getDocument({ data: await f.arrayBuffer() }).promise; const out = [];
      for (let i = 1; i <= doc.numPages; i++) { const page = await doc.getPage(i); const vp = page.getViewport({ scale: 0.35 }); const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; out.push(c.toDataURL('image/jpeg', 0.8)); }
      setThumbs(out);
    } catch (ex) { setErr('Could not open this PDF. It may be password-protected.'); setThumbs([]); }
    setBusy(false); }
  function toggle(i) { setRemove(prev => { const n = new Set(prev); n.has(i) ? n.delete(i) : n.add(i); return n; }); setDone(''); }
  function applyRange() { const n = new Set(); range.split(',').forEach(part => { const [a, b] = part.split('-').map(x => parseInt(x)); if (b) { for (let i = a; i <= b; i++) n.add(i - 1); } else if (a) n.add(a - 1); }); setRemove(new Set([...n].filter(i => i >= 0 && i < thumbs.length))); }
  async function run() { setBusy(true); setErr('');
    try { const { PDFDocument } = await import('pdf-lib'); const src = await PDFDocument.load(await file.arrayBuffer());
      const keep = src.getPageIndices().filter(i => !remove.has(i));
      if (!remove.size) throw new Error('Select at least one page to remove.');
      if (!keep.length) throw new Error('You cannot remove every page — keep at least one page.');
      const out = await PDFDocument.create(); const pages = await out.copyPages(src, keep); pages.forEach(pg => out.addPage(pg));
      download(new Blob([await out.save()], { type: 'application/pdf' }), file.name.replace(/\.pdf$/i, '') + '-pages-removed.pdf');
      setDone(`✅ Removed ${remove.size} page(s). Your new PDF has ${keep.length} page(s) and has downloaded.`);
    } catch (ex) { setErr(ex.message || 'Could not process this PDF.'); }
    setBusy(false); }
  return (<div className="widget"><label className="drop">Select a PDF file<input type="file" accept="application/pdf" onChange={load} /></label>
    {file && <p className="flist">{file.name}{thumbs.length ? ` — ${thumbs.length} pages` : ''}</p>}
    {busy && !thumbs.length && <p>Loading page previews…</p>}
    {thumbs.length > 0 && <>
      <p>Tap pages to remove{remove.size ? `: ${[...remove].sort((a,b)=>a-b).map(i=>i+1).join(', ')} (${thumbs.length - remove.size} will remain)` : ''}</p>
      <div className="imggrid">{thumbs.map((src, i) => (<div key={i} onClick={() => toggle(i)} style={{ cursor: 'pointer', opacity: remove.has(i) ? 0.35 : 1, outline: remove.has(i) ? '3px solid #e33' : 'none' }}>
        <img src={src} alt={`Page ${i + 1}`} /><p>{remove.has(i) ? '🗑️ Remove' : 'Page'} {i + 1}</p></div>))}</div>
      <input className="inp" placeholder="Or type pages to remove, e.g. 2,5-7" value={range} onChange={e => setRange(e.target.value)} />
      <button className="btn small" onClick={applyRange}>Mark these pages</button>
      <button className="btn" disabled={busy || !remove.size} onClick={run}>{busy ? 'Removing…' : `Remove ${remove.size || ''} selected page(s)`}</button>
    </>}
    {done && <p className="result">{done}</p>}{err && <p className="result">{err}</p>}</div>);
}


export function JsonFormatter() {
  const [input, setInput] = useState(''); const [output, setOutput] = useState(''); const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  function parse() { const text = input.trim(); if (!text) throw new Error('Paste some JSON first.'); return JSON.parse(text); }
  function describe(v) { const type = Array.isArray(v) ? `array with ${v.length} item(s)` : v === null ? 'null' : typeof v; const keys = v && typeof v === 'object' && !Array.isArray(v) ? `, ${Object.keys(v).length} top-level key(s)` : ''; return `✅ Valid JSON — ${type}${keys}.`; }
  function run(mode) { setErr(''); setMsg('');
    try { const v = parse(); const out = mode === 'minify' ? JSON.stringify(v) : JSON.stringify(v, null, 2); setOutput(out); setMsg(`${describe(v)} ${mode === 'minify' ? 'Minified' : 'Formatted'} size: ${new Blob([out]).size.toLocaleString()} bytes.`); }
    catch (e) { setOutput(''); setErr(`❌ Invalid JSON: ${e.message}. Common fixes: use double quotes for keys and strings, remove trailing commas, and check brackets match.`); } }
  function validate() { setErr(''); setMsg(''); try { setMsg(describe(parse())); } catch (e) { setErr(`❌ Invalid JSON: ${e.message}.`); } }
  return (<div className="widget">
    <textarea className="ta" rows={10} placeholder='Paste your JSON here, e.g. {"name":"EverNest","tools":["merge-pdf","json-formatter"]}' value={input} onChange={e => setInput(e.target.value)} />
    <button className="btn" onClick={() => run('format')}>Format / Beautify JSON</button>
    <button className="btn small" onClick={() => run('minify')}>Minify JSON</button>
    <button className="btn small" onClick={validate}>Validate only</button>
    <button className="btn small" onClick={() => { setInput('{"name":"EverNest Tools","free":true,"tools":["merge-pdf","json-formatter"],"visitors":null}'); setOutput(''); setMsg(''); setErr(''); }}>Load sample JSON</button>
    {msg && <p className="result">{msg}</p>}{err && <p className="result">{err}</p>}
    {output && <><textarea className="ta" rows={12} readOnly value={output} />
      <button className="btn" onClick={() => navigator.clipboard.writeText(output)}>Copy result</button>
      <button className="btn small" onClick={() => download(new Blob([output], { type: 'application/json' }), 'formatted.json')}>Download .json</button></>}
  </div>);
}

const MAP = { 'e-signature': ESignature, 'merge-pdf': MergePdf, 'split-pdf': SplitPdf, 'rotate-pdf': RotatePdf, 'pdf-page-remover': PdfPageRemover, 'pdf-to-jpg': PdfToJpg, 'jpg-to-pdf': JpgToPdf, 'pdf-to-word': PdfToWord, 'pdf-to-text': PdfToText, 'compress-image': CompressImage, 'qr-code-generator': QrGenerator, 'word-counter': WordCounter, 'password-generator': PasswordGenerator, 'age-calculator': AgeCalculator, 'emi-calculator': EmiCalculator, 'json-formatter': JsonFormatter, 'compress-pdf': CompressPdf, 'organize-pdf': OrganizePdf, 'add-page-numbers': AddPageNumbers, 'watermark-pdf': WatermarkPdf, 'crop-pdf': CropPdf, 'pdf-to-png': PdfToPng, 'text-to-pdf': TextToPdf, 'image-converter': ImageConverter, 'resize-image': ResizeImage, 'crop-image': CropImage };
export default function ToolWidget({ slug }) { const C = MAP[slug]; return C ? <C /> : null; }
