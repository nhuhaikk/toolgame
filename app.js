// ========== STATE (giả lập) ==========
const STATE = {
  user: { name:"NGUYEN VAN A", bankAcc:"1234567890", bankName:"MB BANK", pin:"123456", phone:"912345678" },
  games: [
    { group:"OKVIP", name:"CM88", url:"https://acm88.co/home/register" },
    { group:"OKVIP", name:"SC88", url:"https://sc5nq93.com/home/register" },
    { group:"OKVIP", name:"C168", url:"https://c168.com/register" },
  ],
  phones: ["0912345678", "0987654321"],
  proxies: ["http://user:pass@1.2.3.4:8080", "http://1.1.1.1:9090"],
  history: [
    { user:"anbn12", pass:"AN123456a", phone:"0912345678", pin:"123456", proxy:"", game_group:"OKVIP", game_name:"CM88" },
    { user:"binhxy34", pass:"BIN654321b", phone:"0987654321", pin:"123456", proxy:"http://1.1.1.1:9090", game_group:"OKVIP", game_name:"SC88" }
  ],
  promoLog: [
    { game:"CM88", user:"anbn12", isSuccess:true },
    { game:"SC88", user:"binhxy34", isSuccess:false }
  ],
  settings: { captcha:"", maxTab:4 }
};

const BANKS = ["ACB","Vietcom Bank","MB BANK","Vietin Bank(VTB)","TECHCOMBANK(TCB)","BIDV","AGRIBANK","Nam A BANK","SACOMBANK(STB)","HDBank","VIB","LIENVIETPOSTBANK(LPB)","TPBank","OCB","CAKE","NCB","SHB","VPBANK","VIET A BANK(VAB)","EXIMBANK(EIB)","SCB BANK(SCB)","Other Bank"];

// ========== NAV ==========
const TITLES = { home:"Trang chủ", game:"Quản lý Game", history:"Lịch sử tạo", phone:"Kho SĐT", proxy:"Kho Proxy", info:"Thông tin", promo:"Khuyến mãi", "promo-history":"Lịch sử KM", settings:"Cài đặt", run:"Đang chạy" };

function goPage(name){
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active', n.dataset.page===name));
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  const el = document.getElementById('page-'+name);
  if(el) el.classList.add('active');
  document.getElementById('pageTitle').textContent = TITLES[name] || name;
  if(window.innerWidth<=820) closeMenu();
  // render on demand
  if(name==='home') renderHome();
  if(name==='game') renderGames();
  if(name==='history') renderHistory();
  if(name==='phone') renderPhones();
  if(name==='proxy') renderProxies();
  if(name==='info') renderInfo();
  if(name==='promo') renderPromoPick();
  if(name==='promo-history') renderPromoLog();
  if(name==='settings') renderSettings();
}

document.querySelectorAll('.nav-item').forEach(n=>n.addEventListener('click', e=>{ e.preventDefault(); goPage(n.dataset.page); }));

function openMenu(){ document.getElementById('sidebar').classList.add('open'); document.getElementById('overlay').classList.add('show'); }
function closeMenu(){ document.getElementById('sidebar').classList.remove('open'); document.getElementById('overlay').classList.remove('show'); }
function closeModal(id){ document.getElementById(id).classList.add('hidden'); }

// ========== RENDER HOME ==========
function renderHome(){
  document.getElementById('statGames').textContent = STATE.games.length;
  document.getElementById('statPhones').textContent = STATE.phones.length;
  document.getElementById('statProxies').textContent = STATE.proxies.length;
  document.getElementById('statHistory').textContent = STATE.history.length;
  document.getElementById('sbName').textContent = STATE.user.name || "Người dùng";
}

