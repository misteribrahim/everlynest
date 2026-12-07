import Link from 'next/link';
import { notFound } from 'next/navigation';
import Card from '../../../components/Card';
import { allPosts, getPost } from '../../../lib/db';
import { categories, site } from '../../../lib/seed';
export const revalidate=60;
export async function generateMetadata({params}){const p=await getPost(params.slug);if(!p)return{};
 return{title:p.title,description:p.excerpt,alternates:{canonical:`/posts/${p.slug}`},openGraph:{title:p.title,description:p.excerpt,type:'article',images:[p.image]},twitter:{card:'summary_large_image'}}}
export default async function Post({params}){
  const p=await getPost(params.slug);if(!p)notFound();
  const rel=(await allPosts()).filter(x=>x.slug!==p.slug&&x.category===p.category).slice(0,3);
  const url=`${site.url}/posts/${p.slug}`;
  const ld=[{'@context':'https://schema.org','@type':'Article',headline:p.title,description:p.excerpt,image:site.url+p.image,datePublished:p.date,author:{'@type':'Organization',name:'Everly Nest'},publisher:{'@type':'Organization',name:'Everly Nest',logo:{'@type':'ImageObject',url:site.url+'/logo.png'}},mainEntityOfPage:url},
   ...(p.faqs?.length?[{'@context':'https://schema.org','@type':'FAQPage',mainEntity:p.faqs.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}]:[])];
  return(<><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld)}}/>
  <article className="post"><div className="crumbs"><Link href="/">Home</Link> / <Link href={`/category/${p.category}`}>{categories[p.category]||'Ideas'}</Link></div>
  <h1>{p.title}</h1>
  <div className="share"><a href={`https://pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&media=${encodeURIComponent(site.url+p.image)}&description=${encodeURIComponent(p.title)}`} target="_blank" rel="noopener">Save on Pinterest</a></div><br/>
  <div className="feat"><img src={p.image} alt={p.title} width="800" height="1000" fetchPriority="high"/></div>
  <p className="intro">{p.intro}</p>
  {p.items.map(([h,t],i)=><section className="look" key={i}><span className="n">{String(i+1).padStart(2,'0')}</span><h2>{h}</h2><p>{t}</p></section>)}
  {p.faqs?.length>0&&<div className="faq"><h2 style={{fontSize:32,margin:'36px 0 10px'}}>Frequently asked questions</h2>{p.faqs.map(([q,a],i)=><details key={i} open={i===0}><summary>{q}</summary><p>{a}</p></details>)}</div>}
  </article>
  {rel.length>0&&<section className="sec alt"><div className="wrap"><h2 className="t">Similar posts</h2><br/><div className="grid">{rel.map(r=><Card key={r.slug} p={r}/>)}</div></div></section>}</>)}
