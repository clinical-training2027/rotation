const K = 'ctp_medical_ready_v7';
const OWNER_SESSION_KEY = 'ctp_owner_locked_session_v7';

const ICON_LIBRARY = {
  pulse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  calendar: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
  attendance: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  alarms: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3"/></svg>',
  zoom: '<svg viewBox="0 0 24 24"><rect x="2" y="5" width="15" height="14" rx="2"/><path d="m17 10 5-3v10l-5-3z"/></svg>',
  ann: '<svg viewBox="0 0 24 24"><path d="m3 11 18-5v12L3 13v-2z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  tasks: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="m9 12 2 2 4-4"/></svg>',
  eval: '<svg viewBox="0 0 24 24"><path d="M12 3l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.8 6.1 21l1.2-6.5L2.5 9.9l6.6-.9z"/></svg>',
  media: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-6 6"/></svg>',
  folder: '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 3l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.8 6.1 21l1.2-6.5L2.5 9.9l6.6-.9z"/></svg>',
  admin: '<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>'
};

const CORE_TABS = [
  ['home', 'الرئيسية', 'Home', 'home'],
  ['calendar', 'التقويم', 'Calendar', 'calendar'],
  ['attendance', 'الحضور', 'Attendance', 'attendance'],
  ['alarms', 'المنبهات', 'Alarms', 'alarms'],
  ['zoom', 'Zoom', 'Zoom', 'zoom'],
  ['ann', 'الإعلانات', 'Notices', 'ann'],
  ['chat', 'الدردشة', 'Chat', 'chat'],
  ['tasks', 'المهام', 'Tasks', 'tasks'],
  ['eval', 'التقييمات', 'Evaluations', 'eval'],
  ['media', 'الوسائط', 'Media', 'media']
];

const ALL_PERM_KEYS = [...CORE_TABS.map(t => t[0]), 'admin'];
const STUDENT_PERMS = CORE_TABS.map(t => t[0]);
const SUPERVISOR_PERMS = ['home','calendar','attendance','alarms','zoom','ann','chat','tasks','eval','media'];

const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
const todayStr = () => new Date().toISOString().slice(0, 10);
const nowSecStr = () => new Date().toTimeString().slice(0, 8);
const nowHM = () => new Date().toTimeString().slice(0, 5);
const addDays = d => { const dt = new Date(); dt.setDate(dt.getDate() + d); return dt.toISOString().slice(0, 10); };
const dateAr = () => { try { return new Intl.DateTimeFormat('ar-SA', { weekday:'long', year:'numeric', month:'long', day:'numeric' }).format(new Date()); } catch (e) { return todayStr(); } };
const dateEn = () => { try { return new Intl.DateTimeFormat('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' }).format(new Date()); } catch (e) { return todayStr(); } };

function seed() {
  return {
    lang: 'ar',
    settings: { org:'بوابة تنسيق التدريب السريري', orgEn:'Clinical Training Coordination Portal', showQuickDemo:true, ownerEmail:'', ownerClaimed:false },
    customTabs: [{ id:'ct_guides', titleAr:'الأدلة والنماذج', titleEn:'Guides & Forms', icon:'folder', visible:true, items:[{ id:'ci1', title:'دليل التدريب السريري', url:'https://example.com', note:'مرجع سريع للمتدربين' }] }],
    events: [
      { id:'ev_cal1', title:'مناوبة الطوارئ الصباحية', date:todayStr(), time:'08:00', type:'مناوبة' },
      { id:'ev_cal2', title:'مراجعة الحالات السريرية', date:addDays(2), time:'11:00', type:'Zoom' }
    ],
    users: [
      { id:'owner', role:'owner', roleTitle:'المالك (صلاحيات مطلقة)', name:'مدير البوابة', nameEn:'Portal Owner', email:'', endDate:addDays(365), perms:ALL_PERM_KEYS.slice() },
      { id:'sup1', role:'supervisor', roleTitle:'مشرف سريري', name:'د. خالد منصور', nameEn:'Dr. Khaled Mansour', email:'supervisor@example.com', endDate:addDays(180), perms:SUPERVISOR_PERMS.slice() },
      { id:'st1', role:'student', roleTitle:'طالب نشط', name:'سارة محمد', nameEn:'Sara Mohammed', email:'', endDate:addDays(60), perms:STUDENT_PERMS.slice() },
      { id:'st2', role:'student', roleTitle:'طالب منتهي الفترة', name:'عمر سالم', nameEn:'Omar Salem', email:'', endDate:addDays(-5), perms:STUDENT_PER