// ========== GAME MANAGER ==========
let activeGroup = "ALL";
function renderGames(){
  const groups = [...new Set(STATE.games.map(g=>g.group))];
  document.getElementById('gameCount').textContent = STATE.games.length;
  const tabs = document.getElementById('groupTabs');
  tabs.innerHTML = `<div class="gtab ${activeGroup==='ALL'?'active':''}" onclick="setGroup('ALL')">Tất cả (${STATE.games.length})</div>` +
    groups.map(g=>`<div class="gtab ${activeGroup===g?'active':''}" onclick="setGroup('${g}')">${g} (${STATE.games.filter(x=>x.group===g).length})</div>`).join('');

  const list = STATE.games.filter(g=>activeGroup==='ALL'||g.group===activeGroup);
  document.getElementById('gameList').innerHTML = list.map(g=>{
    const idx = STATE.games.indexOf(g);
    return `<div class="game-row">
      <div class="g-dot"></div>
      <div style="flex:1;min-width:0">
        <div class="g-name">[${g.group}] ${g.name}</div>
        <div class="g-url">${g.url}</div>
      </div>
      <button class="act-btn" onclick="editGame(${idx})">Sửa</button>
      <button class="act-btn" onclick="delGame(${idx})">Xoá</button>
    </div>`;
  }).join('') || '<p class="muted">Chưa có game nào.</p>';
}
function setGroup(g){ activeGroup = g; renderGames(); }
function delGame(i){ if(confirm('Xoá game này?')){ STATE.games.splice(i,1); renderGames(); } }
function editGame(i){
  const g = STATE.games[i];
  const name = prompt('Tên game:', g.name);
  if(name===null) return;
  const url = prompt('Link:', g.url);
  if(url===null) return;
  const group = prompt('Nhóm:', g.group);
  if(group===null) return;
  STATE.games[i] = { name:name.trim(), url:url.trim(), group:group.trim() };
  renderGames();
}
function openAddGame(){ document.getElementById('modalAddGame').classList.remove('hidden'); document.getElementById('agGroup').value=''; document.getElementById('agData').value=''; }
function saveAddGame(){
  const group = document.getElementById('agGroup').value.trim() || "OKVIP";
  const data = document.getElementById('agData').value.trim();
  if(!data){ alert('Nhập dữ liệu game'); return; }
  let count = 0;
  data.split('\n').forEach(line=>{
    const p = line.split('|').map(x=>x.trim());
    if(p.length>=2 && p[0] && p[1]){ STATE.games.push({ group, name:p[0], url:p[1] }); count++; }
  });
  closeModal('modalAddGame'); renderGames();
  alert(`Đã thêm ${count} game`);
}
function importGames(){
  const txt = prompt('Dán nội dung JSON hoặc mỗi dòng "Nhóm | Tên | Link":');
  if(!txt) return;
  let count=0;
  try{
    if(txt.trim().startsWith('[')){
      const arr = JSON.parse(txt);
      arr.forEach(o=>{ if(o.group&&o.name&&o.url){ STATE.games.push(o); count++; } });
    } else {
      txt.split('\n').forEach(line=>{
        const p = line.split('|').map(x=>x.trim());
        if(p.length>=3){ STATE.games.push({ group:p[0], name:p[1], url:p[2] }); count++; }
      });
    }
    renderGames(); alert(`Import ${count} game`);
  }catch(e){ alert('Lỗi: '+e.message); }
}

// ========== HISTORY ==========
function renderHistory(){
  const list = [...STATE.history].reverse();
  document.getElementById('historyList').innerHTML = list.map(h=>`
    <div class="h-card">
      <div class="h-top">
        <div class="h-game">${h.game_name} · ${h.game_group}</div>
        <button class="act-btn" onclick="copyHistoryItem('${h.user}')">Copy</button>
      </div>
      <div class="h-row"><span>User</span><code>${h.user}</code></div>
      <div class="h-row"><span>Pass</span><code>${h.pass}</code></div>
      <div class="h-row"><span>SĐT</span><code>${h.phone||'None'}</code></div>
      <div class="h-row"><span>PIN</span><code>${h.pin||'None'}</code></div>
      <div class="h-row"><span>Proxy</span><code>${h.proxy||'None'}</code></div>
    </div>
  `).join('') || '<p class="muted">Chưa có lịch sử.</p>';
}
function copyHistoryItem(user){
  const h = STATE.history.find(x=>x.user===user);
  if(!h) return;
  navigator.clipboard.writeText(`${h.game_name}|${h.user}|${h.pass}|${h.phone}|${h.pin}|${h.proxy||''}`);
  alert('Đã copy!');
}
function copyAllHistory(){
  if(!STATE.history.length){ alert('Trống'); return; }
  const txt = STATE.history.map(h=>`${h.game_name}|${h.user}|${h.pass}|${h.phone}|${h.pin}|${h.proxy||''}`).join('\n');
  navigator.clipboard.writeText(txt); alert('Đã copy toàn bộ!');
}
function clearHistory(){ if(confirm('Xoá toàn bộ lịch sử?')){ STATE.history=[]; renderHistory(); } }

