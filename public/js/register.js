import { api, saveSession } from './api.js';
import { renderNav, showMsg } from './ui.js';

renderNav();
const form = document.getElementById('form');
const msg = document.getElementById('msg');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const password = form.password.value;
  if (!name || !email || !password) return showMsg(msg, 'All fields are required');
  if (!/^\S+@\S+\.\S+$/.test(email)) return showMsg(msg, 'Enter a valid email');
  if (password.length < 6) return showMsg(msg, 'Password must be at least 6 characters');
  try {
    const data = await api('/auth/register', { method: 'POST', body: { name, email, password } });
    saveSession(data);
    location.href = 'dashboard.html';
  } catch (err) {
    showMsg(msg, err.message);
  }
});
