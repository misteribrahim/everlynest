import Link from 'next/link';
import { tools, site } from '../../lib/tools';
import ToolFinder from '../../components/ToolFinder';
export const metadata = {
  title: 'All Free Online Tools — PDF, Image, QR & Calculators',
  description: 'Browse all free online tools on EverNest Tools: sign, merge, split and convert PDFs, compress images, generate QR codes, count words, create passwords and calculate EMI — private, in your browser, no sign-up.',
  alternates: { canonical: '/tools/' },
  openGraph: { title: 'All Free Online Tools | EverNest Tools', description: 'PDF, image, QR and calculator tools that run privately in your browser. Free, no sign-up, no watermarks.', url: '/tools/', siteName: site.name, type: 'website', images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'EverNest Tools — free online PDF and everyday tools' }] },
  twitter: { card: 'summary_large_image', title: 'All Free Online Tools | EverNest Tools', description: 'PDF, image, QR and calculator tools that run privately in your browser. Free, no sign-up.', images: ['/og-image.png'] },
};
export default function AllTools() {
  const ld = [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'All free online tools', itemListElement: tools.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: `${site.url}/tools/${t.slug}/` })) }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: site.url + '/' }, { '@type': 'ListItem', position: 2, name: 'All Tools', item: site.url + '/tools/' }] }];
  return (<main id="main">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> <span aria-hidden="true">›</span> <span aria-current="page">All Tools</span></nav>
    <section className="hero"><h1>All Free Online Tools</h1><p>Every tool is free, private and works in your browser — no sign-up, no uploads to servers, no watermarks. Search below, or filter by category: PDF tools for signing, merging, splitting, rotating and converting documents; image tools for compressing photos; and everyday utilities like QR codes, word counting, strong passwords and loan EMI calculations.</p>
    <ul className="badges" aria-label="Why EverNest Tools is safe to use"><li>🔒 Files never leave your device</li><li>✓ No sign-up</li><li>✓ No watermarks</li></ul>
    </section>
    <ToolFinder tools={tools} showAll id="all-tools-search" />
  </main>);
}
