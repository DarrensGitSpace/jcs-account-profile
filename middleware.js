// Password page for the JCS account profile prototype.
// Vercel runs this before every request. Until a visitor enters the password saved
// in the project's Environment Variables as PROTOTYPE_PASSWORD, they see a
// GOV.UK-style "Enter the password" page instead of the prototype.
// A correct password sets a cookie that lasts 30 days.
// If PROTOTYPE_PASSWORD is missing, nobody can get in.

export const config = { matcher: '/(.*)' };

const COOKIE = 'jcs-prototype-auth';
const LOGIN_PATH = '/prototype-password';
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

async function token(password) {
  const data = new TextEncoder().encode('jcs-prototype:' + password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function readCookie(request, name) {
  const header = request.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return null;
}

function safeReturnTo(value) {
  // Only allow paths on this site, never another website
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : '/';
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function page(returnTo, error) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${error ? 'Error: ' : ''}Enter the password – Work hub prototype</title>
<style>
*{box-sizing:border-box}
html{background:#f4f8fb}
body{margin:0;background:#fff;color:#0b0c0c;font-family:"GDS Transport",arial,sans-serif;font-size:1.1875rem;line-height:1.31579;-webkit-font-smoothing:antialiased}
a{color:#1a65a6}
a:focus,input:focus,button:focus{outline:3px solid transparent}
.wc{max-width:960px;margin:0 15px}
@media(min-width:40.0625em){.wc{margin:0 30px}}
@media(min-width:1020px){.wc{margin:0 auto}}
.hdr{background:#1d70b8;color:#fff}
.logo{display:inline-block;padding:16px 0 12px;color:#fff}
.logo svg{display:block;position:relative;top:-3px;margin-bottom:2px}
.sn{background:#f4f8fb;border-bottom:1px solid #8eb8dc}
.sn .wc{padding:15px 0;line-height:1.52632;font-weight:700}
.phase{border-bottom:1px solid #cecece;padding:10px 0;font-size:1rem;line-height:1.25}
.tag{display:inline-block;padding:2px 8px 3px;margin-right:10px;color:#651b1b;background:#f4d7d7}
main{padding:40px 0 60px}
@media(min-width:40.0625em){main{padding-top:50px}}
.two{max-width:640px}
h1{font-size:2rem;line-height:1.09375;margin:0 0 30px}
@media(min-width:40.0625em){h1{font-size:3rem;line-height:1.04167;margin-bottom:50px}}
p{margin:0 0 20px}
.err-sum{border:5px solid #ca3535;padding:15px;margin-bottom:30px}
@media(min-width:40.0625em){.err-sum{padding:20px;margin-bottom:50px}}
.err-sum h2{font-size:1.5rem;line-height:1.25;margin:0 0 15px}
.err-sum ul{list-style:none;margin:0;padding:0}
.err-sum a{color:#ca3535;font-weight:700}
.err-sum:focus{outline:3px solid #fd0}
.fg{margin-bottom:30px}
.fg.error{border-left:5px solid #ca3535;padding-left:15px}
label{display:block;font-weight:700;margin-bottom:5px}
.hint{color:#484949;margin-bottom:15px}
.msg{display:block;color:#ca3535;font-weight:700;margin-bottom:15px}
input{font:inherit;width:100%;max-width:20em;height:2.5rem;padding:5px;border:2px solid #0b0c0c;border-radius:0}
.fg.error input{border-color:#ca3535}
input:focus{outline:3px solid #fd0;outline-offset:0;box-shadow:inset 0 0 0 2px}
button{font:inherit;line-height:1.1875;padding:8px 10px 7px;border:2px solid transparent;border-radius:0;background:#0f7a52;color:#fff;box-shadow:0 2px 0 #083d29;cursor:pointer}
button:hover{background:#0c6142}
button:focus{background:#fd0;color:#0b0c0c;box-shadow:0 2px 0 #0b0c0c;border-color:#fd0}
footer{border-top:10px solid #1d70b8;background:#f4f8fb;padding:25px 0;font-size:1rem}
</style>
</head>
<body>
<header class="hdr"><div class="wc"><span class="logo"><svg focusable="false" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 324 60" height="30" width="162" fill="currentcolor" aria-label="GOV.UK"><title>GOV.UK</title><g><circle cx="20" cy="17.6" r="3.7"/><circle cx="10.2" cy="23.5" r="3.7"/><circle cx="3.7" cy="33.2" r="3.7"/><circle cx="31.7" cy="30.6" r="3.7"/><circle cx="43.3" cy="17.6" r="3.7"/><circle cx="53.2" cy="23.5" r="3.7"/><circle cx="59.7" cy="33.2" r="3.7"/><path d="M33.1,9.8c.2-.1.3-.3.5-.5l4.6,2.4v-6.8l-4.6,1.5c-.1-.2-.3-.3-.5-.5l1.9-5.9h-6.7l1.9,5.9c-.2.1-.3.3-.5.5l-4.6-1.5v6.8l4.6-2.4c.1.2.3.3.5.5l-2.6,8c-.9,2.8,1.2,5.7,4.1,5.7h0c3,0,5.1-2.9,4.1-5.7l-2.6-8ZM37,37.9s-3.4,3.8-4.1,6.1c2.2,0,4.2-.5,6.4-2.8l-.7,8.5c-2-2.8-4.4-4.1-5.7-3.8.1,3.1.5,6.7,5.8,7.2,3.7.3,6.7-1.5,7-3.8.4-2.6-2-4.3-3.7-1.6-1.4-4.5,2.4-6.1,4.9-3.2-1.9-4.5-1.8-7.7,2.4-10.9,3,4,2.6,7.3-1.2,11.1,2.4-1.3,6.2,0,4,4.6-1.2-2.8-3.7-2.2-4.2.2-.3,1.7.7,3.7,3,4.2,1.9.3,4.7-.9,7-5.9-1.3,0-2.4.7-3.9,1.7l2.4-8c.6,2.3,1.4,3.7,2.2,4.5.6-1.6.5-2.8,0-5.3l5,1.8c-2.6,3.6-5.2,8.7-7.3,17.5-7.4-1.1-15.7-1.7-24.5-1.7h0c-8.8,0-17.1.6-24.5,1.7-2.1-8.9-4.700-13.9-7.3-17.5l5-1.8c-.5,2.5-.6,3.7,0,5.3.8-.8,1.6-2.3,2.2-4.5l2.4,8c-1.5-1-2.6-1.7-3.9-1.7,2.3,5,5.2,6.2,7,5.9,2.3-.4,3.3-2.4,3-4.2-.5-2.4-3-3.1-4.2-.2-2.2-4.6,1.6-6,4-4.6-3.7-3.7-4.2-7.1-1.2-11.1,4.2,3.2,4.3,6.4,2.4,10.9,2.5-2.8,6.3-1.3,4.9,3.2-1.8-2.7-4.1-1-3.7,1.6.3,2.3,3.3,4.1,7,3.8,5.4-.5,5.7-4.2,5.8-7.2-1.3-.2-3.7,1-5.7,3.8l-.7-8.5c2.2,2.3,4.2,2.7,6.4,2.8-.7-2.3-4.1-6.1-4.1-6.1h10.6,0Z"/></g><circle cx="226" cy="36" r="7.3" fill="#00ffe0"/><path d="M93.94 41.25c.4 1.81 1.2 3.21 2.21 4.62 1 1.4 2.21 2.41 3.61 3.21s3.21 1.2 5.22 1.2 3.61-.4 4.82-1c1.4-.6 2.41-1.4 3.21-2.410.8-1 1.4-2.01 1.61-3.01s.4-2.01.4-3.01v.14h-10.86v-7.02h20.07v24.08h-8.03v-5.56c-.6.8-1.38 1.61-2.19 2.41-.8.8-1.81 1.2-2.81 1.81-1 .4-2.21.8-3.41 1.2s-2.41.4-3.81.4a18.56 18.56 0 0 1-14.65-6.63c-1.6-2.01-3.01-4.41-3.81-7.02s-1.4-5.62-1.4-8.83.4-6.02 1.4-8.83a20.45 20.45 0 0 1 19.46-13.65c3.21 0 4.01.2 5.82.8 1.81.4 3.61 1.2 5.02 2.01 1.61.8 2.81 2.01 4.01 3.21s2.21 2.61 2.81 4.21l-7.63 4.41c-.4-1-1-1.81-1.61-2.61-.6-.8-1.4-1.4-2.21-2.01-.8-.6-1.81-1-2.81-1.4-1-.4-2.21-.4-3.61-.4-2.01 0-3.81.4-5.22 1.2-1.4.8-2.61 1.81-3.61 3.21s-1.61 2.81-2.21 4.62c-.4 1.81-.6 3.71-.6 5.42s.8 5.22.8 5.22Zm57.8-27.9c3.21 0 6.22.6 8.63 1.81 2.41 1.2 4.82 2.81 6.62 4.82S170.2 24.39 171 27s1.4 5.62 1.4 8.83-.4 6.02-1.4 8.83-2.41 5.02-4.01 7.02-4.01 3.61-6.62 4.82-5.42 1.81-8.63 1.81-6.22-.6-8.63-1.81-4.82-2.81-6.42-4.82-3.21-4.41-4.01-7.02-1.4-5.62-1.4-8.83.4-6.02 1.4-8.83 2.41-5.02 4.01-7.02 4.01-3.61 6.42-4.82 5.42-1.81 8.63-1.81Zm0 36.73c1.81 0 3.61-.4 5.02-1s2.61-1.81 3.61-3.01 1.81-2.81 2.21-4.41c.4-1.81.8-3.61.8-5.62 0-2.21-.2-4.21-.8-6.02s-1.2-3.21-2.21-4.62c-1-1.2-2.21-2.21-3.61-3.01s-3.21-1-5.02-1-3.61.4-5.02 1c-1.4.8-2.61 1.81-3.61 3.01s-1.81 2.81-2.21 4.62c-.4 1.81-.8 3.61-.8 5.62 0 2.41.2 4.21.8 6.02.4 1.81 1.2 3.21 2.21 4.41s2.21 2.21 3.61 3.01c1.4.8 3.21 1 5.02 1Zm36.32 7.96-12.24-44.15h9.83l8.43 32.77h.4l8.23-32.77h9.83L200.3 58.04h-12.24Zm74.14-7.96c2.18 0 3.51-.6 3.51-.6 1.2-.6 2.01-1 2.81-1.81s1.4-1.81 1.81-2.81a13 13 0 0 0 .8-4.01V13.9h8.63v28.15c0 2.41-.4 4.62-1.4 6.62-.8 2.01-2.21 3.61-3.61 5.02s-3.41 2.41-5.62 3.21-4.62 1.2-7.02 1.2-5.02-.4-7.02-1.2c-2.21-.8-4.01-1.81-5.62-3.21s-2.81-3.01-3.61-5.02-1.4-4.21-1.4-6.62V13.9h8.63v26.95c0 1.61.2 3.01.8 4.01.4 1.2 1.2 2.21 2.01 2.81.8.8 1.81 1.4 2.81 1.81 0 0 1.34.6 3.51.6Zm34.22-36.18v18.92l15.65-18.92h10.82l-15.03 17.32 16.03 26.83h-10.21l-11.44-20.21-5.62 6.22v13.99h-8.83V13.9"/></svg></span></div></header>
<div class="sn"><div class="wc">Work hub</div></div>
<div class="wc"><div class="phase"><strong class="tag">Prototype</strong>This is a prototype. It is not a real service.</div></div>
<main id="main-content"><div class="wc"><div class="two">
${error ? `<div class="err-sum" role="alert" tabindex="-1" aria-labelledby="err-title"><h2 id="err-title">There is a problem</h2><ul><li><a href="#password">${esc(error)}</a></li></ul></div>` : ''}
<h1>This is a prototype</h1>
<p>It is used for research and design. Enter the password to view it.</p>
<form method="post" action="${LOGIN_PATH}" novalidate>
<input type="hidden" name="returnTo" value="${esc(returnTo)}">
<div class="fg${error ? ' error' : ''}">
<label for="password">Password</label>
${error ? `<span class="msg" id="password-error"><span style="position:absolute;left:-9999px">Error:</span> ${esc(error)}</span>` : ''}
<input id="password" name="password" type="password" autocomplete="current-password" spellcheck="false" autofocus${error ? ' aria-describedby="password-error"' : ''}>
</div>
<button type="submit">Continue</button>
</form>
<p style="margin-top:30px">If you do not have the password, ask the Work hub design team.</p>
</div></div></main>
<footer><div class="wc">© Crown copyright</div></footer>
</body>
</html>`;
  return new Response(html, {
    status: error ? 400 : 401,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' },
  });
}

export default async function middleware(request) {
  const password = process.env.PROTOTYPE_PASSWORD;
  const url = new URL(request.url);
  const expected = password ? await token(password) : null;

  // Already signed in
  if (expected && readCookie(request, COOKIE) === expected) {
    if (url.pathname === LOGIN_PATH) return Response.redirect(new URL('/', url), 303);
    return; // let the request through to the prototype
  }

  // Password form submitted
  if (url.pathname === LOGIN_PATH && request.method === 'POST') {
    const form = await request.formData();
    const returnTo = safeReturnTo(form.get('returnTo'));
    const given = String(form.get('password') || '');
    if (!given) return page(returnTo, 'Enter the password');
    if (!expected || (await token(given)) !== expected) return page(returnTo, 'The password is not correct');
    return new Response(null, {
      status: 303,
      headers: {
        location: returnTo,
        'set-cookie': `${COOKIE}=${expected}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
        'cache-control': 'no-store',
      },
    });
  }

  // Not signed in: show the password page
  const returnTo = url.pathname === LOGIN_PATH ? '/' : url.pathname + url.search;
  return page(returnTo, null);
}
