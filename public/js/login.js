import { api, saveSession, getUser } from './api.js';
import { renderNav, showMsg } from './ui.js';

renderNav();
if (getUser()) location.href = 'index.html';
const form = document.getElementById('form');
const msg = document.getElementById('msg');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = form.email.value.trim();
  const password = form.password.value;
  if (!email || !password) return showMsg(msg, 'Email and password are required');
  try {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } });
    saveSession(data);
    location.href = data.user.role === 'admin' ? 'admin.html' : 'dashboard.html';
  } catch (err) {
    showMsg(msg, err.message);
  }
});
