// Zero-dependency test harness. Run from repo root: node tests/validate.mjs
// Prints PASS lines and exits 0, or prints FAIL: <message> and exits 1 on the
// first failing check. Later tasks append assertion groups to CHECKS below.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(root, rel), 'utf8');

// index.html is read once per run; empty string keeps the "missing file" check
// reporting FAIL rather than crashing on ENOENT.
const html = existsSync(join(root, 'index.html')) ? read('index.html') : '';
const styles = read('css/styles.css'); // kept for CSS assertions appended by later tasks

function getHero() {
  const m = html.match(/<section\b[^>]*\bid="hero"[^>]*>([\s\S]*?)<\/section>/);
  if (!m) throw new Error('<section id="hero"> not found');
  return m[1];
}

function getSection(id) {
  const m = html.match(new RegExp(`<section\\b[^>]*\\bid="${id}"[^>]*>([\\s\\S]*?)<\\/section>`));
  if (!m) throw new Error(`<section id="${id}"> not found`);
  return m[1];
}

const CHECKS = [
  // --- Group: document shell ---
  ['index.html exists and starts with <!DOCTYPE html>', () => {
    if (!existsSync(join(root, 'index.html'))) throw new Error('index.html is missing');
    if (!html.startsWith('<!DOCTYPE html>')) throw new Error('index.html does not start with <!DOCTYPE html>');
  }],
  ['<html lang="en">', () => {
    if (!/<html\b[^>]*\blang="en"/.test(html)) throw new Error('<html lang="en"> not found');
  }],
  ['viewport meta present', () => {
    if (!/<meta\s+name="viewport"\s+content="[^"]+"/.test(html)) throw new Error('viewport meta not found');
  }],
  ['<title> non-empty and contains "Chang Wu"', () => {
    const m = html.match(/<title>([^<]*)<\/title>/);
    if (!m || !m[1].includes('Chang Wu')) throw new Error('<title> is missing, empty, or lacks "Chang Wu"');
  }],
  ['meta description content length > 40 chars', () => {
    const m = html.match(/<meta\s+name="description"\s+content="([^"]*)"/);
    if (!m || m[1].length <= 40) throw new Error('meta description is missing or its content is <= 40 chars');
  }],
  ['canonical link', () => {
    if (!/<link\s+rel="canonical"\s+href="https:\/\/changsyuanwu\.github\.io\/"/.test(html)) throw new Error('canonical link not found');
  }],
  ['og:title, og:description, og:image present', () => {
    for (const prop of ['og:title', 'og:description', 'og:image']) {
      if (!new RegExp(`<meta\\s+property="${prop}"\\s+content="[^"]+"`).test(html)) {
        throw new Error(`<meta property="${prop}"> not found`);
      }
    }
    const img = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/);
    if (!img[1].startsWith('https://changsyuanwu.github.io/')) throw new Error('og:image content does not start with https://changsyuanwu.github.io/');
  }],
  ['twitter:card summary_large_image', () => {
    if (!/<meta\s+name="twitter:card"\s+content="summary_large_image"/.test(html)) throw new Error('twitter:card summary_large_image not found');
  }],
  ['stylesheet linked: css/styles.css', () => {
    if (!/<link\s+rel="stylesheet"\s+href="css\/styles\.css"/.test(html)) throw new Error('link rel="stylesheet" href="css/styles.css" not found');
  }],
  ['landmarks present in order: header, nav, main, footer', () => {
    const order = ['<header', '<nav', '<main', '<footer'];
    let pos = -1;
    for (const tag of order) {
      const i = html.indexOf(tag, pos + 1);
      if (i === -1) throw new Error(`landmark ${tag}> not found`);
      pos = i;
    }
  }],
  ['sections with ids: about, projects, experience, education, skills, contact', () => {
    for (const id of ['about', 'projects', 'experience', 'education', 'skills', 'contact']) {
      if (!new RegExp(`<section\\b[^>]*\\bid="${id}"`).test(html)) throw new Error(`<section id="${id}"> not found`);
    }
  }],

  // --- Group: nav + hero ---
  ['nav contains links to #about, #projects, #experience, #skills, #contact', () => {
    const m = html.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/);
    if (!m) throw new Error('<nav> element not found');
    for (const href of ['#about', '#projects', '#experience', '#skills', '#contact']) {
      if (!m[1].includes(`href="${href}"`)) throw new Error(`nav link href="${href}" not found`);
    }
  }],
  ['theme-toggle button exists', () => {
    if (!/<[^>]+\bid="theme-toggle"/.test(html)) throw new Error('element with id="theme-toggle" not found');
  }],
  ['exactly one <h1>, containing "Chang Wu"', () => {
    const h1s = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g) || [];
    if (h1s.length !== 1) throw new Error(`expected exactly 1 <h1>, found ${h1s.length}`);
    if (!h1s[0].includes('Chang Wu')) throw new Error('<h1> does not contain "Chang Wu"');
  }],
  ['hero contains "Software Engineer" and "Full-stack"', () => {
    const hero = getHero();
    for (const s of ['Software Engineer', 'Full-stack']) {
      if (!hero.includes(s)) throw new Error(`hero does not contain "${s}"`);
    }
  }],
  ['hero links to GitHub and LinkedIn profiles', () => {
    const hero = getHero();
    for (const href of ['https://github.com/changsyuanwu', 'https://www.linkedin.com/in/changsyuanwu']) {
      if (!hero.includes(`href="${href}"`)) throw new Error(`hero link href="${href}" not found`);
    }
  }],
  // Resume omitted per mid-task controller decision; this inverted guard fails
  // if a resume PDF reference reappears in the site sources. The needle is
  // assembled from pieces so this harness file itself never contains the
  // contiguous literal (it scans itself).
  ['no resume PDF reference in index.html, css/styles.css, or this harness', () => {
    const resumeNeedle = 'chang-wu-resume' + '.pdf';
    for (const file of ['index.html', 'css/styles.css', 'tests/validate.mjs']) {
      if (read(file).includes(resumeNeedle)) {
        throw new Error(`resume PDF reference found in ${file}`);
      }
    }
  }],

  // --- Group: about (Task 4) ---
  ['about section contains an <h2> with text "About"', () => {
    const about = getSection('about');
    if (!/<h2\b[^>]*>\s*About\s*<\/h2>/.test(about)) {
      throw new Error('about section does not contain an <h2> with text "About"');
    }
  }],
  ['about contains the exact string "pretty good at learning from Google"', () => {
    const about = getSection('about');
    if (!about.includes('pretty good at learning from Google')) {
      throw new Error('about section is missing the exact string "pretty good at learning from Google"');
    }
  }],
  ['about contains portrait img with correct src and alt', () => {
    const about = getSection('about');
    const tags = about.match(/<img\b[^>]*>/g) || [];
    const portrait = tags.find((tag) => tag.includes('src="assets/img/portrait.jpg"'));
    if (!portrait) throw new Error('<img src="assets/img/portrait.jpg"> not found in about section');
    if (!portrait.includes('alt="Portrait of Chang Wu, software engineer"')) {
      throw new Error('portrait img alt is not "Portrait of Chang Wu, software engineer"');
    }
  }],
  ['about mentions "University of Waterloo" and "Computer Science"', () => {
    const about = getSection('about');
    for (const s of ['University of Waterloo', 'Computer Science']) {
      if (!about.includes(s)) throw new Error(`about section does not contain "${s}"`);
    }
  }],

  // --- Group: projects (Task 5) ---
  ['project "LoLGuessr" card links to live app and repo', () => {
    const projects = getSection('projects');
    if (!projects.includes('>LoLGuessr</a>')) throw new Error('LoLGuessr title link not found');
    for (const href of ['https://lolguessr.onrender.com', 'https://github.com/changsyuanwu/LoLGuessr']) {
      if (!projects.includes(`href="${href}"`)) throw new Error(`missing href="${href}"`);
    }
  }],
  ['LoLGuessr card shows the "Live" badge', () => {
    const projects = getSection('projects');
    const cards = projects.split('<article').slice(1);
    const card = cards.find((c) => c.includes('>LoLGuessr</a>'));
    if (!card) throw new Error('LoLGuessr card not found');
    if (!/<span class="badge">\s*Live\s*<\/span>/.test(card)) {
      throw new Error('LoLGuessr card does not show a <span class="badge">Live</span>');
    }
  }],
  ['project "ExploreXpert" card links to its repo', () => {
    const projects = getSection('projects');
    if (!projects.includes('>ExploreXpert</a>')) throw new Error('ExploreXpert title link not found');
    if (!projects.includes('href="https://github.com/changsyuanwu/ExploreXpert"')) {
      throw new Error('missing href="https://github.com/changsyuanwu/ExploreXpert"');
    }
  }],
  ['project "ACertainMagicalBot" card links to its repo', () => {
    const projects = getSection('projects');
    if (!projects.includes('>ACertainMagicalBot</a>')) throw new Error('ACertainMagicalBot title link not found');
    if (!projects.includes('href="https://github.com/changsyuanwu/ACertainMagicalBot"')) {
      throw new Error('missing href="https://github.com/changsyuanwu/ACertainMagicalBot"');
    }
  }],
  ['project "LoLStatTracker" card links to its repo', () => {
    const projects = getSection('projects');
    if (!projects.includes('>LoLStatTracker</a>')) throw new Error('LoLStatTracker title link not found');
    if (!projects.includes('href="https://github.com/changsyuanwu/LoLStatTracker"')) {
      throw new Error('missing href="https://github.com/changsyuanwu/LoLStatTracker"');
    }
  }],

  // --- Group: experience + education (Task 6) ---
  ['experience section contains an <h2> with text "Experience"', () => {
    const exp = getSection('experience');
    if (!/<h2\b[^>]*>\s*Experience\s*<\/h2>/.test(exp)) {
      throw new Error('experience section does not contain an <h2> with text "Experience"');
    }
  }],
  ['experience lists the 7 companies in document order', () => {
    const exp = getSection('experience');
    let pos = -1;
    for (const name of ['Squarepoint', 'Properly', 'JamLabs Data Science', 'ArchCyber Technology', 'LLD Technology', 'Zayo Group', 'Digitera.Interactive']) {
      const i = exp.indexOf(name, pos + 1);
      if (i === -1) throw new Error(`company "${name}" not found in experience section (or out of document order)`);
      pos = i;
    }
  }],
  ['experience contains "May 2025" and "Feb 2017"', () => {
    const exp = getSection('experience');
    for (const s of ['May 2025', 'Feb 2017']) {
      if (!exp.includes(s)) throw new Error(`experience section does not contain "${s}"`);
    }
  }],
  ['first three timeline items each carry a ul.timeline-tech with at least 3 li items', () => {
    const exp = getSection('experience');
    const items = exp.split('<li class="timeline-item"').slice(1);
    if (items.length < 7) throw new Error(`expected 7 timeline items, found ${items.length}`);
    items.slice(0, 3).forEach((item, i) => {
      const m = item.match(/<ul class="timeline-tech">([\s\S]*?)<\/ul>/);
      if (!m) throw new Error(`timeline item ${i + 1} has no ul.timeline-tech`);
      const lis = m[1].match(/<li>/g) || [];
      if (lis.length < 3) throw new Error(`timeline item ${i + 1} ul.timeline-tech has ${lis.length} <li>, expected >= 3`);
    });
  }],
  ['every experience timeline item contains a date-range string', () => {
    const exp = getSection('experience');
    const items = exp.split('<li class="timeline-item"').slice(1);
    items.forEach((item, i) => {
      if (!/[A-Z][a-z]{2} \d{4}\s*–\s*(Present|[A-Z][a-z]{2} \d{4})/.test(item)) {
        throw new Error(`timeline item ${i + 1} has no date-range string`);
      }
    });
  }],
  ['education section contains an <h2> with text "Education"', () => {
    const edu = getSection('education');
    if (!/<h2\b[^>]*>\s*Education\s*<\/h2>/.test(edu)) {
      throw new Error('education section does not contain an <h2> with text "Education"');
    }
  }],
  ['education mentions "University of Waterloo" and "Computer Science"', () => {
    const edu = getSection('education');
    for (const s of ['University of Waterloo', 'Computer Science']) {
      if (!edu.includes(s)) throw new Error(`education section does not contain "${s}"`);
    }
  }],

  // --- Group: skills (Task 7) ---
  ['skills section contains an <h2> with text "Skills"', () => {
    const skills = getSection('skills');
    if (!/<h2\b[^>]*>\s*Skills\s*<\/h2>/.test(skills)) {
      throw new Error('skills section does not contain an <h2> with text "Skills"');
    }
  }],
  ['skills contains the four group labels', () => {
    const skills = getSection('skills');
    for (const label of ['Languages', 'Frontend &amp; Backend', 'Cloud &amp; DevOps', 'Tools']) {
      if (!skills.includes(label)) throw new Error(`skills group label "${label}" not found`);
    }
  }],
  ['skills contains all 14 asserted skill strings', () => {
    const skills = getSection('skills');
    for (const s of ['TypeScript', 'Python', 'Kotlin', 'React', 'Node.js', 'FastAPI', 'AWS', 'Terraform', 'Kubernetes', 'GitHub Actions', 'Docker', 'SQL', 'C#', 'GraphQL']) {
      if (!skills.includes(s)) throw new Error(`skills section does not contain "${s}"`);
    }
  }],

  // --- Group: contact + footer (Task 8) ---
  ['contact section contains an <h2> with text "Contact"', () => {
    const contact = getSection('contact');
    if (!/<h2\b[^>]*>\s*Contact\s*<\/h2>/.test(contact)) {
      throw new Error('contact section does not contain an <h2> with text "Contact"');
    }
  }],
  ['contact contains the exact gmail mailto link and no other email href exists', () => {
    const contact = getSection('contact');
    if (!contact.includes('href="mailto:william.wu1219@gmail.com"')) {
      throw new Error('contact section does not contain href="mailto:william.wu1219@gmail.com"');
    }
    // Every href that looks like an email (contains "@", no http(s) scheme —
    // scheme-bearing URLs like the Google Fonts css2 link legitimately contain "@")
    // must be exactly the canonical gmail mailto.
    const hrefs = [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
    for (const h of hrefs) {
      if (h.startsWith('http://') || h.startsWith('https://')) continue;
      if (!h.includes('@')) continue;
      if (h !== 'mailto:william.wu1219@gmail.com') {
        throw new Error(`document contains a non-canonical email href: "${h}"`);
      }
    }
    if (html.includes('c275wu@uwaterloo.ca')) {
      throw new Error('document must not reference c275wu@uwaterloo.ca');
    }
  }],
  ['contact contains GitHub and LinkedIn profile links', () => {
    const contact = getSection('contact');
    for (const href of ['https://github.com/changsyuanwu', 'https://www.linkedin.com/in/changsyuanwu']) {
      if (!contact.includes(`href="${href}"`)) {
        throw new Error(`contact section does not contain a link to ${href}`);
      }
    }
  }],
  ['contact offers resume upon request (plan ruling 2026-12-15)', () => {
    const contact = getSection('contact');
    if (!contact.includes('Resume available upon request')) {
      throw new Error('contact section does not offer "Resume available upon request"');
    }
  }],
  ['footer contains "2026" and "Chang Wu"', () => {
    const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/);
    if (!footer) throw new Error('document has no <footer> element');
    for (const s of ['2026', 'Chang Wu']) {
      if (!footer[1].includes(s)) throw new Error(`footer does not contain "${s}"`);
    }
  }],
  ['footer contains no template leftovers', () => {
    const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/);
    if (!footer) throw new Error('document has no <footer> element');
    for (const s of ['Start Bootstrap', 'yourwebsite']) {
      if (footer[1].includes(s)) throw new Error(`footer contains leftover template text "${s}"`);
    }
  }],

  // --- Group: interactions (Task 9) ---
  ['head contains an inline theme script before the stylesheet link', () => {
    const head = html.match(/<head>([\s\S]*?)<\/head>/);
    if (!head) throw new Error('document has no <head>');
    const headSrc = head[1];
    const scriptIdx = headSrc.search(/<script>(?![^<]*src=)[\s\S]*?localStorage[\s\S]*?data-theme[\s\S]*?<\/script>/);
    if (scriptIdx === -1) {
      throw new Error('head does not contain an inline <script> referencing localStorage and data-theme');
    }
    const cssIdx = headSrc.indexOf('css/styles.css');
    if (cssIdx === -1) throw new Error('head does not link css/styles.css');
    if (scriptIdx > cssIdx) {
      throw new Error('inline theme script must appear BEFORE the css/styles.css link (pre-paint, no FOUC)');
    }
  }],
  ['js/main.js contains the "theme" localStorage key and the reduced-motion matchMedia', () => {
    const js = read('js/main.js');
    if (!js.includes('"theme"')) throw new Error('js/main.js does not reference the "theme" localStorage key');
    if (!js.includes('matchMedia("(prefers-reduced-motion')) {
      throw new Error('js/main.js does not check matchMedia("(prefers-reduced-motion...)")');
    }
  }],
  ['js/main.js uses IntersectionObserver', () => {
    const js = read('js/main.js');
    if (!js.includes('IntersectionObserver')) {
      throw new Error('js/main.js does not use IntersectionObserver');
    }
  }],
  ['styles.css defines scroll-margin-top for anchor targets under the sticky header (ledger ruling, Task 3 addendum)', () => {
    if (!/scroll-margin-top:\s*[1-9]/.test(styles)) {
      throw new Error('css/styles.css does not define a positive scroll-margin-top for anchor targets');
    }
  }],
  ['styles.css defines the reveal and active-nav states', () => {
    if (!/\.reveal\s*\{[^}]*opacity:\s*0/.test(styles)) {
      throw new Error('css/styles.css does not define .reveal with opacity: 0 initial state');
    }
    if (!/\.reveal\.is-visible\s*\{[^}]*opacity:\s*1/.test(styles)) {
      throw new Error('css/styles.css does not define .reveal.is-visible with opacity: 1');
    }
  }],

  // --- Group: a11y / contrast (Task 10) ---
  ['skip-link exists and targets #main', () => {
    const hasLink = /<a\b[^>]*class="skip-link"[^>]*href="#main"[^>]*>/.test(html)
      || /<a\b[^>]*href="#main"[^>]*class="skip-link"[^>]*>/.test(html);
    if (!hasLink) throw new Error('<a class="skip-link" href="#main"> not found');
    if (!/<main\b[^>]*\bid="main"[^>]*>/.test(html)) throw new Error('<main id="main"> target not found');
  }],
  ['every <img> has a meaningful alt', () => {
    const imgCount = (html.match(/<img\b/g) || []).length;
    const alts = [...html.matchAll(/<img\b[^>]*\balt="([^"]*)"[^>]*>/g)].map((m) => m[1]);
    if (alts.length !== imgCount) throw new Error('an <img> is missing its alt attribute');
    for (const alt of alts) {
      if (!alt.trim() || /responsive image/i.test(alt)) {
        throw new Error(`img has a placeholder alt: "${alt}"`);
      }
    }
  }],
  ['exactly one <h1> and heading levels never skip', () => {
    const levels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
    if (levels.filter((l) => l === 1).length !== 1) {
      throw new Error(`document does not contain exactly one <h1> (found ${levels.filter((l) => l === 1).length})`);
    }
    for (let i = 1; i < levels.length; i++) {
      if (levels[i] > levels[i - 1] + 1) {
        throw new Error(`heading level skips in document order: h${levels[i - 1]} → h${levels[i]}`);
      }
    }
  }],
  ['link contrast token and underline are in place', () => {
    const rootBlock = styles.match(/:root\s*\{([\s\S]*?)\}/);
    if (!rootBlock || !/--link:\s*#c2410c/i.test(rootBlock[1])) {
      throw new Error('light :root block does not define --link: #c2410c');
    }
    const aRule = styles.match(/(?:^|\n)\s*a\s*\{([\s\S]*?)\}/);
    if (!aRule || !/text-decoration:\s*underline/.test(aRule[1])) {
      throw new Error('the bare a rule does not set text-decoration: underline');
    }
  }],
  ['no template residue in the document or stylesheet', () => {
    const hay = `${html}\n${styles}`.toLowerCase();
    for (const needle of ['start bootstrap', 'lorem ipsum', 'yourwebsite', '+1 (555)']) {
      if (hay.includes(needle)) throw new Error(`template residue found: "${needle}"`);
    }
  }],
  ['explicit :focus-visible outline for links and buttons', () => {
    if (!/a:focus-visible[\s\S]*?\{[\s\S]*?outline:/.test(styles)) {
      throw new Error('css/styles.css does not define an explicit :focus-visible outline for links/buttons');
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
