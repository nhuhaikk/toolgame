// ========== CẤU HÌNH ==========
const API_BASE = localStorage.getItem('API_BASE') || "http://localhost:5000";

// ========== STATE ==========
const STATE = {
  user: { id: "user_123", name:"Người dùng", balance: 50000, created: 0, giftUsed: 0, giftVal: 0 },
  games: [
    { group:"OKVIP", name:"CM88", url:"https://acm88.co/home/register" },
    { group:"OKVIP", name:"SC88", url:"https://sc5nq93.com/home/register" }
  ],
  phones: ["0912345678"], proxies: [], history: [], promoLog: [], settings: { captcha:"", maxTab:4 },
  config: { TOTAL_COST: 5000, MANUAL_COST: 2000 }
};

// Gọi API
async function api(path, opts={}, timeoutMs=5000) {
  const ctrl = new AbortController();
  const timer = setTimeout(()=>ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(API_BASE + path, { ...opts, signal: ctrl.signal, headers: { "Content-Type":"application/json", ...(opts.headers||{}) } });
    clearTimeout(timer);
    if(!res.ok) throw new Error("HTTP "+res.status);
    return await res.json();
  } catch(e) {
    clearTimeout(timer);
    throw e;
  }
}

// Load data cơ bản (Sidebar, Topbar)
async function loadGlobalData() {
  try {
    const u = await api(`/api/user/${STATE.user.id}`);
    if(u) Object.assign(STATE.user, u);
  } catch(e) { console.warn("Offline mode"); }

  if(document.getElementById('topBalance')) document.getElementById('topBalance').textContent = STATE.user.balance.toLocaleString('vi-VN');
  if(document.getElementById('sbUserName')) document.getElementById('sbUserName').textContent = STATE.user.name;
  if(document.getElementById('sbUserId')) document.getElementById('sbUserId').textContent = "ID: " + STATE.user.id;
}

// ========== HÀM KHỞI TẠO CHO TỪNG TRANG ==========
window.init_index = async function() {
  await loadGlobalData();
  if(document.getElementById('cardBalance')) document.getElementById('cardBalance').innerHTML = STATE.user.balance.toLocaleString('vi-VN') + ' <small>VNĐ</small>';
  if(document.getElementById('cardCreated')) document.getElementById('cardCreated').textContent = STATE.history.length;
  if(document.getElementById('statGames')) document.getElementById('statGames').textContent = STATE.games.length;
  if(document.getElementById('statPhones')) document.getElementById('statPhones').textContent = STATE.phones.length;
  
  if(document.getElementById('gameGrid')) {
    document.getElementById('gameGrid').innerHTML = STATE.games.map(g => `<div class="game-item"><div class="g-ico">🎰</div>${g.name}</div>`).join('');
  }
};

window.init_game_manager = async function() {
  await loadGlobalData();
  if(document.getElementById('gameCount')) document.getElementById('gameCount').textContent = STATE.games.length;
  if(document.getElementById('gameList')) {
    document.getElementById('gameList').innerHTML = STATE.games.map((g, i) => `
      <div class="game-row">
        <div class="g-dot"></div>
        <div style="flex:1;min-width:0">
          <div class="g-name">[${g.group}] ${g.name}</div>
          <div class="g-url">${g.url}</div>
        </div>
      </div>
    `).join('');
  }
};

// Các hàm tương tác (Giữ nguyên từ các bản trước)
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }