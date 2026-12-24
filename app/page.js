import Link from 'next/link';
import { tools, site } from '../lib/tools';
export default function Home() {
  const cats = [...new Set(tools.map(t => t.cat))];
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url + '/' }, { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Free online tools', itemListElement: tools.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: `${site.url}/tools/${t.slug}/` })) }];
  return (<main>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <section className="hero"><h1>Free Online Tools for Everyday Tasks</h1><p>Sign PDFs, merge, split and convert documents, compress images, create QR codes and calculate anything — free, fast and private. Your files never leave your browser.</p><p><Link href="/tools/e-signature/" className="card" style={{ display: 'inline-block', padding: '12px 20px' }}><span className="ic">✍️</span><strong> New: E-Signature — sign PDF online free</strong> — draw, type or upload your signature, add dates and text, download your signed PDF. No sign-up.</Link></p></section>
    {cats.map(c => (<section key={c} className="cat"><h2>{c}</h2><div className="grid">
      {tools.filter(t => t.cat === c).map(t => (<Link key={t.slug} href={`/tools/${t.slug}/`} className="card"><span className="ic">{t.icon}</span><h3>{t.name}</h3><p>{t.short}</p></Link>))}
    </div></section>))}
    <section className="seo"><h2>Why use EverNest Tools?</h2><p>EverNest Tools gives you the most-used online utilities in one place: PDF tools to merge, split, convert PDF to JPG, JPG to PDF and PDF to Word; image tools to compress photos for websites and WhatsApp; and everyday helpers like a QR code generator, word counter, password generator, age calculator and EMI calculator. Everything runs locally in your browser, so your documents stay private and there is nothing to install and no account to create.</p></section>
  </main>);
}
