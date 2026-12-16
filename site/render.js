// Turns rules.md into the page. Shared by index.html and edit.html.
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// "name: value" lines -> [[name, value], ...]
const pairs = t => t.split('\n').filter(l => l.trim()).map(l => { const i = l.indexOf(':'); return i < 0 ? [l.trim(), ''] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });

function map(rows) {
  // every NxN in the first column is one square, so the finale row adds its last size in red
  const sizes = rows.map(([name, v]) => [name, [...v.split(',')[0].matchAll(/(\d+)x\d+/g)].map(m => +m[1])]).filter(r => r[1].length);
  if (!sizes.length) return '';
  const max = Math.max(...sizes.flatMap(r => r[1])), mid = max / 2, u = max / 2048;
  const square = (n, cls = '') => `<rect${cls} x="${mid - n / 2}" y="${mid - n / 2}" width="${n}" height="${n}"/>`;
  return `<svg class="map" style="--u:${u}" viewBox="${-4 * u} ${-4 * u} ${max + 8 * u} ${max + 8 * u}" role="img" aria-label="Overworld border drawn to scale">` + sizes.map(([name, s]) => {
    if (s.length > 1) { const n = s.at(-1); return square(n, ' class="last"') + `<text class="end" x="${mid}" y="${mid + n / 2 + 108 * u}">${esc(name)}</text>`; }
    return square(s[0]) + `<text x="${mid - s[0] / 2 + 40 * u}" y="${mid - s[0] / 2 + 104 * u}">${esc(name)}</text>`;
  }).join('') + '</svg>';
}

const blocks = {
  facts: t => `<dl class="facts">${pairs(t).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`,
  days: t => `<ul class="week">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<li${t.toLowerCase().includes(d.toLowerCase()) ? '' : ' class="off"'}>${d}</li>`).join('')}</ul>`,
  nametags: t => `<table><tbody>${pairs(t).map(([c, v]) => `<tr><td><span class="tag ${esc(c.toLowerCase())}">${esc((v.match(/\d+(?!.*\d)/) || [''])[0])} Player</span></td><td>${esc(v)}</td></tr>`).join('')}</tbody></table>`,
  items: t => `<ul class="items">${pairs(t).map(([f, v]) => `<li><img src="items/${esc(f)}.png" alt="" width="48" height="48">${esc(v)}</li>`).join('')}</ul>`,
  border: t => { const r = pairs(t); return map(r) + `<table class="sizes"><thead><tr><td></td><th scope="col">Overworld</th><th scope="col">Nether</th><th scope="col">End</th></tr></thead><tbody>${r.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th>${v.split(',').map(c => `<td>${esc(c.trim())}</td>`).join('')}</tr>`).join('')}</tbody></table>`; },
};
// Markdown can carry HTML and javascript: links. Show the HTML as text and drop any link that isn't a normal one,
// so nothing written in rules.md can run code on a visitor's phone.
const safe = u => /^(https?:|mailto:|#|\/(?!\/))/i.test(u) || /^[\w.-]+(\/[\w.-]+)*$/.test(u);
marked.use({ renderer: {
  html: ({ text }) => esc(text),
  link({ href, tokens }) { const t = this.parser.parseInline(tokens); return safe(href) ? `<a href="${esc(href)}" rel="noopener noreferrer">${t}</a>` : t; },
  image: ({ href, text }) => safe(href) ? `<img src="${esc(href)}" alt="${esc(text)}">` : esc(text),
  code: ({ text, lang }) => Object.hasOwn(blocks, lang) ? blocks[lang](text) : false,
  heading({ tokens, depth, text }) { return `<h${depth} id="${text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}">${this.parser.parseInline(tokens)}</h${depth}>`; },
} });

const show = text => { document.getElementById('rules').innerHTML = marked.parse(text); };
