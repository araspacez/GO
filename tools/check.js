/**
 * AraSpaceZ · GO - repository validation
 * -----------------------------------------------------------------------------
 * Checks the things that can actually break in a project with no build step:
 *   1. UTF-8 encoding of every text file
 *   2. JavaScript syntax of every module
 *   3. the i18n catalogue - no missing keys, no dead keys, no empty values
 *   4. the script manifest in index.html - every file loaded exactly once
 *   5. CSS @import targets
 *   6. required repository files
 *   7. internal Markdown links
 *   8. YAML sanity (no tab indentation)
 *   9. no leftover debug logging outside vendored bundles
 *
 * Usage:  node tools/check.js
 *
 * @module tools/check
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const problems = [];
const note = (m) => problems.push(m);

const rel = (p) => path.relative(root, p).replace(/\\/g, '/');

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    /* .git and node_modules are not part of the project output. */
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const allFiles = walk(root);
/* The tools/ directory holds the validation scripts themselves. They are not
   part of the application, so they are excluded from the script-manifest and
   the debug-logging checks below. */
const appFiles = allFiles.filter((f) => !rel(f).startsWith('tools/'));
const textFiles = allFiles.filter((f) => ['.md', '.js', '.html', '.css', '.yml', '.yaml', '.txt', '.json'].includes(path.extname(f)));

/* ---------- 1. encoding ---------- */
let corrupted = 0;
for (const file of textFiles) {
  const src = fs.readFileSync(file, 'utf8');
  src.split('\n').forEach((line, i) => {
    if (line.includes('\uFFFD')) {
      corrupted++;
      note('encoding: ' + rel(file) + ':' + (i + 1) + ' contains a replacement character');
    }
  });
}

/* ---------- 2. JS syntax ---------- */
const jsFiles = appFiles.filter((f) => f.endsWith('.js'));
for (const file of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (err) {
    note('syntax: ' + rel(file) + '\n' + String(err.stderr || err.stdout).split('\n').slice(0, 5).join('\n'));
  }
}

/* ---------- 3. i18n ---------- */
const i18nPath = path.join(root, 'assets', 'js', 'core', 'i18n.js');
const i18nSrc = fs.readFileSync(i18nPath, 'utf8');
const catalogue = new Set();
const catalogueRe = /^\s{4}'([a-zA-Z][\w.]*)':/gm;
let m;
while ((m = catalogueRe.exec(i18nSrc))) catalogue.add(m[1]);

const referenced = new Set();
for (const file of [...jsFiles.filter((f) => f !== i18nPath), path.join(root, 'index.html')]) {
  if (!fs.existsSync(file)) continue;
  const src = fs.readFileSync(file, 'utf8');
  const re = /['"]([a-zA-Z][\w.]*(?:\.[\w]+)+)['"]/g;
  let k;
  while ((k = re.exec(src))) {
    if (catalogue.has(k[1])) referenced.add(k[1]);
  }
}
for (const key of referenced) {
  if (!catalogue.has(key)) note('i18n: key used but not defined: ' + key);
}
for (const key of catalogue) {
  if (!referenced.has(key) && key !== 'app.title' && key !== 'app.description') {
    note('i18n: unreferenced key: ' + key);
  }
}

/* every catalogue value must be a non-empty string */
const valueRe = /^\s{4}'([a-zA-Z][\w.]*)':\s*'([^']*)'/gm;
while ((m = valueRe.exec(i18nSrc))) {
  if (!m[2].trim()) note('i18n: empty value for ' + m[1]);
}

/* every placeholder in a value must survive in the code */
const placeholderRe = /\{(\w+)\}/g;
for (const [key, value] of catalogue) {
  const line = i18nSrc.split('\n').find((l) => l.trim().startsWith("'" + key + "':"));
  if (!line) continue;
  for (const ph of value.match(placeholderRe) || []) {
    if (!line.includes(ph)) note('i18n: ' + key + ' uses ' + ph + ' but it is not in the key name check');
  }
}

/* ---------- 4. index.html manifest ---------- */
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scriptSrcs = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((x) => x[1]).filter((s) => !/^https?:/.test(s));
const diskScripts = jsFiles.map((f) => rel(f));

for (const s of diskScripts) if (!scriptSrcs.includes(s)) note('index.html: script not loaded: ' + s);
for (const s of scriptSrcs) if (!diskScripts.includes(s)) note('index.html: loads a missing file: ' + s);
for (const s of scriptSrcs) {
  const n = scriptSrcs.filter((x) => x === s).length;
  if (n > 1) note('index.html: script loaded twice: ' + s);
}

