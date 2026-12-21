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
    {t.slug === 'e-signature' && (<>
      <section className="seo"><h2>How to sign a PDF online free — in 3 steps</h2><p><strong>1. Upload your document.</strong> Drop in a PDF, JPG or PNG — a contract, form, letter or invoice. The editor shows your actual pages, exactly as they are, and your file never leaves your browser. <strong>2. Sign and place your fields.</strong> Draw your signature with a mouse, finger or stylus, type it in a handwriting style, or upload a signature image. Then drag signature, initials, text, date and checkbox fields exactly where they belong — on any page of a multi-page document. <strong>3. Download and share.</strong> Click "Download signed PDF" and send the finished document by email or WhatsApp. You can also download your signature on its own as a PNG.</p></section>
      <section className="seo"><h2>Simple e-signature vs certified digital signature — honestly</h2><p>EverNest E-Signature creates a <strong>simple electronic signature</strong>: your signature image and any text or dates are stamped onto the PDF. It does not create a certified digital signature — there is no PKI certificate, no signer identity verification, no tamper-evident seal and no server audit trail, because nothing is uploaded to a server. Simple e-signatures are accepted for most everyday documents in many countries, which makes this tool ideal for routine agreements, forms and letters. For high-value or regulated contracts that legally require a certified signature or audit trail, use a certified provider and check your local requirements first.</p></section>
      <section className="seo"><h2>Why sign documents with EverNest?</h2><p>Most online signature services upload your documents to their servers and ask you to create an account. EverNest E-Signature is different: it is free, needs no sign-up, adds no watermark, and runs 100% in your browser, so contracts and personal paperwork stay on your own device. It works on phones, tablets and computers, supports multi-page PDFs with page thumbnails and zoom, and lets you sign as many documents as you need.</p></section>
    </>)}
    <section className="faq"><h2>Frequently asked questions</h2>{faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
    <section className="cat"><h2>More free tools</h2><div className="grid">{tools.filter(x => x.slug !== t.slug).slice(0, 6).map(x => (<Link key={x.slug} href={`/tools/${x.slug}/`} className="card"><span className="ic">{x.icon}</span><h3>{x.name}</h3><p>{x.short}</p></Link>))}</div></section>
  </main>);
}
