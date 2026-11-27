// Shared UI helpers: navbar, guards, escaping, item card
import { getUser, clearSession } from './api.js';

// Escape user text before inserting into HTML (prevents XSS)
export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

export function renderNav() {
  const user = getUser();
  const nav = document.getElementById('nav');
  if (!nav) return;
  nav.innerHTML = `
    <div class="nav">
      <a class="brand" href="index.html">🎒 Campus Lost &amp; Found</a>
      <button class="menu-btn" id="menuBtn" aria-label="Menu">☰</button>
      <div class="nav-links" id="navLinks">
        <a href="index.html">Home</a>
        ${user ? `
          <a href="report.html">Report Item</a>
          <a href="dashboard.html">Dashboard</a>
          ${user.role === 'admin' ? '<a href="admin.html">Admin</a>' : ''}
          <span>Hi, ${esc(user.name)}</span>
          <button id="logoutBtn">Logout</button>`
        : `<a href="login.html">Login</a><a href="register.html">Register</a>`}
      </div>
    </div>`;
  document.getElementById('menuBtn').addEventListener('click', () =>
    document.getElementById('navLinks').classList.toggle('open'));
  const out = document.getElementById('logoutBtn');
  if (out) out.addEventListener('click', () => { clearSession(); location.href = 'index.html'; });
}

// Protected pages: redirect if not logged in / not admin
export function requireLogin() {
  if (!getUser()) { location.href = 'login.html'; return false; }
  return true;
}
export function requireAdmin() {
  const u = getUser();
  if (!u || u.role !== 'admin') { location.href = 'index.html'; return false; }
  return true;
}

export function showMsg(el, text, type = 'error') {
  el.className = 'msg ' + type;
  el.textContent = text;
  el.hidden = false;
}

export function itemCard(i) {
  const thumb = i.imageUrl ? `<img src="${esc(i.imageUrl)}" alt="${esc(i.title)}">` : (i.type === 'lost' ? '🔍' : '📦');
  return `
    <a class="card" href="item.html?id=${esc(i._id)}">
      <div class="thumb">${thumb}</div>
      <div class="body">
        <span class="badge ${esc(i.type)}">${esc(i.type)}</span>
        <span class="badge ${esc(i.status)}">${esc(i.status)}</span>
        <h3>${esc(i.title)}</h3>
        <div class="meta">${esc(i.category)} • 📍 ${esc(i.location)}</div>
        <div class="meta">📅 ${fmtDate(i.date)}</div>
      </div>
    </a>`;
}
