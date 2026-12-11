// ========== DỮ LIỆU GIẢ LẬP (sau này thay bằng API) ==========
const STATE = {
  user: { name:"Người dùng", bank:"", balance: 50000, id:"123456789", giftUsed:0, giftVal:0, created:0 },
  config: {
    TOTAL_COST: 5000, MANUAL_COST: 2000,
    BANK_NAME:"MBBank", BANK_ACC:"0123456789", BANK_OWNER:"NGUYEN VAN A"
  },
  games: {
    CM88: { ico:"🎰", url:"https://acm88.co" },
    SC88: { ico:"🎲", url:"https://sc5nq93.com" }
  },
  history: [
    { time:"10:22 11/12", type:"Nạp tiền", amount:"+50.000", status:"Thành công" },
    { time:"09:10 11/12", type:"Tạo TK CM88", amount:"-5.000", status:"Thành công" }
  ],
  giftcodes: { "ABC12345": { amount:10000, used:false } }
};

// ========== ĐIỀU HƯỚNG ==========
const PAGE_TITLES = { dashboard:"Tổng quan", create:"Tạo tài khoản", deposit:"Nạp tiền", giftcode:"Giftcode", history:"Lịch sử", info:"Thông tin" };

function goPage(name){
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active', n.dataset.page===name));
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById('page-'+name).classList.add('active');
  document.getElementById('pageTitle').textContent = PAGE_TITLES[name] || "Trang";
  if(name==='deposit') renderDeposit();
  if(name==='history') renderHistory();
  if(name==='info') renderInfo();
}

document.querySelectorAll('.nav-item').forEach(n=>{
  n.addEventListener('click', e=>{ e.preventDefault(); goPage(n.dataset.page); });
});

// ========== RENDER ==========
function fmt(n){ return n.toLocaleString('vi-VN'); }

function renderAll(){
  document.getElementById('topBalance').textContent = fmt(STATE.user.balance);
  document.getElementById('cardBalance').innerHTML = fmt(STATE.user.balance)+' <small>VNĐ</small>';
  document.getElementById('cardCreated').textContent = STATE.user.created;
  document.getElementById('cardGift').textContent = STATE.user.giftUsed;
  document.getElementById('cardGiftVal').textContent = fmt(STATE.user.giftVal);
  document.getElementById('sbUserName').textContent = STATE.user.name || "Người dùng";
  document.getElementById('sbUserId').textContent = "ID: "+STATE.user.id;
  document.getElementById('gameCount').textContent = Object.keys(STATE.games).length + " game";
  document.getElementById('priceAuto').textContent = fmt(STATE.config.TOTAL_COST)+"đ";
  document.getElementById('priceManual').textContent = fmt(STATE.config.MANUAL_COST)+"đ";

  // game grid dashboard
  document.getElementById('gameGrid').innerHTML = Object.entries(STATE.games).map(([n,g])=>
    `<div class="game-item" onclick="goPage('create');selectGame('${n}')"><div class="g-ico">${g.ico}</div>${n}</div>`
  ).join('');

  // game grid create
  document.getElementById('gameGridCreate').innerHTML = Object.entries(STATE.games).map(([n,g])=>
    `<div class="game-item" onclick="selectGame('${n}')"><div class="g-ico">${g.ico}</div>${n}</div>`
  ).join('');

  // activity
  document.getElementById('activityList').innerHTML = STATE.history.slice(0,5).map(h=>
    `<li><span>${h.type} <span class="muted">(${h.time})</span></span><b style="color:${h.amount.startsWith('+')?'var(--green)':'var(--red)'}">${h.amount}đ</b></li>`
  ).join('') || '<li class="muted">Chưa có hoạt động</li>';
}

function renderDeposit(){
  document.getElementById('bankName').textContent = STATE.config.BANK_NAME;
  document.getElementById('bankAcc').textContent = STATE.config.BANK_ACC;
  document.getElementById('bankOwner').textContent = STATE.config.BANK_OWNER;
  document.getElementById('bankMemo').textContent = "NAP "+STATE.user.id;
}

function renderHistory(){
  document.getElementById('historyBody').innerHTML = STATE.history.map(h=>
    `<tr><td>${h.time}</td><td>${h.type}</td><td style="color:${h.amount.startsWith('+')?'var(--green)':'var(--red)'}">${h.amount}đ</td><td>${h.status}</td></tr>`
  ).join('') || '<tr><td colspan="4" class="muted">Chưa có giao dịch</td></tr>';
}

function renderInfo(){
  document.getElementById('inpName').value = STATE.user.name || "";
  document.getElementById('inpBank').value = STATE.user.bank || "";
}

// ========== TẠO TÀI KHOẢN ==========
let selectedGame = null;

