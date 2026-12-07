import { seed } from './seed';
const U=process.env.SUPABASE_URL,K=process.env.SUPABASE_SERVICE_KEY;
const H={apikey:K,Authorization:`Bearer ${K}`,'Content-Type':'application/json'};
export async function allPosts(){
  if(!U) return seed;
  try{const r=await fetch(`${U}/rest/v1/posts?select=data&order=created_at.desc`,{headers:H,cache:'no-store'});const j=await r.json();const l=j.map(x=>x.data);return l.length?l:seed}catch{return seed}
}
export async function getPost(slug){return (await allPosts()).find(p=>p.slug===slug)}
export async function savePost(p){
  if(!U) throw new Error('Supabase is not configured');
  await fetch(`${U}/rest/v1/posts`,{method:'POST',headers:{...H,Prefer:'resolution=merge-duplicates'},body:JSON.stringify({slug:p.slug,data:p})});
}
export async function deletePost(slug){await fetch(`${U}/rest/v1/posts?slug=eq.${encodeURIComponent(slug)}`,{method:'DELETE',headers:H})}
