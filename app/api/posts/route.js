import { allPosts, savePost, deletePost } from '../../../lib/db';
import { seed } from '../../../lib/seed';
const ok=(r)=>r.headers.get('x-admin-password')===process.env.ADMIN_PASSWORD&&!!process.env.ADMIN_PASSWORD;
export const dynamic='force-dynamic';
export async function GET(r){if(!ok(r))return Response.json({error:'Wrong password'},{status:401});return Response.json(await allPosts())}
export async function POST(r){if(!ok(r))return Response.json({error:'Wrong password'},{status:401});
  try{const b=await r.json();if(b.importSeed){for(const p of seed)await savePost(p)}else{b.date=b.date||new Date().toISOString().slice(0,10);await savePost(b)}return Response.json({ok:true})}catch(e){return Response.json({error:e.message},{status:500})}}
export async function DELETE(r){if(!ok(r))return Response.json({error:'Wrong password'},{status:401});await deletePost(new URL(r.url).searchParams.get('slug'));return Response.json({ok:true})}
