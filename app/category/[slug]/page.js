import Card from '../../../components/Card';
import { allPosts } from '../../../lib/db';
import { categories, categoryCopy } from '../../../lib/seed';
export const revalidate=60;
export async function generateMetadata({params}){
  const n=categories[params.slug]||'Ideas';
  const description=categoryCopy[params.slug]?.description||`Cozy, elegant ${n.toLowerCase()} ideas from Everly Nest.`;
  return{title:`${n} Ideas`,description,alternates:{canonical:`/category/${params.slug}`},openGraph:{title:`${n} Ideas`,description,url:`/category/${params.slug}`}};
}
export default async function Cat({params}){
  const n=categories[params.slug]||'Ideas';
  const copy=categoryCopy[params.slug];
  const posts=(await allPosts()).filter(p=>p.category===params.slug);
  return(<section className="sec"><div className="wrap"><h1 className="t">{n} Ideas</h1><p className="lead">{copy?.description||`Simple, elegant ${n.toLowerCase()} inspiration to save for later.`}</p>{copy?.note&&<p className="lead">{copy.note}</p>}<div className="grid">{posts.map(p=><Card key={p.slug} p={p}/>)}</div></div></section>);
}
