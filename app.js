// app.js
const API_BASE = localStorage.getItem('API_BASE') || "http://localhost:5000";

const STATE = {
  user: { id: "user_123", name:"Người dùng", balance: 50000, created: 0, giftUsed: 0, giftVal: 0 },
  games: [], phones: [], proxies: [], history: [], promoLog: [], settings: { captcha:"", maxTab:4 },
  config: { TOTAL_COST: 5000, MANUAL_COST: 2000, BANK_NAME:"MBBank", BANK_ACC:"0123456789", BANK_OWNER:"NGUYEN VAN A" }
};

// Hàm gọi API (giữ nguyên)
async function api(path, opts={}, timeoutMs=5000) { ... }

// Hàm load dữ liệu chung (gọi ở mọi trang)
async function loadGlobalData() {
  try {
    const u = await api(`/api/user/${STATE.user.id}`);
    if(u) Object.assign(STATE.user, u);
    
    // Cập nhật UI thanh topbar và sidebar
    if(document.getElementById('topBalance')) document.getElementById('topBalance').textContent = STATE.user.balance.toLocaleString('vi-VN');
    if(document.getElementById('sbUserName')) document.getElementById('sbUserName').textContent = STATE.user.name;
    if(document.getElementById('sbUserId')) document.getElementById('sbUserId').textContent = "ID: " + STATE.user.id;
  } catch(e) { console.warn("Offline mode"); }
}

// Các hàm init cho từng trang
window.init_index = async function() {
  await loadGlobalData();
  // Render các con số thống kê
  if(document.getElementById('cardBalance')) document.getElementById('cardBalance').innerHTML = STATE.user.balance.toLocaleString('vi-VN') + ' <small>VNĐ</small>';
  // ... (gọi các hàm renderHome, renderGameGrid của bạn)
};

window.init_game-manager = async function() {
  await loadGlobalData();
  renderGames(); // Hàm này có sẵn trong code cũ của bạn
};

window.init_phone-manager = async function() {
  await loadGlobalData();
  renderPhones();
};

// Hàm chuyển hướng trang (thay vì dùng goPage cũ)
function goPage(pageName) {
  window.location.href = pageName + '.html';
}

// ... (Các hàm renderGames, renderHistory, confirmPickPhone... giữ nguyên như phiên bản trước)
// Chú ý: Trong confirmPickPhone, thay vì gọi goPage('run'), hãy lưu dữ liệu vào localStorage và chuyển trang:
function confirmPickPhone() {
  // ... lấy data ...
  localStorage.setItem('CURRENT_JOBS', JSON.stringify(currentJobs));
  window.location.href = 'run.html';
}

window.init_run = async function() {
  // Đọc dữ liệu từ localStorage để tiếp tục hiển thị tiến trình
  const jobs = JSON.parse(localStorage.getItem('CURRENT_JOBS') || '[]');
  // Render các card và bắt đầu poll API...
};