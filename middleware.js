// Password gate for the JCS account profile prototype.
// Vercel runs this before every request. Visitors must enter the password set in
// the project's Environment Variables as PROTOTYPE_PASSWORD.
// The browser's login box also shows a Username field: leave it blank or type
// anything, only the password is checked.
// If PROTOTYPE_PASSWORD is missing, the site stays locked.

export const config = { matcher: '/(.*)' };

export default function middleware(request) {
  const pass = process.env.PROTOTYPE_PASSWORD;
  const header = request.headers.get('authorization') || '';

  if (pass && header.startsWith('Basic ')) {
    try {
      const decoded = atob(header.slice(6));
      const given = decoded.slice(decoded.indexOf(':') + 1);
      if (given === pass) return; // let the request through
    } catch (e) {
      // fall through to the login prompt
    }
  }

  return new Response('Enter the password to view this prototype.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="JCS prototype", charset="UTF-8"' },
  });
}
