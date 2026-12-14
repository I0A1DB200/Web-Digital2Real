import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const routes = Object.freeze({es:'privacidad/index.html', en:'en/privacy/index.html'});

export async function loadPortalNotice(env, {qa = false} = {}) {
  const values = [env.D2R_INVITE_NOTICE_DIR, env.D2R_INVITE_NOTICE_ES_SHA256, env.D2R_INVITE_NOTICE_EN_SHA256];
  if (values.every(x => !x)) return null;
  const [dir, es, en] = values;
  if (qa || !dir || !/^[0-9a-f]{64}$/.test(es ?? '') || !/^[0-9a-f]{64}$/.test(en ?? '')) {
    throw new Error('Production notice requires a directory and both approved SHA-256 values; not for rehearsal');
  }
  return Promise.all(Object.entries({es,en}).map(async ([locale,expected]) => {
    const route = routes[locale];
    const bytes = await readFile(join(dir,route));
    const actual = createHash('sha256').update(bytes).digest('hex');
    const html = bytes.toString('utf8');
    const language = new RegExp('<html\\b[^>]*\\blang\\s*=\\s*["\\\']'+locale+'["\\\']','i');
    if (actual !== expected || !language.test(html) || /<script\b|<form\b|<!--\s*D2R[-_ ]DRAFT\b/i.test(html)) {
      throw new Error('Privacy notice does not match the reviewed static HTML: '+locale);
    }
    // The short text and full notice share the same approved file hash.
    // Accept a single plain-text summary from the head, not arbitrary markup.
    const head = html.replace(/<!--[\s\S]*?-->/g,'').match(/<head\b[^>]*>([\s\S]*?)<\/head\s*>/i)?.[1] ?? '';
    const summaries = [...head.matchAll(/<meta\s+name="d2r-privacy-summary"\s+content="([^"<>&]+)"\s*\/?>/gi)];
    const summary = summaries[0]?.[1].trim();
    if (summaries.length !== 1 || !summary || summary.length > 700) {
      throw new Error('Privacy notice requires one plain-text d2r-privacy-summary in its head: '+locale);
    }
    return {locale, route, bytes, summary};
  }));
}
