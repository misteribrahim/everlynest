import './globals.css';
import { Playfair_Display, Jost } from 'next/font/google';
import Link from 'next/link';
import { site, categories } from '../lib/seed';
const serif=Playfair_Display({subsets:['latin'],variable:'--serif',display:'swap'});
const sans=Jost({subsets:['latin'],variable:'--sans',display:'swap'});
const pinVerify=process.env.PINTEREST_DOMAIN_VERIFY;
const pinterestTag=`!function(e){if(!window.pintrk){window.pintrk = function () {
window.pintrk.queue.push(Array.prototype.slice.call(arguments))};var
  n=window.pintrk;n.queue=[],n.version="3.0";var
  t=document.createElement("script");t.async=!0,t.src=e;var
  r=document.getElementsByTagName("script")[0];
  r.parentNode.insertBefore(t,r)}}("https://s.pinimg.com/ct/core.js");
pintrk('load', '2613817374551');
pintrk('page');`;
export const metadata={metadataBase:new URL(site.url),
  title:{default:'Everly Nest | Cozy Home Decor, Living Room, Bedroom & Kitchen Ideas',template:'%s | Everly Nest'},
  description:'Everly Nest shares cozy home decor ideas for warm, inviting living: living rooms, bedrooms, kitchens and dining, with luxury touches that feel timeless.',
  keywords:['home decor ideas','living room lighting','luxury bedding','modern kitchen design','cozy home aesthetic','neutral home decor'],
  alternates:{canonical:'/',types:{'application/rss+xml':'/feed.xml'}},
  openGraph:{url:'/',siteName:'Everly Nest',type:'website',images:['/logo.png']},
  twitter:{card:'summary_large_image'},
  robots:{index:true,follow:true},
  ...(pinVerify?{other:{'p:domain_verify':pinVerify}}:{})};
export default function Root({children}){
  return(<html lang="en">
  <head>
  {/* Pinterest Tag */}
  <script dangerouslySetInnerHTML={{__html:pinterestTag}}/>
  {/* end Pinterest Tag */}
  </head>
  <body className={`${serif.variable} ${sans.variable}`}>
  <noscript><img height="1" width="1" style={{display:'none'}} alt="" src="https://ct.pinterest.com/v3/?event=init&tid=2613817374551&noscript=1"/></noscript>
  <header><div className="wrap"><Link href="/" className="logo"><img src="/logo.png" alt="Everly Nest logo" width="62" height="62"/><span>Everly Nest</span></Link>
  <nav>{Object.entries(categories).map(([k,v])=><Link key={k} href={`/category/${k}`}>{v}</Link>)}<Link href="/blog">All Ideas</Link></nav></div></header>
  <main>{children}</main>
  <footer><div className="wrap"><div><b style={{fontSize:22}}>Everly Nest</b><p>Cozy home decor for warm, inviting living.<br/>Lifestyle &amp; home inspiration.</p><p style={{marginTop:10}}><a href={process.env.PINTEREST_USERNAME?`https://www.pinterest.com/${process.env.PINTEREST_USERNAME.trim().replace(/^@/,'')}/`:site.pin} target="_blank" rel="noopener">Pinterest</a> · <Link href="/about">About</Link> · <Link href="/privacy">Privacy Policy</Link></p></div>
  <div>{Object.entries(categories).map(([k,v])=><div key={k}><Link href={`/category/${k}`}>{v}</Link></div>)}</div></div>
  <p className="bar">© {new Date().getFullYear()} Everly Nest. All rights reserved.</p></footer></body></html>)}