// ========== PHONE ==========
function renderPhones(){
  document.getElementById('phoneCount').textContent = STATE.phones.length;
  document.getElementById('phoneList').innerHTML = STATE.phones.map((p,i)=>`
    <div class="lm-item">
      <span class="idx">[${i+1}]</span>
      <div class="info">
        <div class="main-txt">${p}</div>
        <div class="sub-txt">${getCarrier(p)}</div>
      </div>
      <button class="act-btn" onclick="copyText('${p}')">Copy</button>
      <button class="act-btn" onclick="delPhone(${i})">Xoá</button>
    </div>
  `).join('') || '<p class="muted">Chưa có SĐT.</p>';
}
function getCarrier(p){
  if(!p || p.length<3) return "KHÔNG XÁC ĐỊNH";
  const pre = p.substring(0,3);
  if(/^(086|096|097|098|032|033|034|035|036|037|038|039)$/.test(pre)) return "VIETTEL";
  if(/^(088|091|094|083|084|085|081|082)$/.test(pre)) return "VINAPHONE";
  if(/^(089|090|093|070|079|077|076|078)$/.test(pre)) return "MOBIFONE";
  if(/^(092|056|058)$/.test(pre)) return "VIETNAMOBILE";
  if(/^(099|059)$/.test(pre)) return "GMOBILE";
  return "NHÀ MẠNG KHÁC";
}
function delPhone(i){ STATE.phones.splice(i,1); renderPhones(); }
function openAddPhone(){
  document.getElementById('aiTitle').textContent = "Thêm SĐT";
  document.getElementById('aiLabel').textContent = "Nhập SĐT (cách nhau dấu phẩy)";
  document.getElementById('aiData').value = '';
  document.getElementById('modalAddItem').classList.remove('hidden');
  document.getElementById('modalAddItem').dataset.type = 'phone';
}

// ========== PROXY ==========
function renderProxies(){
  document.getElementById('proxyCount').textContent = STATE.proxies.length;
  document.getElementById('proxyList').innerHTML = STATE.proxies.map((p,i)=>`
    <div class="lm-item">
      <span class="idx">[${i+1}]</span>
      <div class="info">
        <div class="main-txt">${p}</div>
      </div>
      <button class="act-btn" onclick="copyText('${p}')">Copy</button>
      <button class="act-btn" onclick="delProxy(${i})">Xoá</button>
    </div>
  `).join('') || '<p class="muted">Chưa có proxy.</p>';
}
function delProxy(i){ STATE.proxies.splice(i,1); renderProxies(); }
function openAddProxy(){
  document.getElementById('aiTitle').textContent = "Thêm Proxy";
  document.getElementById('aiLabel').textContent = "Nhập proxy (cách nhau dấu phẩy)";
  document.getElementById('aiData').value = '';
  document.getElementById('modalAddItem').classList.remove('hidden');
  document.getElementById('modalAddItem').dataset.type = 'proxy';
}
function saveAddItem(){
  const type = document.getElementById('modalAddItem').dataset.type;
  const data = document.getElementById('aiData').value.trim();
  if(!data) return;
  const items = data.split(',').map(x=>x.trim()).filter(Boolean);
  if(type==='phone') STATE.phones.push(...items);
  else STATE.proxies.push(...items);
  closeModal('modalAddItem');
  type==='phone' ? renderPhones() : renderProxies();
}

// ========== INFO ==========
function renderInfo(){
  document.getElementById('inpName').value = STATE.user.name;
  document.getElementById('inpBankAcc').value = STATE.user.bankAcc;
  document.getElementById('inpPin').value = STATE.user.pin;
  document.getElementById('inpPhone').value = STATE.user.phone;
  const sel = document.getElementById('inpBank');
  sel.innerHTML = BANKS.map(b=>`<option ${b===STATE.user.bankName?'selected':''}>${b}</option>`).join('');
}
function saveInfo(){
  STATE.user.name = document.getElementById('inpName').value.trim();
  STATE.user.bankAcc = document.getElementById('inpBankAcc').value.trim();
  STATE.user.bankName = document.getElementById('inpBank').value;
  STATE.user.pin = document.getElementById('inpPin').value.trim();
  STATE.user.phone = document.getElementById('inpPhone').value.trim();
  document.getElementById('infoMsg').textContent = "✅ Đã lưu thông tin!";
  renderHome();
}

