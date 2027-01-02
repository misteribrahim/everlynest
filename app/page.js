import Link from 'next/link';
import { tools, site } from '../lib/tools';
import ToolFinder from '../components/ToolFinder';
import { guides } from '../lib/guides';

const FEATURED = ['merge-pdf','split-pdf','compress-pdf','e-signature','pdf-to-word','jpg-to-pdf','pdf-to-jpg','watermark-pdf','organize-pdf','compress-image','qr-code-generator','word-counter'];

export default function Home() {
  const cats = [...new Set(tools.map(t => t.cat))];
  const featured = FEATURED.map(s => tools.find(t => t.slug === s)).filter(Boolean);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url + '/', description: site.tagline },
    { '@context': 'https://schema.org', '@type': 'Organization', name: site.name, url: site.url + '/', logo: site.url + '/logo.png', email: 'misteribrahimk@gmail.com' },
    { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Free online tools', itemListElement: tools.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: `${site.url}/tools/${t.slug}/` })) },
  ];
  return (<main id="main">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <section className="hero">
      <h1>Every tool you need to work with PDFs in one place</h1>
      <p>Sign PDFs, merge, split and convert documents, compress images, create QR codes and calculate anything — free, fast and private. Your files never leave your browser.</p>
      <ul className="badges" aria-label="Why EverNest Tools is safe to use">
        <li>🔒 100% private — files stay on your device</li>
        <li>✓ No sign-up</li>
        <li>✓ No watermarks</li>
        <li>✓ Works on phone &amp; computer</li>
      </ul>
      <ToolFinder tools={tools} />
      <p className="hero-cta">
        <Link href="/tools/e-signature/" className="btn">✍️ Sign a PDF free</Link>
        <Link href="/tools/" className="btn ghost">Browse all {tools.length} tools</Link>
      </p>
    </section>
    <section className="cat" aria-labelledby="popular-tools">
      <h2 id="popular-tools">Most popular tools</h2>
      <div className="grid">
        {featured.map(t => (<Link key={t.slug} href={`/tools/${t.slug}/`} className="card"><span className="ic" data-cat={t.cat} aria-hidden="true">{t.icon}</span><h3>{t.name}</h3><p>{t.short}</p></Link>))}
      </div>
    </section>
    {cats.map(c => (<section key={c} className="cat"><h2>{c}</h2><div className="grid">
      {tools.filter(t => t.cat === c).map(t => (<Link key={t.slug} href={`/tools/${t.slug}/`} className="card"><span className="ic" data-cat={t.cat} aria-hidden="true">{t.icon}</span><h3>{t.name}</h3><p>{t.short}</p></Link>))}
    </div></section>))}
    <section className="cat" aria-labelledby="guides"><h2 id="guides">Popular how-to guides</h2><div className="grid">{[guides[0], guides[2], guides[guides.length-1]].filter(Boolean).map(g => (<Link key={g.slug} href={`/guides/${g.slug}/`} className="card"><h3>{g.h1}</h3><p>{g.desc}</p></Link>))}</div><p><Link href="/guides/">Browse all free guides →</Link></p></section>
    <section className="seo"><h2>Why use EverNest Tools?</h2><p>EverNest Tools gives you the most-used online utilities in one place: PDF tools to merge, split, convert PDF to JPG, JPG to PDF and PDF to Word; image tools to compress photos for websites and WhatsApp; and everyday helpers like a QR code generator, word counter, password generator, age calculator and EMI calculator. Everything runs locally in your browser, so your documents stay private and there is nothing to install and no account to create.</p>
    <p>Unlike most converter sites, EverNest Tools never uploads your files to a server. That means contracts, ID scans, bank statements and personal photos are processed only on your own phone or computer — faster, safer, and free with no watermarks or page limits on normal use.</p></section>
  </main>);
}
