import { allPosts } from '../lib/db';
import { categories, site } from '../lib/seed';
export const revalidate=3600;
export default async function sitemap(){const posts=await allPosts();
 return[{url:site.url,lastModified:new Date()},{url:`${site.url}/blog`,lastModified:new Date()},...Object.keys(categories).map(k=>({url:`${site.url}/category/${k}`})),...posts.map(p=>({url:`${site.url}/posts/${p.slug}`,lastModified:p.date}))]}
