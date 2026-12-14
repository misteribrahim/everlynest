import Link from 'next/link';
import { notFound } from 'next/navigation';
import Card from '../../../components/Card';
import { allPosts, getPost } from '../../../lib/db';
import { abs, categories, pinHref, site } from '../../../lib/seed';
import { isThin } from '../../../lib/thin';
export const revalidate=60;
export async function generateMetadata({params}){const p=await getPost(params.slug);if(!p)return{};
 const image=p.image?.startsWith('http')?p.image:p.image;
 return{title:p.title,description:p.excerpt,...(isThin(p)?{robots:{index:false,follow:true}}:{}),alternates:{canonical:`/posts/${p.slug}`},openGraph:{title:p.title,description:p.excerpt,type:'article',url:`/posts/${p.slug}`,publishedTime:p.date,authors:['Everly Nest'],images:[image]},twitter:{card:'summary_large_image',images:[image]}}}
export default async function Post({params}){
  const p=await getPost(params.slug);if(!p)notFound();
  const rel=(await allPosts()).filter(x=>x.slug!==p.slug&&x.category===p.category).slice(0,3);
  const url=`${site.url}/posts/${p.slug}`;
  const image=abs(p.image);
  const section=categories[p.category]||'Ideas';
  const ld=[{'@context':'https://schema.org','@type':'Article',headline:p.title,description:p.excerpt,image,datePublished:p.date,dateModified:p.date,author:{'@type':'Organization',name:'Everly Nest'},publisher:{'@type':'Organization',name:'Everly Nest',logo:{'@type':'ImageObject',url:site.url+'/logo.png'}},mainEntityOfPage:url},
   {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:site.url},{'@type':'ListItem',position:2,name:section,item:`${site.url}/category/${p.category}`},{'@type':'ListItem',position:3,name:p.title,item:url}]},
   ...(p.faqs?.length?[{'@context':'https://schema.org','@type':'FAQPage',mainEntity:p.faqs.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}]:[])];
  return(<><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld).replace(/</g,'\\u003c')}}/>
  <article className="post"><div className="crumbs"><Link href="/">Home</Link> / <Link href={`/category/${p.category}`}>{section}</Link></div>
  <h1>{p.title}</h1>
  {p.date&&<p className="byline"><time dateTime={p.date}>{p.date}</time> · Everly Nest</p>}
  <div className="share"><a href={pinHref(p)} target="_blank" rel="noopener">Save on Pinterest</a>{p.pinId&&<> · <a href={`https://www.pinterest.com/pin/${p.pinId}/`} target="_blank" rel="noopener">View the original pin</a></>}</div><br/>
  <div className="feat"><img src={p.image} alt={p.title} width="800" height="1000" fetchPriority="high"/></div>
  <p className="intro">{p.intro}</p>
  {p.items.map(([h,t],i)=><section className="look" key={i}><span className="n">{String(i+1).padStart(2,'0')}</span><h2>{h}</h2><p>{t}</p></section>)}
  {p.faqs?.length>0&&<div className="faq"><h2 style={{fontSize:32,margin:'36px 0 10px'}}>Frequently asked questions</h2>{p.faqs.map(([q,a],i)=><details key={i} open={i===0}><summary>{q}</summary><p>{a}</p></details>)}</div>}
  </article>
  {rel.length>0&&<section className="sec alt"><div className="wrap"><h2 className="t">Similar posts</h2><br/><div className="grid">{rel.map(r=><Card key={r.slug} p={r}/>)}</div></div></section>}</>)}
