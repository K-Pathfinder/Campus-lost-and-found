import { api } from './api.js';
import { renderNav, requireLogin, esc, fmtDate, showMsg } from './ui.js';

renderNav();
if (requireLogin()) init();

function init() {
  const msg = document.getElementById('msg');
  const $ = (id) => document.getElementById(id);
  const empty = (cols, t) => `<tr><td colspan="${cols}">${t}</td></tr>`;

  async function load() {
    try {
      const [items, received, mine] = await Promise.all([
        api('/items/mine'), api('/claims/received'), api('/claims/mine')
      ]);

      $('myItems').innerHTML = items.length ? items.map((i) => `
        <tr>
          <td><a href="item.html?id=${esc(i._id)}">${esc(i.title)}</a></td>
          <td><span class="badge ${esc(i.type)}">${esc(i.type)}</span></td>
          <td><span class="badge ${esc(i.status)}">${esc(i.status)}</span></td>
          <td>${fmtDate(i.date)}</td>
          <td class="actions">
            <button class="btn small secondary" data-act="edit" data-id="${esc(i._id)}" data-title="${esc(i.title)}" data-desc="${esc(i.description)}">Edit</button>
            ${i.status !== 'returned' ? `<button class="btn small success" data-act="returned" data-id="${esc(i._id)}">Mark returned</button>` : ''}
            <button class="btn small danger" data-act="delete" data-id="${esc(i._id)}">Delete</button>
          </td>
        </tr>`).join('') : empty(5, 'You have not reported any items yet.');

      $('received').innerHTML = received.length ? received.map((c) => `
        <tr>
          <td>${esc(c.item ? c.item.title : 'Deleted item')}</td>
          <td>${esc(c.claimant.name)}<br><span class="meta">${esc(c.claimant.email)}</span></td>
          <td>${esc(c.message)}</td>
          <td><span class="badge ${esc(c.status)}">${esc(c.status)}</span></td>
          <td class="actions">${c.status === 'pending' ? `
            <button class="btn small success" data-act="approve" data-id="${esc(c._id)}">Approve</button>
            <button class="btn small danger" data-act="reject" data-id="${esc(c._id)}">Reject</button>` : '—'}</td>
        </tr>`).join('') : empty(5, 'No claims received.');

      $('myClaims').innerHTML = mine.length ? mine.map((c) => `
        <tr>
          <td>${c.item ? `<a href="item.html?id=${esc(c.item._id)}">${esc(c.item.title)}</a>` : 'Deleted item'}</td>
          <td>${esc(c.message)}</td>
          <td><span class="badge ${esc(c.status)}">${esc(c.status)}</span></td>
          <td>${fmtDate(c.createdAt)}</td>
        </tr>`).join('') : empty(4, 'You have not submitted any claims.');
    } catch (e) { showMsg(msg, e.message); }
  }

  document.body.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    const { act, id } = b.dataset;
    try {
      if (act === 'delete') {
        if (!confirm('Delete this item and its claims?')) return;
        await api('/items/' + id, { method: 'DELETE' });
      } else if (act === 'returned') {
        await api('/items/' + id, { method: 'PUT', body: { status: 'returned' } });
      } else if (act === 'edit') {
        const title = prompt('Item name:', b.dataset.title);
        if (title === null) return;
        const description = prompt('Description:', b.dataset.desc);
        if (description === null) return;
        if (!title.trim() || !description.trim()) return showMsg(msg, 'Fields cannot be empty');
        await api('/items/' + id, { method: 'PUT', body: { title: title.trim(), description: description.trim() } });
      } else if (act === 'approve' || act === 'reject') {
        await api('/claims/' + id, { method: 'PUT', body: { status: act === 'approve' ? 'approved' : 'rejected' } });
      }
      msg.hidden = true;
      load();
    } catch (err) { showMsg(msg, err.message); }
  });

  load();
}
