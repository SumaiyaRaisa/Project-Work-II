// NEW FILE: shared helpers used by every page (load it BEFORE the page's own script).

// Talks to the Go backend. Same server serves the pages, so plain paths like "/login" work.
// Automatically adds the login token when there is one.
async function api(path, method = 'GET', body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (token) headers['Authorization'] = 'Bearer ' + token;
  const res = await fetch(path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  let data = null;
  try { data = await res.json(); } catch (e) {}
  return { ok: res.ok, status: res.status, data };
}

// Stops HTML injection when showing text from the database.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Pages that need a login call this. No token -> go to the login page.
function requireLogin() {
  if (!localStorage.getItem('token')) { location.href = 'login.html'; return false; }
  return true;
}

// Theme toggle (moved here from each page, same behaviour).
(function () {
  const root = document.documentElement;
  const btn = document.getElementById('themeToggle');
  const saved = localStorage.getItem('theme');
  if (saved) root.setAttribute('data-theme', saved);
  const label = () => { if (btn) btn.textContent = root.getAttribute('data-theme') === 'dark' ? 'Light mode' : 'Dark mode'; };
  label();
  if (btn) btn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    label();
  });

  // Nav: show "Logout" instead of "Login" when logged in.
  const loginLink = document.querySelector('nav a[href="login.html"]');
  // NEW: when logged in, add links to the new pages (cart, orders, requests, profile)
  if (loginLink && localStorage.getItem('token')) {
    [['profile.html', 'Profile'], ['requests.html', 'Requests'], ['orders.html', 'Orders'], ['cart.html', 'Cart']].forEach(([href, text]) => {
      const a = document.createElement('a');
      a.href = href; a.textContent = text;
      loginLink.before(a);
    });
  }
  if (loginLink && localStorage.getItem('token')) {
    loginLink.textContent = 'Logout';
    loginLink.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('token');
      location.href = 'index.html';
    });
  }
})();

// Uploads the chosen cover file for a book (does nothing if no file was chosen).
async function uploadCover(bookId, fileInput) {
  const file = fileInput && fileInput.files[0];
  if (!file) return true;
  const fd = new FormData();
  fd.append('cover', file);
  const res = await fetch('/books/' + bookId + '/cover', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + localStorage.getItem('token') }, // no Content-Type here
    body: fd
  });

  const text = await res.text();
  
  return res.ok;
}

// Cover markup: real image if the book has one, otherwise the first letter.
const coverHtml = (b) => b.cover ? `<img src="${esc(b.cover)}" alt="">` : `<span>${esc(b.title.charAt(0))}</span>`;
// ---- Notification bell (only for logged-in users) ----
(function () {
  if (!localStorage.getItem('token')) return;
  const nav = document.querySelector('nav');
  if (!nav) return; // pages without a menu bar skip the bell

  // Build the bell button and the drop-down list
  const wrap = document.createElement('span');
  wrap.className = 'bell-wrap';
  wrap.innerHTML = '<button class="bell-btn" id="bellBtn" aria-label="Notifications">🔔<span class="bell-count" id="bellCount" hidden>0</span></button>' +
                   '<div class="bell-panel" id="bellPanel" hidden></div>';
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn && themeBtn.parentNode === nav) themeBtn.before(wrap); else nav.appendChild(wrap);

  const btn = document.getElementById('bellBtn');
  const count = document.getElementById('bellCount');
  const panel = document.getElementById('bellPanel');
  let items = [];

  // Draw the list inside the drop-down
  function draw() {
    panel.innerHTML = items.length ? items.map(n => `
      <a class="bell-item ${n.is_read ? '' : 'unread'}" href="${esc(n.link || '#')}">
        ${esc(n.text)}<small>${esc(n.created_at)}</small>
      </a>`).join('') : '<p class="bell-empty">No notifications yet.</p>';
  }

  // Ask the server for my notifications (GET /notifications)
  async function refresh() {
    const r = await api('/notifications');
    if (!r.ok) return; // not logged in or server problem: stay quiet
    items = r.data.items || [];
    const unread = r.data.unread || 0;
    count.textContent = unread > 9 ? '9+' : unread;
    count.hidden = unread === 0;
    if (!panel.hidden) draw();
  }

  // Click the bell: open or close the list. Opening marks everything as read.
  btn.addEventListener('click', async (e) => {
    e.stopPropagation();
    panel.hidden = !panel.hidden;
    if (panel.hidden) return;
    draw();
    if (!count.hidden) {
      count.hidden = true;
      await api('/notifications/read', 'POST');
    }
  });

  // Click anywhere else: close the list
  document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) panel.hidden = true; });

  refresh();
  setInterval(refresh, 10000); // check for new notifications every 10 seconds
})();