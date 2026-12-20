import Link from 'next/link';
import { tools } from '../../lib/tools';
export const metadata = { title: 'All Free Online Tools', description: 'Browse all free online tools on EverNest Tools: PDF converter, image tools, QR generator, calculators and more.', alternates: { canonical: '/tools/' } };
export default function AllTools() { return (<main><section className="hero"><h1>All Tools</h1><p>Every tool is free, private and works in your browser.</p></section><div className="grid">{tools.map(t => (<Link key={t.slug} href={`/tools/${t.slug}/`} className="card"><span className="ic">{t.icon}</span><h3>{t.name}</h3><p>{t.short}</p></Link>))}</div></main>); }
