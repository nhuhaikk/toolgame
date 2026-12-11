// layout.js
const menuItems = [
  { id: 'index', name: 'Tổng quan', icon: '📊' },
  { id: 'create', name: 'Tạo tài khoản', icon: '🎮' },
  { id: 'deposit', name: 'Nạp tiền', icon: '💰' },
  { id: 'giftcode', name: 'Giftcode', icon: '🎁' },
  { id: 'history', name: 'Lịch sử', icon: '🧾' },
  { id: 'info', name: 'Thông tin', icon: '👤' },
  { type: 'separator', name: 'Công cụ' },
  { id: 'game-manager', name: 'Quản lý Game', icon: '🎯' },
  { id: 'phone-manager', name: 'Kho SĐT', icon: '📱' },
  { id: 'proxy-manager', name: 'Kho Proxy', icon: '🌐' },
  { id: 'promo', name: 'Khuyến mãi', icon: '🔥' },
  { id: 'promo-history', name: 'Lịch sử KM', icon: '📜' },
  { id: 'settings', name: 'Cài đặt', icon: '⚙️' }
];

const TITLES = { 
  index:"Tổng quan", create:"Tạo tài khoản", deposit:"Nạp tiền", giftcode:"Giftcode", 
  history:"Lịch sử", info:"Thông tin", "game-manager":"Quản lý Game", 
  "phone-manager":"Kho SĐT", "proxy-manager":"Kho Proxy", promo:"Khuyến mãi", 
  "promo-history":"Lịch sử KM", settings:"Cài đặt", run:"Đang chạy" 
};

function renderLayout() {
  let currentPath = window.location.pathname.split('/').pop().replace('.html', '');
  if (currentPath === '') currentPath = 'index';

  // 1. Tạo Sidebar
  let navHtml = '';
  menuItems.forEach(item => {
    if (item.type === 'separator') {
      navHtml += `<div class="nav-sep" style="font-size:10px; font-weight:700; letter-spacing:1px; color:var(--muted); text-transform:uppercase; padding:14px 12px 6px;">${item.name}</div>`;
    } else {
      const active = currentPath === item.id ? 'active' : '';
      navHtml += `<a href="${item.id === 'index' ? '' : item.id + '.html'}" class="nav-item ${active}"><span class="ico">${item.icon}</span> ${item.name}</a>`;
    }
  });

  const sidebarHtml = `
    <aside class="sidebar">
      <div class="logo"><div class="logo-icon">H</div><span>HupTool</span></div>
      <nav class="nav">${navHtml}</nav>
      <div class="sidebar-footer">
        <div class="user-mini">
          <div class="avatar">U</div>
          <div>
            <div class="user-name" id="sbUserName">Đang tải...</div>
            <div class="user-id" id="sbUserId">ID: ---</div>
          </div>
        </div>
      </div>
    </aside>
  `;

  // 2. Tạo Topbar (Lưu ý: Không bọc trong <main>)
  const topbarHtml = `
    <header class="topbar" id="mainTopbar" style="position: fixed; top: 0; left: 260px; right: 0; padding: 24px 32px 0 32px; z-index: 90; background: var(--bg);">
      <button class="menu-btn" onclick="document.querySelector('.sidebar').classList.toggle('open')">☰</button>
      <h1 id="pageTitle">${TITLES[currentPath] || 'HupTool'}</h1>
      <div class="balance-pill" style="display:flex; align-items:center; gap:8px; background:var(--card); border:1px solid var(--line); padding:8px 16px; border-radius:999px; font-size:13px;">
        <span class="dot" style="width:8px; height:8px; border-radius:50%; background:var(--green); box-shadow:0 0 8px var(--green);"></span> Số dư: <b id="topBalance" style="color:var(--green)">0</b> VNĐ
      </div>
    </header>
  `;

  // ⭐ CHÈN SIDEBAR VÀO TRƯỚC BODY
  document.body.insertAdjacentHTML('afterbegin', sidebarHtml);
  
  // ⭐ CHÈN TOPBAR VÀO SAU SIDEBAR
  const sidebarEl = document.querySelector('.sidebar');
  sidebarEl.insertAdjacentHTML('afterend', topbarHtml);
}
