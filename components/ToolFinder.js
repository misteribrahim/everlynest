'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';

const SYNONYMS = {
  'e-signature': 'sign signature contract document agreement initials',
  'merge-pdf': 'combine join PDFs together',
  'split-pdf': 'extract pages separate',
  'rotate-pdf': 'turn sideways upside down orientation',
  'pdf-page-remover': 'delete remove pages',
  'pdf-to-jpg': 'convert pages images pictures',
  'jpg-to-pdf': 'images photos png convert document',
  'pdf-to-word': 'doc docx editable convert',
  'pdf-to-text': 'extract txt copy',
  'compress-image': 'reduce size kb shrink photo jpg png',
  'qr-code-generator': 'qr wifi link url code',
  'word-counter': 'characters count essay length',
  'password-generator': 'strong secure random',
  'age-calculator': 'date of birth years old',
  'emi-calculator': 'loan interest monthly payment',
  'json-formatter': 'validate beautify minify format',
  'compress-pdf': 'reduce shrink size smaller email',
  'organize-pdf': 'reorder rearrange pages order',
  'add-page-numbers': 'numbering stamp pages',
  'watermark-pdf': 'draft confidential stamp',
  'crop-pdf': 'trim margins cut',
  'pdf-to-png': 'convert pages images png',
  'text-to-pdf': 'write document create pdf',
  'image-converter': 'convert jpg png webp format',
  'resize-image': 'dimensions pixels width height',
  'crop-image': 'square portrait cut photo',
};

export default function ToolFinder({ tools, showAll = false, id = 'tool-search' }) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const cats = ['All', ...new Set(tools.map(t => t.cat))];
  const active = showAll || query.trim() !== '' || cat !== 'All';
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter(t => {
      if (cat !== 'All' && t.cat !== cat) return false;
      if (!q) return true;
      const hay = `${t.name} ${t.short} ${t.cat} ${t.slug.replace(/-/g, ' ')} ${SYNONYMS[t.slug] || ''}`.toLowerCase();
      return q.split(/\s+/).every(w => hay.includes(w));
    });
  }, [tools, query, cat]);
  return (
    <div className="finder">
      <label className="sr-only" htmlFor={id}>Search free tools</label>
      <input id={id} type="search" className="finder-input" placeholder="Search tools — try “merge pdf”, “sign”, “qr”, “compress”…" value={query} onChange={e => setQuery(e.target.value)} autoComplete="off" />
      <div className="chips" role="group" aria-label="Filter tools by category">
        {cats.map(c => (
          <button key={c} type="button" className={cat === c ? 'chip on' : 'chip'} aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      {active && (
        <>
          <p className="finder-count" role="status" aria-live="polite">
            {results.length === 0 ? 'No tools match your search. Try “pdf”, “image” or “calculator”.' : `${results.length} free tool${results.length === 1 ? '' : 's'} found`}
          </p>
          <div className="grid">
            {results.map(t => (
              <Link key={t.slug} href={`/tools/${t.slug}/`} className="card">
                <span className="ic" data-cat={t.cat} aria-hidden="true">{t.icon}</span>
                <h3>{t.name}</h3>
                <p>{t.short}</p>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
