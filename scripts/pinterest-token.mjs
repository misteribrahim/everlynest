// One-time Pinterest login.
//   1) node scripts/pinterest-token.mjs APP_ID APP_SECRET         -> prints a link to approve
//   2) node scripts/pinterest-token.mjs APP_ID APP_SECRET CODE    -> prints PINTEREST_REFRESH_TOKEN
const [id, secret, code] = process.argv.slice(2);
const redirect = 'https://www.evernesty.online/'; // must be added in your Pinterest app settings
if (!id || !secret) { console.log('Usage: node scripts/pinterest-token.mjs APP_ID APP_SECRET [CODE]'); process.exit(1); }
if (!code) {
  const q = new URLSearchParams({ client_id: id, redirect_uri: redirect, response_type: 'code', scope: 'boards:read,pins:read,pins:write', state: 'everlynest' });
  console.log(`Open this, approve, then copy the "code" value from the address bar:\n\nhttps://www.pinterest.com/oauth/?${q}`);
} else {
  const r = await fetch('https://api.pinterest.com/v5/oauth/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: redirect, continuous_refresh: 'true' }),
  });
  const j = await r.json();
  console.log(r.ok ? `PINTEREST_REFRESH_TOKEN=${j.refresh_token}` : `Failed: ${j.message || r.status}`);
}
