/** What must hold before a build leaves this machine (DEPLOYMENT_PLAN). */

/** True when a request without a session is turned away: by Access's login or by a refusal. */
export function isGated(status: number, location: string | null): boolean {
  if (status === 401 || status === 403) return true;
  if ((status !== 302 && status !== 303) || !location) return false;
  const target = URL.parse(location);
  return target?.protocol === 'https:' && target.hostname.endsWith('.cloudflareaccess.com');
}

/** Adds noindex to the rule for every path of a `_headers` file. */
export function withNoIndex(headers: string): string {
  if (headers.includes('X-Robots-Tag:')) return headers;
  const rule = /^\/\*[ \t]*\r?\n/m;
  if (!rule.test(headers)) throw new Error('_headers has no "/*" rule to carry noindex');
  return headers.replace(rule, (line) => `${line}  X-Robots-Tag: noindex, nofollow\n`);
}

interface Upload {
  /** The media sets present in the build. */
  sets: readonly string[];
  url: string | undefined;
  request?: (url: string, init: RequestInit) => Promise<Response>;
}

/**
 * Only the placeholder set may go to an open address. Anything else is third-party artwork: the
 * address must turn away a visitor without a password or session, and a check that fails stops the upload.
 */
export async function assertSafeToUpload({ sets, url, request = fetch }: Upload): Promise<void> {
  if (sets.length === 0) throw new Error('No media in dist/. Build before deploying.');
  if (sets.every((set) => set === 'placeholder')) return;
  if (!url) throw new Error('This build holds artwork: set DEPLOY_URL to the protected address.');
  const response = await request(url, { redirect: 'manual' });
  if (!isGated(response.status, response.headers.get('location'))) {
    throw new Error(
      `${url} answered ${response.status}: it does not turn away a visitor without a password.`,
    );
  }
}
