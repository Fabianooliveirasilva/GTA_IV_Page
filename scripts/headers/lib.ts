/** Reads the Cloudflare Pages `_headers` format, so the local preview serves what production will. */
export interface HeaderRule {
  path: string;
  headers: [string, string][];
}

export function parseHeaders(text: string): HeaderRule[] {
  const rules: HeaderRule[] = [];
  for (const line of text.split(/\r?\n/)) {
    const content = line.trim();
    if (!content || content.startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      rules.push({ path: content, headers: [] });
      continue;
    }
    const rule = rules.at(-1);
    if (!rule) throw new Error(`_headers: "${content}" comes before any path`);
    const colon = content.indexOf(':');
    if (colon < 1) throw new Error(`_headers: "${content}" is not "Name: value"`);
    rule.headers.push([content.slice(0, colon), content.slice(colon + 1).trim()]);
  }
  return rules;
}

const matches = (pattern: string, path: string) =>
  pattern.endsWith('*') ? path.startsWith(pattern.slice(0, -1)) : path === pattern;

/** Every matching rule applies; a header set twice is joined with a comma, as Cloudflare does. */
export function headersFor(rules: readonly HeaderRule[], url: string): Record<string, string> {
  const path = url.split(/[?#]/)[0]!;
  const result: Record<string, string> = {};
  for (const rule of rules) {
    if (!matches(rule.path, path)) continue;
    for (const [name, value] of rule.headers) {
      result[name] = name in result ? `${result[name]}, ${value}` : value;
    }
  }
  return result;
}

/**
 * The preview is plain http on localhost, where Safari obeys `upgrade-insecure-requests` and asks
 * for https files that do not exist. Production keeps the directive (S6-3).
 */
export function forLocalPreview(headers: Record<string, string>): Record<string, string> {
  const policy = headers['Content-Security-Policy'];
  if (!policy) return headers;
  return {
    ...headers,
    'Content-Security-Policy': policy.replace(/;\s*upgrade-insecure-requests/, ''),
  };
}
