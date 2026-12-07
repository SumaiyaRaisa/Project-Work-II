const API = "http://localhost:8080";
const $ = (id) => document.getElementById(id);

let chats = [];
let current = null;     // {book_id, book_title, customer_id, customer_name, i_am_owner}
let pollTimer = null;

async function api(path, options = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(API + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "Authorization": "Bearer " + token } : {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

/* ---------- chat list ---------- */
async function loadChats() {
  try {
    chats = await api("/chats");
  } catch (e) {
    alert(e.message);
    return;
  }
  const ul = $("chatList");
  ul.innerHTML = "";
  $("listEmpty").hidden = chats.length > 0;

  chats.forEach((c) => {
    const li = document.createElement("li");
    li.dataset.key = c.book_id + "-" + c.customer_id;

    const book = document.createElement("div");
    book.className = "book";
    book.textContent = c.book_title;
    if (c.i_am_owner) {
      const b = document.createElement("span");
      b.className = "badge";
      b.textContent = "your book";
      book.appendChild(b);
    }

    const who = document.createElement("div");
    who.className = "who";
    who.textContent = c.i_am_owner ? "with " + c.customer_name : "Chat with owner";

    li.append(book, who);
    li.onclick = () => openChat(c);
    ul.appendChild(li);
  });
}

/* ---------- open a chat ---------- */
function openChat(c) {
  current = c;
  document.querySelectorAll(".chat-list li").forEach((li) =>
    li.classList.toggle("active", li.dataset.key === c.book_id + "-" + c.customer_id));

  $("chatTitle").textContent = c.book_title || "Book #" + c.book_id;
  $("chatSub").textContent = c.i_am_owner ? "Customer: " + c.customer_name : "Owner of this book";
  $("sendForm").hidden = false;
  document.querySelector(".chat-app").classList.add("open");

  loadMessages(true);
  clearInterval(pollTimer);
  pollTimer = setInterval(() => loadMessages(false), 4000);
}

function isMine(m) {
  return current.i_am_owner ? m.sender_id !== current.customer_id
                            : m.sender_id === current.customer_id;
}

async function loadMessages(scrollDown) {
  if (!current) return;
  let url = `/books/${current.book_id}/messages`;
  if (current.i_am_owner) url += `?customer_id=${current.customer_id}`;

  try {
    const msgs = await api(url);
    renderMessages(msgs, scrollDown);
  } catch (e) { /* keep quiet while polling */ }
}

function renderMessages(msgs, scrollDown) {
  const box = $("messages");
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  box.innerHTML = "";

  if (msgs.length === 0) {
    box.innerHTML = '<p class="empty">No messages yet. Say hello 👋</p>';
    return;
  }
  msgs.forEach((m) => {
    const div = document.createElement("div");
    div.className = "msg" + (isMine(m) ? " mine" : "");

    const name = document.createElement("span");
    name.className = "name";
    name.textContent = m.sender_name;

    const text = document.createElement("span");
    text.textContent = m.text;

    const time = document.createElement("span");
    time.className = "time";
    const d = new Date(m.created_at);
    time.textContent = isNaN(d) ? m.created_at : d.toLocaleString([], { dateStyle: "short", timeStyle: "short" });

    div.append(...(isMine(m) ? [text, time] : [name, text, time]));
    box.appendChild(div);
  });
  if (scrollDown || nearBottom) box.scrollTop = box.scrollHeight;
}

/* ---------- send ---------- */
$("sendForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = $("msgInput").value.trim();
  if (!text || !current) return;

  const body = { text };
  if (current.i_am_owner) body.customer_id = current.customer_id;

  try {
    await api(`/books/${current.book_id}/messages`, { method: "POST", body: JSON.stringify(body) });
    $("msgInput").value = "";
    await loadMessages(true);
    loadChats();
  } catch (err) {
    alert(err.message);
  }
});

$("msgInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    $("sendForm").requestSubmit();
  }
});

$("backBtn").onclick = () => {
  document.querySelector(".chat-app").classList.remove("open");
  clearInterval(pollTimer);
};

/* ---------- start ---------- */
(async function init() {
  await loadChats();

  // chat.html?book_id=5&title=Dune                 -> customer opens/starts a chat
  // chat.html?book_id=5&customer_id=7&title=Dune   -> owner opens a customer's chat
  const params = new URLSearchParams(location.search);
  const bookId = parseInt(params.get("book_id"));
  if (bookId) {
    const customerId = parseInt(params.get("customer_id"));
    const existing = chats.find((c) => c.book_id === bookId &&
      (customerId ? c.customer_id === customerId : !c.i_am_owner));
    openChat(existing || {
      book_id: bookId,
      book_title: params.get("title") || "Book #" + bookId,
      customer_id: 0,
      customer_name: "",
      i_am_owner: false,
    });
  }
})();