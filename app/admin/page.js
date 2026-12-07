'use client';
import { useState } from 'react';
import { categories } from '../../lib/seed';
const empty={slug:'',title:'',category:'living-room',image:'',excerpt:'',intro:'',items:'',faqs:''};
const toText=a=>(a||[]).map(x=>x.join(' | ')).join('\n');
const toArr=t=>t.split('\n').map(l=>l.split('|').map(s=>s.trim())).filter(a=>a.length>1&&a[0]);
// export const metadata={robots:{index:false}};
export default function Admin(){
  const [pw,setPw]=useState('');const [list,setList]=useState(null);const [f,setF]=useState(empty);const [msg,setMsg]=useState('');
  const H={'x-admin-password':pw,'Content-Type':'application/json'};
  async function load(){const r=await fetch('/api/posts',{headers:H});if(!r.ok){setMsg('Wrong password');return}setList(await r.json());setMsg('')}
  async function save(e){e.preventDefault();const slug=f.slug||f.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    const body={...f,slug,items:toArr(f.items),faqs:toArr(f.faqs)};
    const r=await fetch('/api/posts',{method:'POST',headers:H,body:JSON.stringify(body)});const j=await r.json();
    if(!r.ok){setMsg(j.error);return}setMsg('Saved. It appears on the site within a minute.');setF(empty);load()}
  async function del(s){if(!confirm('Delete this post?'))return;await fetch('/api/posts?slug='+s,{method:'DELETE',headers:H});load()}
  async function imp(){const r=await fetch('/api/posts',{method:'POST',headers:H,body:JSON.stringify({importSeed:true})});setMsg(r.ok?'Starter posts imported.':'Import failed');load()}
  if(!list)return(<div className="adm"><h1>Admin login</h1><label>Password</label><input type="password" value={pw} onChange={e=>setPw(e.target.value)}/><button className="btn" onClick={load}>Log in</button><p>{msg}</p></div>);
  const set=k=>e=>setF({...f,[k]:e.target.value});
  return(<div className="adm"><h1>Everly Nest Admin</h1><p>{msg}</p>
  <form onSubmit={save}><label>Title</label><input required value={f.title} onChange={set('title')}/>
  <label>Category</label><select value={f.category} onChange={set('category')}>{Object.entries(categories).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
  <label>Image URL or path (e.g. /images/lighting.jpg)</label><input required value={f.image} onChange={set('image')}/>
  <label>SEO description (max 160 characters)</label><textarea maxLength={160} rows={2} required value={f.excerpt} onChange={set('excerpt')}/>
  <label>Introduction</label><textarea rows={3} required value={f.intro} onChange={set('intro')}/>
  <label>Sections, one per line: Heading | Text</label><textarea rows={7} required value={f.items} onChange={set('items')}/>
  <label>FAQs, one per line: Question | Answer</label><textarea rows={4} value={f.faqs} onChange={set('faqs')}/>
  <div className="row"><button className="btn" type="submit">{f.slug?'Update post':'Publish post'}</button><button type="button" className="chip" onClick={()=>setF(empty)}>Clear</button><button type="button" className="chip" onClick={imp}>Import starter posts</button></div></form>
  <h2 style={{marginTop:30}}>Posts ({list.length})</h2><ul>{list.map(p=><li key={p.slug}><a href={`/posts/${p.slug}`} target="_blank">{p.title}</a><span><button className="chip" onClick={()=>setF({...p,items:toText(p.items),faqs:toText(p.faqs)})}>Edit</button> <button className="chip" onClick={()=>del(p.slug)}>Delete</button></span></li>)}</ul></div>)}
