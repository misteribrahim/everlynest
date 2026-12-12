import { seed } from './seed';
const U=process.env.SUPABASE_URL,K=process.env.SUPABASE_SERVICE_KEY;
const H={apikey:K,Authorization:`Bearer ${K}`,'Content-Type':'application/json'};
function postsOnly(rows){
  return rows.map(x=>x.data).filter(p=>p&&p.kind!=='media'&&p.title&&p.slug);
}
export async function allPosts(){
  if(!U) return seed;
  try{
    const filtered=await fetch(`${U}/rest/v1/posts?select=data&slug=not.like.img.*&order=created_at.desc`,{headers:H,cache:'no-store'});
    let j=filtered.ok?await filtered.json():null;
    if(!Array.isArray(j)||j.length===0){
      const all=await fetch(`${U}/rest/v1/posts?select=data&order=created_at.desc`,{headers:H,cache:'no-store'});
      if(!all.ok) return seed;
      j=await all.json();
    }
    if(!Array.isArray(j)) return seed;
    const posts=postsOnly(j);
    return posts.length?posts:seed;
  }catch{return seed}
}
export async function getPost(slug){return (await allPosts()).find(p=>p.slug===slug)}
export async function savePost(p){
  if(!U) throw new Error('Supabase is not configured');
  const res=await fetch(`${U}/rest/v1/posts`,{method:'POST',headers:{...H,Prefer:'resolution=merge-duplicates'},body:JSON.stringify({slug:p.slug,data:p})});
  if(!res.ok){const t=await res.text();throw new Error(t.slice(0,180)||'Could not save the post')}
}
export async function deletePost(slug){await fetch(`${U}/rest/v1/posts?slug=eq.${encodeURIComponent(slug)}`,{method:'DELETE',headers:H})}
export async function saveMedia(id,mime,b64){
  if(!U) throw new Error('Supabase is not configured');
  const res=await fetch(`${U}/rest/v1/posts`,{method:'POST',headers:{...H,Prefer:'resolution=merge-duplicates'},body:JSON.stringify({slug:`img.${id}`,data:{kind:'media',mime,b64}})});
  if(!res.ok){const t=await res.text();throw new Error(t.slice(0,180)||'Could not store the image')}
}
export async function getMedia(id){
  if(!U) return null;
  const r=await fetch(`${U}/rest/v1/posts?slug=eq.${encodeURIComponent(`img.${id}`)}&select=data`,{headers:H,cache:'no-store'});
  if(!r.ok) return null;
  const j=await r.json();
  const row=Array.isArray(j)?j[0]?.data:null;
  return row&&row.kind==='media'?row:null;
}
