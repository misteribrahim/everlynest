export const metadata={title:'Privacy Policy',description:'What data Everly Nest and its partners collect, and your choices.',alternates:{canonical:'/privacy'}};
export default function Privacy(){
  const email=process.env.CONTACT_EMAIL;
  return(<article className="post"><h1>Privacy Policy</h1>
  <p>Last updated: 14 December 2026</p>
  <h2>What is collected</h2>
  <p>You can read this site without an account. Our hosting provider records standard technical data, such as IP address, browser type and pages requested, to run and protect the site.</p>
  <h2>Pinterest Tag and cookies</h2>
  <p>We use the Pinterest Tag. It uses cookies and similar technology to collect information about your visit and device, which Pinterest uses to measure results and to show relevant ads, including ads based on your activity on this and other sites.</p>
  <p>You can block cookies in your browser, change the personalisation settings in your Pinterest account, and read the <a href="https://policy.pinterest.com/en/privacy-policy" target="_blank" rel="noopener">Pinterest Privacy Policy</a>.</p>
  <h2>Contact</h2>
  <p>{email?<>Email <a href={`mailto:${email}`}>{email}</a> with privacy questions or requests.</>:'Send privacy questions or requests through our Pinterest profile, linked at the bottom of this page.'}</p>
  </article>)}
