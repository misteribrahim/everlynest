import './globals.css';
import Link from 'next/link';
import { site, tools } from '../lib/tools';
export const metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'EverNest Tools — Free Online PDF & Everyday Tools', template: `%s | ${site.name}` },
  description: 'Free online tools: merge PDF, split PDF, PDF to JPG, JPG to PDF, PDF to Word, image compressor, QR generator, calculators and more. Fast, private, no sign-up.',
  alternates: { canonical: '/' },
  openGraph: { images: [{ url: '/og-image.png', width: 1200, height: 630 }], title: 'EverNest Tools — Free Online PDF & Everyday Tools', description: 'Merge, split and convert PDFs, compress images, generate QR codes and more — free, private, in your browser.', url: site.url, siteName: site.name, type: 'website' },
  robots: { index: true, follow: true },
  twitter: { card: 'summary_large_image', title: 'EverNest Tools — Free Online PDF & Everyday Tools', description: 'Merge, split and convert PDFs, compress images, generate QR codes and more — free, private, in your browser.', images: ['/og-image.png'] },
  verification: { google: 'hH0mu_OO0IpmTxqLCgC0uV1iEzdG39m45KaZmjJntG4' },
  other: { 'p:domain_verify': '403456c12ac1d371b9459a5ebd6b065b' },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48', type: 'image/x-icon' },
      { url: '/icon.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0b6bcb' };
const POPULAR = ['e-signature', 'merge-pdf', 'jpg-to-pdf', 'pdf-to-word', 'compress-image', 'qr-code-generator'];
export default function RootLayout({ children }) {
  const popular = POPULAR.map(slug => tools.find(t => t.slug === slug)).filter(Boolean);
  return (<html lang="en"><body>
    <a href="#main" className="skip">Skip to main content</a>
    <header className="top"><Link href="/" className="logo" aria-label="EverNest Tools — home"><img src="/logo.png" alt="" width={36} height={36} style={{verticalAlign:"middle",borderRadius:8,marginRight:8}} />EverNest <span>Tools</span></Link><nav aria-label="Main navigation"><Link href="/tools/">All Tools</Link><Link href="/tools/e-signature/">Sign PDF</Link><Link href="/about/">About</Link><Link href="/contact/">Contact</Link></nav></header>
    {children}
    <footer className="foot">
      <div className="foot-grid">
        <div><p className="foot-brand">EverNest <span>Tools</span></p><p>Free PDF, image, QR and calculator tools that run privately in your browser. Your files are never uploaded to a server.</p></div>
        <nav aria-label="Popular tools"><h2>Popular tools</h2><ul>{popular.map(t => <li key={t.slug}><Link href={`/tools/${t.slug}/`}>{t.name}</Link></li>)}</ul></nav>
        <nav aria-label="All tool categories"><h2>Browse tools</h2><ul><li><Link href="/tools/">All free tools</Link></li><li><Link href="/tools/merge-pdf/">Merge PDF</Link></li><li><Link href="/tools/split-pdf/">Split PDF</Link></li><li><Link href="/tools/pdf-to-jpg/">PDF to JPG</Link></li><li><Link href="/tools/password-generator/">Password Generator</Link></li><li><Link href="/tools/emi-calculator/">EMI Calculator</Link></li></ul></nav>
        <nav aria-label="Company"><h2>EverNest</h2><ul><li><Link href="/about/">About</Link></li><li><Link href="/privacy/">Privacy Policy</Link></li><li><Link href="/terms/">Terms of Use</Link></li><li><Link href="/contact/">Contact</Link></li><li><a href="mailto:misteribrahimk@gmail.com">misteribrahimk@gmail.com</a></li><li><a href="tel:+923115716580">0311 5716580</a></li></ul></nav>
      </div>
      <p className="foot-copy">© {new Date().getFullYear()} EverNest Tools · Free tools that run privately in your browser · No sign-up · No watermarks</p>
    </footer>
  </body></html>);
}
