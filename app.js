const K = 'ctp_medical_v4';
const PERMS = [
  ['home', 'الرئيسية', 'Home'],
  ['attendance', 'الحضور والمنبه', 'Attendance'],
  ['eval', 'التقييمات', 'Evaluations'],
  ['tasks', 'المهام', 'Tasks'],
  ['media', 'العرض والوسائط', 'Media Studio'],
  ['admin', 'الإدارة', 'Admin']
];
const ALL_PERMS = PERMS.map(p => p[0]);

const ICONS = {
  home: '<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  attendance: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  eval: '<svg viewBox="0 0 24 24"><path d="M12 3l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.8 6.1 21l1.2-6.5L2.5 9.9l6.6-.9z"/></svg>',
  tasks: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="m9 12 2 2 4-4"/></svg>',
  media: '<svg viewBox="0 0 24 24"><rect x="2" y="4" width="15" height="16" rx="2"/><path d="m17 9 5-3v12l-5-3z"/></svg>',
  admin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/></svg>'
};

const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const todayStr = () => new Date().toISOString().slice(0, 10);
const nowSecStr = () => new Date().toTimeString().slice(0, 8);

function seed() {
  return {
    lang: 'ar',
    settings: { org: 'بوابة تنسيق التدريب السريري', orgEn: 'Clinical Training Coordination Portal', startTime: '08:00', ownerEmail: '', ownerClaimed: false },
    users: [{ id: 'admin', role: 'admin', roleTitle: 'أدمن ومنسق', name: 'المدير العام', nameEn: 'Super Admin', email: '', perms: ALL_PERMS.slice() }],
    media: { introImage: '', heroImage: '', gallery: [], videos: [] }
  };
}

let DB = (() => {
  try { return Object.assign(seed(), JSON.parse(localStorage.getItem(K) || '{}')); }
  catch (e) { return seed(); }
})();
let S = { user: null, tab: 'home', loginRole: null };

function save() { try { localStorage.setItem(K, JSON.stringify(DB)); } catch (e) {} }
const L = () => DB.lang === 'en';
const t = (ar, en) => L() ? en : ar;
const me = () => DB.users.find(u => u.id === S.user);
function toast(m) {
  const el = document.getElementById('tst');
  el.textContent = m;
  el.classList.add('s');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('s'), 2600);
}

function render() {
  document.documentElement.lang = DB.lang;
  document.documentElement.dir = L() ? 'ltr' : 'rtl';
  const u = me();
  if (!u) return renderLogin();
  document.getElementById('app').innerHTML = `
    <header><div class="h-in">
      <div class="h-brand">
        <div class="h-ico">${ICONS.attendance}</div>
        <div>
          <div class="h-title">${esc(L() ? DB.settings.orgEn : DB.settings.org)}</div>
          <div class="h-sub">${esc(u.name)} · ${t('إدارة وتنسيق', 'Admin & Coordinator')}</div>
        </div>
      </div>
      <div class="h-clock"><span class="pulse"></span><b id="hdr-clock">${nowSecStr()}</b></div>
      <div class="h-acts">
        <div class="lang">
          <button class="${!L() ? 'on' : ''}" onclick="DB.lang='ar';save();render()">ع</button>
          <button class="${L() ? 'on' : ''}" onclick="DB.lang='en';save();render()">EN</button>
        </div>
        <button class="h-btn" onclick="S.user=null;render()">${t('خروج', 'Logout')}</button>
      </div>
    </div></header>
    <nav class="tabs">${PERMS.map(([k, ar, en]) => `<button class="${S.tab === k ? 'on' : ''}" onclick="S.tab='${k}';render()">${ICONS[k]}<span>${t(ar, en)}</span></button>`).join('')}</nav>
    <main id="view"></main>`;
  if (S.tab === 'media') renderMedia(document.getElementById('view'));
  else if (S.tab === 'admin') renderAdmin(document.getElementById('view'));
  else document.getElementById('view').innerHTML = `<div class="card"><h2>${t('مرحباً بك في لوحة الإدارة والتنسيق', 'Welcome to Admin & Coordinator Portal')}</h2><p class="note">${t('البريد المثبّت:', 'Locked email:')} <b>${esc(DB.settings.ownerEmail)}</b></p></div>`;
}

