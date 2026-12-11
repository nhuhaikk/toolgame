const API_BASE = localStorage.getItem('API_BASE') || "http://localhost:5000";

const STATE = {
  user: { id: "user_123", name:"Người dùng", balance: 50000, created: 0, giftUsed: 0, giftVal: 0 },
  games: [
    { group:"OKVIP", name:"CM88", url:"https://acm88.co/home/register" },
    { group:"OKVIP", name:"SC88", url:"https://sc5nq93.com/home/register" }
  ],
  phones: ["0912345678"], proxies: [], history: [], promoLog: [], settings: { captcha:"", maxTab:4 },
  config: { TOTAL_COST: 5000, MANUAL_COST: 2000, BANK_NAME:"MBBank", BANK_ACC:"0123456789", BANK_OWNER:"NGUYEN VAN A" }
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

// Điều hướng (Single Page)
const TITLES = { dashboard:"Tổng quan", create:"Tạo tài khoản", deposit:"Nạp tiền", giftcode:"Giftcode", history:"Lịch sử", info:"Thông tin", "game-manager":"Quản lý Game", "phone-manager":"Kho SĐT", "proxy-manager":"Kho Proxy", promo:"Khuyến mãi", "promo-history":"Lịch sử KM", settings:"Cài đặt", run:"Đang chạy" };

function goPage(name){
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active', n.dataset.page===name));
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  const el = document.getElementById('page-'+name);
  if(el) el.classList.add('active');
  document.getElementById('pageTitle').textContent = TITLES[name] || name;
  
  if(name==='dashboard') renderHome();
  if(name==='game-manager') renderGames();
  if(name==='history') renderHistory();
  if(name==='phone-manager') renderPhones();
  if(name==='proxy-manager') renderProxies();
}

document.querySelectorAll('.nav-item').forEach(n=>n.addEventListener('click', e=>{ e.preventDefault(); goPage(n.dataset.page); }));

function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

// Render dữ liệu
function renderHome(){
  if(document.getElementById('topBalance')) document.getElementById('topBalance').textContent = STATE.user.balance.toLocaleString('vi-VN');
  if(document.getElementById('cardBalance')) document.getElementById('cardBalance').innerHTML = STATE.user.balance.toLocaleString('vi-VN') + ' <small>VNĐ</small>';
  if(document.getElementById('statGames')) document.getElementById('statGames').textContent = STATE.games.length;
  
  if(document.getElementById('gameGrid')){
    document.getElementById('gameGrid').innerHTML = STATE.games.map(g => `<div class="game-item"><div class="g-ico">🎰</div>${g.name}</div>`).join('');
  }
}

function renderGames(){
  if(document.getElementById('gameList')) {
    document.getElementById('gameList').innerHTML = STATE.games.map(g => `<div class="game-row"><div class="g-dot"></div><div style="flex:1"><div class="g-name">${g.name}</div><div class="g-url">${g.url}</div></div></div>`).join('');
  }
}

// Load ban đầu
window.onload = () => {
  renderHome();
};
