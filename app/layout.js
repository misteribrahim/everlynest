import './globals.css';
import Link from 'next/link';
import { site } from '../lib/tools';
export const metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'EverNest Tools — Free Online PDF & Everyday Tools', template: `%s | ${site.name}` },
  description: 'Free online tools: merge PDF, split PDF, PDF to JPG, JPG to PDF, PDF to Word, image compressor, QR generator, calculators and more. Fast, private, no sign-up.',
  alternates: { canonical: '/' },
  openGraph: { title: 'EverNest Tools — Free Online PDF & Everyday Tools', description: 'Merge, split and convert PDFs, compress images, generate QR codes and more — free, private, in your browser.', url: site.url, siteName: site.name, type: 'website' },
  robots: { index: true, follow: true },
};
export default function RootLayout({ children }) {
  return (<html lang="en"><body>
    <header className="top"><Link href="/" className="logo">🪺 EverNest <span>Tools</span></Link><nav><Link href="/tools/">All Tools</Link><Link href="/about/">About</Link><Link href="/privacy/">Privacy</Link></nav></header>
    {children}
    <footer className="foot"><p>© {new Date().getFullYear()} EverNest Tools · Free tools that run privately in your browser · <Link href="/about/">About</Link> · <Link href="/privacy/">Privacy Policy</Link> · <Link href="/contact/">Contact</Link></p></footer>
  </body></html>);
}