function renderLogin() {
  const r = S.loginRole;
  document.getElementById('app').innerHTML = `
    <div class="login-wrap">
      <div class="lcard">
        <div class="brand-row">
          <span class="brand-badge"><span class="pulse"></span>${t('منظومة متابعة حية', 'Live Portal')}</span>
          <div class="lang">
            <button class="${!L() ? 'on' : ''}" onclick="DB.lang='ar';save();render()">ع</button>
            <button class="${L() ? 'on' : ''}" onclick="DB.lang='en';save();render()">EN</button>
          </div>
        </div>
        ${DB.media?.introImage ? `<div style="margin:0 auto 12px;max-width:260px;border-radius:16px;overflow:hidden;border:1.5px solid var(--line)"><img src="${esc(DB.media.introImage)}" style="display:block;width:100%;height:110px;object-fit:cover"></div>` : `<div class="l-logo">${ICONS.attendance}</div>`}
        <h1>${esc(L() ? DB.settings.orgEn : DB.settings.org)}</h1>
        <div class="live-pill"><div><small>${t('التوقيت المباشر', 'Live Time')}</small> <span class="clock" id="login-clock">${nowSecStr()}</span></div><div><b>${DB.settings.startTime}</b></div></div>
        ${!r ? `
          <button class="opt" onclick="S.loginRole='admin';render()"><span class="oi">${ICONS.admin}</span><span>${t('الإدارة والتنسيق (صلاحيات مطلقة)', 'Admin & Coordinator')}<small>${!DB.settings.ownerClaimed ? t('أول مرة: ثبّت إيميلك للدخول الفوري', 'First time: lock your email') : t('دخول المالك والمنسق بإيميلك المثبّت', 'Locked owner login')}</small></span></button>
        ` : (r === 'admin' && !DB.settings.ownerClaimed ? `
          <div id="lerr"></div>
          <label class="lbl">${t('الاسم (اختياري)', 'Name')}<input id="ln" placeholder="${t('المدير العام', 'Super Admin')}"></label>
          <label class="lbl">${t('بريدك الإلكتروني', 'Your Email')}<input id="le" type="email" placeholder="you@example.com"></label>
          <button class="pri fw" onclick="claimOwnerAdmin()">${t('تفعيل ودخول بصلاحيات مطلقة', 'Activate & Enter')}</button>
        ` : `
          <div id="lerr"></div>
          <label class="lbl">${t('البريد الإلكتروني المثبّت', 'Locked Email')}<input id="le" type="email" placeholder="${esc(DB.settings.ownerEmail)}"></label>
          <button class="pri fw" onclick="doOwnerLogin()">${t('دخول', 'Sign In')}</button>
        `)}
      </div>
      <div class="hero" style="${DB.media?.heroImage ? `background:linear-gradient(145deg,rgba(11,65,82,.55),rgba(15,95,118,.55)),url('${esc(DB.media.heroImage)}') center/cover no-repeat` : ''}">
        <div class="ov"><h2>${t('تنسيق سريري أذكى وأدق', 'Smarter Clinical Coordination')}</h2><p>${t('عرض مرئي 60 ثانية، مكتبة فيديوهات، وإدارة كاملة للصور.', '60s reel, multi-video library, and image slots.')}</p></div>
      </div>
    </div>`;
}

function claimOwnerAdmin() {
  const e = (document.getElementById('le').value || '').trim().toLowerCase();
  const n = (document.getElementById('ln')?.value || '').trim();
  if (!e || !e.includes('@')) return document.getElementById('lerr').innerHTML = `<div class="err">${t('أدخل بريداً صحيحاً', 'Invalid email')}</div>`;
  const adm = DB.users[0];
  adm.email = e;
  if (n) { adm.name = n; adm.nameEn = n; }
  adm.perms = ALL_PERMS.slice();
  adm.roleTitle = 'أدمن ومنسق';
  DB.settings.ownerEmail = e;
  DB.settings.ownerClaimed = true;
  save();
  S.user = adm.id;
  toast(t('تم تثبيت إيميلك كأدمن ومنسق', 'Email locked as Admin & Coordinator'));
  render();
}

