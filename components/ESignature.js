'use client';
import { useEffect, useRef, useState } from 'react';
import { buildSignedPdf, buildSamplePdf, formatDate } from '../lib/esign';

const PAGE_W = 640;
const INKS = ['#14202e', '#0b3d91', '#0b6bcb', '#7a1fa2'];
const TYPE_FONTS = [
  { id: 'f1', label: 'Elegant', family: "'Great Vibes','Segoe Script',cursive" },
  { id: 'f2', label: 'Casual', family: "'Dancing Script','Brush Script MT',cursive" },
  { id: 'f3', label: 'Handwritten', family: "'Caveat','Comic Sans MS',cursive" },
];
const MAX_BYTES = 25 * 1024 * 1024;
const MAX_FIELDS = 50;

async function pdfjs() {
  const m = await import('pdfjs-dist');
  m.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
  return m;
}
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
function dataUrlToBytes(u) { const b = atob(u.split(',')[1]); const a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }

function trimCanvas(src) {
  const ctx = src.getContext('2d');
  const { width: w, height: h } = src;
  const data = ctx.getImageData(0, 0, w, h).data;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (data[(y * w + x) * 4 + 3] > 8) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  }
  if (maxX < 0) return src;
  const pad = 12;
  minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad); maxY = Math.min(h - 1, maxY + pad);
  const out = document.createElement('canvas');
  out.width = maxX - minX + 1; out.height = maxY - minY + 1;
  out.getContext('2d').drawImage(src, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

export default function ESignature() {
  const [doc, setDoc] = useState(null); // {mode,name,numPages,pdfBytes,imageBytes,imageType,imageSize,imageUrl,pageInfos,thumbs}
  const [curPage, setCurPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [fields, setFields] = useState([]);
  const [selId, setSelId] = useState(null);
  const [editId, setEditId] = useState(null);
  const [signature, setSignature] = useState(null); // {png, name}
  const [modal, setModal] = useState(false);
  const [tab, setTab] = useState('draw');
  const [ink, setInk] = useState(INKS[1]);
  const [typeName, setTypeName] = useState('');
  const [typeFont, setTypeFont] = useState('f1');
  const [typeColor, setTypeColor] = useState(INKS[1]);
  const [upData, setUpData] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const pdfDocRef = useRef(null);
  const canvasRef = useRef(null);
  const pageRef = useRef(null);
  const wrapRef = useRef(null);
  const fileRef = useRef(null);
  const sigFileRef = useRef(null);
  const padRef = useRef(null);
  const strokesRef = useRef([]);
  const drawingRef = useRef(null);
  const dragRef = useRef(null);
  const pendingRef = useRef(null);
  const idRef = useRef(1);

  useEffect(() => {
    if (!document.querySelector('link[data-es-fonts]')) {
      const l = document.createElement('link');
      l.rel = 'stylesheet'; l.dataset.esFonts = '1';
      l.href = 'https://fonts.googleapis.com/css2?family=Great+Vibes&family=Dancing+Script:wght@600&family=Caveat:wght@600&display=swap';
      document.head.appendChild(l);
    }
    fitZoom();
  }, []);

  function fitZoom() {
    const w = wrapRef.current ? wrapRef.current.clientWidth - 28 : PAGE_W;
    setZoom(Math.min(1, Math.max(0.45, w / PAGE_W)));
  }
  function say(m) { setMsg(m); }

  const pageInfo = doc ? doc.pageInfos[curPage - 1] : null;
  const aspect = pageInfo ? pageInfo.viewH / pageInfo.viewW : 1.294;
  const contW = PAGE_W * zoom, contH = PAGE_W * zoom * aspect;

  /* ---------- document loading ---------- */
  async function loadPdfBytes(bytes, name, mode) {
    const m = await pdfjs();
    const pdf = await m.getDocument({ data: bytes.slice() }).promise;
    pdfDocRef.current = pdf;
    const pageInfos = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const p = await pdf.getPage(i);
      const vp = p.getViewport({ scale: 1 });
      pageInfos.push({ rotation: p.rotate || 0, viewW: vp.width, viewH: vp.height });
    }
    setDoc({ mode, name, numPages: pdf.numPages, pdfBytes: bytes, pageInfos, thumbs: [] });
    setCurPage(1); setFields([]); setSelId(null);
    // thumbnails (first 24 pages)
    const thumbs = [];
    for (let i = 1; i <= Math.min(pdf.numPages, 24); i++) {
      const p = await pdf.getPage(i);
      const vp = p.getViewport({ scale: 0.16 });
      const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
      await p.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      thumbs.push(c.toDataURL('image/jpeg', 0.8));
    }
    setDoc(d => (d && d.name === name ? { ...d, thumbs } : d));
  }

  async function gotFile(f) {
    if (!f) return;
    if (f.size > MAX_BYTES) { say('That file is larger than 25 MB. Please choose a smaller PDF or image.'); return; }
    const isPdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
    const isImg = /^image\/(jpeg|png)$/.test(f.type) || /\.(jpe?g|png)$/i.test(f.name);
    if (!isPdf && !isImg) { say('Please choose a PDF, JPG or PNG file. Word files: convert to PDF first.'); return; }
    setBusy(true); say('Opening your document…');
    try {
      if (isPdf) {
        const bytes = new Uint8Array(await f.arrayBuffer());
        await loadPdfBytes(bytes, f.name, 'pdf');
        say(`Your document is loaded: ${f.name}. Now add your signature, text and date fields.`);
      } else {
        const bytes = new Uint8Array(await f.arrayBuffer());
        const url = URL.createObjectURL(f);
        const size = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res({ w: im.naturalWidth, h: im.naturalHeight }); im.onerror = rej; im.src = url; });
        pdfDocRef.current = null;
        setDoc({ mode: 'image', name: f.name, numPages: 1, imageBytes: bytes, imageType: /png/i.test(f.type) || /\.png$/i.test(f.name) ? 'png' : 'jpg', imageSize: size, imageUrl: url, pageInfos: [{ rotation: 0, viewW: 612, viewH: 612 * (size.h / size.w) }], thumbs: [url] });
        setCurPage(1); setFields([]); setSelId(null);
        say(`Your image is loaded: ${f.name}. Now add your fields.`);
      }
      fitZoom();
    } catch (e) {
      say(e && e.name === 'PasswordException' ? 'This PDF is password-protected. Please remove the password and try again.' : 'Could not open that file. Please try a different PDF, JPG or PNG.');
    }
    setBusy(false);
  }

  async function loadSample() {
    setBusy(true); say('Preparing the sample document…');
    try {
      const bytes = await buildSamplePdf();
      await loadPdfBytes(bytes, 'Sample-Service-Agreement.pdf', 'sample');
      // Example fields on the sample only (page 1 signature block, page 2 initials)
      const ex = [
        mkField('text', 1, { x: 0.09, y: 0.82, w: 0.3, h: 0.033, text: 'Muhammad Ibrahim' }),
        mkField('date', 1, { x: 0.56, y: 0.712, w: 0.22, h: 0.033, text: formatDate() }),
        mkField('initials', 2, { x: 0.09, y: 0.775, w: 0.16, h: 0.045, text: 'MI', color: INKS[1] }),
      ];
      setFields(ex); setSelId(null);
      say('Sample document loaded — this is only a sample. Upload your own document any time to replace it.');
    } catch (e) { say('Could not prepare the sample. Please upload your own document.'); }
    setBusy(false);
  }

  useEffect(() => { if (doc) fitZoom(); }, [doc && doc.name]);

  /* ---------- page rendering ---------- */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!doc || doc.mode === 'image' || !pdfDocRef.current || !canvasRef.current) return;
      const p = await pdfDocRef.current.getPage(curPage);
      if (cancelled) return;
      const info = doc.pageInfos[curPage - 1];
      const scale = (PAGE_W * 2) / info.viewW;
      const vp = p.getViewport({ scale });
      const c = canvasRef.current;
      c.width = vp.width; c.height = vp.height;
      await p.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
    })();
    return () => { cancelled = true; };
  }, [doc, curPage]);

  /* ---------- fields ---------- */
  function mkField(type, page, over = {}) {
    const info = doc ? doc.pageInfos[page - 1] : { viewW: 612, viewH: 792 };
    const cascade = (fields.filter(f => f.page === page).length % 6) * 0.04;
    const base = { id: idRef.current++, type, page, x: 0.08 + cascade, y: 0.7 + cascade, text: '', checked: false, color: ink };
    if (type === 'signature') Object.assign(base, { w: 0.32, h: 0.09 });
    if (type === 'initials') Object.assign(base, { w: 0.16, h: 0.045, text: initialsOf(signature && signature.name) || 'Initials' });
    if (type === 'text') Object.assign(base, { w: 0.28, h: 0.035, text: 'Your text here' });
    if (type === 'date') Object.assign(base, { w: 0.22, h: 0.035, text: formatDate() });
    if (type === 'checkbox') { const w = 0.045; Object.assign(base, { w, h: w * (info.viewW / info.viewH), y: 0.5 + cascade }); }
    return { ...base, ...over };
  }
  function initialsOf(name) {
    if (!name) return '';
    return name.trim().split(/\s+/).map(s => s[0].toUpperCase()).join('').slice(0, 4);
  }
  function addField(type) {
    if (!doc) { say('Upload a document first — then add your fields.'); return; }
    if (fields.length >= MAX_FIELDS) { say(`Field limit reached (${MAX_FIELDS}).`); return; }
    if (type === 'signature' && !signature) { pendingRef.current = 'signature'; openModal(); return; }
    const f = mkField(type, curPage);
    setFields(fs => [...fs, f]); setSelId(f.id);
    say(`${type[0].toUpperCase() + type.slice(1)} field added on page ${curPage} — drag it into place.`);
  }
  function updateField(id, patch) { setFields(fs => fs.map(f => (f.id === id ? { ...f, ...patch } : f))); }
  function deleteField(id) { setFields(fs => fs.filter(f => f.id !== id)); if (selId === id) setSelId(null); }

  function onFieldPointerDown(e, f) {
    if (e.target.dataset.act === 'del') { deleteField(f.id); return; }
    if (editId === f.id) return;
    setSelId(f.id);
    const mode = e.target.dataset.act === 'rsz' ? 'resize' : 'move';
    dragRef.current = { id: f.id, mode, sx: e.clientX, sy: e.clientY, ox: f.x, oy: f.y, ow: f.w, oh: f.h, moved: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.preventDefault();
  }
  function onFieldPointerMove(e) {
    const d = dragRef.current; if (!d) return;
    const dx = (e.clientX - d.sx) / contW, dy = (e.clientY - d.sy) / contH;
    d.moved = Math.max(d.moved, Math.abs(e.clientX - d.sx) + Math.abs(e.clientY - d.sy));
    if (d.mode === 'move') {
      updateField(d.id, { x: Math.min(1 - d.ow, Math.max(0, d.ox + dx)), y: Math.min(1 - d.oh, Math.max(0, d.oy + dy)) });
    } else {
      updateField(d.id, { w: Math.min(1 - d.ox, Math.max(0.05, d.ow + dx)), h: Math.min(1 - d.oy, Math.max(0.018, d.oh + dy)) });
    }
  }
  function onFieldPointerUp(e, f) {
    const d = dragRef.current; dragRef.current = null;
    if (d && f.type === 'checkbox' && d.mode === 'move' && d.moved < 5) updateField(f.id, { checked: !f.checked });
  }

  /* ---------- signature modal ---------- */
  function openModal() { setModal(true); setTimeout(() => drawPad(), 30); }
  function drawPad() {
    const pad = padRef.current; if (!pad) return;
    const ctx = pad.getContext('2d');
    ctx.clearRect(0, 0, pad.width, pad.height);
    ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const s of strokesRef.current) {
      ctx.strokeStyle = s.color; ctx.beginPath();
      s.points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();
    }
  }
  function padPos(e) {
    const r = padRef.current.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (padRef.current.width / r.width), y: (e.clientY - r.top) * (padRef.current.height / r.height) };
  }
  function padDown(e) {
    const p = padPos(e);
    drawingRef.current = { color: ink, points: [p], lastMid: p };
    padRef.current.setPointerCapture(e.pointerId);
    const ctx = padRef.current.getContext('2d');
    ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  function padMove(e) {
    const d = drawingRef.current; if (!d) return;
    const p = padPos(e); const prev = d.points[d.points.length - 1];
    const mid = { x: (prev.x + p.x) / 2, y: (prev.y + p.y) / 2 };
    const ctx = padRef.current.getContext('2d');
    ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = d.color;
    ctx.beginPath(); ctx.moveTo(d.lastMid.x, d.lastMid.y);
    ctx.quadraticCurveTo(prev.x, prev.y, mid.x, mid.y); ctx.stroke();
    d.lastMid = mid;
    d.points.push(p);
  }
  function padUp() { const d = drawingRef.current; if (d && d.points.length > 1) strokesRef.current.push(d); drawingRef.current = null; }

  async function useSignature() {
    let png = null, name = '';
    if (tab === 'draw') {
      if (!strokesRef.current.length) { say('Please draw your signature first.'); return; }
      drawPad();
      png = trimCanvas(padRef.current).toDataURL('image/png');
    } else if (tab === 'type') {
      name = typeName.trim();
      if (!name) { say('Please type your name first.'); return; }
      try { await document.fonts.ready; } catch (e) {}
      const fam = TYPE_FONTS.find(f => f.id === typeFont).family;
      const c = document.createElement('canvas'); c.width = 1400; c.height = 380;
      const x = c.getContext('2d');
      let size = 190; x.font = `${size}px ${fam}`;
      const w = x.measureText(name).width;
      if (w > 1300) { size = Math.floor(size * 1300 / w); x.font = `${size}px ${fam}`; }
      x.fillStyle = typeColor; x.textBaseline = 'middle';
      x.fillText(name, 40, 200);
      png = trimCanvas(c).toDataURL('image/png');
    } else {
      if (!upData) { say('Please upload a signature image first.'); return; }
      const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = upData; });
      const scale = Math.min(1, 1200 / im.naturalWidth);
      const c = document.createElement('canvas');
      c.width = Math.round(im.naturalWidth * scale); c.height = Math.round(im.naturalHeight * scale);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      png = trimCanvas(c).toDataURL('image/png');
    }
    setSignature({ png, name });
    setModal(false);
    if (pendingRef.current === 'signature') {
      pendingRef.current = null;
      const f = mkField('signature', curPage);
      setFields(fs => [...fs, f]); setSelId(f.id);
      say('Signature placed — drag it onto the signature line.');
    } else say('Signature saved for this session — click Signature to place it.');
  }

  function downloadSignaturePng() {
    if (!signature) { pendingRef.current = null; openModal(); say('Create your signature first, then download it as PNG.'); return; }
    download(new Blob([dataUrlToBytes(signature.png)], { type: 'image/png' }), 'my-signature.png');
  }

  /* ---------- download signed PDF ---------- */
  async function initialsPngFor(f) {
    try { await document.fonts.ready; } catch (e) {}
    const c = document.createElement('canvas'); c.width = 700; c.height = 260;
    const x = c.getContext('2d');
    x.font = `150px ${TYPE_FONTS[1].family}`;
    x.fillStyle = f.color || INKS[1]; x.textBaseline = 'middle';
    x.fillText(f.text || '', 30, 140);
    return dataUrlToBytes(trimCanvas(c).toDataURL('image/png'));
  }
  async function downloadSigned() {
    if (!doc) { say('Upload a document first.'); return; }
    if (!fields.length) { say('Add at least one field (signature, text, date…) before downloading.'); return; }
    setBusy(true); say('Creating your signed PDF in your browser…');
    try {
      const initialsPng = {};
      for (const f of fields) if (f.type === 'initials') initialsPng[f.id] = await initialsPngFor(f);
      const bytes = await buildSignedPdf({
        sourceType: doc.mode === 'image' ? 'image' : 'pdf',
        pdfBytes: doc.pdfBytes, imageBytes: doc.imageBytes, imageType: doc.imageType, imageSize: doc.imageSize,
        pageInfos: doc.pageInfos, fields,
        signaturePng: signature ? dataUrlToBytes(signature.png) : null,
        initialsPng,
      });
      const base = (doc.name || 'document').replace(/\.[^.]+$/, '');
      download(new Blob([bytes], { type: 'application/pdf' }), `${base}-signed.pdf`);
      say('✅ Your signed PDF has downloaded. It was created entirely in your browser.');
    } catch (e) { say('Something went wrong creating the PDF. Please try again.'); }
    setBusy(false);
  }

  /* ---------- render helpers ---------- */
  function renderFieldBody(f) {
    // Shrink to fit field width, mirroring the PDF stamping behaviour
    const len = Math.max(1, (f.text || '').length);
    const fitPx = (f.w * contW) / (len * 0.52);
    const fontPx = Math.max(8, Math.min(f.h * contH * 0.62, fitPx));
    if (f.type === 'signature') {
      return signature ? <img src={signature.png} alt="Your signature" draggable={false} /> : <span className="es-ph">Signature</span>;
    }
    if (f.type === 'checkbox') {
      return <span className="es-check" style={{ fontSize: Math.max(14, f.h * contH * 0.95) }}>{f.checked ? '☑' : '☐'}</span>;
    }
    if (editId === f.id) {
      return <input className="es-edit" autoFocus defaultValue={f.text} style={{ fontSize: Math.min(16, fontPx) }}
        onBlur={e => { updateField(f.id, { text: e.target.value }); setEditId(null); }}
        onKeyDown={e => { if (e.key === 'Enter') e.target.blur(); }}
        onPointerDown={e => e.stopPropagation()} />;
    }
    if (f.type === 'initials') {
      return <span className="es-txt" style={{ fontSize: Math.min(fontPx * 1.4, (f.w * contW) / (len * 0.42)), fontFamily: TYPE_FONTS[1].family, color: f.color }}>{f.text}</span>;
    }
    return <span className="es-txt" style={{ fontSize: fontPx }}>{f.text}</span>;
  }

  const step = !doc ? 1 : fields.length ? 3 : 2;

  return (
    <div className="widget es-widget">
      <div className="es-steps">
        <span className={`es-step${step >= 1 ? ' on' : ''}`}><b>1</b> Upload document</span>
        <span className={`es-step${step >= 2 ? ' on' : ''}`}><b>2</b> Place your fields</span>
        <span className={`es-step${step >= 3 ? ' on' : ''}`}><b>3</b> Download signed PDF</span>
      </div>
      <p className="es-privacy">🔒 Private by design — your files never leave your browser. Nothing is uploaded or stored.</p>

      <h3 className="es-h">Step 1 — Upload your document</h3>
      <label className={`drop es-drop${dragOver ? ' over' : ''}`}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => { e.preventDefault(); setDragOver(false); gotFile(e.dataTransfer.files[0]); }}>
        <span className="es-big">📄</span>
        <strong>Drag &amp; drop your document here, or click to browse</strong>
        <span className="es-sub">PDF, JPG or PNG up to 25 MB · opened only in your browser</span>
        <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={e => { gotFile(e.target.files[0]); e.target.value = ''; }} />
      </label>
      <div className="es-row">
        <button className="btn ghost" onClick={loadSample} disabled={busy}>Try a sample document</button>
        {doc && <span className="es-chip">📄 {doc.name} · {doc.numPages} page{doc.numPages > 1 ? 's' : ''}<button className="btn small ghost" onClick={() => fileRef.current.click()}>Change</button></span>}
      </div>

      <h3 className="es-h">Step 2 — Place your fields</h3>
      <p className="es-sub2">Click a field type to add it, then drag it into place. Click a placed field to resize or delete it. Double-click text, date or initials to edit. Click a checkbox to tick it.</p>
      <div className="es-editor">
        <div className="es-toolbar">
          <h4>Add a field</h4>
          <button className="es-fbtn" disabled={!doc} onClick={() => addField('signature')}><span>✍️</span> Signature</button>
          <button className="es-fbtn" disabled={!doc} onClick={() => addField('initials')}><span>🔤</span> Initials</button>
          <button className="es-fbtn" disabled={!doc} onClick={() => addField('text')}><span>📝</span> Text</button>
          <button className="es-fbtn" disabled={!doc} onClick={() => addField('date')}><span>📅</span> Date</button>
          <button className="es-fbtn" disabled={!doc} onClick={() => addField('checkbox')}><span>☑️</span> Checkbox</button>
          <div className="es-hint">💡 Drag fields anywhere on the page. Use the blue dot to resize. Your signature is kept only for this session.</div>
          <button className="btn ghost small" onClick={() => { pendingRef.current = null; openModal(); }}>{signature ? 'Edit my signature' : 'Create my signature'}</button>
          {signature && <img className="es-sigprev" src={signature.png} alt="Your signature preview" />}
        </div>

        <div className="es-docwrap" ref={wrapRef}>
          <div className="es-docbar">
            <span className="es-docname">{doc ? (doc.mode === 'sample' ? 'Sample document' : `${doc.name} · ${doc.numPages} page${doc.numPages > 1 ? 's' : ''}`) : 'No document loaded yet'}</span>
            <button className="es-zbtn" disabled={!doc || curPage <= 1} onClick={() => setCurPage(curPage - 1)}>‹</button>
            <span className="es-zval">{doc ? `${curPage} / ${doc.numPages}` : '–'}</span>
            <button className="es-zbtn" disabled={!doc || curPage >= doc.numPages} onClick={() => setCurPage(curPage + 1)}>›</button>
            <button className="es-zbtn" onClick={() => setZoom(z => Math.max(0.45, +(z - 0.1).toFixed(2)))}>−</button>
            <span className="es-zval">{Math.round(zoom * 100)}%</span>
            <button className="es-zbtn" onClick={() => setZoom(z => Math.min(2, +(z + 0.1).toFixed(2)))}>+</button>
            <button className="btn small ghost" onClick={fitZoom}>Fit</button>
          </div>

          {doc && doc.mode === 'sample' && (
            <div className="es-samplebanner"><span>📄 <b>Sample document</b> — upload your own to replace it. Fields on this sample are examples only.</span>
              <button className="btn small" onClick={() => fileRef.current.click()}>Upload your document</button></div>
          )}

          {!doc ? (
            <div className="es-empty">
              <span className="es-big">📄</span>
              <strong>Your document will appear here</strong>
              <p>Upload a PDF or image above and the editor will show your actual document pages — exactly as they are — ready for your signature, text and date fields.</p>
              <div className="es-row" style={{ justifyContent: 'center' }}>
                <button className="btn" onClick={() => fileRef.current.click()}>Upload your document</button>
                <button className="btn ghost" onClick={loadSample}>Try a sample document</button>
              </div>
            </div>
          ) : (
            <>
              <div className="es-thumbs">
                {Array.from({ length: doc.numPages }, (_, i) => i + 1).map(n => (
                  <button key={n} className={`es-thumb${n === curPage ? ' on' : ''}`} onClick={() => { setCurPage(n); setSelId(null); }}>
                    {doc.thumbs[n - 1] ? <img src={doc.thumbs[n - 1]} alt={`Page ${n}`} /> : <span className="es-thumbph">📄</span>}
                    <b>{n}</b>
                  </button>
                ))}
              </div>
              <div className="es-pagescroll">
                <div className="es-page" ref={pageRef} style={{ width: contW, height: contH }} onPointerDown={e => { if (e.target === e.currentTarget || e.target === canvasRef.current) setSelId(null); }}>
                  {doc.mode === 'image'
                    ? <img className="es-pageimg" src={doc.imageUrl} alt="Your uploaded document" draggable={false} />
                    : <canvas ref={canvasRef} className="es-pageimg" />}
                  {fields.filter(f => f.page === curPage).map(f => (
                    <div key={f.id} className={`es-field${selId === f.id ? ' sel' : ''}`}
                      style={{ left: `${f.x * 100}%`, top: `${f.y * 100}%`, width: `${f.w * 100}%`, height: `${f.h * 100}%` }}
                      onPointerDown={e => onFieldPointerDown(e, f)}
                      onPointerMove={onFieldPointerMove}
                      onPointerUp={e => onFieldPointerUp(e, f)}
                      onDoubleClick={() => { if (['text', 'date', 'initials'].includes(f.type)) setEditId(f.id); }}>
                      <span className="es-tag">{f.type[0].toUpperCase() + f.type.slice(1)}</span>
                      <button className="es-del" data-act="del" title="Delete field">✕</button>
                      <div className="es-fbody">{renderFieldBody(f)}</div>
                      <span className="es-rsz" data-act="rsz" />
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="es-finish">
        <div className="es-grow"><b>Step 3 — Finish &amp; download</b><p>Your signed PDF is created instantly in your browser — no upload, no watermark.</p></div>
        <button className="btn ghost" onClick={downloadSignaturePng}>Download signature PNG</button>
        <button className="btn" disabled={busy || !doc} onClick={downloadSigned}>{busy ? 'Working…' : '⬇ Download signed PDF'}</button>
      </div>
      <div className="es-note">⚖️ <b>Please note:</b> EverNest E-Signature stamps your signature onto the document — a <b>simple electronic signature</b>. It does not create a certified digital signature with a PKI certificate, signer identity verification or a server audit trail. Simple e-signatures are accepted for most everyday agreements in many countries, but for high-value or regulated contracts, check your local requirements.</div>
      {msg && <p className="es-msg" role="status">{msg}</p>}

      {modal && (
        <div className="es-overlay" onClick={e => { if (e.target === e.currentTarget) setModal(false); }}>
          <div className="es-modal" role="dialog" aria-label="Create your signature">
            <h2>Create your signature</h2>
            <p className="es-sub2">Draw it, type it, or upload an image — it stays in your browser and is never uploaded.</p>
            <div className="es-tabs">
              <button className={tab === 'draw' ? 'on' : ''} onClick={() => { setTab('draw'); setTimeout(drawPad, 30); }}>✏️ Draw</button>
              <button className={tab === 'type' ? 'on' : ''} onClick={() => setTab('type')}>⌨️ Type</button>
              <button className={tab === 'upload' ? 'on' : ''} onClick={() => setTab('upload')}>🖼️ Upload</button>
            </div>
            {tab === 'draw' && (
              <div>
                <canvas ref={padRef} className="es-pad" width={1000} height={380}
                  onPointerDown={padDown} onPointerMove={padMove} onPointerUp={padUp} onPointerLeave={padUp} />
                <div className="es-swatches"><span>Ink:</span>
                  {INKS.map(c => <button key={c} className={`es-sw${ink === c ? ' on' : ''}`} style={{ background: c }} onClick={() => setInk(c)} aria-label={`Ink ${c}`} />)}
                  <button className="btn small ghost" style={{ marginLeft: 'auto' }} onClick={() => { strokesRef.current.pop(); drawPad(); }}>Undo</button>
                  <button className="btn small ghost" onClick={() => { strokesRef.current = []; drawPad(); }}>Clear</button>
                </div>
              </div>
            )}
            {tab === 'type' && (
              <div>
                <input className="inp" placeholder="Type your full name" value={typeName} onChange={e => setTypeName(e.target.value)} />
                {TYPE_FONTS.map(f => (
                  <div key={f.id} className={`es-fontopt${typeFont === f.id ? ' on' : ''}`} style={{ fontFamily: f.family, color: typeColor }} onClick={() => setTypeFont(f.id)}>
                    {typeName.trim() || 'Your name'} <span className="es-fontlabel">{f.label}</span>
                  </div>
                ))}
                <div className="es-swatches"><span>Ink:</span>
                  {INKS.map(c => <button key={c} className={`es-sw${typeColor === c ? ' on' : ''}`} style={{ background: c }} onClick={() => setTypeColor(c)} aria-label={`Ink ${c}`} />)}
                </div>
              </div>
            )}
            {tab === 'upload' && (
              <div className="es-upprev" onClick={() => sigFileRef.current.click()}>
                {upData ? <img src={upData} alt="Uploaded signature" /> : <>🖼️ Click to upload a signature image<span className="es-sub">PNG with a transparent background works best</span></>}
                <input ref={sigFileRef} type="file" accept="image/*" style={{ display: 'none' }}
                  onChange={e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => setUpData(r.result); r.readAsDataURL(f); }} />
              </div>
            )}
            <div className="es-row" style={{ justifyContent: 'flex-end', marginTop: 14 }}>
              <button className="btn ghost" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn" onClick={useSignature}>Use this signature</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
