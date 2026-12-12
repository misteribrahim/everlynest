import Link from 'next/link';
import Card from '../components/Card';
import { allPosts } from '../lib/db';
import { categories, site } from '../lib/seed';
export const revalidate=60;
export default async function Home(){
  const posts=await allPosts();
  const ld=[{'@context':'https://schema.org','@type':'WebSite',name:'Everly Nest',url:site.url,description:'Cozy home decor ideas for living rooms, bedrooms, kitchens and dining.'},{'@context':'https://schema.org','@type':'Organization',name:'Everly Nest',url:site.url,logo:site.url+'/logo.png'}];
  return(<>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld)}}/>
  <section className="hero"><div className="wrap"><div><h1>Cozy home decor for <em>warm, inviting</em> living.</h1><p>Lifestyle and home inspiration with decor ideas for living rooms, bedrooms, kitchens and dining, in soft neutrals, warm wood and quiet luxury.</p><Link className="btn" href="/blog">Explore decor ideas →</Link></div><img src={posts[0]?.image} alt={posts[0]?.title} width="800" height="1000" fetchPriority="high"/></div></section>
  <section className="sec"><div className="wrap"><h2 className="t">Latest Home Decor Ideas</h2><p className="lead">Fresh, easy-to-save inspiration for every room.</p>
  <div className="chips">{Object.entries(categories).map(([k,v])=><Link className="chip" key={k} href={`/category/${k}`}>{v}</Link>)}</div>
  <div className="grid">{posts.slice(0,9).map(p=><Card key={p.slug} p={p}/>)}</div></div></section>
  <section className="sec alt"><div className="wrap" style={{maxWidth:820}}><h2 className="t">Welcome to Everly Nest</h2><p className="lead" style={{maxWidth:'none'}}>Everly Nest is where we keep the ideas we actually use at home: a pendant hung so you can see across the table, linen that looks better after a wash, a kitchen in cream and oak rather than brilliant white. Start with the <Link href="/category/living-room">living room</Link>, the <Link href="/category/bedroom">bedroom</Link> or the <Link href="/category/kitchen">kitchen</Link>. When you save a page on Pinterest, the pin links back to that guide.</p></div></section></>)}
