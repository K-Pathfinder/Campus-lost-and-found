import { api, CATEGORIES } from './api.js';
import { renderNav, requireLogin, showMsg, esc } from './ui.js';

renderNav();
if (requireLogin()) {
  const form = document.getElementById('form');
  const msg = document.getElementById('msg');
  form.category.innerHTML = CATEGORIES.map((c) => `<option>${esc(c)}</option>`).join('');
  form.date.max = new Date().toISOString().split('T')[0];
  form.date.value = form.date.max;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = (id) => form[id].value.trim();
    if (!v('title') || !v('description') || !v('location') || !v('date'))
      return showMsg(msg, 'Please fill in all required fields');
    if (new Date(v('date')) > new Date()) return showMsg(msg, 'Date cannot be in the future');
    const file = form.image.files[0];
    if (file && file.size > 2 * 1024 * 1024) return showMsg(msg, 'Image must be under 2MB');

    const fd = new FormData();
    ['type', 'category', 'title', 'description', 'location', 'date'].forEach((k) => fd.append(k, v(k)));
    if (file) fd.append('image', file);
    try {
      await api('/items', { method: 'POST', body: fd });
      showMsg(msg, 'Report submitted! Redirecting…', 'ok');
      setTimeout(() => (location.href = 'dashboard.html'), 900);
    } catch (err) {
      showMsg(msg, err.message);
    }
  });
}