function doOwnerLogin() {
  const e = (document.getElementById('le').value || '').trim().toLowerCase();
  if (e && e === DB.settings.ownerEmail) { S.user = 'admin'; render(); }
  else document.getElementById('lerr').innerHTML = `<div class="err">${t('الإيميل لا يطابق المثبّت', 'Email mismatch')}</div>`;
}

let REC = { mr: null, chunks: [], stream: null, timer: null, sec: 0 };
function renderMedia(v) {
  const m = DB.media || { gallery: [], videos: [] };
  v.innerHTML = `
    <div class="card">
      <div class="card-h"><h2>${ICONS.media}${t('العرض المرئي (حتى 60 ثانية) ومكتبة الفيديوهات', '60s Reel & Video Library')}</h2><span class="pill c">${m.videos.length}</span></div>
      <div class="row">
        <input id="vid-title" placeholder="${t('عنوان الفيديو', 'Video title')}">
        <button class="pri noflex" id="btn-rec" onclick="toggleRecord60()">${t('تسجيل 60 ثانية', 'Record 60s')}</button>
        <label class="sec noflex">${t('رفع فيديوهات', 'Upload Videos')}<input type="file" accept="video/*" multiple style="display:none" onchange="uploadVideos(this)"></label>
      </div>
      <div id="rec-status" class="note" style="display:none"></div>
      <video id="rec-preview" controls playsinline style="width:100%;max-height:300px;border-radius:14px;background:#0b4152;display:none;margin-bottom:12px"></video>
      <div class="info">${m.videos.map(vid => `<div><video src="${esc(vid.dataUrl)}" controls playsinline style="width:100%;height:140px;object-fit:cover;border-radius:10px"></video><b>${esc(vid.title)}</b><div class="row" style="margin-top:6px"><button class="dng" onclick="deleteVideo('${vid.id}')">${t('حذف', 'Delete')}</button></div></div>`).join('')}</div>
    </div>
    <div class="card">
      <h2>${t('إدارة صور المقدمة والواجهة والمعرض', 'Intro, Hero & Gallery Images')}</h2>
      <div class="row">
        <select id="img-slot" style="max-width:220px"><option value="intro">${t('صورة المقدمة', 'Intro')}</option><option value="hero">${t('صورة الواجهة', 'Hero')}</option><option value="gallery">${t('المعرض', 'Gallery')}</option></select>
        <input id="img-title" placeholder="${t('عنوان الصورة', 'Title')}">
        <label class="pri noflex">${t('اختيار صور', 'Pick Images')}<input type="file" accept="image/*" multiple style="display:none" onchange="uploadImages(this)"></label>
      </div>
      <div class="info">
        <div><small>${t('صورة المقدمة', 'Intro')}</small>${m.introImage ? `<img src="${esc(m.introImage)}" style="width:100%;height:110px;object-fit:cover;border-radius:10px">` : '—'}</div>
        <div><small>${t('صورة الواجهة', 'Hero')}</small>${m.heroImage ? `<img src="${esc(m.heroImage)}" style="width:100%;height:110px;object-fit:cover;border-radius:10px">` : '—'}</div>
        ${(m.gallery || []).map(g => `<div><small>${esc(g.title)}</small><img src="${esc(g.url)}" style="width:100%;height:110px;object-fit:cover;border-radius:10px"><button class="dng" style="margin-top:6px" onclick="delGallery('${g.id}')">${t('حذف', 'Delete')}</button></div>`).join('')}
      </div>
    </div>`;
}

