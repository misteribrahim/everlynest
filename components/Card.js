import Link from 'next/link';
export default function Card({p}){return(<Link href={`/posts/${p.slug}`} className="card"><div className="im"><img src={p.image} alt={p.title} loading="lazy" width="800" height="1000"/></div><div className="bd"><h3>{p.title}</h3><p>{p.excerpt}</p><span className="pill">Read more →</span></div></Link>)}
