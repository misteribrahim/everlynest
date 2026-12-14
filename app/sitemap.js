import { allPosts } from '../lib/db';
import { isThin } from '../lib/thin';
import { categories, site } from '../lib/seed';
export const revalidate=3600;
export default async function sitemap(){
  const posts=await allPosts();
  const now=new Date();
  return[
    {url:site.url,lastModified:now,changeFrequency:'weekly',priority:1},
    {url:`${site.url}/blog`,lastModified:now,changeFrequency:'weekly',priority:0.8},
    ...['about','privacy'].map(k=>({url:`${site.url}/${k}`,changeFrequency:'yearly',priority:0.3})),
    ...Object.keys(categories).map(k=>({url:`${site.url}/category/${k}`,lastModified:now,changeFrequency:'weekly',priority:0.7})),
    ...posts.filter(p=>!isThin(p)).map(p=>({url:`${site.url}/posts/${p.slug}`,lastModified:p.date||now,changeFrequency:'monthly',priority:0.6}))
  ];
}