// ========== CHỌN GAME ĐỂ TẠO ==========
let selectedGames = [];
function openSelectGame(){
  if(!STATE.games.length){ alert('Chưa có game nào!'); return; }
  selectedGames = [];
  renderModalGame();
  document.getElementById('modalSelectGame').classList.remove('hidden');
}
function renderModalGame(){
  const groups = [...new Set(STATE.games.map(g=>g.group))];
  document.getElementById('modalGameBody').innerHTML = groups.map(gr=>`
    <div class="acc-group" data-group="${gr}">
      <div class="acc-head" onclick="this.parentElement.classList.toggle('open')">
        <span>${gr}</span><span class="arr">▼</span>
      </div>
      <div class="acc-body">
        ${STATE.games.filter(g=>g.group===gr).map(g=>{
          const id = STATE.games.indexOf(g);
          const ck = selectedGames.includes(id) ? 'checked' : '';
          return `<div class="g-card ${ck}" data-id="${id}" onclick="toggleGame(${id}, this)">
            <div class="g-dot"></div>
            <div class="g-nm">${g.name}</div>
            <div class="g-ck">${ck?'✓':''}</div>
          </div>`;
        }).join('')}
      </div>
    </div>
  `).join('');
  document.getElementById('selectedInfo').textContent = `Đã chọn ${selectedGames.length} game`;
}
function toggleGame(id, el){
  if(selectedGames.includes(id)){
    selectedGames = selectedGames.filter(x=>x!==id);
    el.classList.remove('checked'); el.querySelector('.g-ck').textContent='';
  } else {
    if(selectedGames.length>=10){ alert('Tối đa 10 game!'); return; }
    const g = STATE.games[id];
    const countInGroup = selectedGames.filter(i=>STATE.games[i].group===g.group).length;
    if(countInGroup>=3){ alert('Mỗi nhóm tối đa 3 game!'); return; }
    selectedGames.push(id);
    el.classList.add('checked'); el.querySelector('.g-ck').textContent='✓';
  }
  document.getElementById('selectedInfo').textContent = `Đã chọn ${selectedGames.length} game`;
}
function startCreate(){
  if(!selectedGames.length){ alert('Chọn ít nhất 1 game'); return; }
  if(!STATE.phones.length){ alert('Kho SĐT trống!'); return; }
  closeModal('modalSelectGame');
  // Hiện modal chọn SĐT
  const sel = document.getElementById('pickPhoneSelect');
  sel.innerHTML = STATE.phones.map((p,i)=>`<option value="${i}">[${i+1}] ${p}</option>`).join('');
  document.getElementById('modalPickPhone').classList.remove('hidden');
}
let runningInterval = null;
function confirmPickPhone(){
  const idx = parseInt(document.getElementById('pickPhoneSelect').value);
  const phone = STATE.phones[idx];
  closeModal('modalPickPhone');
  goPage('run');
  // Chuẩn bị proxy (max 3)
  const maxGroup = Math.max(...selectedGames.map(i=>selectedGames.filter(j=>STATE.games[j].group===STATE.games[i].group).length));
  const proxyList = [];
  for(let i=0;i<3;i++) proxyList.push(STATE.proxies[i]||'');

  // Render tab cards
  document.getElementById('runTabs').innerHTML = selectedGames.map((id,i)=>{
    const g = STATE.games[id];
    return `<div class="tab-card" id="tab-${i}">
      <div class="tc-name">${g.name} <span class="muted small">· ${g.group}</span></div>
      <div class="tc-status">Đang chờ...</div>
      <div class="tc-bar"><div></div></div>
    </div>`;
  }).join('');
  document.getElementById('runStatus').textContent = 'Chuẩn bị chạy...';

  // Giả lập chạy từng tab
  let t = 0;
  runningInterval = setInterval(()=>{
    if(t >= selectedGames.length){ clearInterval(runningInterval); runningInterval=null; document.getElementById('runStatus').textContent = '✅ Hoàn tất tất cả!'; return; }
    const card = document.getElementById('tab-'+t);
    if(!card){ t++; return; }
    card.classList.add('running');
    card.querySelector('.tc-status').textContent = 'Đang đăng ký...';
    const bar = card.querySelector('.tc-bar div');
    let p = 0;
    const inner = setInterval(()=>{
      p += 10 + Math.random()*20;
      if(p>=100){
        p = 100; clearInterval(inner);
        card.classList.remove('running');
        const success = Math.random() > 0.15;
        card.classList.add(success?'done':'fail');
        card.querySelector('.tc-status').textContent = success ? '✅ Thành công' : '❌ Thất bại';
        bar.style.width = '100%';
        if(success){
          const g = STATE.games[selectedGames[t]];
          const rand = Math.random().toString(36).slice(2,8);
          STATE.history.push({
            user: rand, pass: rand.toUpperCase()+"123",
            phone, pin: STATE.user.pin, proxy: proxyList[t]||'',
            game_group: g.group, game_name: g.name
          });
        }
        t++;
      } else {
        bar.style.width = p+'%';
      }
    }, 400);
  }, 2500);
}
function stopRun(){
  if(runningInterval){ clearInterval(runningInterval); runningInterval=null; }
  document.getElementById('runStatus').textContent = '⏹ Đã dừng.';
}

