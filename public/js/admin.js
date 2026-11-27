import { api } from './api.js';
import { renderNav, requireAdmin, esc, showMsg } from './ui.js';

renderNav();
if (requireAdmin()) init();

function init() {
  const msg = document.getElementById('msg');
  const $ = (id) => document.getElementById(id);

  async function load() {
    try {
      const [stats, items, claims] = await Promise.all([
        api('/admin/stats'), api('/items'), api('/admin/claims')
      ]);

      const cards = [['Users', stats.users], ['Items', stats.items], ['Lost', stats.lost], ['Found', stats.found],
        ['Open', stats.openItems], ['Returned', stats.returned], ['Claims', stats.claims], ['Pending claims', stats.pendingClaims]];
      $('stats').innerHTML = cards.map(([l, n]) => `<div class="stat"><b>${n}</b>${l}</div>`).join('');

      const max = Math.max(1, ...stats.byCategory.map((c) => c.count));
      $('cats').innerHTML = stats.byCategory.map((c) => `
        <div class="bar-row"><span class="label">${esc(c._id)}</span>
        <div class="bar" style="width:${(c.count / max) * 60}%"></div><span>${c.count}</span></div>`).join('');

      $('items').innerHTML = items.map((i) => `
        <tr>
          <td><a href="item.html?id=${esc(i._id)}">${esc(i.title)}</a></td>
          <td><span class="badge ${esc(i.type)}">${esc(i.type)}</span></td>
          <td>${esc(i.postedBy ? i.postedBy.name : '—')}</td>
          <td><select data-act="status" data-id="${esc(i._id)}">
            ${['open', 'claimed', 'returned'].map((s) => `<option ${s === i.status ? 'selected' : ''}>${s}</option>`).join('')}
          </select></td>
          <td><button class="btn small danger" data-act="delete" data-id="${esc(i._id)}">Delete</button></td>
        </tr>`).join('');

      $('claims').innerHTML = claims.length ? claims.map((c) => `
        <tr>
          <td>${esc(c.item ? c.item.title : 'Deleted item')}</td>
          <td>${esc(c.claimant ? c.claimant.name : '—')}</td>
          <td>${esc(c.message)}</td>
          <td><span class="badge ${esc(c.status)}">${esc(c.status)}</span></td>
          <td class="actions">${c.status === 'pending' ? `
            <button class="btn small success" data-act="approve" data-id="${esc(c._id)}">Approve</button>
            <button class="btn small danger" data-act="reject" data-id="${esc(c._id)}">Reject</button>` : '—'}</td>
        </tr>`).join('') : '<tr><td colspan="5">No claims yet.</td></tr>';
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
      } else {
        await api('/claims/' + id, { method: 'PUT', body: { status: act === 'approve' ? 'approved' : 'rejected' } });
      }
      load();
    } catch (err) { showMsg(msg, err.message); }
  });

  document.body.addEventListener('change', async (e) => {
    const s = e.target.closest('select[data-act="status"]');
    if (!s) return;
    try {
      await api('/items/' + s.dataset.id, { method: 'PUT', body: { status: s.value } });
      load();
    } catch (err) { showMsg(msg, err.message); }
  });

  load();
}
