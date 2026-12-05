// Validate every math expression in an HTML file with local KaTeX.
// Usage: node check_katex.js <file.html>
const fs = require('fs');
const path = require('path');
const katex = require(path.join(process.cwd(), 'katex', 'katex.min.js'));

const file = process.argv[2];
let html = fs.readFileSync(file, 'utf8');
// Decode entities that may occur inside TeX.
html = html.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
// Remove ignored regions.
html = html.replace(/<script[\s\S]*?<\/script>/gi, ' ')
           .replace(/<style[\s\S]*?<\/style>/gi, ' ')
           .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
           .replace(/<code[\s\S]*?<\/code>/gi, ' ')
           .replace(/<!--[\s\S]*?-->/g, ' ');

const macros = {
  '\\bx': '\\mathbf{x}', '\\bp': '\\mathbf{p}', '\\bv': '\\mathbf{v}',
  '\\bR': '\\mathbf{R}', '\\bg': '\\mathbf{b}_g', '\\ba': '\\mathbf{b}_a',
  '\\bw': '\\boldsymbol{\\omega}', '\\Exp': '\\operatorname{Exp}',
  '\\Log': '\\operatorname{Log}', '\\dd': '\\mathrm{d}'
};

function take(re, text, displayMode, out) {
  let m;
  const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
  while ((m = g.exec(text)) !== null) out.push({ tex: m[1], display: displayMode, idx: m.index });
}

let items = [];
take(/\$\$([\s\S]+?)\$\$/g, html, true, items);
html = html.replace(/\$\$[\s\S]+?\$\$/g, ' ');
take(/\\\[([\s\S]+?)\\\]/g, html, true, items);
html = html.replace(/\\\[[\s\S]+?\\\]/g, ' ');
take(/\\\(([\s\S]+?)\\\)/g, html, false, items);
html = html.replace(/\\\([\s\S]+?\\\)/g, ' ');
take(/\$([^$\n]+?)\$/g, html, false, items);

let errors = 0;
for (const it of items) {
  try {
    katex.renderToString(it.tex, {displayMode: it.display, throwOnError: true, strict: 'ignore', macros});
  } catch (e) {
    errors++;
    const ctx = it.tex.replace(/\s+/g, ' ').slice(0, 180);
    console.log(`ERROR [${it.display ? 'display' : 'inline'}] ${e.message.split('\n')[0]}`);
    console.log('  TeX: ' + ctx);
  }
}
console.log(`checked ${items.length} expressions, ${errors} errors`);
process.exit(errors ? 1 : 0);
