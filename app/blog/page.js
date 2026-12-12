import Card from '../../components/Card';
import { allPosts } from '../../lib/db';
export const revalidate=60;
export const metadata={title:'Home Decor Ideas & Inspiration',description:'Browse all Everly Nest home decor ideas: living room lighting, luxury bedding, modern kitchens and cozy home styling.',alternates:{canonical:'/blog'},openGraph:{title:'Home Decor Ideas & Inspiration',description:'Browse all Everly Nest home decor ideas: living room lighting, luxury bedding, modern kitchens and cozy home styling.',url:'/blog'}};
export default async function Blog(){const posts=await allPosts();return(<section className="sec"><div className="wrap"><h1 className="t">Home Decor Ideas</h1><p className="lead">All our guides in one place.</p><div className="grid">{posts.map(p=><Card key={p.slug} p={p}/>)}</div></div></section>)}
