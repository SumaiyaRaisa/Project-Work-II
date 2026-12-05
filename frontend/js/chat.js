// Chat page script. Works with chat.html (ids: chatList, listEmpty, chatTitle, chatSub, backBtn, messages, sendForm, msgInput)
// Backend: GET /chats, GET /books/{id}/messages, POST /books/{id}/messages, GET /profile

const token = localStorage.getItem('token');
if (!token) location.href = 'login.html';

const app = document.querySelector('.chat-app');
const listEl = document.getElementById('chatList');
const listEmpty = document.getElementById('listEmpty');
const titleEl = document.getElementById('chatTitle');
const subEl = document.getElementById('chatSub');
const messagesEl = document.getElementById('messages');
const form = document.getElementById('sendForm');
const input = document.getElementById('msgInput');

let me = 0;          // my user id
let current = null;  // the open chat: { bookId, customerId, title, sub }

async function chatApi(path, method = 'GET', body) {
  const res = await fetch(path, {
    method,
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
    body: body ? JSON.stringify(body) : undefined
  });
  let data = null;
  try { data = await res.json(); } catch (e) {}
  if (res.status === 401) { location.href = 'login.html'; }
  return { ok: res.ok, status: res.status, data };
}

// ---- the list of chats on the left ----
async function loadChats() {
  const r = await chatApi('/chats');
  const chats = r.ok ? r.data : [];
  listEl.innerHTML = '';
  listEmpty.hidden = chats.length > 0 || !!current;
  chats.forEach((c) => {
    const li = document.createElement('li');
    const who = c.i_am_owner ? c.customer_name : 'Owner';
    li.textContent = c.book_title + ' — ' + who;
    if (current && current.bookId === c.book_id && (current.customerId === c.customer_id || !current.customerId)) li.className = 'active';
    li.addEventListener('click', () => openChat({ bookId: c.book_id, customerId: c.customer_id, title: c.book_title, sub: c.i_am_owner ? 'Chat with ' + c.customer_name : 'Chat with the owner' }));
    listEl.appendChild(li);
  });
}

// ---- the messages on the right ----
async function loadMessages() {
  if (!current) return;
  let url = '/books/' + current.bookId + '/messages';
  if (current.customerId) url += '?customer_id=' + current.customerId;
  const r = await chatApi(url);
  const list = r.ok ? r.data : [];
  const atBottom = messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight < 60;

  messagesEl.innerHTML = '';
  if (!r.ok) {
    const p = document.createElement('p');
    p.className = 'muted';
    p.textContent = (r.data && r.data.error) || 'Could not load messages.';
    messagesEl.appendChild(p);
    return;
  }
  if (list.length === 0) {
    const p = document.createElement('p');
    p.className = 'muted';
    p.textContent = 'No messages yet. Say hello!';
    messagesEl.appendChild(p);
  }
  list.forEach((m) => {
    const div = document.createElement('div');
    div.className = 'msg ' + (m.sender_id === me ? 'mine' : 'theirs');
    const name = document.createElement('strong');
    name.textContent = m.sender_id === me ? 'You' : m.sender_name;
    const text = document.createElement('p');
    text.textContent = m.text;
    const time = document.createElement('small');
    time.textContent = m.created_at;
    div.appendChild(name); div.appendChild(text); div.appendChild(time);
    messagesEl.appendChild(div);
  });
  if (atBottom) messagesEl.scrollTop = messagesEl.scrollHeight;
}

function openChat(chat) {
  current = chat;
  titleEl.textContent = chat.title || 'Chat';
  subEl.textContent = chat.sub || '';
  form.hidden = false;
  app.classList.add('show-chat');
  messagesEl.innerHTML = '';
  loadMessages().then(() => { messagesEl.scrollTop = messagesEl.scrollHeight; });
  loadChats();
}

// ---- sending ----
async function send() {
  const text = input.value.trim();
  if (!text || !current) return;
  const r = await chatApi('/books/' + current.bookId + '/messages', 'POST', { text, customer_id: current.customerId || 0 });
  if (!r.ok) { alert((r.data && r.data.error) || 'Could not send the message.'); return; }
  input.value = '';
  await loadMessages();
  messagesEl.scrollTop = messagesEl.scrollHeight;
  loadChats(); // a brand new chat now appears in the list
}
form.addEventListener('submit', (e) => { e.preventDefault(); send(); });
input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
document.getElementById('backBtn').addEventListener('click', () => app.classList.remove('show-chat'));

// ---- start ----
(async function start() {
  const p = await chatApi('/profile');
  if (p.ok) me = p.data.user.id;

  const params = new URLSearchParams(location.search);
  const bookId = Number(params.get('book_id'));
  if (bookId) {
    // opened from a book page: "Message owner" or "Chat with <customer>"
    const customerId = Number(params.get('customer_id')) || 0;
    openChat({ bookId, customerId, title: params.get('title') || 'Chat', sub: customerId ? 'Chat with a customer' : 'Chat with the owner' });
  } else {
    loadChats();
  }
  setInterval(() => { loadMessages(); loadChats(); }, 5000); // check for new messages every 5 seconds
})();