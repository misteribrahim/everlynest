import Card from '../../../components/Card';
import { allPosts } from '../../../lib/db';
import { categories } from '../../../lib/seed';
export const revalidate=60;
export async function generateMetadata({params}){const n=categories[params.slug]||'Ideas';return{title:`${n} Ideas`,description:`Cozy, elegant ${n.toLowerCase()} ideas from Everly Nest.`,alternates:{canonical:`/category/${params.slug}`}}}
export default async function Cat({params}){const n=categories[params.slug]||'Ideas';const posts=(await allPosts()).filter(p=>p.category===params.slug);
 return(<section className="sec"><div className="wrap"><h1 className="t">{n} Ideas</h1><p className="lead">Simple, elegant {n.toLowerCase()} inspiration to save for later.</p><div className="grid">{posts.map(p=><Card key={p.slug} p={p}/>)}</div></div></section>)}