function selectGame(name){
  selectedGame = name;
  document.getElementById('selectedGame').textContent = name;
  document.getElementById('methodBox').classList.remove('hidden');
  document.getElementById('manualBox').classList.add('hidden');
  document.getElementById('resultBox').classList.add('hidden');
  document.getElementById('runningBox').classList.add('hidden');
}

function chooseMethod(type){
  if(type==='auto'){
    if(STATE.user.balance < STATE.config.TOTAL_COST){ alert('Số dư không đủ!'); return; }
    runCreate('auto');
  } else {
    document.getElementById('manualBox').classList.remove('hidden');
  }
}

function submitManual(){
  const proxy = document.getElementById('inpProxy').value.trim();
  const phone = document.getElementById('inpPhone').value.trim();
  if(!phone){ alert('Vui lòng nhập số điện thoại'); return; }
  if(STATE.user.balance < STATE.config.MANUAL_COST){ alert('Số dư không đủ!'); return; }
  runCreate('manual', { proxy, phone });
}

function runCreate(type, extra={}){
  const cost = type==='auto' ? STATE.config.TOTAL_COST : STATE.config.MANUAL_COST;
  STATE.user.balance -= cost;
  STATE.history.unshift({ time:new Date().toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})+" "+new Date().toLocaleDateString('vi-VN'), type:`Tạo TK ${selectedGame}`, amount:"-"+fmt(cost), status:"Đang xử lý" });
  renderAll();

  document.getElementById('manualBox').classList.add('hidden');
  document.getElementById('methodBox').classList.add('hidden');
  document.getElementById('runningBox').classList.remove('hidden');
  document.getElementById('resultBox').classList.add('hidden');

  const steps = [
    { p:15, t:"Đang thuê Proxy...", s:"" },
    { p:40, t:"Đang thuê số điện thoại...", s:"" },
    { p:65, t:"Đang khởi chạy trình duyệt...", s:"" },
    { p:85, t:"Tool đang xử lý đăng ký...", s:"" },
    { p:100, t:"Hoàn tất!", s:"" }
  ];
  let i=0;
  const sub = document.getElementById('runningSub');
  const timer = setInterval(()=>{
    if(i >= steps.length){ clearInterval(timer); finishCreate(); return; }
    const st = steps[i];
    document.getElementById('runningText').textContent = st.t;
    document.getElementById('progressBar').style.width = st.p+"%";
    sub.textContent = st.s;
    i++;
  }, 1200);
}

function finishCreate(){
  document.getElementById('runningBox').classList.add('hidden');
  document.getElementById('resultBox').classList.remove('hidden');
  const rand = Math.random().toString(36).slice(2,10);
  document.getElementById('resUser').textContent = "user"+rand;
  document.getElementById('resPass').textContent = "pass"+rand;
  document.getElementById('resPhone').textContent = "09"+Math.floor(10000000+Math.random()*90000000);
  STATE.user.created++;
  STATE.history[0].status = "Thành công";
  renderAll();
}

function resetCreate(){
  selectedGame = null;
  document.getElementById('resultBox').classList.add('hidden');
  document.getElementById('methodBox').classList.add('hidden');
  document.getElementById('manualBox').classList.add('hidden');
  goPage('create');
}

// ========== GIFTCODE ==========
function redeemGift(){
  const code = document.getElementById('inpGift').value.trim().toUpperCase();
  const msg = document.getElementById('giftMsg');
  if(!code){ msg.textContent = "Vui lòng nhập mã."; return; }
  const g = STATE.giftcodes[code];
  if(!g){ msg.textContent = "❌ Mã không tồn tại."; return; }
  if(g.used){ msg.textContent = "❌ Mã đã được sử dụng."; return; }
  g.used = true;
  STATE.user.balance += g.amount;
  STATE.user.giftUsed++;
  STATE.user.giftVal += g.amount;
  STATE.history.unshift({ time:new Date().toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'}), type:"Giftcode", amount:"+"+fmt(g.amount), status:"Thành công" });
  msg.textContent = `✅ Nhận thành công ${fmt(g.amount)}đ!`;
  document.getElementById('inpGift').value = "";
  renderAll();
}

// ========== THÔNG TIN ==========
function saveInfo(){
  const name = document.getElementById('inpName').value.trim();
  const bank = document.getElementById('inpBank').value.trim();
  if(!name || !bank){ alert('Vui lòng nhập đủ thông tin'); return; }
  STATE.user.name = name;
  STATE.user.bank = bank;
  document.getElementById('infoMsg').textContent = "✅ Đã lưu thông tin.";
  renderAll();
}

// ========== COPY ==========
function copyMemo(){
  const memo = document.getElementById('bankMemo').textContent;
  navigator.clipboard.writeText(memo).then(()=>alert('Đã sao chép: '+memo));
}

// ========== KHỞI TẠO ==========
renderAll();
renderDeposit();