// ========== PROMO ==========
let promoPick = [];
function renderPromoPick(){
  promoPick = [];
  document.getElementById('promoPickList').innerHTML = [...STATE.history].reverse().map((h,i)=>{
    const realIdx = STATE.history.length-1-i;
    return `<div class="pick-row" data-idx="${realIdx}" onclick="togglePromo(${realIdx}, this)">
      <div class="pr-ck"></div>
      <div class="pr-info">
        <div class="pr-game">[${h.game_name}] ${h.game_group}</div>
        <div class="pr-user">${h.user}</div>
      </div>
      <span class="pr-tag">KM</span>
    </div>`;
  }).join('') || '<p class="muted">Chưa có acc nào.</p>';
}
function togglePromo(idx, el){
  if(promoPick.includes(idx)){
    promoPick = promoPick.filter(x=>x!==idx);
    el.classList.remove('checked'); el.querySelector('.pr-ck').textContent='';
  } else {
    if(promoPick.length>=4){ alert('Tối đa 4 acc!'); return; }
    promoPick.push(idx);
    el.classList.add('checked'); el.querySelector('.pr-ck').textContent='✓';
  }
}
function startPromo(){
  if(!promoPick.length){ alert('Chọn ít nhất 1 acc'); return; }
  promoPick.forEach(idx=>{
    const h = STATE.history[idx];
    STATE.promoLog.push({ game:h.game_name, user:h.user, isSuccess: Math.random()>0.2 });
  });
  promoPick = [];
  alert('Đã chạy KM xong! Xem lịch sử KM.');
  goPage('promo-history');
}

// ========== PROMO HISTORY ==========
function renderPromoLog(){
  const ok = STATE.promoLog.filter(x=>x.isSuccess);
  const no = STATE.promoLog.filter(x=>!x.isSuccess);
  let html = '';
  if(ok.length){
    html += `<div class="log-group"><div class="log-title ok">THÀNH CÔNG: ${ok.length}</div>` +
      ok.map(x=>`<div class="log-item"><span class="lg-game">${x.game}:</span><span style="color:var(--green)">${x.user}</span></div>`).join('') + `</div>`;
  }
  if(no.length){
    html += `<div class="log-group"><div class="log-title no">THẤT BẠI: ${no.length}</div>` +
      no.map(x=>`<div class="log-item"><span class="lg-game">${x.game}:</span><span style="color:var(--red)">${x.user}</span></div>`).join('') + `</div>`;
  }
  document.getElementById('promoLog').innerHTML = html || '<p class="muted">Chưa có lịch sử KM.</p>';
}
function clearPromoHistory(){ if(confirm('Xoá toàn bộ?')){ STATE.promoLog=[]; renderPromoLog(); } }

// ========== SETTINGS ==========
function renderSettings(){
  document.getElementById('inpCaptcha').value = STATE.settings.captcha;
  document.getElementById('inpMaxTab').value = STATE.settings.maxTab;
}
function saveSettings(){
  STATE.settings.captcha = document.getElementById('inpCaptcha').value;
  STATE.settings.maxTab = parseInt(document.getElementById('inpMaxTab').value)||4;
  alert('Đã lưu cài đặt!');
}

// ========== UTIL ==========
function copyText(t){ navigator.clipboard.writeText(t); alert('Đã copy!'); }

// ========== INIT ==========
renderHome();