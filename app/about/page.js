export const metadata={title:'About',description:'What Everly Nest publishes and how to get in touch.',alternates:{canonical:'/about'}};
export default function About(){
  const email=process.env.CONTACT_EMAIL;
  return(<article className="post"><h1>About Everly Nest</h1>
  <p className="intro">Everly Nest shares home decor ideas for living rooms, bedrooms, kitchens and dining spaces.</p>
  <h2>Contact</h2>
  <p>{email?<>Email us at <a href={`mailto:${email}`}>{email}</a>.</>:'Send us a message through our Pinterest profile, linked at the bottom of this page.'} Tell us if something is wrong or if an image belongs to you, and we will review it.</p>
  </article>)}
