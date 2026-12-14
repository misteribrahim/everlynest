'use client';
import { useState } from 'react';
import { categories, pinHref } from '../../lib/seed';
import PinterestPanel from './PinterestPanel';
const empty={slug:'',title:'',category:'living-room',image:'',excerpt:'',intro:'',items:'',faqs:''};
const toText=a=>(a||[]).map(x=>x.join(' | ')).join('\n');
const toArr=t=>t.split('\n').map(l=>l.split('|').map(s=>s.trim())).filter(a=>a.length>1&&a[0]);
function fitImage(file){
  return new Promise((resolve,reject)=>{
    const img=new Image();
    img.onload=()=>{
      const max=1600;
      let w=img.width,h=img.height;
      if(w>max||h>max){const s=Math.min(max/w,max/h);w=Math.round(w*s);h=Math.round(h*s)}
      const c=document.createElement('canvas');
      c.width=w;c.height=h;
      const ctx=c.getContext('2d');
      ctx.fillStyle='#fff';
      ctx.fillRect(0,0,w,h);
      ctx.drawImage(img,0,0,w,h);
      c.toBlob(b=>{URL.revokeObjectURL(img.src);if(!b){reject(new Error('Could not read that image'));return}resolve(new File([b],'photo.jpg',{type:'image/jpeg'}))},'image/jpeg',0.82);
    };
    img.onerror=()=>{URL.revokeObjectURL(img.src);reject(new Error('Could not read that image. Use a JPG, PNG or WebP.'))};
    img.src=URL.createObjectURL(file);
  });
}
export default function Admin(){
  const [pw,setPw]=useState('');const [list,setList]=useState(null);const [f,setF]=useState(empty);const [msg,setMsg]=useState('');const [busy,setBusy]=useState(false);
  const H={'x-admin-password':pw,'Content-Type':'application/json'};
  async function load(){const r=await fetch('/api/posts',{headers:{'x-admin-password':pw}});if(!r.ok){setMsg('Wrong password');return}setList(await r.json());setMsg('')}
  async function onFile(e){
    const file=e.target.files?.[0];e.target.value='';if(!file)return;
    setBusy(true);setMsg('Uploading photo…');
    try{
      const small=await fitImage(file);
      const body=new FormData();body.append('file',small);
      const r=await fetch('/api/upload',{method:'POST',headers:{'x-admin-password':pw},body});
      const j=await r.json();
      if(!r.ok){setMsg(j.error||'Upload failed');return}
      setF(v=>({...v,image:j.url}));setMsg('Photo added. It will be used on the post and on the Pinterest pin.');
    }catch(err){setMsg(err.message||'Upload failed')}
    finally{setBusy(false)}
  }
  async function save(e){e.preventDefault();const slug=f.slug||f.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    const body={...f,slug,edited:true,items:toArr(f.items),faqs:toArr(f.faqs)};
    const r=await fetch('/api/posts',{method:'POST',headers:H,body:JSON.stringify(body)});const j=await r.json();
    if(!r.ok){setMsg(j.error);return}setMsg('Saved. It appears on the site within a minute.');setF(empty);load()}
  async function del(s){if(!confirm('Delete this post?'))return;await fetch('/api/posts?slug='+s,{method:'DELETE',headers:H});load()}
  async function imp(){const r=await fetch('/api/posts',{method:'POST',headers:H,body:JSON.stringify({importSeed:true})});setMsg(r.ok?'Starter posts imported.':'Import failed');load()}
  if(!list)return(<div className="adm"><h1>Admin login</h1><label>Password</label><input type="password" value={pw} onChange={e=>setPw(e.target.value)}/><button className="btn" onClick={load}>Log in</button><p>{msg}</p></div>);
  const set=k=>e=>setF({...f,[k]:e.target.value});
  return(<div className="adm"><h1>Everly Nest Admin</h1><p>{msg}</p>
  <PinterestPanel pw={pw} onSynced={load}/>
  <form onSubmit={save}><label>Title</label><input required value={f.title} onChange={set('title')}/>
  <label>Category</label><select value={f.category} onChange={set('category')}>{Object.entries(categories).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
  <label>Upload a photo from your computer</label><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onFile} disabled={busy}/>
  <label>Or paste an image URL or path</label><input required value={f.image} onChange={set('image')} placeholder="/images/lighting.jpg"/>
  {f.image&&<img src={f.image} alt="" style={{width:180,borderRadius:12,margin:'0 0 14px'}}/>}
  <label>SEO description (max 160 characters)</label><textarea maxLength={160} rows={2} required value={f.excerpt} onChange={set('excerpt')}/>
  <label>Introduction</label><textarea rows={3} required value={f.intro} onChange={set('intro')}/>
  <label>Sections, one per line: Heading | Text</label><textarea rows={7} required={!f.pinId} value={f.items} onChange={set('items')}/>
  <label>FAQs, one per line: Question | Answer</label><textarea rows={4} value={f.faqs} onChange={set('faqs')}/>
  <div className="row"><button className="btn" type="submit" disabled={busy}>{f.slug?'Update post':'Publish post'}</button><button type="button" className="chip" onClick={()=>setF(empty)}>Clear</button><button type="button" className="chip" onClick={imp}>Import starter posts</button></div></form>
  <h2 style={{marginTop:30}}>Posts ({list.length})</h2><ul>{list.map(p=><li key={p.slug}><a href={`/posts/${p.slug}`} target="_blank">{p.title}</a><span><a className="chip" href={pinHref(p)} target="_blank" rel="noopener">Pin with site link</a> <button className="chip" onClick={()=>setF({...p,items:toText(p.items),faqs:toText(p.faqs)})}>Edit</button> <button className="chip" onClick={()=>del(p.slug)}>Delete</button></span></li>)}</ul></div>)}
