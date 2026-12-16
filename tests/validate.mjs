// Zero-dependency test harness. Run from repo root: node tests/validate.mjs
// Prints PASS lines and exits 0, or prints FAIL: <message> and exits 1 on the
// first failing check. Later tasks append assertion groups to CHECKS below.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(root, rel), 'utf8');

const html = read('index.html');
const styles = read('css/styles.css'); // kept for CSS assertions appended by later tasks

const CHECKS = [
  // --- Group: document shell ---
  ['index.html exists and starts with <!DOCTYPE html>', () => {
    if (!existsSync(join(root, 'index.html'))) throw new Error('index.html is missing');
    if (!read('index.html').startsWith('<!DOCTYPE html>')) throw new Error('index.html does not start with <!DOCTYPE html>');
  }],
  ['<html lang="en">', () => {
    if (!/<html\b[^>]*\blang="en"/.test(read('index.html'))) throw new Error('<html lang="en"> not found');
  }],
  ['viewport meta present', () => {
    if (!/<meta\s+name="viewport"\s+content="[^"]+"/.test(read('index.html'))) throw new Error('viewport meta not found');
  }],
  ['<title> non-empty and contains "Chang Wu"', () => {
    const m = read('index.html').match(/<title>([^<]*)<\/title>/);
    if (!m || !m[1].includes('Chang Wu')) throw new Error('<title> is missing, empty, or lacks "Chang Wu"');
  }],
  ['meta description content length > 40 chars', () => {
    const m = read('index.html').match(/<meta\s+name="description"\s+content="([^"]*)"/);
    if (!m || m[1].length <= 40) throw new Error('meta description is missing or its content is <= 40 chars');
  }],
  ['canonical link', () => {
    if (!/<link\s+rel="canonical"\s+href="https:\/\/changsyuanwu\.github\.io\/"/.test(read('index.html'))) throw new Error('canonical link not found');
  }],
  ['og:title, og:description, og:image present', () => {
    const html = read('index.html');
    for (const prop of ['og:title', 'og:description', 'og:image']) {
      if (!new RegExp(`<meta\\s+property="${prop}"\\s+content="[^"]+"`).test(html)) {
        throw new Error(`<meta property="${prop}"> not found`);
      }
    }
    const img = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/);
    if (!img[1].startsWith('https://changsyuanwu.github.io/')) throw new Error('og:image content does not start with https://changsyuanwu.github.io/');
  }],
  ['twitter:card summary_large_image', () => {
    if (!/<meta\s+name="twitter:card"\s+content="summary_large_image"/.test(read('index.html'))) throw new Error('twitter:card summary_large_image not found');
  }],
  ['stylesheet linked: css/styles.css', () => {
    if (!/<link\s+rel="stylesheet"\s+href="css\/styles\.css"/.test(read('index.html'))) throw new Error('link rel="stylesheet" href="css/styles.css" not found');
  }],
  ['landmarks present in order: header, nav, main, footer', () => {
    const html = read('index.html');
    const order = ['<header', '<nav', '<main', '<footer'];
    let pos = -1;
    for (const tag of order) {
      const i = html.indexOf(tag, pos + 1);
      if (i === -1) throw new Error(`landmark ${tag}> not found`);
      pos = i;
    }
  }],
  ['sections with ids: about, projects, experience, education, skills, contact', () => {
    const html = read('index.html');
    for (const id of ['about', 'projects', 'experience', 'education', 'skills', 'contact']) {
      if (!new RegExp(`<section\\b[^>]*\\bid="${id}"`).test(html)) throw new Error(`<section id="${id}"> not found`);
    }
  }],
];

let failed = false;
for (const [name, fn] of CHECKS) {
  try {
    fn();
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.log(`FAIL: ${err.message}`);
    failed = true;
    break;
  }
}
if (failed) process.exit(1);
console.log('ALL CHECKS PASSED');
