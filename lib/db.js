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
export async function savePost(p,createdAt){
  if(!U) throw new Error('Supabase is not configured');
  const res=await fetch(`${U}/rest/v1/posts`,{method:'POST',headers:{...H,Prefer:'resolution=merge-duplicates'},body:JSON.stringify({slug:p.slug,data:p,...(createdAt?{created_at:createdAt}:{})})});
  if(!res.ok){const t=await res.text();throw new Error(t.slice(0,180)||'Could not save the post')}
}
export async function deletePost(slug){await fetch(`${U}/rest/v1/posts?slug=eq.${encodeURIComponent(slug)}`,{method:'DELETE',headers:H})}
// Strict reads for the Pinterest sync: fail loudly instead of falling back to the starter posts.
async function rows(query){
  if(!U) throw new Error('Supabase is not configured');
  const r=await fetch(`${U}/rest/v1/posts?${query}`,{headers:H,cache:'no-store'});
  if(!r.ok) throw new Error(`Could not read the database (${r.status})`);
  return r.json();
}
export async function storedSlugs(){
  const all=[];
  for(let from=0;;from+=1000){
    const page=await rows(`select=slug,title:data->>title&slug=not.like.img.*&order=slug&limit=1000&offset=${from}`);
    all.push(...page.filter(r=>r.title&&!r.slug.startsWith('sys.')));
    if(page.length<1000) break;
  }
  return {slugs:new Set(all.map(r=>r.slug)),posts:all};
}
export async function pinPosts(){
  const r=await rows('select=data&data->>pinId=not.is.null&slug=not.like.img.*&order=created_at.desc');
  return r.map(x=>x.data).filter(p=>p&&p.pinId&&p.title&&p.slug);
}
export async function getState(){
  const data=(await rows('slug=eq.sys.pinterest&select=data'))[0]?.data;
  return {kind:'system',pins:{},...data};
}
export async function saveState(state){
  state.lastRun=new Date().toISOString();
  await savePost({...state,slug:'sys.pinterest'});
}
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
