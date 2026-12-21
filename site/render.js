// Turns rules.md into the page. Shared by index.html and edit.html.
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// "name: value" lines -> [[name, value], ...]
const pairs = t => t.split('\n').filter(l => l.trim()).map(l => { const i = l.indexOf(':'); return i < 0 ? [l.trim(), ''] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });

const blocks = {
  // A line without a colon is a note under the three tags before it
  nametags: t => `<ul class="tags">${pairs(t).flatMap(([c, v]) => !v ? `<li class="note">${esc(c)}</li>` : (v.match(/\d+/g) || []).map(n => `<li class="tag ${esc(c.toLowerCase())}">${n} Steve</li>`)).join('')}</ul>`,
  items: t => `<ul class="items">${pairs(t).map(([f, v]) => `<li><img src="items/${esc(f)}.png" alt="" width="48" height="48">${esc(v)}</li>`).join('')}</ul>`,
  border: t => { const r = pairs(t); return `<table class="sizes"><thead><tr><td></td><th scope="col">Overworld</th><th scope="col">Nether</th><th scope="col">End</th></tr></thead><tbody>${r.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th>${v.split(',').map(c => `<td>${esc(c.trim())}</td>`).join('')}</tr>`).join('')}</tbody></table>`; },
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

/** Two blank cells mark an unassigned player. A blank team alone continues the group. */
function groupTeams(table) {
  if (!table?.tBodies.length) return;
  let label = '';
  for (const row of table.tBodies[0].rows) {
    const cell = row.cells[row.cells.length - 1];
    if (cell.textContent.trim()) {
      label = cell.textContent.trim();
    } else if (!row.cells[1].textContent.trim()) {
      label = '';
    } else if (label) {
      row.classList.add('teammate');
      cell.textContent = label;
    }
  }
}

/** Render the rules and roster in the live page and editor preview. */
const show = text => {
  const rules = document.getElementById('rules');
  rules.innerHTML = marked.parse(text);
  groupTeams(rules.querySelector('#confirmed-teams + table'));
};
