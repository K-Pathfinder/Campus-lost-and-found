import { api, getUser } from './api.js';
import { renderNav, esc, fmtDate, showMsg } from './ui.js';

renderNav();
const id = new URLSearchParams(location.search).get('id');
const content = document.getElementById('content');
const msg = document.getElementById('msg');

async function load() {
  try {
    const i = await api('/items/' + encodeURIComponent(id));
    const user = getUser();
    const isOwner = user && i.postedBy && user.id === i.postedBy._id;
    const img = i.imageUrl ? `<img src="${esc(i.imageUrl)}" alt="${esc(i.title)}">`
      : `<div class="noimg">${i.type === 'lost' ? '🔍' : '📦'}</div>`;

    let claimBox = '';
    if (i.status !== 'open') claimBox = `<p class="msg ok">This item is ${esc(i.status)}.</p>`;
    else if (!user) claimBox = `<p><a href="login.html">Login</a> to submit a claim.</p>`;
    else if (isOwner) claimBox = `<p class="meta">This is your listing. Manage it from your dashboard.</p>`;
    else claimBox = `
      <form id="claimForm" class="panel">
        <h3>Claim this item</h3>
        <div class="field"><label for="message">Describe proof of ownership / how you know it is yours</label>
          <textarea id="message" required></textarea></div>
        <button class="btn" type="submit">Submit claim</button>
      </form>`;

    content.innerHTML = `
      <div class="detail">
        <div>${img}</div>
        <div>
          <span class="badge ${esc(i.type)}">${esc(i.type)}</span>
          <span class="badge ${esc(i.status)}">${esc(i.status)}</span>
          <h1>${esc(i.title)}</h1>
          <p>${esc(i.description)}</p>
          <p class="meta">Category: ${esc(i.category)}</p>
          <p class="meta">📍 ${esc(i.location)} &nbsp; 📅 ${fmtDate(i.date)}</p>
          <p class="meta">Posted by ${esc(i.postedBy ? i.postedBy.name : 'Unknown')}</p>
          ${claimBox}
        </div>
      </div>`;

    const cf = document.getElementById('claimForm');
    if (cf) cf.addEventListener('submit', async (e) => {
      e.preventDefault();
      const message = cf.message.value.trim();
      if (message.length < 5) return showMsg(msg, 'Please give a more detailed message');
      try {
        await api('/claims', { method: 'POST', body: { itemId: id, message } });
        showMsg(msg, 'Claim submitted! Track it from your dashboard.', 'ok');
        cf.remove();
      } catch (err) { showMsg(msg, err.message); }
    });
  } catch (err) {
    content.innerHTML = '';
    showMsg(msg, err.message);
  }
}
load();