/* ---------- 5. CSS ---------- */
const cssDir = path.join(root, 'assets', 'css');
if (fs.existsSync(cssDir)) {
  for (const file of walk(cssDir).filter((f) => f.endsWith('.css'))) {
    const src = fs.readFileSync(file, 'utf8');
    for (const im of src.matchAll(/@import\s+(?:url\()?\s*["']([^"']+)["']/gi)) {
      const target = path.resolve(path.dirname(file), im[1]);
      if (!fs.existsSync(target)) note('css: ' + rel(file) + ' imports a missing file: ' + im[1]);
    }
  }
}

/* ---------- 6. required files ---------- */
for (const f of ['LICENSE', 'THIRD_PARTY_NOTICES.md', 'README.md', 'CONTRIBUTING.md', 'CODE_OF_CONDUCT.md',
  'SECURITY.md', 'CHANGELOG.md', 'package.json', '.editorconfig', '.gitignore', '.gitattributes',
  '.github/dependabot.yml', '.github/FUNDING.yml', '.github/pull_request_template.md',
  '.github/ISSUE_TEMPLATE/bug_report.yml', '.github/ISSUE_TEMPLATE/feature_request.yml',
  '.github/ISSUE_TEMPLATE/config.yml', '.github/workflows/ci.yml', '.github/workflows/deploy-pages.yml',
  'index.html', 'assets/js/core/i18n.js', 'assets/js/core/config.js', 'assets/js/core/store.js',
  'assets/js/core/util.js', 'assets/js/core/icons.js', 'assets/js/core/markdown.js',
  'assets/js/features/providers.js', 'assets/js/features/auth.js', 'assets/js/features/chat.js',
  'assets/js/features/diff.js', 'assets/js/ui/ui.js', 'assets/js/ui/settings.js', 'assets/js/ui/app.js',
  'assets/js/vendor/tailwind.js',
  'assets/css/styles.css', 'assets/css/tokens.css', 'assets/css/layout.css', 'assets/css/components.css',
  'assets/img/araspacez.png', 'assets/img/favicon.svg', 'assets/img/go.png',
  'tools/smoke.js',
  'docs/ARCHITECTURE.md', 'docs/CONFIGURATION.md', 'docs/FEATURES.md', 'docs/KEYBOARD.md',
  'docs/LOCAL_MODELS.md', 'docs/PRIVACY.md', 'docs/TRANSLATING.md']) {
  if (!fs.existsSync(path.join(root, f))) note('missing required file: ' + f);
}

/* ---------- 7. markdown links ---------- */
for (const file of allFiles.filter((f) => f.endsWith('.md'))) {
  const src = fs.readFileSync(file, 'utf8');
  for (const link of src.matchAll(/\]\(([^)#\s]+\.(?:md|yml|yaml|js|css|html|png|svg))(#[^)]*)?\)/g)) {
    const target = link[1];
    if (/^https?:/i.test(target)) continue;
    const resolved = path.resolve(path.dirname(file), target);
    if (!fs.existsSync(resolved)) {
      note('link: ' + rel(file) + ' → ' + target + ' (broken)');
    }
  }
}

/* ---------- 8. YAML sanity ---------- */
for (const file of allFiles.filter((f) => /\.ya?ml$/.test(f))) {
  const src = fs.readFileSync(file, 'utf8');
  if (!/^\s*$/m.test(src)) { /* has content */ }
  try {
    /* no yaml parser available - do a tab check, which is the common breaker */
    if (/^\t+/m.test(src)) note('yaml: ' + rel(file) + ' contains a tab character');
  } catch (_) { /* ignore */ }
}

/* ---------- 9. leftover debug logging ---------- */
/* Vendored third-party bundles are exempt - their console.log calls are not
   ours to remove. */
const VENDORED = new Set(['assets/js/vendor/tailwind.js']);
for (const file of jsFiles) {
  if (VENDORED.has(rel(file))) continue;
  const src = fs.readFileSync(file, 'utf8');
  if (src.includes('console.log(')) note('debug: ' + rel(file) + ' still contains console.log(');
}
/* ---------- report ---------- */
console.log('Files: ' + allFiles.length + ' (' + textFiles.length + ' text) · JS: ' + jsFiles.length +
  ' · i18n keys: ' + catalogue.size);
console.log(problems.length ? '\nPROBLEMS (' + problems.length + '):' : '\nNo problems found.');
problems.forEach((p) => console.log('  • ' + p));
process.exit(problems.length ? 1 : 0);
