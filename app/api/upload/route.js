import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { saveMedia } from '../../../lib/db';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const ok=(r)=>r.headers.get('x-admin-password')===process.env.ADMIN_PASSWORD&&!!process.env.ADMIN_PASSWORD;
export async function POST(r){
  if(!ok(r)) return Response.json({error:'Wrong password'},{status:401});
  try{
    const form=await r.formData();
    const file=form.get('file');
    if(!file||typeof file==='string') return Response.json({error:'Choose an image file'},{status:400});
    const type=file.type||'';
    if(!/^image\/(jpeg|png|webp|gif)$/.test(type)) return Response.json({error:'Use a JPG, PNG or WebP photo'},{status:400});
    const buf=Buffer.from(await file.arrayBuffer());
    if(buf.length>5_000_000) return Response.json({error:'Image is too large. Try a photo under 5 MB.'},{status:413});
    const ext=type==='image/png'?'png':type==='image/webp'?'webp':type==='image/gif'?'gif':'jpg';
    const id=`${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
    if(process.env.SUPABASE_URL){
      await saveMedia(id,type,buf.toString('base64'));
      return Response.json({url:`/media/${id}`});
    }
    const dir=path.join(process.cwd(),'public','uploads');
    await mkdir(dir,{recursive:true});
    await writeFile(path.join(dir,id),buf);
    return Response.json({url:`/uploads/${id}`});
  }catch(e){return Response.json({error:e.message||'Upload failed'},{status:500})}
}
