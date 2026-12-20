import Link from 'next/link';
import { notFound } from 'next/navigation';
import { tools, toolFaqs, site } from '../../../lib/tools';
import ToolWidget from '../../../components/ToolWidgets';
export function generateStaticParams() { return tools.map(t => ({ slug: t.slug })); }
export function generateMetadata({ params }) { const t = tools.find(x => x.slug === params.slug); if (!t) return {}; return { title: t.title, description: t.desc, alternates: { canonical: `/tools/${t.slug}/` }, openGraph: { title: t.title, description: t.desc, url: `/tools/${t.slug}/` } }; }
export default function ToolPage({ params }) {
  const t = tools.find(x => x.slug === params.slug); if (!t) notFound();
  const faqs = toolFaqs(t);
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: t.name, url: `${site.url}/tools/${t.slug}/`, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
  return (<main>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <section className="hero"><h1>{t.icon} {t.title}</h1><p>{t.desc}</p></section>
    <ToolWidget slug={t.slug} />
    <section className="seo"><h2>How to use {t.name}</h2><p>{t.short} Simply use the tool above — it works instantly in your browser on phone or computer, with no registration and no file uploads to any server. When you are done, download your result and you are finished. EverNest Tools is built for students, office workers and anyone who needs quick document and everyday utilities without installing software.</p></section>
    <section className="faq"><h2>Frequently asked questions</h2>{faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
    <section className="cat"><h2>More free tools</h2><div className="grid">{tools.filter(x => x.slug !== t.slug).slice(0, 6).map(x => (<Link key={x.slug} href={`/tools/${x.slug}/`} className="card"><span className="ic">{x.icon}</span><h3>{x.name}</h3><p>{x.short}</p></Link>))}</div></section>
  </main>);
}
