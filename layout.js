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
      navHtml += `<div class="nav-sep">${item.name}</div>`;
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

  // 2. Tạo Topbar
  const topbarHtml = `
    <header class="topbar">
      <h1 id="pageTitle">${TITLES[currentPath] || 'HupTool'}</h1>
      <div class="balance-pill">
        <span class="dot"></span> Số dư: <b id="topBalance">0</b> VNĐ
      </div>
    </header>
  `;

  // 3. Tạo Modals (Các hộp thoại)
  const modalsHtml = `
    <div class="modal hidden" id="modalSelectGame">
      <div class="modal-box">
        <div class="modal-head"><h3>Chọn Game</h3><button class="close" onclick="closeModal('modalSelectGame')">✕</button></div>
        <div class="modal-body" id="modalGameBody"></div>
        <div class="modal-foot">
          <span class="muted small" id="selectedInfo">Đã chọn 0 game</span>
          <div>
            <button class="btn btn-ghost" onclick="closeModal('modalSelectGame')">Huỷ</button>
            <button class="btn btn-primary" onclick="startCreate()">Bắt đầu</button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal hidden" id="modalAddGame">
      <div class="modal-box">
        <div class="modal-head"><h3>Thêm Game</h3><button class="close" onclick="closeModal('modalAddGame')">✕</button></div>
        <div class="modal-body">
          <label>Nhóm (Nhà cái)</label><input id="agGroup" placeholder="OKVIP">
          <label>Mỗi dòng: Tên | Link</label><textarea id="agData" rows="6"></textarea>
        </div>
        <div class="modal-foot">
          <button class="btn btn-ghost" onclick="closeModal('modalAddGame')">Huỷ</button>
          <button class="btn btn-primary" onclick="saveAddGame()">Lưu</button>
        </div>
      </div>
    </div>
    <div class="modal hidden" id="modalAddItem">
      <div class="modal-box">
        <div class="modal-head"><h3 id="aiTitle">Thêm</h3><button class="close" onclick="closeModal('modalAddItem')">✕</button></div>
        <div class="modal-body">
          <label id="aiLabel">Nhập (cách nhau dấu phẩy)</label><textarea id="aiData" rows="5"></textarea>
        </div>
        <div class="modal-foot">
          <button class="btn btn-ghost" onclick="closeModal('modalAddItem')">Huỷ</button>
          <button class="btn btn-primary" onclick="saveAddItem()">Lưu</button>
        </div>
      </div>
    </div>
    <div class="modal hidden" id="modalPickPhone">
      <div class="modal-box">
        <div class="modal-head"><h3>Chọn SĐT</h3><button class="close" onclick="closeModal('modalPickPhone')">✕</button></div>
        <div class="modal-body">
          <label>Số điện thoại</label><select id="pickPhoneSelect"></select>
        </div>
        <div class="modal-foot">
          <button class="btn btn-ghost" onclick="closeModal('modalPickPhone')">Huỷ</button>
          <button class="btn btn-primary" onclick="confirmPickPhone()">Bắt đầu chạy</button>
        </div>
      </div>
    </div>
  `;

  // Chèn vào body
  document.body.insertAdjacentHTML('afterbegin', sidebarHtml);
  document.body.insertAdjacentHTML('afterbegin', topbarHtml);
  document.body.insertAdjacentHTML('beforeend', modalsHtml);
}