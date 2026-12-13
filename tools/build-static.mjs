#!/usr/bin/env node
/* Build the static <noscript> content of index.html (en) and it/index.html (it)
   from the single sources of truth: T in terminal.js, ORDER/UI in plain.js.
   Usage: node tools/build-static.mjs [--check]
   Node built-ins only. Idempotent: the block between the markers is replaced. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const START = '<!-- static:start -->';
const END = '<!-- static:end -->';
const TARGETS = { en: 'index.html', it: 'it/index.html' };

/* Return the source text of the object literal that starts at the first "{"
   after `const NAME =`, found by brace matching that skips strings, template
   literals (including nested ${...}), comments and regex-free code. */
function extractLiteral(src, name) {
  const m = new RegExp(`const\\s+${name}\\s*=\\s*\\{`).exec(src);
  if (!m) throw new Error(`const ${name} = { not found`);
  const open = m.index + m[0].length - 1;
  let i = open;
  const skipString = q => { for (i++; i < src.length; i++) { if (src[i] === '\\') i++; else if (src[i] === q) return; } throw new Error('unterminated string'); };
  const skipTemplate = () => {
    for (i++; i < src.length; i++) {
      const c = src[i];
      if (c === '\\') i++;
      else if (c === '`') return;
      else if (c === '$' && src[i + 1] === '{') { i += 2; skipCode('}'); }
    }
    throw new Error('unterminated template');
  };
  /* scan code until the matching "}" of depth 0 (used for ${...} and the literal) */
  function skipCode() {
    let depth = 0;
    for (; i < src.length; i++) {
      const c = src[i], n = src[i + 1];
      if (c === '"' || c === "'") skipString(c);
      else if (c === '`') skipTemplate();
      else if (c === '/' && n === '/') { while (i < src.length && src[i] !== '\n') i++; }
      else if (c === '/' && n === '*') { i = src.indexOf('*/', i + 2) + 1; if (i === 0) throw new Error('unterminated comment'); }
      else if (c === '{') depth++;
      else if (c === '}') { if (depth === 0) return; depth--; }
    }
    throw new Error('unbalanced braces');
  }
  i = open + 1;
  skipCode();
  return src.slice(open, i + 1);
}

function evalLiteral(src, name, sandbox = {}) {
  const lit = extractLiteral(src, name);
  /* stub identifiers referenced at definition time (arrow bodies are not run) */
  const ctx = vm.createContext({ escape: s => String(s), ...sandbox });
  return vm.runInContext(`(${lit})`, ctx, { filename: name });
}

const terminalSrc = readFileSync(join(ROOT, 'terminal.js'), 'utf8');
const plainSrc = readFileSync(join(ROOT, 'plain.js'), 'utf8');

const T = evalLiteral(terminalSrc, 'T');
const UI = evalLiteral(plainSrc, 'UI');
const orderMatch = /const\s+ORDER\s*=\s*(\[[^\]]*\])/.exec(plainSrc);
if (!orderMatch) throw new Error('const ORDER = [...] not found in plain.js');
const ORDER = vm.runInContext(orderMatch[1], vm.createContext({}));

function block(lang) {
  const ui = UI[lang], texts = T[lang];
  const parts = [`<h1>${ui.h1.replace(/&/g, '&amp;')}</h1>`];
  for (const key of ORDER) {
    if (typeof texts[key] !== 'string') continue;
    parts.push(`<section id="static-${key}" style="margin:0 0 24px"><h2>${ui.h[key]}</h2><div class="line block" style="white-space:pre-wrap;overflow-wrap:anywhere">${texts[key]}</div></section>`);
  }
  /* no id="plain": plain.css/plain.js own that id (plain.css is scoped to #plain), so a
     duplicate inside <noscript> would be picked up by tools that parse it as markup.
     Minimal inline styles keep the text readable on the dark page instead. */
  return `<div class="plain static" style="padding:24px;font-family:monospace;color:#c4d2d8;background:#071119">\n${parts.join('\n')}\n</div>`;
}

function render(lang, html) {
  const s = html.indexOf(START), e = html.indexOf(END);
  if (s < 0 || e < s) throw new Error(`markers missing in ${TARGETS[lang]}`);
  return html.slice(0, s + START.length) + '\n' + block(lang) + '\n' + html.slice(e);
}

const check = process.argv.includes('--check');
let stale = 0;
for (const [lang, file] of Object.entries(TARGETS)) {
  const path = join(ROOT, file);
  const cur = readFileSync(path, 'utf8');
  const next = render(lang, cur);
  if (next === cur) continue;
  stale++;
  if (check) console.error(`${file}: out of date — run node tools/build-static.mjs`);
  else { writeFileSync(path, next); console.log(`updated ${file}`); }
}
if (!check && !stale) console.log('up to date');
process.exit(check && stale ? 1 : 0);
