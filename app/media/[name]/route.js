import { getMedia } from '../../../lib/db';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(_req,{params}){
  const name=params.name||'';
  if(!/^[a-z0-9.-]+$/i.test(name)||name.includes('..')) return new Response('Not found',{status:404});
  const item=await getMedia(name);
  if(!item?.b64) return new Response('Not found',{status:404});
  const bytes=Buffer.from(item.b64,'base64');
  return new Response(bytes,{headers:{'Content-Type':item.mime||'image/jpeg','Cache-Control':'public, max-age=31536000, immutable'}});
}
