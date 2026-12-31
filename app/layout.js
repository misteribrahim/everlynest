import './globals.css';
import Link from 'next/link';
import { site } from '../lib/tools';
export const metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'EverNest Tools — Free Online PDF & Everyday Tools', template: `%s | ${site.name}` },
  description: 'Free online tools: merge PDF, split PDF, PDF to JPG, JPG to PDF, PDF to Word, image compressor, QR generator, calculators and more. Fast, private, no sign-up.',
  alternates: { canonical: '/' },
  openGraph: { images: [{ url: '/og-image.png', width: 1200, height: 630 }], title: 'EverNest Tools — Free Online PDF & Everyday Tools', description: 'Merge, split and convert PDFs, compress images, generate QR codes and more — free, private, in your browser.', url: site.url, siteName: site.name, type: 'website' },
  robots: { index: true, follow: true },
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
export default function RootLayout({ children }) {
  return (<html lang="en"><body>
    <header className="top"><Link href="/" className="logo"><img src="/logo.png" alt="EverNest Tools logo" width={36} height={36} style={{verticalAlign:"middle",borderRadius:8,marginRight:8}} />EverNest <span>Tools</span></Link><nav><Link href="/tools/">All Tools</Link><Link href="/about/">About</Link><Link href="/privacy/">Privacy</Link></nav></header>
    {children}
    <footer className="foot"><p>© {new Date().getFullYear()} EverNest Tools · Free tools that run privately in your browser · <Link href="/about/">About</Link> · <Link href="/privacy/">Privacy Policy</Link> · <Link href="/terms/">Terms of Use</Link> · <Link href="/contact/">Contact</Link> · <a href="mailto:misteribrahimk@gmail.com">misteribrahimk@gmail.com</a> · <a href="tel:+923115716580">0311 5716580</a></p></footer>
  </body></html>);
}