async function toggleRecord60() {
  const st = document.getElementById('rec-status'), btn = document.getElementById('btn-rec'), pv = document.getElementById('rec-preview');
  if (REC.mr && REC.mr.state === 'recording') { REC.mr.stop(); return; }
  try {
    REC.stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    pv.srcObject = REC.stream; pv.style.display = 'block'; pv.muted = true; pv.play();
    REC.chunks = []; REC.sec = 0; REC.mr = new MediaRecorder(REC.stream);
    REC.mr.ondataavailable = e => { if (e.data.size) REC.chunks.push(e.data); };
    REC.mr.onstop = () => {
      clearInterval(REC.timer);
      REC.stream.getTracks().forEach(tr => tr.stop());
      pv.srcObject = null; pv.muted = false;
      const r = new FileReader();
      r.onload = () => {
        DB.media.videos.unshift({ id: 'v' + Date.now(), title: (document.getElementById('vid-title')?.value || '').trim() || `Reel #${DB.media.videos.length + 1}`, duration: REC.sec || 60, dataUrl: r.result });
        save(); renderMedia(document.getElementById('view'));
      };
      r.readAsDataURL(new Blob(REC.chunks, { type: 'video/webm' }));
      btn.textContent = t('تسجيل 60 ثانية', 'Record 60s');
    };
    REC.mr.start(); btn.textContent = t('إيقاف', 'Stop'); st.style.display = 'block';
    REC.timer = setInterval(() => { REC.sec++; st.textContent = `${REC.sec} / 60s`; if (REC.sec >= 60) REC.mr.stop(); }, 1000);
  } catch (e) { toast(t('تعذر الوصول للكاميرا', 'Camera error')); }
}

function uploadVideos(inp) {
  Array.from(inp.files || []).forEach((f, i) => {
    const r = new FileReader();
    r.onload = () => { DB.media.videos.unshift({ id: 'v' + Date.now() + '_' + i, title: f.name, duration: 60, dataUrl: r.result }); save(); renderMedia(document.getElementById('view')); };
    r.readAsDataURL(f);
  });
}
function deleteVideo(id) { DB.media.videos = DB.media.videos.filter(x => x.id !== id); save(); renderMedia(document.getElementById('view')); }

function uploadImages(inp) {
  const slot = document.getElementById('img-slot')?.value || 'gallery', title = (document.getElementById('img-title')?.value || '').trim();
  Array.from(inp.files || []).forEach((f, i) => {
    const r = new FileReader();
    r.onload = () => {
      const url = r.result;
      if (slot === 'intro') DB.media.introImage = url;
      else if (slot === 'hero') DB.media.heroImage = url;
      DB.media.gallery.unshift({ id: 'g' + Date.now() + '_' + i, title: title || f.name, url });
      save(); renderMedia(document.getElementById('view'));
    };
    r.readAsDataURL(f);
  });
}
function delGallery(id) { DB.media.gallery = DB.media.gallery.filter(g => g.id !== id); save(); renderMedia(document.getElementById('view')); }

function renderAdmin(v) {
  v.innerHTML = `<div class="card"><h2>${t('إدارة البريد المثبّت والنسخ الاحتياطي', 'Owner Email & Backup')}</h2>
    <div class="row"><input id="owner-lock-email" type="email" value="${esc(DB.settings.ownerEmail || '')}"><button class="pri noflex" onclick="lockOwnerEmail()">${t('تثبيت الإيميل', 'Lock Email')}</button></div>
    <div class="row"><button class="sec" onclick="exportBackup()">${t('تصدير JSON', 'Export JSON')}</button><label class="sec noflex">${t('استيراد JSON', 'Import JSON')}<input type="file" accept="application/json" style="display:none" onchange="importBackup(this)"></label></div></div>`;
}

function lockOwnerEmail() {
  const e = (document.getElementById('owner-lock-email').value || '').trim().toLowerCase();
  if (!e.includes('@')) return;
  DB.settings.ownerEmail = e; DB.settings.ownerClaimed = true; DB.users[0].email = e;
  save(); toast(t('تم التثبيت', 'Locked')); render();
}

function exportBackup() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(DB, null, 2)], { type: 'application/json' }));
  a.download = `portal-backup-${todayStr()}.json`;
  a.click();
}

function importBackup(inp) {
  const f = inp.files?.[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => { try { DB = Object.assign(seed(), JSON.parse(r.result)); save(); render(); } catch (e) { toast('Invalid JSON'); } };
  r.readAsText(f);
}

setInterval(() => {
  const hc = document.getElementById('hdr-clock'), lc = document.getElementById('login-clock');
  if (hc) hc.textContent = nowSecStr();
  if (lc) lc.textContent = nowSecStr();
}, 1000);

render();
