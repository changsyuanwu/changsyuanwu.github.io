// Link-integrity gate (Task 10). Run from repo root: node tests/check-links.mjs
// Zero dependencies.
//
// Extraction: every href/src attribute EXCEPT on <link rel="preconnect"> and
// <link rel="canonical"> — connection hints and identity declarations are not
// navigable resources (the canonical URL 404s until Task 11 deploys the site).
//
// Verdicts:
//   local path    -> existsSync on disk, else FAIL
//   #fragment     -> matching id in index.html, else FAIL
//   mailto:/tel:  -> OK (non-fetchable scheme)
//   http(s)       -> HEAD with 10s timeout, redirect follow:
//                     2xx/3xx            -> OK
//                     other status/error -> one GET retry:
//                       2xx/3xx          -> OK (HEAD-not-allowed, e.g. LinkedIn)
//                       403/429/9xx      -> WARN (anti-bot; a human can reach it)
//                       network error    -> WARN (flaky remote must not block)
//                       anything else    -> FAIL (404/410/5xx: genuinely dead)
// Prints one line per target plus a summary; exits 1 if any FAIL.
// Task 11 runs this once more post-deploy.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');

const targets = [];
for (const m of html.matchAll(/<(\w+)\b([^>]*)>/g)) {
  const tag = m[1].toLowerCase();
  const attrs = m[2];
  const target = attrs.match(/\b(?:href|src)="([^"]*)"/);
  if (!target) continue;
  if (tag === 'link') {
    const rel = (attrs.match(/\brel="([^"]*)"/i) || [, ''])[1];
    if (/preconnect|canonical/i.test(rel)) continue;
  }
  targets.push(target[1]);
}
const unique = [...new Set(targets)];
const ids = new Set([...html.matchAll(/\bid="([^"]*)"/g)].map((m) => m[1]));

let oks = 0;
let warns = 0;
let fails = 0;
const line = (status, detail) => console.log(`${status.padEnd(4)} ${detail}`);
const remote = [];

for (const t of unique) {
  if (t.startsWith('#')) {
    if (ids.has(t.slice(1))) { oks++; line('OK', `${t} (fragment)`); }
    else { fails++; line('FAIL', `${t} (fragment id not found)`); }
    continue;
  }
  if (t.startsWith('mailto:') || t.startsWith('tel:')) {
    oks++; line('OK', `${t} (non-fetchable scheme)`);
    continue;
  }
  if (/^https?:\/\//.test(t)) {
    remote.push(t);
    continue;
  }
  if (existsSync(join(root, t))) { oks++; line('OK', t); }
  else { fails++; line('FAIL', `${t} (local file not found)`); }
}

const fetchWithTimeout = async (url, method) => {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10_000);
  try {
    return await fetch(url, {
      method,
      redirect: 'follow',
      signal: ctrl.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; changsyuanwu-link-check)' },
    });
  } finally {
    clearTimeout(timer);
  }
};

const antiBot = (status) => status === 403 || status === 429 || status >= 900;

for (const url of remote) {
  try {
    const head = await fetchWithTimeout(url, 'HEAD');
    if (head.status >= 200 && head.status <= 399) { oks++; line('OK', `${head.status} ${url}`); continue; }
    const get = await fetchWithTimeout(url, 'GET');
    if (get.status >= 200 && get.status <= 399) {
      oks++; line('OK', `${get.status} ${url} (GET; HEAD returned ${head.status})`);
    } else if (antiBot(get.status)) {
      warns++; line('WARN', `${url} (GET ${get.status}; anti-bot response, human-reachable)`);
    } else {
      fails++; line('FAIL', `${get.status} ${url} (HEAD ${head.status})`);
    }
  } catch (err) {
    warns++;
    line('WARN', `${url} (${err.name === 'AbortError' ? 'timeout after 10s' : err.message})`);
  }
}

line('', `summary: ${oks} ok, ${warns} warn, ${fails} fail`);
process.exit(fails > 0 ? 1 : 0);