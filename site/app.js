// Loads rules.md, then checks it every 15 seconds so open pages update by themselves.
let last;
async function load() {
  try {
    const r = await fetch('rules.md', { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    const t = await r.text();
    if (t === last) return;
    const first = last === undefined;
    show(t);
    last = t;
    if (first && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } catch { if (last === undefined) document.getElementById('rules').textContent = "The rules didn't load. Trying again in a few seconds."; }
}
load();
setInterval(() => document.hidden || load(), 15000);
document.addEventListener('visibilitychange', () => document.hidden || load());
