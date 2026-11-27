import { api, CATEGORIES } from './api.js';
import { renderNav, esc, itemCard } from './ui.js';

renderNav();
const form = document.getElementById('filters');
const grid = document.getElementById('grid');
const count = document.getElementById('count');

CATEGORIES.forEach((c) => form.category.insertAdjacentHTML('beforeend', `<option>${esc(c)}</option>`));

async function load() {
  const params = new URLSearchParams();
  for (const [k, v] of new FormData(form)) if (v.trim()) params.append(k, v.trim());
  grid.innerHTML = '<p>Loading…</p>';
  try {
    const items = await api('/items?' + params.toString());
    count.textContent = `${items.length} item(s) found`;
    grid.innerHTML = items.length ? items.map(itemCard).join('') : '<p>No items match your search.</p>';
  } catch (e) {
    grid.innerHTML = `<p class="msg error">${esc(e.message)}</p>`;
  }
}

form.addEventListener('submit', (e) => { e.preventDefault(); load(); });
form.addEventListener('change', load);
document.getElementById('reset').addEventListener('click', () => { form.reset(); load(); });
load();
