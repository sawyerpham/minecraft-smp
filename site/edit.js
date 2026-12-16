// Previews rules.md as you type. It can't save: saving is a commit on GitHub, which needs access to the repo.
const box = document.querySelector('textarea'), button = document.querySelector('button'), note = document.querySelector('.bar span');
let saved = '';
fetch('rules.md', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
  .then(t => { box.value = saved = t; show(t); box.disabled = false; }, () => { note.textContent = "rules.md didn't load. Refresh to try again."; });
box.addEventListener('input', () => show(box.value));
button.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(box.value); } catch { note.textContent = "Couldn't copy. Select the text and copy it yourself."; return; }
  window.open('https://github.com/sawyerpham/minecraft-smp/edit/main/site/rules.md', '_blank', 'noopener');
});
addEventListener('beforeunload', e => { if (box.value !== saved) e.preventDefault(); });
