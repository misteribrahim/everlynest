import { site } from '../lib/tools';
export default function robots() { return { rules: { userAgent: '*', allow: '/' }, sitemap: `${site.url}/sitemap.xml` }; }
