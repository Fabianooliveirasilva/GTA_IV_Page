/**
 * The password gate in front of every file of the private site (ADR-0019). It runs before the
 * static assets (`run_worker_first`) and closes on any doubt: no secret, or a weak one, means no
 * visitor gets in.
 */
interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  /** `npx wrangler secret put SITE_PASSWORD`. Never written anywhere in the repository. */
  SITE_PASSWORD?: string;
}

/** There is no lock-out after failed attempts, so the length is what resists guessing. */
const MIN_PASSWORD_LENGTH = 16;

/** The password of a Basic authorization header; the user name is not checked. */
function passwordOf(header: string | null): string | null {
  const encoded = /^Basic ([A-Za-z0-9+/]+={0,2})$/.exec(header ?? '')?.[1];
  if (!encoded) return null;
  try {
    const bytes = Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0));
    const text = new TextDecoder().decode(bytes);
    const colon = text.indexOf(':');
    return colon < 0 ? null : text.slice(colon + 1);
  } catch {
    return null;
  }
}

const digest = async (text: string) =>
  new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));

/** Compares digests of equal length without stopping at the first difference. */
async function matches(given: string, expected: string): Promise<boolean> {
  const [a, b] = await Promise.all([digest(given), digest(expected)]);
  return a.reduce((difference, byte, index) => difference | (byte ^ b[index]!), 0) === 0;
}

const refuse = () =>
  new Response('This site is private.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Vice City"',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });

/**
 * `_headers` marks long-lived files `public`, which lets a shared cache keep a response to a request
 * that carried a password (RFC 9111, 3.5) and serve it to anyone. Only the browser may keep them.
 */
function privately(response: Response): Response {
  const copy = new Response(response.body, response);
  const rules = (copy.headers.get('cache-control') ?? '')
    .split(',')
    .map((rule) => rule.trim())
    .filter((rule) => rule && !/^(public|private|s-maxage=.*)$/i.test(rule));
  copy.headers.set('Cache-Control', ['private', ...rules].join(', '));
  return copy;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const expected = env.SITE_PASSWORD;
    const given = passwordOf(request.headers.get('authorization'));
    if (!expected || expected.length < MIN_PASSWORD_LENGTH || given === null) return refuse();
    return (await matches(given, expected)) ? privately(await env.ASSETS.fetch(request)) : refuse();
  },
};
