"use strict";
/* دفتري — تصميم: عبد الحسيب منيب الأفغاني
   دفتر واحد لكل شيء: اليوم، والمهام، والمسائل العلمية، والمؤلفات، والملاحظات، والحسابات، والأفكار، واليوميات، والخزانة السرّية. */

const KINDS = ["ملاحظة", "تصحيح", "إضافة", "مهمة", "مسألة", "تذكير"];
const NOTE_KINDS = ["ملاحظة", "تصحيح", "إضافة"];
const BOOK_STATUS = ["فكرة", "قيد العمل", "مسودة", "قيد المراجعة", "مكتمل", "منشور"];
const BOOK_TYPES = ["تأليف", "شرح", "تفسير", "اختصار", "تلخيص", "تعريب", "ترجمة", "تحقيق", "تهذيب", "ترتيب", "تشجير", "تصحيح وتنسيق", "متن", "مصحف", "تطبيق", "أخرى"];
const CATS = ["القرآن الكريم", "التفسير وعلوم القرآن", "متون الحديث", "الحديث وشروحه", "مختصرات شروح الحديث", "العقيدة", "الرقية والأذكار", "الخطب والمواعظ", "النحو والصرف", "الفرائض", "اللغة والبلاغة", "السيرة النبوية", "الحج والعمرة", "تعليم قراءة القرآن", "أخرى"];
const catIdx = c => { const i = CATS.indexOf(c || "أخرى"); return i < 0 ? CATS.length : i; };
const PRIORITY = ["عادية", "مهمة", "عاجلة"];
const REPEAT = { "": "لا يتكرر", daily: "كل يوم", weekly: "كل أسبوع", monthly: "كل شهر" };
const BABS = ["العقيدة", "الطهارة", "الصلاة", "الجنائز", "الزكاة", "الصيام", "الحج", "الأطعمة والذبائح", "الأيمان والنذور", "المعاملات", "النكاح والأسرة", "المواريث", "اللباس والزينة", "القرآن والتفسير", "الحديث", "النحو والصرف", "الآداب", "نوازل معاصرة", "أخرى"];
const MSTATUS = ["قيد البحث", "حُرِّر الراجح", "سؤال وارد"];
const TXK = { out: "خارج", in: "داخل", lend: "دين لي", borrow: "دين عليّ" };
const CURS = ["ر.ع", "$", "؋", "روبية", "ر.س", "€"];
const DATA_KEY = "daftar-data-v1", SET_KEY = "daftar-settings-v1";

let S = { books: [], entries: [], tx: [], vault: null, meta: {} };
let CFG = { owner: "", repo: "daftari-data", branch: "main", path: "data/daftar.json", token: "", auto: true, hideAmt: false, lockMin: 5 };
let view = { v: "home" }, q = "", qf = false, F = {};
const OPEN = new Set();   // ما فُتح من المطويّات

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = s => String(s || "").replace(/[ً-ْٰـ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/[ىي]/g, "ي").replace(/ة/g, "ه").replace(/ک/g, "ك").replace(/ی/g, "ي").toLowerCase();
const LOC = () => (window.LOC ? window.LOC() : "ar-EG");
const HIJ = () => (LOC() === "ar-EG" ? "ar-SA-u-ca-islamic-umalqura-nu-arab" : LOC().replace(/-u-.*$/, "") + "-u-ca-islamic-umalqura");
const num = n => Number(n).toLocaleString(LOC(), { maximumFractionDigits: 2 });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const now = () => Date.now();
const live = a => (a || []).filter(x => !x.deleted);
const ICON = {
  task: '<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11"/><path d="m3 6 1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/></svg>',
  masala: '<svg viewBox="0 0 24 24"><path d="M12 3 3 8l9 5 9-5zM6 10.5V16c3 2.5 9 2.5 12 0v-5.5"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 5.5C6.5 4 9.5 4 12 5.5v14c-2.5-1.5-5.5-1.5-8 0zM20 5.5C17.5 4 14.5 4 12 5.5v14c2.5-1.5 5.5-1.5 8 0z"/></svg>',
  note: '<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/></svg>',
  money: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14.5h2"/></svg>',
  idea: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
  day: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="17" rx="2"/><path d="M8 2v4M16 2v4M4 9h16"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/></svg>',
  rep: '<svg viewBox="0 0 24 24" style="width:14px;height:14px"><path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/></svg>',
  chev: '<svg viewBox="0 0 24 24" class="chev"><path d="m6 9 6 6 6-6"/></svg>',
  out: '<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  in: '<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  calc: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8.5 12h1M11.5 12h1M14.5 12h1M8.5 15.5h1M11.5 15.5h1M14.5 15.5h1M8.5 19h1M11.5 19h4"/></svg>'
};

function hl(s) {
  // ٢٫٢: الروابط في النصوص تُفتح بالضغط عليها
  const e = esc(s).replace(/https?:\/\/[^\s<>"']+[^\s<>"'.,،؛:)\]]/g, u => `<span class="lnkw"><a href="${u}" target="_blank" rel="noopener" class="lnk">${u}</a><button class="lcp" onclick="event.stopPropagation();event.preventDefault();copyText('${u}')">نسخ</button></span>`);
  if (!q) return e;
  const qq = esc(q.trim()).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); if (!qq) return e;
  return e.split(/(<[^>]+>)/).map(p => p.startsWith("<") ? p : p.replace(new RegExp(qq, "g"), m => "<mark>" + m + "</mark>")).join("");
}
function fmtDate(t, withTime) {
  if (!t) return ""; const d = new Date(t); if (isNaN(d)) return "";
  try { const o = { day: "numeric", month: "long" }; if (d.getFullYear() !== new Date().getFullYear()) o.year = "numeric"; if (withTime) { o.hour = "numeric"; o.minute = "2-digit"; } return d.toLocaleString(LOC(), o); }
  catch (e) { return d.toISOString().slice(0, 16).replace("T", " "); }
}
function hijriToday() {
  const d = new Date();
  try {
    const h = d.toLocaleDateString(HIJ(), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const g = d.toLocaleDateString(LOC(), { day: "numeric", month: "long", year: "numeric" });
    return h + " — " + g;
  } catch (e) { return d.toLocaleDateString(); }
}
const dayStart = (t = now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const dayEnd = (t = now()) => dayStart(t) + 864e5 - 1;
const dayKey = t => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2800); }

/* ---------- كشف الأسرار: المفاتيح والرموز لا تُكتب في القيود العادية ---------- */
const SECRET_RE = /(sk_[A-Za-z0-9]{20,}|gsk_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_\-]{30,}|AQ\.[A-Za-z0-9_\-]{20,}|sk-ant-[A-Za-z0-9_\-]{20,}|sk-[A-Za-z0-9]{32,}|github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|xox[abp]-[A-Za-z0-9\-]{20,}|(?:^|[^A-Za-z0-9])[A-Za-z0-9_\-]{40,}(?:$|[^A-Za-z0-9]))/;
const CODE_RE = /(الرمز|رمز|رموز|كلمة السر|كلمة المرور|كلمات السر|المفتاح|مفتاح|password|passcode|pin)[^\n]{0,40}?(?:^|[^0-9])[0-9]{4,}(?:$|[^0-9])/i;
function secretIn(s) { s = String(s || ""); if (SECRET_RE.test(s.replace(/https?:\/\/\S+/g, ""))) return "key"; if (CODE_RE.test(s)) return "code"; return ""; }
const entrySecret = e => !e || e.deleted || e.notSecret ? "" : secretIn([e.title, e.text, e.positions, e.rajih, e.dalil, e.sources, e.place].join("\n"));
const txSecret = t => !t || t.deleted || t.notSecret ? "" : secretIn([t.note, t.party].join("\n"));

/* ---------- التخزين على الجهاز ---------- */
const Cap = (function () {
  try {
    const C = window.Capacitor; if (!C || !(C.isNativePlatform && C.isNativePlatform())) return null;
    const reg = (window.capacitorExports && window.capacitorExports.registerPlugin) || C.registerPlugin;
    if (!reg) return C.Plugins || null;
    return { Preferences: reg("Preferences"), LocalNotifications: reg("LocalNotifications"), App: reg("App") };
  } catch (e) { return null; }
})();
// ٢٫٣: التخزين الأساسي في IndexedDB (لا حدّ عمليًّا لطول الكتابة)، ونسخة في Preferences/localStorage ما دامت دون ٢ م.ب
const IDB = (() => { let p = null; return () => p || (p = new Promise(res => { try { const r = indexedDB.open("daftar-store", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } })); })();
const idbGet = async k => { const db = await IDB(); if (!db) return null; return new Promise(res => { try { const q = db.transaction("kv").objectStore("kv").get(k); q.onsuccess = () => res(q.result == null ? null : q.result); q.onerror = () => res(null); } catch (e) { res(null); } }); };
const idbSet = async (k, v) => { const db = await IDB(); if (!db) return false; return new Promise(res => { try { const t = db.transaction("kv", "readwrite"); t.objectStore("kv").put(v, k); t.oncomplete = () => res(true); t.onerror = t.onabort = () => res(false); } catch (e) { res(false); } }); };
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
const Store = {
  async get(k) {
    try { const v = await idbGet(k); if (v) return v; } catch (e) { }
    try { if (Cap && Cap.Preferences) { const r = await Cap.Preferences.get({ key: k }); if (r && r.value) return r.value; } } catch (e) { }
    try { return localStorage.getItem(k); } catch (e) { return null; }
  },
  async set(k, v) {
    let ok = false;
    try { ok = await idbSet(k, v); } catch (e) { }
    const small = v.length < 2e6;
    try { if (Cap && Cap.Preferences && (small || !ok)) { await Cap.Preferences.set({ key: k, value: v }); ok = true; } } catch (e) { }
    try { if (small || !ok) { localStorage.setItem(k, v); ok = true; } else localStorage.removeItem(k); } catch (e) { }
    return ok;
  }
};
let saveT = null;
function persist(changed) {
  if (changed) { S.meta.dirty = true; setDot("pending"); }
  clearTimeout(saveT);
  saveT = setTimeout(() => Store.set(DATA_KEY, JSON.stringify(S)), 150);
  if (changed && CFG.auto && CFG.token) { clearTimeout(persist.st); persist.st = setTimeout(() => sync(true), 15000); }
}
async function loadAll() {
  try { const c = await Store.get(SET_KEY); if (c) CFG = Object.assign(CFG, JSON.parse(c)); } catch (e) { }
  if (!CFG.repo) CFG.repo = "daftari-data";
  try { const d = await Store.get(DATA_KEY); if (d) S = Object.assign({ books: [], entries: [], tx: [], vault: null, meta: {} }, JSON.parse(d)); } catch (e) { }
  if (!S.tx) S.tx = [];
  if (S.meta.seeded && (S.meta.seedV || 1) < (window.SEED_VERSION || 1)) {
    const stamps = window.SEED_STAMPS || [], have = new Map(S.books.map(b => [b.id, b]));
    (window.SEED_BOOKS || []).forEach(b => {
      const o = have.get(b.id);
      if (!o) { S.books.push(Object.assign({}, b)); return; }
      if (o.deleted) return;
      if (stamps.includes(o.updatedAt) || o.updatedAt === b.updatedAt) Object.assign(o, b);
      else { if (!o.cat) o.cat = b.cat; if (!o.libIds) o.libIds = b.libIds; }
    });
    Object.entries(window.SEED_MERGE || {}).forEach(([from, to]) => {
      const o = S.books.find(b => b.id === from); if (!o || o.deleted) return;
      S.entries.forEach(e => { if (e.bookId === from) { e.bookId = to; e.updatedAt = now(); } });
      Object.assign(o, { deleted: true, updatedAt: now() });
    });
    S.meta.seedV = window.SEED_VERSION; persist(true);
  }
  if (!S.meta.seeded) {
    const have = new Set(S.books.map(b => b.id));
    (window.SEED_BOOKS || []).forEach(b => { if (!have.has(b.id)) S.books.push(Object.assign({}, b)); });
    S.meta.seeded = true; S.meta.seedV = window.SEED_VERSION || 1; S.meta.created = now(); persist(false);
  }
}
function setLH(n) { CFG.lh = n; saveCfg(); document.body.classList.remove("lh1", "lh2", "lh3"); document.body.classList.add("lh" + n); keep(); }
function saveCfg() { return Store.set(SET_KEY, JSON.stringify(CFG)); }

/* ---------- العمليات على البيانات ---------- */
const bookById = id => S.books.find(b => b.id === id && !b.deleted);
const entryById = id => S.entries.find(x => x.id === id);
const entriesOf = id => live(S.entries).filter(e => e.bookId === id);
function upsert(arr, obj) { const i = arr.findIndex(x => x.id === obj.id); obj.updatedAt = now(); if (i >= 0) arr[i] = obj; else arr.push(obj); persist(true); }
function remove(arr, id) { const i = arr.findIndex(x => x.id === id); if (i < 0) return; arr[i] = { id, deleted: true, updatedAt: now() }; persist(true); }
const sortedBooks = () => live(S.books).sort((a, b) => catIdx(a.cat) - catIdx(b.cat) || (a.order ?? 9999) - (b.order ?? 9999) || (a.createdAt || 0) - (b.createdAt || 0));
const isTask = e => e.kind === "مهمة" || e.kind === "تذكير";
const dueT = e => e.due ? new Date(e.due).getTime() : null;
function nextDue(t, rep) {
  const d = new Date(t), n = new Date();
  do { if (rep === "daily") d.setDate(d.getDate() + 1); else if (rep === "weekly") d.setDate(d.getDate() + 7); else if (rep === "monthly") d.setMonth(d.getMonth() + 1); else break; } while (d.getTime() <= n.getTime() - 864e5 + 1);
  return d.toISOString();
}

/* ---------- التذكيرات ---------- */
const LN = Cap && Cap.LocalNotifications ? Cap.LocalNotifications : null;
function nid(id) { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h) % 2000000000 + 1; }
function needsAlert(e) { return !e.deleted && !e.done && e.due && isTask(e) && e.dueTime !== false; }
async function rescheduleAll() {
  if (!LN) return;
  try {
    const p = await LN.checkPermissions(); if (p.display !== "granted") { const r = await LN.requestPermissions(); if (r.display !== "granted") return; }
    const pend = await LN.getPending(); if (pend.notifications.length) await LN.cancel({ notifications: pend.notifications.map(n => ({ id: n.id })) });
    const list = S.entries.filter(e => needsAlert(e) && dueT(e) - (e.remind || 0) * 6e4 > now()).slice(0, 60).map(e => {
      const b = bookById(e.bookId);
      return { id: nid(e.id), title: (e.kind === "تذكير" ? "تذكير" : "مهمة") + (b ? " — " + b.title : ""), body: (e.text || "").slice(0, 180), schedule: { at: new Date(dueT(e) - (e.remind || 0) * 6e4), allowWhileIdle: true } };
    });
    S.tx.filter(t => !t.deleted && !t.settled && t.due && (t.kind === "lend" || t.kind === "borrow") && new Date(t.due).getTime() > now()).slice(0, 20).forEach(t => list.push({ id: nid(t.id), title: "موعد سداد", body: (TXK[t.kind] + ": " + (t.party || "") + " " + t.amount + " " + (t.cur || "")).trim(), schedule: { at: new Date(t.due), allowWhileIdle: true } }));
    if (list.length) await LN.schedule({ notifications: list });
  } catch (err) { console.log("notif", err); }
}
function webAlerts() {
  if (LN) return;
  const t = now();
  for (const e of S.entries) {
    if (!needsAlert(e) || e.alerted) continue;
    const d = dueT(e) - (e.remind || 0) * 6e4;
    if (d <= t && t - d < 3 * 864e5) {
      e.alerted = true; persist(false);
      const b = bookById(e.bookId), title = (e.kind === "تذكير" ? "تذكير" : "مهمة") + (b ? " — " + b.title : "");
      try { if ("Notification" in window && Notification.permission === "granted") new Notification(title, { body: e.text || "" }); } catch (x) { }
      toast(title + ": " + (e.text || "").slice(0, 60));
    }
  }
}
function askNotifPermission() {
  if (LN) { rescheduleAll(); return; }
  try { if ("Notification" in window && Notification.permission === "default") Notification.requestPermission(); } catch (e) { }
}

/* ---------- المزامنة مع GitHub ---------- */
function setDot(c) { const d = $("#syncDot"); if (d) d.className = "dot " + (c || ""); }
const b64e = s => { const by = new TextEncoder().encode(s); let bin = ""; for (let i = 0; i < by.length; i += 0x8000) bin += String.fromCharCode.apply(null, by.subarray(i, i + 0x8000)); return btoa(bin); };
const b64d = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), c => c.charCodeAt(0)));
function ghURL() { return `https://api.github.com/repos/${encodeURIComponent(CFG.owner.trim())}/${encodeURIComponent(CFG.repo.trim())}/contents/${CFG.path.trim().split("/").map(encodeURIComponent).join("/")}`; }
const ghH = extra => Object.assign({ "Authorization": "Bearer " + CFG.token.trim(), "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }, extra || {});
async function ghGet() {
  const r = await fetch(ghURL() + "?ref=" + encodeURIComponent(CFG.branch.trim() || "main") + "&t=" + now(), { headers: ghH(), cache: "no-store" });
  if (r.status === 404) return { sha: null, data: null };
  if (!r.ok) throw new Error(ghErr(r.status));
  const j = await r.json();
  let text = j.content ? b64d(j.content) : "";
  if (!text && j.size > 0) {
    const r2 = await fetch(ghURL() + "?ref=" + encodeURIComponent(CFG.branch.trim() || "main"), { headers: ghH({ "Accept": "application/vnd.github.raw+json" }), cache: "no-store" });
    if (!r2.ok) throw new Error(ghErr(r2.status)); text = await r2.text();
  }
  return { sha: j.sha, data: text ? JSON.parse(text) : null };
}
async function ghPut(obj, sha) {
  const body = { message: "تحديث دفتري " + new Date().toISOString().slice(0, 16).replace("T", " "), content: b64e(JSON.stringify(obj, null, 1)), branch: CFG.branch.trim() || "main" };
  if (sha) body.sha = sha;
  const r = await fetch(ghURL(), { method: "PUT", headers: ghH({ "Content-Type": "application/json" }), body: JSON.stringify(body) });
  if (r.status === 409 || r.status === 422) return { conflict: true };
  if (!r.ok) throw new Error(ghErr(r.status));
  return { ok: true };
}
function ghErr(s) { return s === 401 ? "الرمز (Token) غير صحيح أو منتهي." : s === 403 ? "الرمز لا يملك صلاحية الكتابة في هذا المستودع." : s === 404 ? "لم يُعثر على المستودع؛ تأكد من اسم الحساب والمستودع." : "خطأ من GitHub (" + s + ")."; }
function mergeArr(a, b) {
  const m = new Map();
  for (const x of a || []) m.set(x.id, x);
  for (const y of b || []) { const x = m.get(y.id); if (!x || (y.updatedAt || 0) > (x.updatedAt || 0)) m.set(y.id, y); }
  return [...m.values()];
}
const newer = (a, b) => !a ? b : !b ? a : ((b.updatedAt || 0) > (a.updatedAt || 0) ? b : a);
let syncing = false;
async function sync(quiet) {
  if (syncing) return;
  if (!CFG.token || !CFG.owner || !CFG.repo) { if (!quiet) { toast("اضبط المزامنة أولاً من الإعدادات"); go("settings"); } return; }
  if (navigator.onLine === false) { setDot("pending"); if (!quiet) toast("لا يوجد اتصال بالإنترنت؛ ستُحفظ التغييرات على الجهاز"); return; }
  syncing = true; setDot("pending"); $("#btnSync").classList.add("spin");
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      const remote = await ghGet();
      const rd = remote.data || { books: [], entries: [] };
      const books = mergeArr(S.books, rd.books), entries = mergeArr(S.entries, rd.entries), tx = mergeArr(S.tx, rd.tx), vault = await vaultMerge(S.vault, rd.vault || null);
      // حارس الأسرار: قيد فيه مفتاح أو رمز لا يُرفع أبدًا، ويبقى في الجهاز حتى يُنقل إلى الخزانة
      const held = entries.filter(entrySecret).length + tx.filter(txSecret).length;
      const out = { app: "دفتري", version: 2, savedAt: new Date().toISOString(), books: sortB(books), entries: sortB(entries.filter(e => !entrySecret(e))), tx: sortB(tx.filter(t => !txSecret(t))), vault: vault || null };
      const same = remote.data && JSON.stringify(sortB(rd.books || [])) === JSON.stringify(out.books) && JSON.stringify(sortB(rd.entries || [])) === JSON.stringify(out.entries) && JSON.stringify(sortB(rd.tx || [])) === JSON.stringify(out.tx) && JSON.stringify(rd.vault || null) === JSON.stringify(out.vault);
      S.books = books; S.entries = entries; S.tx = tx; S.vault = vault;
      if (!same) { const r = await ghPut(out, remote.sha); if (r.conflict) continue; }
      S.meta.lastSync = now(); S.meta.dirty = false; S.meta.syncErr = ""; S.meta.held = held; persist(false);
      if ((S.meta.vUp || []).length || (S.meta.vRm || []).length) { try { await vSyncFiles(); } catch (e) { } }
      setDot(held ? "err" : "ok"); if (!quiet) toast(held ? `تمت المزامنة، وبقي ${num(held)} قيد فيه سرّ لم يُرفع` : "تمت المزامنة"); render(); rescheduleAll();
      return;
    }
    throw new Error("تعارض متكرر، حاول بعد قليل.");
  } catch (e) {
    setDot("err"); S.meta.syncErr = String(e.message || e); persist(false);
    if (!quiet) toast("تعذّرت المزامنة: " + (e.message || e));
  } finally { syncing = false; $("#btnSync").classList.remove("spin"); }
}
const sortB = a => [...a].sort((x, y) => String(x.id).localeCompare(String(y.id)));

/* ---------- الخزانة السرّية: مشفّرة بكلمة سرّك (PBKDF2 + AES-GCM)، ولا يُحفظ منها نص ظاهر في أي مكان ---------- */
const V = { key: null, items: null, folders: null, t: null };
const u8 = b => new Uint8Array(b), toB64 = b => { const u = u8(b); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }, fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function vDerive(pass, salt, iter) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function vSeal() {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, V.key, new TextEncoder().encode(JSON.stringify({ items: V.items, folders: V.folders || [] })));
  S.vault = Object.assign({}, S.vault, { iv: toB64(iv), ct: toB64(ct), updatedAt: now() }); persist(true);
}
async function vCreate(pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iter = 310000;
  V.key = await vDerive(pass, salt, iter); V.items = []; V.folders = [];
  S.vault = { v: 1, kdf: "PBKDF2-SHA256", iter, salt: toB64(salt), createdAt: now() };
  await vSeal(); vTouch();
}
async function vOpen(pass) {
  const v = S.vault; const key = await vDerive(pass, fromB64(v.salt), v.iter || 310000);
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(v.iv) }, key, fromB64(v.ct));   // يفشل إن كانت الكلمة خطأ
  { const o = JSON.parse(new TextDecoder().decode(pt)); V.key = key; V.items = o.items || []; V.folders = o.folders || []; } vTouch();
  if (S.vaultAlt && S.vaultAlt.ct) {
    try { const k2 = S.vaultAlt.salt === v.salt ? key : await vDerive(pass, fromB64(S.vaultAlt.salt), S.vaultAlt.iter || 310000); const o2 = await vDecryptWith(S.vaultAlt, k2); const n0 = V.items.length; V.items = vMergeItems(V.items, o2.items); V.folders = vMergeItems(V.folders, o2.folders); delete S.vaultAlt; await vSeal(); toast(V.items.length > n0 ? "دُمجت أسرار من جهازك الآخر" : "الخزانة محدَّثة"); }
    catch (e) { }
  }
}
function vLock() { V.key = null; V.items = null; V.folders = null; clearTimeout(V.t); vOutClean(); vSecure(false); if (CALC.on || view.v === "vault") { view = { v: "calc" }; render(); } }
// ٢٫١: دمج الخزانة بين الأجهزة بلا ضياع: إن عُدّلت في جهازين قبل المزامنة دُمجت أسرارهما (إذا فُتحت الخزانة بكلمتها)
const vMergeItems = (a, b) => { const m = new Map(); for (const i of [...(a || []), ...(b || [])]) { const o = m.get(i.id); if (!o || (i.at || "") > (o.at || "")) m.set(i.id, i); } return [...m.values()]; };
async function vDecryptWith(v, key) { const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(v.iv) }, key, fromB64(v.ct)); const o = JSON.parse(new TextDecoder().decode(pt)); return { items: o.items || [], folders: o.folders || [] }; }
async function vaultMerge(a, b) {
  if (!a || !b || a.ct === b.ct) return newer(a, b);
  const win = newer(a, b), lose = win === a ? b : a, last = S.meta.lastSync || "";
  if (win === b && V.key) {   // جاءت خزانة أحدث من جهاز آخر والخزانة مفتوحة هنا
    if (b.salt === a.salt) { try { const o = await vDecryptWith(b, V.key); V.items = vMergeItems(o.items, V.items); V.folders = vMergeItems(o.folders, V.folders); S.vault = b; await vSeal(); return S.vault; } catch (e) { } }
    vLock();   // تغيّرت كلمة السر في الجهاز الآخر: تُقفل هنا ولا يُكتب فوقها
  }
  if ((a.updatedAt || "") > last && (b.updatedAt || "") > last) { S.vaultAlt = lose; }
  return win;
}
function vTouch() { clearTimeout(V.t); V.t = setTimeout(() => { vLock(); }, (CFG.lockMin || 5) * 6e4); }
async function vAdd(item) { V.items.push(Object.assign({ id: "v" + uid(), at: now() }, item)); await vSeal(); vTouch(); }

/* ---------- التنقل والعرض ---------- */
function go(v, id, opts) {
  if (CALC.on && v !== "calc" && v !== "vault") v = "calc";   // الحاسبة المستقلة: لا يظهر شيء من الدفتر
  if (v === "vault" && !V.items) v = "calc";   // ٢٫٣: الخزانة لا تُرى ولا يُعرف مكانها؛ لا تُفتح إلا من الحاسبة برقمها
  view = Object.assign({ v, id }, opts || {}); q = ""; qf = false;
  render(); window.scrollTo(0, 0);
}
function setNav() {
  const m = { home: "home", tasks: "tasks", settings: "settings" };
  document.querySelectorAll("#nav button[data-v]").forEach(b => b.classList.toggle("on", b.dataset.v === (m[view.v] || "hub")));
}
function render() {
  setNav(); document.body.classList.toggle("calcview", view.v === "calc");
  const fn = { home: vHome, tasks: vTasks, hub: vHub, masail: vMasail, books: vBooks, book: vBook, notes: vNotes, money: vMoney, ideas: vIdeas, journal: vJournal, vault: vVault, calc: vCalc, search: vSearch, settings: vSettings }[view.v] || vHome;
  const y = window.scrollY; $("#app").innerHTML = fn(); { const dl = $("#dLang"); if (dl && window.langPick) langPick(dl); } if (render.keep) { window.scrollTo(0, y); render.keep = false; }
  if (qf) { const s = $("#q"); if (s) { s.focus(); const L = s.value.length; s.setSelectionRange(L, L); } }
}
const keep = () => { render.keep = true; render(); };
const searchBox = ph => `<input id="q" class="search" placeholder="${ph}" value="${esc(q)}" oninput="q=this.value;qf=true;render()">`;
const back = (to, label) => `<button class="back" onclick="go('${to}')">→ ${label}</button>`;
function heldBanner() {
  const n = live(S.entries).filter(entrySecret).length + live(S.tx).filter(txSecret).length;
  return n ? `<div class="warnbox" style="margin-bottom:12px"><b>${num(n)} قيد فيه مفتاح أو رمز.</b> لا يُرفع إلى المستودع، ويبقى في هذا الجهاز وحده.</div>` : "";
}

/* ---------- اليوم ---------- */
function todayTasks() {
  const end = dayEnd();
  return live(S.entries).filter(e => isTask(e) && !e.done && e.due && dueT(e) <= end).sort((a, b) => dueT(a) - dueT(b));
}
function vHome() {
  const es = live(S.entries), tt = todayTasks(), doneToday = es.filter(e => isTask(e) && e.doneAt && e.doneAt >= dayStart()).slice(0, 3);
  const soon = es.filter(e => isTask(e) && !e.done && e.due && dueT(e) > dayEnd() && dueT(e) < now() + 7 * 864e5).sort((a, b) => dueT(a) - dueT(b)).slice(0, 6);
  let h = heldBanner();
  if (!CFG.token) h += `<div class="card tap" style="border-color:var(--gold)" onclick="go('settings')"><div class="help"><b style="color:var(--green)">المزامنة غير مفعّلة في هذا الجهاز.</b> اضغط هنا لتفعيلها.</div></div>`;
  h += `<div class="capture"><textarea id="cap" placeholder="اكتب ما يخطر لك الآن، ثم اختر نوعه…"></textarea><div class="chips">
    <button class="chip on" onclick="capSave('مهمة')">مهمة لليوم</button><button class="chip" onclick="capSave('مسألة')">مسألة</button><button class="chip" onclick="capSave('ملاحظة')">ملاحظة</button><button class="chip" onclick="capSave('حساب')">حساب</button><button class="chip" onclick="capSave('فكرة')">فكرة</button><button class="chip" onclick="capSave('يومية')">يومية</button></div></div>`;
  h += `<h2 class="sec">مهام اليوم<button class="more" onclick="go('tasks')">كل المهام ←</button></h2>`;
  if (!tt.length && !doneToday.length) h += `<div class="empty">لا مهام لليوم. دوّن واحدة من الأعلى.</div>`;
  else h += `<div class="list">${tt.map(taskRow).join("")}${doneToday.filter(e => e.done).map(taskRow).join("")}</div>`;
  if (soon.length) h += `<h2 class="sec">قادمة هذا الأسبوع</h2><div class="rem">${soon.map(e => `<div onclick="entryForm(null,'${e.id}')"><b>${esc(fmtDue(e))}</b><span class="sub">${esc((e.text || "").slice(0, 50))}</span></div>`).join("")}</div>`;
  h += `<h2 class="sec">دفاتري</h2>` + hubTiles();
  return h;
}
function hubTiles() {
  const es = live(S.entries), c = k => es.filter(e => e.kind === k).length;
  const open = es.filter(e => isTask(e) && !e.done).length;
  const t = (v, ic, name, sub, cls) => `<button class="tile ${cls || ""}" onclick="go('${v}')">${ICON[ic]}<b>${name}</b><span>${sub}</span></button>`;
  return `<div class="grid2 wide">${t("tasks", "task", "المهام", open ? num(open) + " مفتوحة" : "اليوم والقادمة والمشاريع")}${t("masail", "masala", "المسائل العلمية", num(c("مسألة")) + " مسألة بالأبواب")}${t("books", "book", "المؤلفات", num(live(S.books).length) + " عنوانًا")}${t("notes", "note", "الملاحظات", num(es.filter(e => NOTE_KINDS.includes(e.kind)).length) + " ملاحظة")}${t("money", "money", "الحسابات", "الداخل والخارج والديون")}${t("ideas", "idea", "الأفكار", num(c("فكرة")) + " فكرة")}${t("journal", "day", "اليوميات", "ما جرى في كل يوم")}${t("calc", "calc", "الحاسبة", "حاسبة سريعة")}</div>`;
}
function vHub() { return `<h2 class="sec" style="margin-top:4px">الدفاتر</h2>` + heldBanner() + hubTiles(); }
function capSave(kind) {
  const t = ($("#cap").value || "").trim();
  if (kind === "حساب") return txForm(null, { note: t, amount: (t.match(/[\d٠-٩]+([.,٫][\d٠-٩]+)?/) || [""])[0].replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[,٫]/, ".") });
  if (kind === "مسألة") return entryForm("مسألة", null, { text: t });
  if (!t) { toast("اكتب شيئًا أولًا"); $("#cap").focus(); return; }
  if (secretIn(t)) return secretAsk(() => doCap(kind, t), t);
  doCap(kind, t);
}
function doCap(kind, t) {
  const e = { id: "e" + uid(), createdAt: now(), done: false, kind, text: t, bookId: "" };
  if (kind === "مهمة") { e.due = new Date(dayEnd() - 6e4).toISOString(); e.dueTime = false; e.priority = "عادية"; }
  if (kind === "فكرة") { e.title = t.split("\n")[0].slice(0, 80); e.text = t.includes("\n") ? t.slice(t.indexOf("\n") + 1) : ""; }
  if (kind === "يومية") e.day = dayKey(now());
  upsert(S.entries, e); toast("دُوّن"); render();
}
const fmtDue = e => { const t = dueT(e); if (!t) return ""; if (t >= dayStart() && t <= dayEnd()) return e.dueTime === false ? "اليوم" : new Date(t).toLocaleTimeString(LOC(), { hour: "numeric", minute: "2-digit" }); if (t > dayEnd() && t <= dayEnd() + 864e5) return "غدًا"; return fmtDate(t, e.dueTime !== false); };

/* ---------- المهام ---------- */
function taskRow(e) {
  const b = e.bookId ? bookById(e.bookId) : null, over = !e.done && e.due && dueT(e) < (e.dueTime === false ? dayStart() : now());
  const subs = e.subs || [], sd = subs.filter(s => s.d).length;
  let sh = "";
  if (subs.length) {
    const op = OPEN.has(e.id), show = op ? subs : subs.filter(s => !s.d).slice(0, 3);
    sh = `<div class="meta" style="gap:8px"><span class="bar" style="flex:1"><i style="width:${Math.round(sd / subs.length * 100)}%"></i></span><span>${num(sd)} من ${num(subs.length)}</span></div><div class="subs">${show.map(s => { const i = subs.indexOf(s); return `<label class="${s.d ? "d" : ""}"><input type="checkbox" ${s.d ? "checked" : ""} onchange="subToggle('${e.id}',${i})"> ${esc(s.t)}</label>`; }).join("")}${subs.length > show.length || op ? `<button class="link" onclick="OPEN.has('${e.id}')?OPEN.delete('${e.id}'):OPEN.add('${e.id}');keep()">${op ? "اطوِ" : "عرض الكل (" + num(subs.length) + ")"}</button>` : ""}</div>`;
  }
  const pr = e.priority === "عاجلة" ? "p2" : e.priority === "مهمة" ? "p1" : "";
  return `<div class="row${e.done ? " done" : ""}"><div class="task"><input type="checkbox" aria-label="إنجاز" ${e.done ? "checked" : ""} onchange="toggleDone('${e.id}')"><div class="bd"><div style="display:flex;gap:8px"><span class="tt tap" style="flex:1" onclick="entryForm(null,'${e.id}')">${hl(e.text)}</span>${pr ? `<span class="pdot ${pr}" title="${esc(e.priority)}"></span>` : ""}</div>${sh}
    <div class="meta">${b ? `<span class="pill">${esc(b.title.length > 30 ? b.title.slice(0, 30) + "…" : b.title)}</span>` : ""}${e.kind === "تذكير" ? `<span class="pill k-تذكير">تذكير</span>` : ""}${e.due ? `<span class="${over ? "pill warn" : ""}">${over ? "فات: " : ""}${esc(fmtDue(e))}</span>` : ""}${e.repeat ? `<span style="display:inline-flex;gap:3px;align-items:center">${ICON.rep}${REPEAT[e.repeat]}${e.streak ? " · مواظبة " + num(e.streak) : ""}</span>` : ""}${e.done && e.doneAt ? `<span>أُنجزت ${fmtDate(e.doneAt, true)}</span>` : ""}</div></div></div></div>`;
}
function subToggle(id, i) { const e = Object.assign({}, entryById(id)); e.subs = (e.subs || []).map((s, k) => k === i ? Object.assign({}, s, { d: !s.d }) : s); upsert(S.entries, e); keep(); }
function vTasks() {
  const tab = view.tab || "today";
  const tabs = [["today", "اليوم"], ["upcoming", "القادمة"], ["all", "كل المفتوحة"], ["repeat", "المتكررة"], ["projects", "المشاريع"], ["done", "المنجزة"]];
  let h = `<div class="tabs">${tabs.map(([k, n]) => `<button class="${tab === k ? "on" : ""}" onclick="view.tab='${k}';render()">${n}</button>`).join("")}</div>` + searchBox("ابحث في المهام…");
  let L = live(S.entries).filter(isTask);
  if (q) { const k = norm(q); L = L.filter(e => norm(e.text + " " + (e.subs || []).map(s => s.t).join(" ")).includes(k)); }
  const open = L.filter(e => !e.done), s0 = dayStart(), e0 = dayEnd(), wk = e0 + 6 * 864e5;
  const grp = (t, arr, cls) => arr.length ? `<h3 class="grp ${cls || ""}">${t} (${num(arr.length)})</h3><div class="list">${arr.map(taskRow).join("")}</div>` : "";
  const byDue = a => a.sort((x, y) => (dueT(x) || 9e15) - (dueT(y) || 9e15));
  if (tab === "today") {
    const over = byDue(open.filter(e => e.due && dueT(e) < (e.dueTime === false ? s0 : Math.min(now(), s0)))), today = byDue(open.filter(e => e.due && !over.includes(e) && dueT(e) <= e0));
    h += grp("متأخرة", over, "red") + grp("اليوم", today) + grp("أُنجزت اليوم", L.filter(e => e.done && e.doneAt >= s0));
    if (!over.length && !today.length) h += `<div class="empty">لا مهام لليوم.</div>`;
  } else if (tab === "upcoming") {
    h += grp("هذا الأسبوع", byDue(open.filter(e => e.due && dueT(e) > e0 && dueT(e) <= wk))) + grp("لاحقًا", byDue(open.filter(e => e.due && dueT(e) > wk))) + grp("بلا موعد", open.filter(e => !e.due));
  } else if (tab === "all") h += grp("كل المهام المفتوحة", byDue(open)) || `<div class="empty">لا مهام مفتوحة.</div>`;
  else if (tab === "repeat") h += grp("المتكررة", byDue(L.filter(e => e.repeat))) || `<div class="empty">لا مهام متكررة. اختر «التكرار» عند تدوين المهمة.</div>`;
  else if (tab === "done") h += grp("المنجزة", L.filter(e => e.done).sort((a, b) => (b.doneAt || b.updatedAt || 0) - (a.doneAt || a.updatedAt || 0)).slice(0, 100)) || `<div class="empty">لا شيء بعد.</div>`;
  else if (tab === "projects") {
    const m = new Map(); open.filter(e => e.bookId).forEach(e => { if (!m.has(e.bookId)) m.set(e.bookId, []); m.get(e.bookId).push(e); });
    if (!m.size) h += `<div class="empty">اربط المهام بمؤلَّف أو مشروع فتظهر هنا مجموعة.</div>`;
    else h += `<div class="grid2">${[...m].map(([id, arr]) => { const b = bookById(id) || { title: "—" }, all = live(S.entries).filter(e => isTask(e) && e.bookId === id), d = all.filter(e => e.done).length; return `<button class="tile" onclick="go('book','${id}')"><b>${esc(b.title)}</b><span class="bar g" style="width:100%"><i style="width:${Math.round(d / (all.length || 1) * 100)}%"></i></span><span>${num(arr.length)} مفتوحة من ${num(all.length)}</span></button>`; }).join("")}</div>`;
  }
  return h;
}

/* ---------- المسائل العلمية ---------- */
const mst = e => e.mstatus || (e.done ? "حُرِّر الراجح" : "قيد البحث");
function masalaCard(e) {
  const b = e.bookId ? bookById(e.bookId) : null, st = mst(e), sc = st === "حُرِّر الراجح" ? "st1" : st === "سؤال وارد" ? "st2" : "st0";
  const title = e.title || (e.text || "").split("\n")[0].slice(0, 90);
  const op = OPEN.has(e.id) || (q && norm([e.text, e.positions, e.rajih, e.dalil].join(" ")).includes(norm(q)));
  return `<details class="fold" ${op ? "open" : ""} ontoggle="this.open?OPEN.add('${e.id}'):OPEN.delete('${e.id}')"><summary><span style="flex:1"><span class="ttl" style="font-size:19px;display:block">${hl(title)}</span><span class="meta"><span class="pill ${sc}">${st}</span>${e.bab ? `<span>${esc(e.bab)}</span>` : ""}${b ? `<span>${esc(b.title)}</span>` : ""}</span></span>${ICON.chev}</summary>
  <div class="fbody">${e.text && e.text !== title ? `<div class="fld"><b>المسألة</b><div class="txt">${hl(e.text)}</div></div>` : ""}${e.positions ? `<div class="fld"><b>الأقوال</b><div class="txt q">${hl(e.positions)}</div></div>` : ""}${e.dalil ? `<div class="fld"><b>الأدلة</b><div class="txt quote">${hl(e.dalil)}</div></div>` : ""}${e.rajih ? `<div class="fld raj"><b>الراجح ودليله</b><div class="txt">${hl(e.rajih)}</div></div>` : ""}${e.sources ? `<div class="fld"><b>المصادر</b><div class="txt sub">${hl(e.sources)}</div></div>` : ""}
  <div class="acts"><button class="b sm" onclick="entryForm(null,'${e.id}')">تعديل</button><button class="b sm" onclick="copyText(masalaText('${e.id}'))">نسخ</button><button class="b sm dang" onclick="askDel('e','${e.id}')">حذف</button><span class="sub" style="margin-right:auto">${fmtDate(e.createdAt)}</span></div></div></details>`;
}
function masalaText(id) { const e = entryById(id); return [e.title || "", "المسألة: " + (e.text || ""), e.positions && "الأقوال: " + e.positions, e.dalil && "الأدلة: " + e.dalil, e.rajih && "الراجح: " + e.rajih, e.sources && "المصادر: " + e.sources].filter(Boolean).join("\n\n"); }
function vMasail() {
  let L = live(S.entries).filter(e => e.kind === "مسألة");
  const babs = ["الكل", ...BABS.filter(b => L.some(e => (e.bab || "") === b)), ...(L.some(e => !e.bab) ? ["بلا باب"] : [])];
  const fb = F.bab || "الكل", fs = F.mst || "الكل";
  if (fb !== "الكل") L = L.filter(e => fb === "بلا باب" ? !e.bab : e.bab === fb);
  if (fs !== "الكل") L = L.filter(e => mst(e) === fs);
  if (q) { const k = norm(q); L = L.filter(e => norm([e.title, e.text, e.positions, e.dalil, e.rajih, e.sources, e.bab].join(" ")).includes(k)); }
  L.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  let h = back("hub", "الدفاتر") + `<h2 class="sec" style="margin-top:0">المسائل العلمية<button class="more" onclick="entryForm('مسألة')">+ مسألة</button></h2>` + searchBox("ابحث في المسائل والأقوال والأدلة…");
  h += `<div class="chips">${babs.map(t => `<button class="chip${fb === t ? " on" : ""}" onclick="F.bab='${t}';render()">${t}</button>`).join("")}</div>`;
  h += `<div class="chips">${["الكل", ...MSTATUS].map(t => `<button class="chip${fs === t ? " on" : ""}" onclick="F.mst='${t}';render()">${t}</button>`).join("")}</div>`;
  h += L.length ? L.map(masalaCard).join("") : `<div class="empty">لا مسائل هنا. اضغط «+ مسألة».</div>`;
  return h;
}

/* ---------- الملاحظات: الطويلة مطويّة، وعند الفتح فهرس عناوينها وأقسامها ---------- */
const HEAD_RE = /^\s*(#{1,3}\s+.+|(أولًا|أولا|ثانيًا|ثانيا|ثالثًا|ثالثا|رابعًا|رابعا|خامسًا|خامسا|سادسًا|سادسا|سابعًا|سابعا|ثامنًا|ثامنا|تاسعًا|تاسعا|عاشرًا|عاشرا)\s*[:：].{0,90}|[^\n]{2,70}:\s*)$/;
const RULE_RE = /^\s*[═=─—_\-\*]{4,}\s*$/;
const H1_RE = /^\s*(#\s+.+|(أولًا|أولا|ثانيًا|ثانيا|ثالثًا|ثالثا|رابعًا|رابعا|خامسًا|خامسا|سادسًا|سادسا|سابعًا|سابعا|ثامنًا|ثامنا|تاسعًا|تاسعا|عاشرًا|عاشرا)\s*[:：].*|[《【].{1,80}[》】])\s*$/;
function sections(text) {
  const lines = String(text || "").split("\n"), out = [{ h: "", b: [] }]; let afterRule = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (RULE_RE.test(l)) { afterRule = true; continue; }
    const t = l.trim(); if (!t) { out[out.length - 1].b.push(l); continue; }
    const boxed = afterRule && RULE_RE.test(lines[i + 1] || "");   // عنوان بين سطرين من الخطوط
    const h1 = H1_RE.test(l) || (boxed && t.length < 80);
    if ((h1 || HEAD_RE.test(l)) && t.length < 95) out.push({ h: t.replace(/^#+\s*/, "").replace(/^[《【]\s*|\s*[》】]$/g, ""), lv: h1 ? 1 : 2, b: [] });
    else out[out.length - 1].b.push(l);
    afterRule = false;
  }
  return out.map(s => ({ h: s.h, lv: s.lv, b: s.b.join("\n").trim() })).filter(s => s.h || s.b);
}
const isLong = t => (t || "").length > 450 || (t || "").split("\n").length > 9;
function longBody(e, field) {
  const t = e[field] || "";
  if (!isLong(t)) return `<div class="txt">${hl(t)}</div>`;
  const op = OPEN.has(e.id) || (q && norm(t).includes(norm(q)));
  if (!op) return `<div class="txt clamp">${hl(t.slice(0, 600))}</div><button class="link" onclick="OPEN.add('${e.id}');keep()">اقرأ الكل ▾ <span class="sub">(${num(t.length)} حرفًا)</span></button>`;
  const ss = sections(t), h1 = ss.filter(s => s.lv === 1), heads = h1.length >= 2 ? h1 : ss.filter(s => s.h);
  let h = "";
  if (heads.length >= 2) h += `<div class="outline"><b>فهرس العناوين (${num(heads.length)})</b>${heads.map((s, i) => `<button onclick="jumpSec('${e.id}',${ss.indexOf(s)})">${esc(s.h)}</button>`).join("")}</div>`;
  h += ss.map((s, i) => s.h ? `<details class="sec2${s.lv === 2 && h1.length >= 2 ? " lv2" : ""}" id="s-${e.id}-${i}" open><summary>${hl(s.h)}</summary><div class="txt">${hl(s.b)}</div></details>` : `<div class="txt">${hl(s.b)}</div>`).join("");
  return h + `<button class="link" onclick="OPEN.delete('${e.id}');keep()">اطوِ ▴</button>`;
}
function jumpSec(id, i) { const el = document.getElementById("s-" + id + "-" + i); if (el) { el.open = true; el.scrollIntoView({ behavior: "smooth", block: "start" }); } }
function noteCard(e, showBook) {
  const b = showBook && e.bookId ? bookById(e.bookId) : null, sec = entrySecret(e);
  return `<div class="card${e.done ? " done" : ""}"><div class="meta" style="margin-top:0;margin-bottom:6px"><span class="pill k-${esc(e.kind)}">${esc(e.kind)}</span>${e.pinned ? `<span class="pill ghost">مثبَّتة</span>` : ""}${b ? `<a href="#" onclick="go('book','${b.id}');return false">${esc(b.title)}</a>` : ""}${e.place ? `<span>${hl(e.place)}</span>` : ""}${e.done ? `<span class="pill ghost">تمّ</span>` : ""}<span style="margin-right:auto">${fmtDate(e.updatedAt || e.createdAt)}</span></div>
  ${sec ? `<div class="warnbox" style="margin-bottom:8px">في هذا القيد ${sec === "key" ? "مفتاح" : "رمز"} — لا يُرفع إلى المستودع، ويبقى في هذا الجهاز. ${V.items ? `<button class="b sm" onclick="toVault('${e.id}')">انقله إلى الخزانة</button>` : ""} <button class="b sm" onclick="notSecret('${e.id}')">ليس سرًّا</button></div>` : ""}
  ${e.title ? `<div class="ttl">${hl(e.title)}</div>` : ""}${longBody(e, "text")}
  <div class="acts"><button class="b sm" onclick="entryForm(null,'${e.id}')">تحرير</button><button class="b sm" onclick="copyText(entryById('${e.id}').text)">نسخ</button><button class="b sm" onclick="pinToggle('${e.id}')">${e.pinned ? "إلغاء التثبيت" : "تثبيت"}</button>${e.kind !== "ملاحظة" ? `<button class="b sm" onclick="toggleDone('${e.id}')">${e.done ? "إعادة فتح" : "تمّ"}</button>` : ""}<button class="b sm dang" onclick="askDel('e','${e.id}')">حذف</button></div></div>`;
}
function pinToggle(id) { const e = Object.assign({}, entryById(id)); e.pinned = !e.pinned; upsert(S.entries, e); keep(); }
function vNotes() {
  const f = F.note || "الكل";
  let L = live(S.entries).filter(e => NOTE_KINDS.includes(e.kind));
  if (f === "عامة") L = L.filter(e => !e.bookId); else if (f === "على المؤلفات") L = L.filter(e => e.bookId); else if (f === "التصحيحات") L = L.filter(e => e.kind === "تصحيح" && !e.done); else if (f === "المثبَّتة") L = L.filter(e => e.pinned);
  if (q) { const k = norm(q); L = L.filter(e => norm([e.title, e.text, e.place].join(" ")).includes(k)); }
  L.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (a.done ? 1 : 0) - (b.done ? 1 : 0) || (b.updatedAt || 0) - (a.updatedAt || 0));
  let h = back("hub", "الدفاتر") + `<h2 class="sec" style="margin-top:0">الملاحظات<button class="more" onclick="entryForm('ملاحظة')">+ ملاحظة</button></h2>` + searchBox("ابحث في الملاحظات…");
  h += `<div class="chips">${["الكل", "عامة", "على المؤلفات", "التصحيحات", "المثبَّتة"].map(t => `<button class="chip${f === t ? " on" : ""}" onclick="F.note='${t}';render()">${t}</button>`).join("")}</div>`;
  h += `<div class="sub" style="margin:0 2px 8px">${num(L.length)} ملاحظة</div>`;
  return h + (L.length ? L.map(e => noteCard(e, true)).join("") : `<div class="empty">لا ملاحظات هنا.</div>`);
}

/* ---------- المؤلفات ---------- */
function bookCard(b) {
  const es = entriesOf(b.id), op = es.filter(e => !e.done && e.kind !== "ملاحظة");
  return `<div class="card tap" onclick="go('book','${b.id}')"><div class="ttl" style="font-size:18px">${hl(b.title)}</div><div class="meta">${b.type ? `<span class="pill">${esc(b.type)}</span>` : ""}${b.status ? `<span>${esc(b.status)}</span>` : ""}${b.lang ? `<span>${esc(b.lang)}</span>` : ""}${b.libIds && b.libIds.length ? `` : ""}${op.length ? `<span class="pill warn">${num(op.length)} غير منجز</span>` : ""}${es.length ? `<span>${num(es.length)} قيدًا</span>` : ""}</div></div>`;
}
function vBooks() {
  let list = sortedBooks();
  const fc = F.cat || "الكل", fs = F.bst || "الكل";
  const cats = ["الكل", ...CATS.filter(c => list.some(b => (b.cat || "أخرى") === c))];
  const sts = ["الكل", ...BOOK_STATUS.filter(t => list.some(b => b.status === t))];
  if (fc !== "الكل") list = list.filter(b => (b.cat || "أخرى") === fc);
  if (fs !== "الكل") list = list.filter(b => b.status === fs);
  if (q) { const k = norm(q); list = list.filter(b => norm([b.title, b.desc, b.type, b.lang, b.cat].join(" ")).includes(k)); }
  let h = back("hub", "الدفاتر") + `<h2 class="sec" style="margin-top:0">المؤلفات<button class="more" onclick="bookForm()">+ مؤلَّف</button></h2>` + searchBox("ابحث في عناوين المؤلفات…");
  h += `<div class="chips">${cats.map(t => `<button class="chip${fc === t ? " on" : ""}" onclick="F.cat='${t}';render()">${t}</button>`).join("")}</div><div class="chips">${sts.map(t => `<button class="chip${fs === t ? " on" : ""}" onclick="F.bst='${t}';render()">${t}</button>`).join("")}</div>`;
  if (!list.length) h += `<div class="empty">لا نتائج.</div>`;
  let last = null;
  for (const b of list) { const c = b.cat || "أخرى"; if (fc === "الكل" && c !== last) { h += `<h3 class="grp">${esc(c)}</h3>`; last = c; } h += bookCard(b); }
  return h;
}
function vBook() {
  const b = bookById(view.id); if (!b) { view = { v: "books" }; return vBooks(); }
  const all = entriesOf(b.id), fk = F.bk || "الكل";
  let list = fk === "الكل" ? all : all.filter(e => e.kind === fk);
  if (q) { const k = norm(q); list = list.filter(e => norm([e.title, e.text, e.place, e.positions, e.rajih].join(" ")).includes(k)); }
  list.sort((a, c) => (a.done ? 1 : 0) - (c.done ? 1 : 0) || (c.updatedAt || 0) - (a.updatedAt || 0));
  const tasks = all.filter(isTask), td = tasks.filter(e => e.done).length;
  let h = back("books", "المؤلفات") + `<div class="bookhead"><div class="sub">${esc(b.cat || "")}</div><div class="ttl">${esc(b.title)}</div><div class="meta">${b.status ? `<span class="pill st0">${esc(b.status)}</span>` : ""}${b.type ? `<span class="pill ghost">${esc(b.type)}</span>` : ""}${b.lang ? `<span>${esc(b.lang)}</span>` : ""}${b.volumes ? `<span>${esc(b.volumes)}</span>` : ""}${b.libIds && b.libIds.length ? `` : ""}</div>
  ${tasks.length ? `<div class="meta" style="gap:8px;margin-top:8px"><span class="bar g" style="flex:1"><i style="width:${Math.round(td / tasks.length * 100)}%"></i></span><span>${num(td)} من ${num(tasks.length)} مهمة</span></div>` : ""}${b.desc ? `<div class="sub" style="white-space:pre-wrap;margin-top:6px">${esc(b.desc)}</div>` : ""}
  <div class="acts"><button class="b sm out" onclick="addPick('${b.id}')">+ قيد لهذا الكتاب</button><button class="b sm" onclick="bookForm('${b.id}')">تعديل البيانات</button><button class="b sm" onclick="exportBook('${b.id}')">نسخ القيود نصًّا</button><button class="b sm dang" onclick="askDel('b','${b.id}')">حذف</button></div></div>`;
  if (all.length) { const c = {}; all.forEach(e => c[e.kind] = (c[e.kind] || 0) + 1); h += searchBox("ابحث في قيود هذا الكتاب…") + `<div class="chips">${["الكل", ...KINDS.filter(k => c[k])].map(k => `<button class="chip${fk === k ? " on" : ""}" onclick="F.bk='${k}';render()">${k}${k === "الكل" ? " " + num(all.length) : " " + num(c[k])}</button>`).join("")}</div>`; }
  if (!list.length) h += `<div class="empty">${all.length ? "لا قيود تطابق." : "لا قيود لهذا الكتاب بعد."}</div>`;
  const tl = list.filter(isTask); if (tl.length) h += `<div class="list">${tl.map(taskRow).join("")}</div>`;
  list.filter(e => e.kind === "مسألة").forEach(e => h += masalaCard(e));
  list.filter(e => NOTE_KINDS.includes(e.kind)).forEach(e => h += noteCard(e, false));
  return h;
}

/* ---------- الحسابات ---------- */
const sign = t => t.kind === "in" ? 1 : t.kind === "out" ? -1 : 0;
function monthKey(t) { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
function txRow(t) {
  const b = t.bookId ? bookById(t.bookId) : null, debt = t.kind === "lend" || t.kind === "borrow";
  const cls = t.kind === "in" || t.kind === "lend" ? "in" : "out";
  return `<div class="row tap" onclick="txForm('${t.id}')"><div class="tx"><span class="ic ${cls === "out" ? "o" : ""}">${cls === "out" ? ICON.out : ICON.in}</span><span style="flex:1;min-width:0"><span style="display:block">${esc(t.note || t.party || TXK[t.kind])}</span><span class="sub">${[debt ? TXK[t.kind] + (t.party ? ": " + t.party : "") : t.cat, t.wallet, b && b.title, fmtDate(t.date)].filter(Boolean).map(esc).join(" · ")}${debt && t.due && !t.settled ? " · يُسدَّد " + fmtDate(t.due) : ""}${t.settled ? " · سُدِّد" : ""}${t.recur ? " · شهري" : ""}</span></span><span class="am ${cls}">${cls === "out" ? "− " : "+ "}${num(t.amount)} ${esc(t.cur || "")}</span></div></div>`;
}
function vMoney() {
  const all = live(S.tx), mk = view.month || monthKey(now());
  const inM = all.filter(t => monthKey(t.date) === mk && (t.kind === "in" || t.kind === "out"));
  const sumBy = (arr, k) => { const m = {}; arr.filter(t => t.kind === k).forEach(t => m[t.cur || ""] = (m[t.cur || ""] || 0) + (+t.amount || 0)); return Object.entries(m).map(([c, v]) => num(v) + " " + esc(c)).join(" · ") || "٠"; };
  const wal = {}; all.forEach(t => { if (!sign(t)) return; const k = (t.wallet || "عام") + "|" + (t.cur || ""); wal[k] = (wal[k] || 0) + sign(t) * (+t.amount || 0); });
  const debts = k => all.filter(t => t.kind === k && !t.settled);
  const cats = {}; inM.filter(t => t.kind === "out").forEach(t => cats[t.cat || "أخرى"] = (cats[t.cat || "أخرى"] || 0) + (+t.amount || 0)); const cmax = Math.max(1, ...Object.values(cats));
  const months = [...new Set([monthKey(now()), ...all.map(t => monthKey(t.date))])].sort().reverse();
  let h = back("hub", "الدفاتر") + `<h2 class="sec" style="margin-top:0">الحسابات<button class="more" onclick="CFG.hideAmt=!CFG.hideAmt;saveCfg();render()">${CFG.hideAmt ? "إظهار المبالغ" : "إخفاء المبالغ"}</button></h2><div class="${CFG.hideAmt ? "hide" : ""}">`;
  h += `<div class="chips">${months.slice(0, 12).map(m => `<button class="chip${m === mk ? " on" : ""}" onclick="view.month='${m}';render()">${new Date(m + "-15").toLocaleDateString(LOC(), { month: "long", year: "numeric" })}</button>`).join("")}</div>`;
  h += `<div class="money"><div class="mbox in"><span>الداخل في الشهر</span><b>${sumBy(inM, "in")}</b></div><div class="mbox out"><span>الخارج في الشهر</span><b>${sumBy(inM, "out")}</b></div></div>`;
  if (Object.keys(wal).length) h += `<h3 class="grp">المحافظ (الرصيد من كل القيود)</h3><div class="wal">${Object.entries(wal).map(([k, v]) => { const [w, c] = k.split("|"); return `<div><span class="sub">${esc(w)}</span><b style="display:block">${num(v)} ${esc(c)}</b></div>`; }).join("")}</div>`;
  const L = debts("lend"), B = debts("borrow");
  if (L.length || B.length) h += `<h3 class="grp">الديون والأمانات</h3><div class="money"><div class="mbox in tap" onclick="view.dk='lend';render()"><span>لي عند الناس (${num(L.length)})</span><b>${sumBy(L, "lend")}</b></div><div class="mbox out tap" onclick="view.dk='borrow';render()"><span>عليّ للناس (${num(B.length)})</span><b>${sumBy(B, "borrow")}</b></div></div>`;
  if (view.dk) { const D = view.dk === "lend" ? L : B; h += `<div class="list" style="margin-top:10px">${D.map(txRow).join("") || `<div class="row sub">لا شيء.</div>`}</div><button class="link" onclick="view.dk='';render()">إخفاء القائمة</button>`; }
  if (Object.keys(cats).length) h += `<h3 class="grp">الخارج بالتصنيف</h3><div class="card">${Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="catbar"><span>${esc(c)}</span><span class="bar"><i style="width:${Math.round(v / cmax * 100)}%"></i></span><span class="am">${num(v)}</span></div>`).join("")}</div>`;
  let list = all.filter(t => monthKey(t.date) === mk || ((t.kind === "lend" || t.kind === "borrow") && !t.settled && mk === monthKey(now())));
  if (q) { const k = norm(q); list = all.filter(t => norm([t.note, t.party, t.cat, t.wallet].join(" ")).includes(k)); }
  list.sort((a, b) => new Date(b.date) - new Date(a.date));
  h += `<h3 class="grp">القيود</h3>` + searchBox("ابحث في الحسابات…") + (list.length ? `<div class="list">${list.map(txRow).join("")}</div>` : `<div class="empty">لا قيود في هذا الشهر.</div>`);
  return h + `<div class="acts"><button class="b pri" onclick="txForm()">+ قيد حساب</button></div></div>`;
}
function txForm(id, draft) {
  const t = Object.assign({ kind: "out", cur: S.meta.lastCur || "ر.ع", wallet: S.meta.lastWallet || "", date: new Date().toISOString() }, id ? live(S.tx).find(x => x.id === id) : {}, draft || {});
  const dl = (n, a) => `<datalist id="${n}">${[...new Set(a.filter(Boolean))].map(x => `<option value="${esc(x)}">`).join("")}</datalist>`;
  openSheet(`<h3>${id ? "تعديل قيد حساب" : "قيد حساب"}</h3>
  <div class="chips" style="margin-top:6px">${Object.entries(TXK).map(([k, n]) => `<button class="chip${t.kind === k ? " on" : ""}" onclick="this.parentNode.querySelectorAll('.chip').forEach(c=>c.classList.remove('on'));this.classList.add('on');$('#t_kind').value='${k}';$('#t_debt').style.display='${k === "lend" || k === "borrow" ? "" : "none"}'">${n}</button>`).join("")}</div><input type="hidden" id="t_kind" value="${t.kind}">
  <div class="row3"><div><label>المبلغ</label><input id="t_amt" inputmode="decimal" value="${esc(t.amount || "")}"></div><div><label>العملة</label><input id="t_cur" list="dl_cur" value="${esc(t.cur)}"></div><div><label>التاريخ</label><input id="t_date" type="date" value="${esc(dayKey(t.date))}"></div></div>
  <label>البيان</label><input id="t_note" value="${esc(t.note || "")}" placeholder="مثل: فاتورة الكهرباء">
  <div class="row2"><div><label>التصنيف</label><input id="t_cat" list="dl_cat" value="${esc(t.cat || "")}"></div><div><label>المحفظة</label><input id="t_wal" list="dl_wal" value="${esc(t.wallet || "")}" placeholder="نقد، البطاقة…"></div></div>
  <div id="t_debt" style="display:${t.kind === "lend" || t.kind === "borrow" ? "" : "none"}"><div class="row2"><div><label>صاحب الدين</label><input id="t_party" value="${esc(t.party || "")}"></div><div><label>موعد السداد</label><input id="t_due" type="date" value="${esc(t.due ? dayKey(t.due) : "")}"></div></div>
  <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="t_set" style="width:auto" ${t.settled ? "checked" : ""}> سُدِّد</label></div>
  <label>مرتبط بمؤلَّف أو مشروع</label><select id="t_book"><option value="">— لا —</option>${bookOptions(t.bookId)}</select>
  <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="t_rec" style="width:auto" ${t.recur ? "checked" : ""}> يتكرر كل شهر (اشتراك)</label>
  ${dl("dl_cur", [...CURS, ...live(S.tx).map(x => x.cur)])}${dl("dl_cat", ["برامج وخدمات", "البيت", "الطباعة والنشر", "الكتب", "السفر", "الصدقات", ...live(S.tx).map(x => x.cat)])}${dl("dl_wal", live(S.tx).map(x => x.wallet))}
  <div class="sacts"><button class="b pri" onclick="saveTx('${id || ""}')">حفظ</button>${id ? `<button class="b dang" onclick="askDel('t','${id}')">حذف</button>` : ""}<button class="b" onclick="closeSheet()">إلغاء</button></div><div class="msg" id="smsg"></div>`);
}
function saveTx(id) {
  const amount = parseFloat(($("#t_amt").value || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[,٫]/, "."));
  if (!(amount > 0)) return msg("اكتب المبلغ.", true);
  const old = id ? S.tx.find(x => x.id === id) : null;
  const t = Object.assign({}, old || { id: "t" + uid(), createdAt: now() }, {
    kind: $("#t_kind").value, amount, cur: $("#t_cur").value.trim(), date: new Date(($("#t_date").value || dayKey(now())) + "T12:00").toISOString(),
    note: $("#t_note").value.trim(), cat: $("#t_cat").value.trim(), wallet: $("#t_wal").value.trim(), party: $("#t_party").value.trim(),
    due: $("#t_due").value ? new Date($("#t_due").value + "T09:00").toISOString() : "", settled: $("#t_set").checked, bookId: $("#t_book").value, recur: $("#t_rec").checked
  });
  if (txSecret(t)) return msg("في البيان رمز أو مفتاح؛ احذفه منه، فهذه القيود تُرفع إلى المستودع.", true);
  S.meta.lastCur = t.cur; S.meta.lastWallet = t.wallet;
  upsert(S.tx, t); closeSheet(); toast("حُفظ"); if (t.due) rescheduleAll(); render();
}

/* ---------- الأفكار واليوميات ---------- */
function vIdeas() {
  let list = live(S.entries).filter(e => e.kind === "فكرة");
  if (q) { const k = norm(q); list = list.filter(e => norm(e.title + " " + e.text).includes(k)); }
  list.sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || (b.createdAt || 0) - (a.createdAt || 0));
  let h = back("hub", "الدفاتر") + `<h2 class="sec" style="margin-top:0">الأفكار<button class="more" onclick="entryForm('فكرة')">+ فكرة</button></h2>` + searchBox("ابحث في الأفكار…");
  if (!list.length) h += `<div class="empty">لا أفكار بعد.</div>`;
  for (const e of list) h += `<div class="card${e.done ? " done" : ""}"><div class="ttl">${hl(e.title || "فكرة")}</div>${e.text ? longBody(e, "text") : ""}<div class="acts"><button class="b sm out" onclick="ideaToBook('${e.id}')">تحويلها إلى مؤلَّف</button><button class="b sm" onclick="entryForm(null,'${e.id}')">تعديل</button><button class="b sm" onclick="toggleDone('${e.id}')">${e.done ? "إعادة فتح" : "أُرجئت"}</button><button class="b sm dang" onclick="askDel('e','${e.id}')">حذف</button><span class="sub" style="margin-right:auto">${fmtDate(e.createdAt)}</span></div></div>`;
  return h;
}
function vJournal() {
  const J = live(S.entries).filter(e => e.kind === "يومية"), days = new Map();
  J.forEach(e => { const k = e.day || dayKey(e.createdAt); if (!days.has(k)) days.set(k, []); days.get(k).push(e); });
  live(S.entries).filter(e => isTask(e) && e.doneAt).forEach(e => { const k = dayKey(e.doneAt); if (!days.has(k)) days.set(k, []); });
  let keys = [...days.keys()].sort().reverse();
  if (q) { const k = norm(q); keys = keys.filter(d => days.get(d).some(e => norm(e.text).includes(k))); }
  let h = back("hub", "الدفاتر") + `<h2 class="sec" style="margin-top:0">اليوميات<button class="more" onclick="entryForm('يومية')">+ يومية</button></h2>` + searchBox("ابحث في اليوميات…");
  if (!keys.length) h += `<div class="empty">اكتب ما جرى في يومك، فيُحفظ هنا مع ما أنجزته فيه.</div>`;
  for (const k of keys.slice(0, 60)) {
    const d = new Date(k + "T12:00"), done = live(S.entries).filter(e => isTask(e) && e.doneAt && dayKey(e.doneAt) === k);
    let hij = ""; try { hij = d.toLocaleDateString(HIJ(), { day: "numeric", month: "long" }); } catch (e) { }
    h += `<div class="card"><div class="meta" style="margin-top:0"><b style="color:var(--ink);font-size:15px">${d.toLocaleDateString(LOC(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</b><span>${esc(hij)}</span></div>${days.get(k).map(e => `<div style="margin-top:8px">${longBody(e, "text")}<div class="acts" style="margin-top:4px"><button class="b sm" onclick="entryForm(null,'${e.id}')">تحرير</button></div></div>`).join("")}${done.length ? `<div class="sub" style="margin-top:8px">أُنجز فيه: ${done.map(e => esc(e.text.slice(0, 40))).join("، ")}</div>` : ""}</div>`;
  }
  return h;
}

/* ---------- الخزانة السرّية (٢٫٢): مجلدات، وأسرار، وملاحظات، وملفات وصور — كلها مشفّرة، وتتزامن بين أجهزتك ---------- */
const VF_MAX = 40 * 1048576;   // أكبر ملف يُزامن (حدّ GitHub ١٠٠ م.ب، ومع الترميز يكبر الحجم)، وما فوقه يبقى في جهازه
const vLive = () => (V.items || []).filter(i => !i.del);
const vType = i => i.type || "secret";
const vLong = i => (i.value || "").length >= 400 || (i.value || "").split("\n").length > 8;
const vFolderOf = i => (i.cat || "").trim() || "عام";
const passOK = p => /^[0-9]{6,}$/.test(p);
const PASS_RULE = "أرقام فقط: ٦ فأكثر، والأحسن ٨";
// ٢٫٢: المجلدات متداخلة؛ اسم المجلد مساره كاملًا بـ «/» (مثل: التطبيقات/منيب استوديو/الأسرار)
const vAllPaths = () => { const s = new Set(); const addP = p => { const parts = p.split("/"); for (let k = 1; k <= parts.length; k++) s.add(parts.slice(0, k).join("/")); };
  for (const f of (V.folders || [])) if (!f.del && f.name) addP(f.name); for (const i of vLive()) addP(vFolderOf(i)); return [...s]; };
const vUnder = (p, P) => p === P || p.startsWith(P + "/");
function vFolders(P) {   // المجلدات التي تحت P مباشرة (والجذر إذا لم يُعطَ P)، مع عدد ما فيها كله
  P = P || ""; const kids = new Map();
  for (const p of vAllPaths()) { if (P && !p.startsWith(P + "/")) continue; const rest = P ? p.slice(P.length + 1) : p; if (!rest) continue; const name = (P ? P + "/" : "") + rest.split("/")[0]; if (!kids.has(name)) kids.set(name, { name, n: 0 }); }
  for (const k of kids.values()) k.n = vLive().filter(i => vUnder(vFolderOf(i), k.name)).length;
  return [...kids.values()].sort((x, y) => { const X = vLeaf(x.name), Y = vLeaf(y.name); return X === "عام" ? -1 : Y === "عام" ? 1 : X.localeCompare(Y, "ar"); });
}
const vLeaf = p => String(p).split("/").pop();
const fmtSize = n => n >= 1048576 ? num(Math.round(n / 104857.6) / 10) + " م.ب" : num(Math.max(1, Math.round(n / 1024))) + " ك.ب";
const VICON = {
  folder: '<svg viewBox="0 0 24 24"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/></svg>',
  key: '<svg viewBox="0 0 24 24"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/></svg>',
  img: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/></svg>',
  doc: '<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6zM14 3v5h5"/></svg>',
  media: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/></svg>'
};
const fileIcon = i => /^image\//.test(i.mime) ? VICON.img : /^(video|audio)\//.test(i.mime) ? VICON.media : VICON.doc;

function vVault() {
  if (!V.items) return vCalc();
  let h = `<button class="back" onclick="vLock()">→ الحاسبة</button>`;
  h += `<h2 class="sec" style="margin-top:0">الخزانة السرّية</h2>`;
  const sus = live(S.entries).filter(entrySecret), sust = live(S.tx).filter(txSecret);
  vTouch(); vSecure(true);
  const F0 = view.f || "";
  h += `<div class="acts" style="margin-top:0;margin-bottom:10px"><button class="b pri" onclick="vNewPick()">+ جديد</button><button class="b" onclick="vLock()">أقفل الآن</button><button class="b" onclick="vSetForm()">الإعدادات</button></div>` + searchBox("ابحث في الخزانة كلها…");
  if (q.trim()) {
    const k = norm(q), its = vLive().filter(i => norm([i.title, i.cat, i.note, vType(i) === "note" ? i.value : "", i.name].join(" ")).includes(k));
    h += its.length ? its.map(vCard).join("") : `<div class="empty">لا نتائج.</div>`;
    return h + suspects(sus, sust);
  }
  const tiles = fs => `<div class="grid2">${fs.map(f => `<button class="tile vfold" onclick="go('vault',null,{f:${esc(JSON.stringify(f.name))}})">${VICON.folder}<b>${esc(vLeaf(f.name))}</b><span>${f.n ? num(f.n) + " عنصرًا" : "فارغ"}</span></button>`).join("")}</div>`;
  if (!F0) {
    const fs = vFolders("");
    if (!fs.length) h += `<div class="empty">الخزانة فارغة. اضغط «+ جديد» لتضيف سرًّا أو ملاحظة أو ملفًّا أو مجلدًا.</div>`;
    else h += tiles(fs);
    h += `<div class="acts"><button class="b sm" onclick="vImport()">استيراد إلى الخزانة</button></div>`;
    return h + suspects(sus, sust);
  }
  const sub = vFolders(F0), its = vLive().filter(i => vFolderOf(i) === F0).sort((a, b) => (vType(a) === "file") - (vType(b) === "file") || (a.title || "").localeCompare(b.title || "", "ar", { numeric: true }));
  const parts = F0.split("/"), crumbs = parts.map((p, k) => k === parts.length - 1 ? `<b>${VICON.folder}${esc(p)}</b>` : `<button class="crumb" onclick="go('vault',null,{f:${esc(JSON.stringify(parts.slice(0, k + 1).join("/")))}})">${esc(p)}</button><span class="sub">›</span>`).join("");
  h += `<div class="vfhead"><button class="back" style="margin:0" onclick="go('vault'${parts.length > 1 ? `,null,{f:${esc(JSON.stringify(parts.slice(0, -1).join("/")))}}` : ""})">→ ${parts.length > 1 ? "رجوع" : "المجلدات"}</button>${crumbs}${F0 === "عام" ? "" : `<button class="b sm" onclick="vFolderForm(${esc(JSON.stringify(F0))})">إعادة التسمية</button>`}</div>`;
  if (sub.length) h += tiles(sub);
  h += its.length ? its.map(vCard).join("") : sub.length ? "" : `<div class="empty">المجلد فارغ.${F0 === "عام" ? "" : ` <button class="b sm dang" onclick="vFolderDel(${esc(JSON.stringify(F0))})">احذف المجلد</button>`}</div>`;
  return h;
}
function vCard(i) {
  const t = vType(i), sh = OPEN.has(i.id), id = i.id;
  const tail = `<div class="acts"><button class="b sm" onclick="vItemForm('${id}')">تعديل</button><button class="b sm dang" onclick="vDel('${id}')">حذف</button><span class="sub" style="margin-right:auto">${q.trim() ? esc(vFolderOf(i)) + " — " : ""}${fmtDate(i.at)}</span></div>`;
  if (t === "file") return `<div class="card"><div class="vfile">${fileIcon(i)}<div style="flex:1;min-width:0"><b class="wrap">${esc(i.title || i.name)}</b><div class="sub">${fmtSize(i.size || 0)}${i.local ? " — في هذا الجهاز وحده (أكبر من أن يُزامن)" : ""}</div></div></div>
    <div class="acts"><button class="b sm pri" onclick="vFileOpen('${id}')">افتح</button><button class="b sm" onclick="vFileOut('${id}')">${NATIVE ? "أرسله أو احفظه" : "احفظ نسخة"}</button><button class="b sm" onclick="vItemForm('${id}')">تعديل</button><button class="b sm dang" onclick="vDel('${id}')">حذف</button></div></div>`;
  if (t === "note") return `<div class="card"><div style="display:flex;gap:8px;align-items:center"><b class="wrap" style="flex:1">${esc(i.title || "ملاحظة")}</b><button class="b sm out" onclick="vCopy('${id}')">نسخ</button></div>
    <div class="txt vnote${sh || !vLong(i) ? "" : " clamp"}" style="margin-top:6px">${vNoteHTML(i.value || "")}</div>${vLong(i) ? `<button class="b sm" style="margin-top:6px" onclick="OPEN.has('${id}')?OPEN.delete('${id}'):OPEN.add('${id}');keep()">${sh ? "اطوِ" : "أظهر الكل"}</button>` : ""}${tail}</div>`;
  return `<div class="card"><div style="display:flex;gap:8px;align-items:center"><b class="wrap" style="flex:1">${esc(i.title)}</b><button class="b sm" onclick="OPEN.has('${id}')?OPEN.delete('${id}'):OPEN.add('${id}');keep()">${sh ? "أخفِ" : "أظهر"}</button><button class="b sm out" onclick="vCopy('${id}')">نسخ</button></div>
    <div class="secret" style="margin-top:8px">${sh ? esc(i.value) : "••••••••••••"}</div>${i.note ? `<div class="sub" style="margin-top:6px;white-space:pre-wrap">${esc(i.note)}</div>` : ""}${tail}</div>`;
}
// ٢٫٢: ملاحظة الخزانة: العناوين (# …) بارزة، والقسم الإنجليزي بعد الخط من اليسار إلى اليمين
function vNoteHTML(v) {
  const fmt = s => s.trim().split("\n").map(l => /^\s*#{1,3}\s+/.test(l) ? `<b class="vh">${hl(l.replace(/^\s*#{1,3}\s+/, ""))}</b>` : hl(l) + "\n").join("");
  const m = /\n?[═=─]{6,}\n/.exec(v); if (!m) return fmt(v);
  return fmt(v.slice(0, m.index)) + `<div class="ven" dir="ltr">${fmt(v.slice(m.index + m[0].length))}</div>`;
}
function vNewPick() {
  const b = (f, ic, t) => `<button onclick="closeSheet();${f}">${ic}${t}</button>`;
  openSheet(`<h3>إضافة إلى الخزانة${view.f ? " — " + esc(view.f) : ""}</h3><div class="pick">${b("vItemForm(null,null,'secret')", VICON.key, "سرّ أو رمز")}${b("vItemForm(null,null,'note')", ICON.note, "ملاحظة خاصة")}${b("vPickFiles()", VICON.img, "ملف أو صورة أو كتاب")}${b("vFolderForm()", VICON.folder, "مجلد جديد")}</div>`);
}
function suspects(sus, sust) {
  if (!sus.length && !sust.length) return "";
  return `<h3 class="grp red">قيود فيها مفاتيح أو رموز (${num(sus.length + sust.length)})</h3><div class="help" style="margin-bottom:8px">هذه لا تُرفع إلى المستودع. انقلها إلى الخزانة فتُحذف من القيود العادية، أو علّمها «ليس سرًّا» إن كان الكشف خطأ.</div>` +
    sus.map(e => `<div class="card"><div class="meta" style="margin-top:0"><span class="pill k-${esc(e.kind)}">${esc(e.kind)}</span><span>${fmtDate(e.updatedAt)}</span></div><div class="txt clamp">${esc(maskAll(e.title ? e.title + "\n" + e.text : e.text))}</div><div class="acts"><button class="b sm out" onclick="toVault('${e.id}')">انقله إلى الخزانة</button><button class="b sm" onclick="notSecret('${e.id}')">ليس سرًّا</button></div></div>`).join("") +
    sust.map(t => `<div class="card"><div class="txt">${esc(maskAll(t.note))}</div><div class="acts"><button class="b sm" onclick="txForm('${t.id}')">تعديل القيد</button></div></div>`).join("");
}
const maskAll = s => String(s || "").replace(new RegExp(SECRET_RE.source, "g"), m => m.slice(0, 4) + "…" + m.slice(-2)).replace(/[0-9]{4,}/g, m => m[0] + "•".repeat(m.length - 1));
async function vMake() {
  const a = $("#vp1").value, b = $("#vp2").value, m = $("#vmsg");
  if (!passOK(a)) { m.textContent = "الرقم: " + PASS_RULE + "."; m.className = "msg err"; return; }
  if (a !== b) { m.textContent = "الكلمتان مختلفتان."; m.className = "msg err"; return; }
  if (!window.crypto || !crypto.subtle) { m.textContent = "هذا الجهاز لا يدعم التشفير."; m.className = "msg err"; return; }
  m.textContent = "…"; await vCreate(a); CFG.vnum = true; saveCfg(); closeSheet(); CALC.e = ""; CALC.r = ""; view = { v: "vault" }; render();
}
async function vUnlock() {
  const p = $("#vp").value, m = $("#vmsg"); if (!p) return;
  m.textContent = "يفتح…"; m.className = "msg";
  try { await vOpen(p); CFG.vnum = /^[0-9]{6,}$/.test(p); saveCfg(); closeSheet(); CALC.e = ""; CALC.r = ""; view = { v: "vault" }; render(); if (!CFG.vnum) vPassForm(); }
  catch (e) { m.textContent = "كلمة السر غير صحيحة."; m.className = "msg err"; }
}
function vItemForm(id, draft, type) {
  const i = Object.assign({}, id ? V.items.find(x => x.id === id) : {}, draft || {});
  const t = id ? vType(i) : (type || "secret");
  const fold = id ? (i.cat || "") : (i.cat || (view.f && view.f !== "عام" ? view.f : ""));
  const cats = [...new Set(["مفاتيح الخوادم", "رموز الكتب", "كلمات السر", ...vAllPaths().filter(n => n !== "عام")])];
  const folderF = `<label>المجلد</label><input id="v_c" list="dl_vc" value="${esc(fold)}" placeholder="عام"><datalist id="dl_vc">${cats.map(c => `<option value="${esc(c)}">`).join("")}</datalist>`;
  let body;
  if (t === "file") body = `<label>الاسم</label><textarea id="v_t" class="grow" rows="1">${esc(i.title || i.name || "")}</textarea>${folderF}<div class="help">${esc(i.name || "")} — ${fmtSize(i.size || 0)}</div>`;
  else if (t === "note") body = `<label>العنوان</label><textarea id="v_t" class="grow" rows="1">${esc(i.title || "")}</textarea>${folderF}<label>النص</label><textarea id="v_v" class="grow big">${esc(i.value || "")}</textarea>`;
  else body = `<label>الاسم</label><textarea id="v_t" class="grow" rows="1" placeholder="مثل: كلمة سر البريد">${esc(i.title || "")}</textarea>${folderF}
  <label>السرّ نفسه</label><textarea id="v_v" class="ltr grow" rows="2" autocomplete="off">${esc(i.value || "")}</textarea>
  <label>ملاحظة (اختيارية)</label><textarea id="v_n" class="grow" rows="2">${esc(i.note || "")}</textarea>`;
  openSheet(`<h3>${id ? "تعديل" : t === "note" ? "ملاحظة خاصة جديدة" : "سرّ جديد"}</h3>${body}
  <div class="sacts"><button class="b pri" onclick="vSave('${id || ""}','${t}')">حفظ في الخزانة</button><button class="b" onclick="closeSheet()">إلغاء</button></div><div class="msg" id="smsg"></div>`);
}
async function vSave(id, t) {
  if (!V.items) { closeSheet(); return go("vault"); }
  t = t || "secret";
  const g = s => { const e = $(s); return e ? e.value : ""; };
  const it = { title: g("#v_t").replace(/\n+/g, " ").trim(), cat: g("#v_c").trim() };
  if (t === "secret") { it.value = g("#v_v"); it.note = g("#v_n").trim(); if (!it.title || !it.value.trim()) return msg("اكتب الاسم والسرّ.", true); }
  if (t === "note") { it.value = g("#v_v"); if (!it.title) it.title = it.value.trim().split("\n")[0].slice(0, 60); if (!it.value.trim() && !it.title) return msg("اكتب شيئًا.", true); it.type = "note"; }
  if (t === "file" && !it.title) return msg("اكتب الاسم.", true);
  if (it.cat === "عام") it.cat = "";
  if (id) { const x = V.items.findIndex(y => y.id === id); V.items[x] = Object.assign({}, V.items[x], it, { at: now(), mine: true }); await vSeal(); }
  else await vAdd(it);
  closeSheet(); toast("حُفظ مشفّرًا"); render();
}
async function vDel(id) {
  const i = V.items.find(x => x.id === id); if (!i) return;
  if (!confirmDo(vType(i) === "file" ? "حذف هذا الملف من الخزانة ومن كل أجهزتك؟" : "حذف هذا من الخزانة؟")) return;
  if (vType(i) === "file") { await fdel(i.fid); if (!i.local) vQ("vRm", i.fid); vQdel("vUp", i.fid); }
  V.items = V.items.map(x => x.id === id ? { id, del: true, at: now() } : x);   // علامة حذف تتزامن، حتى لا يعود من جهاز آخر
  await vSeal(); render();
}
function confirmDo(t) { try { return window.confirm(t); } catch (e) { return true; } }
async function vCopy(id) {
  const i = V.items.find(x => x.id === id); if (!i) return;
  await copyText(i.value); vTouch();
  setTimeout(async () => { try { if ((await navigator.clipboard.readText()) === i.value) await navigator.clipboard.writeText(""); } catch (e) { } }, 45000);
}
function vSetForm() {
  openSheet(`<h3>إعدادات الخزانة</h3><div class="help">تُقفل وحدها بعد هذه المدة بلا استعمال، وعند إغلاق التطبيق، فترجع الحاسبة:</div>
  <div class="chips" style="padding-top:8px">${[1, 5, 15].map(m => `<button class="chip${(CFG.lockMin || 5) === m ? " on" : ""}" onclick="CFG.lockMin=${m};saveCfg();vSetForm()">${num(m)} ${m === 1 ? "دقيقة" : "دقائق"}</button>`).join("")}</div>
  <div class="help" style="margin-top:12px">تُفتح الخزانة من الحاسبة وحدها: تكتب رقمها ثم «=». وأي رقم غيره يُحسب كالمعتاد.</div>
  <div class="sacts"><button class="b" onclick="vPassForm()">تغيير رقم الخزانة</button><button class="b" onclick="closeSheet()">إغلاق</button></div>`);
}
function vPassForm() {
  openSheet(`<h3>تغيير رقم الخزانة</h3><div class="help">${PASS_RULE}. تكتبه في الحاسبة ثم «=».</div><label>الرقم الجديد</label><input id="np1" type="password" inputmode="numeric"><label>أعد كتابته</label><input id="np2" type="password" inputmode="numeric"><div class="sacts"><button class="b pri" onclick="vNewPass()">تغيير</button><button class="b" onclick="closeSheet()">إلغاء</button></div><div class="msg" id="smsg"></div>`);
}
async function vNewPass() {
  const a = $("#np1").value; if (!passOK(a)) return msg(PASS_RULE + ".", true); if (a !== $("#np2").value) return msg("الكلمتان مختلفتان.", true);
  const items = V.items, folders = V.folders; const salt = crypto.getRandomValues(new Uint8Array(16)), iter = 310000;
  V.key = await vDerive(a, salt, iter); V.items = items; V.folders = folders; S.vault = Object.assign({}, S.vault, { salt: toB64(salt), iter }); await vSeal(); CFG.vnum = true; saveCfg(); closeSheet(); toast("تغيّر الرقم");
}

/* المجلدات */
function vFolderForm(old) {
  openSheet(`<h3>${old ? "إعادة تسمية المجلد" : "مجلد جديد"}</h3>${!old && view.f && view.f !== "عام" ? `<div class="help">داخل: ${esc(view.f)}</div>` : ""}<label>اسم المجلد</label><input id="vf_n" value="${esc(old ? vLeaf(old) : "")}" placeholder="مثل: كتب خاصة، صور، وثائق"><div class="sacts"><button class="b pri" onclick="vFolderSave(${old ? esc(JSON.stringify(old)) : "''"})">حفظ</button><button class="b" onclick="closeSheet()">إلغاء</button></div><div class="msg" id="smsg"></div>`);
  setTimeout(() => { const e = $("#vf_n"); if (e) e.focus(); }, 50);
}
async function vFolderSave(old) {
  const leaf = ($("#vf_n").value || "").trim().replace(/\//g, "-"); if (!leaf) return msg("اكتب الاسم.", true);
  const parent = old ? old.split("/").slice(0, -1).join("/") : (view.f && view.f !== "عام" ? view.f : "");
  const n = (parent ? parent + "/" : "") + leaf;
  if (n !== old && vAllPaths().includes(n)) return msg("في هذا المكان مجلد بهذا الاسم.", true);
  V.folders = V.folders || [];
  if (old) {
    const mv = p => vUnder(p, old) ? n + p.slice(old.length) : p;
    V.items = V.items.map(i => !i.del && vUnder(vFolderOf(i), old) ? Object.assign({}, i, { cat: mv(vFolderOf(i)), at: now() }) : i);
    V.folders = V.folders.map(f => !f.del && vUnder(f.name, old) ? Object.assign({}, f, { name: mv(f.name), at: now() }) : f);
    if (!V.folders.some(f => !f.del && f.name === n)) V.folders.push({ id: "d" + uid(), name: n, at: now() });
  } else V.folders.push({ id: "d" + uid(), name: n, at: now() });
  await vSeal(); closeSheet(); go("vault", null, { f: n });
}
async function vFolderDel(name) {
  if (vLive().some(i => vUnder(vFolderOf(i), name))) return toast("المجلد ليس فارغًا");
  V.folders = (V.folders || []).map(f => vUnder(f.name, name) ? { id: f.id, name: f.name, del: true, at: now() } : f);
  const up = name.split("/").slice(0, -1).join("/"); await vSeal(); go("vault", null, up ? { f: up } : {});
}
// ٢٫٢: استيراد إلى الخزانة : يُشفَّر فور دخوله، ويحلّ محلّ نسخته السابقة ولا يتكرر، ولا يمسّ ما كتبته أنت
function vImport() {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json,application/json,text/plain";
  inp.onchange = async () => {
    V.picking = 0; const f = inp.files && inp.files[0]; if (!f || !V.items) return;
    let o; try { o = JSON.parse(await f.text()); } catch (e) { return toast("الملف غير صالح"); }
    if (!o || o.kind !== "daftar-vault-import") return toast("هذا ليس ملفًّا للخزانة");
    let n = 0, nf = 0; V.folders = V.folders || [];
    for (const it of (o.items || [])) {
      if (!it || !it.id || !/^(note|secret)$/.test(it.type || "note") || (it.type === "secret" && it.value)) continue;   // لا تُستورد أسرار بقيمها
      const x = V.items.findIndex(y => y.id === it.id), c = Object.assign({}, it, { type: it.type || "note" });
      if (x < 0) { V.items.push(c); n++; } else if (!V.items[x].del && (V.items[x].at || 0) < (c.at || 0) && !V.items[x].mine) { c.cat = V.items[x].cat; V.items[x] = c; n++; }   // يبقى في المجلد الذي نقلتَه إليه
    }
    for (const p of (o.folders || [])) if (p && !vAllPaths().includes(p)) { V.folders.push({ id: "d" + uid(), name: p, at: now() }); nf++; }
    if (Array.isArray(o.entries) && o.entries.length) { S.entries = mergeArr(S.entries, o.entries.filter(e => e && e.id && !entrySecret(e))); persist(true); rescheduleAll(); }
    await vSeal(); toast(`أُدخل في الخزانة مشفّرًا: ${num(n)} ملاحظة و${num(nf)} مجلدًا`); render();
  };
  V.picking = now(); inp.click();
}

/* الملفات: كل ملف مشفّر بمفتاح خاص به محفوظ داخل الخزانة؛ فتغيير كلمة السر لا يمسّها */
let vdbP = null;
const vdb = () => vdbP || (vdbP = new Promise(res => { try { const r = indexedDB.open("daftar-vault", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } }));
const fget = k => vdb().then(d => d ? new Promise(r => { const q2 = d.transaction("f").objectStore("f").get(k); q2.onsuccess = () => r(q2.result || null); q2.onerror = () => r(null); }) : null);
const fput = (k, v) => vdb().then(d => { if (!d) throw new Error("التخزين غير متاح"); return new Promise((r, j) => { const t = d.transaction("f", "readwrite"); t.objectStore("f").put(v, k); t.oncomplete = () => r(true); t.onerror = () => j(t.error); }); });
const fdel = k => vdb().then(d => d && new Promise(r => { const t = d.transaction("f", "readwrite"); t.objectStore("f").delete(k); t.oncomplete = r; t.onerror = r; }));
const b64big = u => { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
function vQ(k, fid) { S.meta[k] = (S.meta[k] || []).filter(x => x !== fid).concat(fid); persist(true); }
function vQdel(k, fid) { S.meta[k] = (S.meta[k] || []).filter(x => x !== fid); persist(false); }
function vPickFiles() {
  const inp = document.createElement("input"); inp.type = "file"; inp.multiple = true;
  inp.onchange = () => { V.picking = 0; if (inp.files && inp.files.length) vAddFiles([...inp.files]); };
  V.picking = now(); inp.click();
}
async function vAddFiles(files) {
  if (!V.items) return toast("افتح الخزانة أولًا");
  const cat = view.f && view.f !== "عام" ? view.f : ""; let n = 0, big = 0;
  for (const f of files) {
    try {
      toast("يُشفّر «" + f.name + "»…");
      const buf = await f.arrayBuffer(), raw = crypto.getRandomValues(new Uint8Array(32)), iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt"]);
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, buf));
      const blob = new Uint8Array(12 + ct.length); blob.set(iv); blob.set(ct, 12);
      const fid = "f" + uid(), local = f.size > VF_MAX; await fput(fid, blob);
      V.items.push({ id: "v" + uid(), type: "file", title: f.name, name: f.name, mime: f.type || "", size: f.size, fid, k: toB64(raw), cat, at: now(), local });
      if (!local) vQ("vUp", fid); else big++;
      n++;
    } catch (e) { toast("تعذّر حفظ «" + f.name + "»: " + (e.message || e)); }
  }
  if (n) { await vSeal(); vTouch(); render(); toast(`حُفظ ${num(n)} ملفًّا مشفّرًا` + (big ? `، و${num(big)} منها يبقى في هذا الجهاز لأنه أكبر من ٤٠ م.ب` : "")); }
}
function vPath(fid) { const p = CFG.path.trim().split("/"); p.pop(); return [...p, "vault", fid + ".bin"].join("/"); }
function ghFileURL(fid) { return `https://api.github.com/repos/${encodeURIComponent(CFG.owner.trim())}/${encodeURIComponent(CFG.repo.trim())}/contents/${vPath(fid).split("/").map(encodeURIComponent).join("/")}`; }
async function ghFileGet(fid) {
  const r = await fetch(ghFileURL(fid) + "?ref=" + encodeURIComponent(CFG.branch.trim() || "main") + "&t=" + now(), { headers: ghH({ "Accept": "application/vnd.github.raw+json" }), cache: "no-store" });
  if (!r.ok) throw new Error(r.status === 404 ? "الملف لم يُرفع بعدُ من جهازه الأول؛ زامن ذلك الجهاز ثم حاول" : ghErr(r.status));
  return new Uint8Array(await r.arrayBuffer());
}
async function vSyncFiles() {
  const up = (S.meta.vUp || []).slice(), rm = (S.meta.vRm || []).slice(); let fail = 0;
  for (const fid of up) {
    try {
      const b = await fget(fid); if (!b) { vQdel("vUp", fid); continue; }
      const r = await fetch(ghFileURL(fid), { method: "PUT", headers: ghH({ "Content-Type": "application/json" }), body: JSON.stringify({ message: "ملف مشفّر في خزانة دفتري", content: b64big(b), branch: CFG.branch.trim() || "main" }) });
      if (r.ok || r.status === 422) vQdel("vUp", fid); else fail++;
    } catch (e) { fail++; }
  }
  for (const fid of rm) {
    try {
      const g = await fetch(ghFileURL(fid) + "?ref=" + encodeURIComponent(CFG.branch.trim() || "main"), { headers: ghH({ "Accept": "application/vnd.github.object+json" }), cache: "no-store" });
      if (g.status === 404) { vQdel("vRm", fid); continue; }
      const j = await g.json();
      const r = await fetch(ghFileURL(fid), { method: "DELETE", headers: ghH({ "Content-Type": "application/json" }), body: JSON.stringify({ message: "حذف ملف من خزانة دفتري", sha: j.sha, branch: CFG.branch.trim() || "main" }) });
      if (r.ok || r.status === 404) vQdel("vRm", fid); else fail++;
    } catch (e) { fail++; }
  }
  return fail;
}
async function vFileBlob(i) {
  let b = await fget(i.fid);
  if (!b) {
    if (i.local) throw new Error("هذا الملف في الجهاز الذي أُضيف فيه وحده");
    if (!CFG.token) throw new Error("فعّل المزامنة لتنزيل الملف من مستودعك");
    toast("يُنزَّل الملف من مستودعك…"); b = await ghFileGet(i.fid); await fput(i.fid, b);
  }
  const key = await crypto.subtle.importKey("raw", fromB64(i.k), "AES-GCM", false, ["decrypt"]);
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, key, b.slice(12));
  return new Blob([pt], { type: i.mime || "application/octet-stream" });
}
let vURL = null;
async function vFileOpen(id) {
  const i = V.items.find(x => x.id === id); if (!i) return; vTouch();
  let bl; try { bl = await vFileBlob(i); } catch (e) { return toast(e.message || String(e)); }
  if (vURL) URL.revokeObjectURL(vURL); vURL = URL.createObjectURL(bl);
  const m = i.mime || "", isTxt = /^text\/|json|xml/.test(m) || /\.(txt|md|csv|json)$/i.test(i.name || "");
  let body;
  if (/^image\//.test(m)) body = `<img src="${vURL}" style="max-width:100%;border-radius:10px;display:block;margin:auto">`;
  else if (/^video\//.test(m)) body = `<video src="${vURL}" controls style="width:100%;border-radius:10px"></video>`;
  else if (/^audio\//.test(m)) body = `<audio src="${vURL}" controls style="width:100%"></audio>`;
  else if (isTxt) body = `<div class="txt" style="white-space:pre-wrap;max-height:65vh;overflow:auto">${esc(await bl.text())}</div>`;
  else if (/pdf/.test(m) && !NATIVE) body = `<iframe src="${vURL}" style="width:100%;height:72vh;border:0;border-radius:10px;background:#fff"></iframe>`;
  else { closeSheet(); return vFileOut(id, bl); }
  openSheet(`<h3 class="wrap">${esc(i.title || i.name)}</h3>${body}<div class="sacts"><button class="b" onclick="vFileOut('${id}')">${NATIVE ? "أرسله أو احفظه" : "احفظ نسخة"}</button><button class="b" onclick="closeSheet()">إغلاق</button></div>`);
}
const NATIVE = !!(Cap && window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
const capPlug = n => { try { const reg = (window.capacitorExports && window.capacitorExports.registerPlugin) || Capacitor.registerPlugin; return reg ? reg(n) : (Capacitor.Plugins || {})[n]; } catch (e) { return null; } };
async function vFileOut(id, bl) {
  const i = V.items.find(x => x.id === id); if (!i) return; vTouch();
  try {
    bl = bl || await vFileBlob(i);
    if (!NATIVE) { const u = URL.createObjectURL(bl), a = document.createElement("a"); a.href = u; a.download = i.name || i.title || "file"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return; }
    const FS = capPlug("Filesystem"), SH = capPlug("Share");
    if (!FS || !SH) return toast("أعد تثبيت التطبيق من رابطه ليُتاح إخراج الملفات");
    const name = (i.name || i.title || "file").replace(/[\\/:*?"<>|]/g, "_");
    const w = await FS.writeFile({ path: "vault-out/" + name, data: b64big(new Uint8Array(await bl.arrayBuffer())), directory: "CACHE", recursive: true });
    V.picking = now(); await SH.share({ title: i.title || name, url: w.uri, dialogTitle: i.title || name });
  } catch (e) { if (!/cancel/i.test(String(e && e.message))) toast("تعذّر: " + (e.message || e)); }
}
async function vOutClean() { if (!NATIVE) return; try { const FS = capPlug("Filesystem"); if (FS) await FS.rmdir({ path: "vault-out", directory: "CACHE", recursive: true }); } catch (e) { } }
// تمنع لقطات الشاشة وتُخفي محتوى الخزانة من قائمة التطبيقات المفتوحة (أندرويد، مع التطبيق المثبّت الجديد)
function vSecure(on) { if (vSecure.on === on) return; vSecure.on = on; try { const P = NATIVE && capPlug("DaftarNative"); if (P && P.secure) P.secure({ on }).catch(() => { }); } catch (e) { } }

/* ---------- الحاسبة: حاسبة حقيقية، ورقم الخزانة ثم «=» يفتحها ---------- */
const CALC = { on: false, e: "", r: "", busy: false };
const CK = [["C", "⌫", "%", "÷"], ["7", "8", "9", "×"], ["4", "5", "6", "−"], ["1", "2", "3", "+"], ["±", "0", ".", "="]];
function vCalc() {
  const disp = CALC.e || "0", res = CALC.r;
  return `${CALC.on ? "" : back("hub", "الدفاتر")}<div class="calc"><div class="cdisp" dir="ltr"><div class="cexp">${esc(disp)}</div><div class="cres">${esc(res)}</div></div>
  <div class="ckeys">${CK.flat().map(k => `<button class="ck${/[÷×−+=]/.test(k) ? " op" : /[C⌫%±]/.test(k) ? " fn" : ""}${k === "=" ? " eq" : ""}" onclick="calcKey('${k}')"${k === "=" ? ` onpointerdown="calcHold(1)" onpointerup="calcHold(0)" onpointerleave="calcHold(0)" oncontextmenu="return false"` : ""}>${k}</button>`).join("")}</div></div>`;
}
function calcEval(s) {
  const t = s.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  if (!/^[0-9+\-*/.%() ]+$/.test(t)) return NaN;
  let p = 0; const peek = () => t[p], eat = c => t[p] === c ? (p++, true) : false;
  const numb = () => { let m = /^[0-9]*\.?[0-9]+|^[0-9]+\.?/.exec(t.slice(p)); if (!m) throw 0; p += m[0].length; let v = parseFloat(m[0]); if (eat("%")) v /= 100; return v; };
  const fac = () => { if (eat("-")) return -fac(); if (eat("+")) return fac(); if (eat("(")) { const v = add(); eat(")"); return v; } return numb(); };
  const mul = () => { let v = fac(); for (;;) { if (eat("*")) v *= fac(); else if (eat("/")) v /= fac(); else return v; } };
  const add = () => { let v = mul(); for (;;) { if (eat("+")) v += mul(); else if (eat("-")) v -= mul(); else return v; } };
  try { const v = add(); return p === t.length ? v : NaN; } catch (e) { return NaN; }
}
const calcFmt = v => !isFinite(v) ? "خطأ" : String(Math.abs(v) >= 1e15 || (Math.abs(v) < 1e-9 && v !== 0) ? v.toExponential(8) : +v.toPrecision(12));
// ضغطة طويلة على «=» (٣ ثوانٍ): أول مرة تُنشئ الخزانة؛ ولا تفعل شيئًا بعدُ إذا كان رقمها أرقامًا
function calcHold(on) {
  clearTimeout(CALC.ht); if (!on) return;
  CALC.ht = setTimeout(() => {
    if (!S.vault) { CALC.skip = true; vMakeForm(); }
    else if (!CFG.vnum && !V.items) { CALC.skip = true; vOldForm(); }
  }, 3000);
}
function vMakeForm() {
  openSheet(`<h3>رقم جديد</h3><div class="help">${PASS_RULE}. احفظه في ذهنك أو في مكان آمن خارج الأجهزة؛ <b>إن نسيته فلا سبيل إلى استرجاع ما فيها</b>. وتفتحها بعد ذلك بكتابة الرقم في الحاسبة ثم «=».</div>
  <label>الرقم</label><input id="vp1" type="password" inputmode="numeric" autocomplete="new-password"><label>أعد كتابته</label><input id="vp2" type="password" inputmode="numeric" autocomplete="new-password">
  <div class="sacts"><button class="b pri" onclick="vMake()">حفظ</button><button class="b" onclick="closeSheet()">إلغاء</button></div><div class="msg" id="vmsg"></div>`);
}
function vOldForm() {
  openSheet(`<h3>الرمز</h3><label>الرمز</label><input id="vp" type="password" autocomplete="current-password" onkeydown="if(event.key==='Enter')vUnlock()">
  <div class="sacts"><button class="b pri" onclick="vUnlock()">افتح</button><button class="b" onclick="closeSheet()">إلغاء</button></div><div class="msg" id="vmsg"></div>`);
}
async function calcKey(k) {
  if (CALC.skip) { CALC.skip = false; if (k === "=") return; }
  if (CALC.busy) return;
  let e = CALC.e;
  if (k === "C") { CALC.e = ""; CALC.r = ""; }
  else if (k === "⌫") CALC.e = e.slice(0, -1);
  else if (k === "±") { const m = /(-?)([0-9.%]+)$/.exec(e); if (m) CALC.e = e.slice(0, e.length - m[0].length) + (m[1] ? "" : "-") + m[2]; }
  else if (k === "=") {
    if (/^[0-9]{6,}$/.test(e) && S.vault) {   // رقم الخزانة: يُجرَّب بلا أي أثر ظاهر، فإن لم يكن هو ظهر كأي رقم
      CALC.busy = true;
      try { await vOpen(e); if (!CFG.vnum) { CFG.vnum = true; saveCfg(); } CALC.e = ""; CALC.r = ""; CALC.busy = false; view = { v: "vault" }; render(); window.scrollTo(0, 0); return; } catch (er) { }
      CALC.busy = false;
    }
    const v = calcEval(e); if (e) { CALC.r = ""; CALC.e = isNaN(v) ? e : calcFmt(v); if (isNaN(v)) CALC.r = "خطأ"; }
  } else {
    if (/[÷×−+]/.test(k) && /[÷×−+]$/.test(e)) e = e.slice(0, -1);
    if (/[÷×+]/.test(k) && !e) e = "0";
    CALC.e = e + k; const v = calcEval(CALC.e); CALC.r = isNaN(v) || /^[0-9.]+$/.test(CALC.e) ? "" : calcFmt(v);
  }
  const box = $(".calc"); if (box) { box.querySelector(".cexp").textContent = CALC.e || "0"; box.querySelector(".cres").textContent = CALC.r; } else render();
}
document.addEventListener("keydown", ev => {
  if (view.v !== "calc" || $("#sheet").classList.contains("on")) return;
  const m = { "*": "×", "/": "÷", "-": "−", "+": "+", "Enter": "=", "=": "=", "Backspace": "⌫", "Escape": "C", "Delete": "C", ".": ".", ",": ".", "%": "%" };
  const k = /^[0-9]$/.test(ev.key) ? ev.key : m[ev.key]; if (!k) return; ev.preventDefault(); calcKey(k);
});
// وضع الحاسبة المستقلة: تُفتح من أيقونة «الحاسبة» فلا يظهر شيء من الدفتر
function calcMode(on) {
  CALC.on = !!on; document.body.classList.toggle("calcmode", CALC.on);
  document.title = CALC.on ? "آلة حاسبة" : "دفتري";
  try { if (window.daftarShell && daftarShell.calc) daftarShell.calc(CALC.on); } catch (e) { }
  try { const P = NATIVE && capPlug("DaftarNative"); if (P && P.label) P.label({ label: CALC.on ? "آلة حاسبة" : "دفتري" }).catch(() => { }); } catch (e) { }
  if (CALC.on) { if (V.items) vLock(); view = { v: "calc" }; render(); }
}
function calcFromURL(u) { u = String(u || ""); if (/daftari:\/\/calc|[#?&]calc\b/.test(u)) return true; if (/daftari:\/\/daftar/.test(u)) return false; return null; }

// نقل قيد فيه سرّ إلى الخزانة: يُحفظ مشفّرًا، ويُحذف القيد العادي
function toVault(id) {
  const e = entryById(id); if (!e) return;
  const run = () => { vItemForm(null, { title: (e.title || e.text || "").split("\n")[0].replace(new RegExp(SECRET_RE.source, "g"), "").replace(/[0-9]{4,}/g, "").replace(/[:：]\s*$/, "").slice(0, 60).trim() || "سرّ منقول", cat: /[0-9]{4,}/.test(e.text) && !SECRET_RE.test(e.text) ? "الرموز" : "كلمات السر", value: [e.title, e.text].filter(Boolean).join("\n") }); vSave.after = id; };
  if (!V.items) return;
  run();
}
const _vSave = vSave;
vSave = async function (id, t) { const after = vSave.after; vSave.after = null; await _vSave(id, t); if (after && V.items) { remove(S.entries, after); toast("نُقل إلى الخزانة، وحُذف من القيود"); render(); } };
function notSecret(id) { const e = Object.assign({}, entryById(id)); e.notSecret = true; upsert(S.entries, e); keep(); }
function secretAsk(proceed, text) {
  secretAsk.go = proceed;
  openSheet(`<h3>في النص رمز</h3><div class="warnbox">يبدو أن فيه ${secretIn(text) === "key" ? "مفتاح خادم" : "رمزًا أو كلمة سر"}؛ فإن حفظته بقي في هذا الجهاز وحده، ولا يُرفع إلى المستودع.</div>
  <div class="sacts">${V.items ? `<button class="b pri" onclick="closeSheet();secretToVault()">ضعه في الخزانة</button>` : ""}<button class="b${V.items ? "" : " pri"}" onclick="closeSheet();secretAsk.go()">احفظه</button><button class="b" onclick="closeSheet()">إلغاء</button></div>`);
  secretAsk.text = text;
}
function secretToVault() {
  const t = secretAsk.text; if (!S.vault) return;
  const run = () => { vItemForm(null, { value: t, title: t.split("\n")[0].replace(new RegExp(SECRET_RE.source, "g"), "").slice(0, 60).trim() }); const c = $("#cap"); if (c) c.value = ""; };
  if (!V.items) return;
  run();
}

/* ---------- البحث في كل الدفتر ---------- */
function vSearch() {
  let h = searchBox("ابحث في كل الدفتر: مهمة، مسألة، كتاب، ملاحظة، حساب…");
  if (!q.trim()) return h + `<div class="empty">اكتب كلمة، فيُبحث في كل الدفاتر بلا اعتبار للتشكيل والهمزات.</div>`;
  const k = norm(q), es = live(S.entries).filter(e => norm([e.title, e.text, e.place, e.positions, e.rajih, e.dalil, e.sources, (e.subs || []).map(s => s.t).join(" ")].join(" ")).includes(k));
  const bs = live(S.books).filter(b => norm([b.title, b.desc].join(" ")).includes(k)), ts = live(S.tx).filter(t => norm([t.note, t.party, t.cat].join(" ")).includes(k));
  const g = (t, arr, f) => arr.length ? `<h3 class="grp">${t} (${num(arr.length)})</h3>${f(arr)}` : "";
  h += g("المهام", es.filter(isTask), a => `<div class="list">${a.map(taskRow).join("")}</div>`) + g("المسائل", es.filter(e => e.kind === "مسألة"), a => a.map(masalaCard).join("")) + g("الملاحظات", es.filter(e => NOTE_KINDS.includes(e.kind)), a => a.map(e => noteCard(e, true)).join("")) + g("الأفكار واليوميات", es.filter(e => e.kind === "فكرة" || e.kind === "يومية"), a => a.map(e => `<div class="card tap" onclick="entryForm(null,'${e.id}')"><span class="pill k-${e.kind}">${e.kind}</span> ${hl(e.title || (e.text || "").slice(0, 120))}</div>`).join("")) + g("المؤلفات", bs, a => a.map(bookCard).join("")) + g("الحسابات", ts, a => `<div class="list">${a.map(txRow).join("")}</div>`);
  if (!es.length && !bs.length && !ts.length) h += `<div class="empty">لا نتائج لـ«${esc(q)}».</div>`;
  return h;
}

/* ---------- الإعدادات ---------- */
const REPO_URL = "https://github.com/new?name=daftari-data&visibility=private&description=" + encodeURIComponent("بيانات دفتري (خاص)");
const TOKEN_URL = "https://github.com/settings/personal-access-tokens/new?name=daftari-sync&description=" + encodeURIComponent("مزامنة دفتري") + "&expires_in=365&contents=write";
function vSettings() {
  const ls = S.meta.lastSync ? fmtDate(S.meta.lastSync, true) : "لم تتم بعد", on = !!CFG.token, B = window.BOOT || {};
  return `<h2 class="sec" style="margin-top:4px">لغة الواجهة</h2><div class="card"><select id="dLang" class="notr" style="max-width:260px"></select></div><h2 class="sec">المزامنة بين أجهزتك</h2><div class="card">
  ${on ? `<div class="help"><b style="color:var(--green)">المزامنة مفعّلة.</b> آخر مزامنة: ${ls}${S.meta.held ? `<br><span style="color:var(--red)">${num(S.meta.held)} قيد فيه سرّ لم يُرفع.</span>` : ""}${S.meta.syncErr && S.meta.dirty ? `<div class="msg err">${esc(S.meta.syncErr)}</div>` : ""}</div>
    <div class="acts"><button class="b pri" onclick="sync(false)">مزامنة الآن</button><button class="b" onclick="CFG.token='';saveCfg();render()">إلغاء المزامنة في هذا الجهاز</button></div>`
  : `<div class="help">المزامنة اختيارية: بياناتك محفوظة في جهازك، ولك أن تحفظ نسخة احتياطية في أي وقت. وإن أردت أن يتزامن الدفتر بين أجهزتك فتحتاج إلى حساب في GitHub (مجاني)، ثم:</div>
    <div class="help" style="margin-top:8px"><b>الخطوة ١:</b> أنشئ مستودعًا خاصًّا باسم <b>daftari-data</b>: اضغط الزر، واختر <b>Private</b>، ثم <b>Create repository</b>.</div>
    <div class="acts"><a class="b" href="${REPO_URL}">١- أنشئ المستودع الخاص</a></div>
    <div class="help" style="margin-top:10px"><b>الخطوة ٢:</b> اضغط الزر، واختر في صفحة GitHub <b>Only select repositories</b> ثم <b>daftari-data</b>، واجعل <b>Contents</b> على <b>Read and write</b>، ثم <b>Generate token</b>، وانسخ الرمز.</div>
    <div class="acts"><a class="b pri" href="${TOKEN_URL}">٢- افتح صفحة إنشاء الرمز</a></div>
    <div class="help" style="margin-top:10px"><b>الخطوة ٣:</b> الصق الرمز هنا واضغط «تفعيل».</div>
    <div class="sh" style="padding:0;max-height:none;background:none"><input id="c_token" class="ltr" placeholder="github_pat_…" autocomplete="off"></div>
    <div class="acts"><button class="b" onclick="pasteToken()">لصق</button><button class="b pri" onclick="quickSync()">٣- تفعيل المزامنة</button></div>`}
  <details style="margin-top:10px"><summary class="help" style="cursor:pointer">إعدادات متقدمة</summary>
  <div class="sh" style="padding:0;max-height:none;background:none">
    <div class="row2"><div><label>اسم الحساب</label><input id="c_owner" class="ltr" value="${esc(CFG.owner)}"></div><div><label>المستودع</label><input id="c_repo" class="ltr" value="${esc(CFG.repo)}"></div></div>
    <div class="row2"><div><label>الفرع</label><input id="c_branch" class="ltr" value="${esc(CFG.branch)}"></div><div><label>مسار الملف</label><input id="c_path" class="ltr" value="${esc(CFG.path)}"></div></div>
    <label>رمز الوصول</label><input id="c_token2" class="ltr" type="password" value="${esc(CFG.token)}">
    <label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" id="c_auto" style="width:auto" ${CFG.auto ? "checked" : ""}> مزامنة تلقائية عند الفتح وبعد كل تعديل</label>
    <div class="sacts"><button class="b" onclick="saveSync()">حفظ</button></div></div></details></div>
  <h2 class="sec">تباعد الأسطر</h2><div class="card"><div class="help">في كل ما تكتبه وما تقرؤه في الدفتر. والروابط بينها مسافة واسعة دائمًا، وبجانب كل رابط زر «نسخ».</div><div class="chips" style="padding-top:8px">${[[1, "عادي"], [2, "واسع"], [3, "أوسع"]].map(([n, t]) => `<button class="chip${(CFG.lh || 1) === n ? " on" : ""}" onclick="setLH(${n})">${t}</button>`).join("")}</div></div>
  <h2 class="sec">النسخ الاحتياطي</h2>
  <div class="card"><div class="help">نسخة كاملة من بياناتك (${num(live(S.books).length)} مؤلَّفًا، و${num(live(S.entries).length)} قيدًا، و${num(live(S.tx).length)} قيد حساب).</div>
  <div class="acts"><button class="b" onclick="downloadBackup()">حفظ ملفًّا</button><button class="b" onclick="importForm()">استيراد نسخة</button><button class="b" onclick="askNotifPermission();toast('سيُطلب إذن التنبيهات إن لم يُمنح')">تفعيل التنبيهات</button></div></div>
  <h2 class="sec">النسخة والتحديث</h2><div class="card"><div class="help">نسخة البرنامج: ${B.ver ? num(B.ver) + " (من التحديث التلقائي)" : "المثبّتة مع التطبيق"} — إصدار التطبيق: ${esc(B.shell || "")}</div>
  <div class="acts"><button class="b" onclick="otaCheck()">تحقّق من التحديث الآن</button></div>
  ${UPD ? `<div class="help" style="margin-top:10px">أصل التطبيق: ${esc(SHELLV)} — يتحدّث وحده. ${updLine()}</div><div class="acts"><button class="b" onclick="UPD.check().then(s=>{UPDS=Object.assign({},s);keep()})">ابحث عن تحديث لأصل التطبيق</button>${UPDS.state === "ready" ? `<button class="b pri" onclick="updGo()">${NATIVE ? "ثبّته" : "ثبّته الآن"}</button>` : ""}</div>` : ""}</div>
  <h2 class="sec">عن التطبيق</h2><div class="card help">دفتري — تصميم: عبد الحسيب منيب الأفغاني.<br>يعمل بلا إنترنت، وتُحفظ البيانات على جهازك وحده، ولا يطّلع عليها أحد. وإن فعّلت المزامنة فإلى مستودعك الخاص أنت.</div>`;
}
async function otaCheck() { if (!window.OTA) return toast("غير متاح في هذه النسخة"); const r = await window.OTA.check(); toast({ got: "نُزّل تحديث: أعد فتح التطبيق", same: "أنت على آخر نسخة", none: "لا تحديث", err: "تعذّر الاتصال" }[r] || "لا تحديث"); }

/* ---------- النوافذ والنماذج ---------- */
function openSheet(html) { $("#shc").innerHTML = html; $("#sheet").classList.add("on"); setTimeout(() => document.querySelectorAll("#shc textarea").forEach(fitTA), 0); }
// ٢٫٢: الخانات تكبر مع الكتابة فلا يختفي شيء من النص الطويل
function fitTA(t) { if (!t || t.tagName !== "TEXTAREA") return; t.style.height = "auto"; t.style.height = (t.scrollHeight + 2) + "px"; }
document.addEventListener("input", e => fitTA(e.target));
function closeSheet() { $("#sheet").classList.remove("on"); }
$("#sheet").addEventListener("click", e => { if (e.target.id === "sheet") closeSheet(); });
const opts = (arr, v) => arr.map(x => `<option${x === v ? " selected" : ""}>${x}</option>`).join("");
const msg = (m, err) => { const d = $("#smsg"); if (d) { d.textContent = m; d.className = "msg" + (err ? " err" : ""); } };
function addPick(bookId) {
  const b = k => `<button onclick="closeSheet();${k}">`;
  const bid = bookId ? `,null,{bookId:'${bookId}'}` : "";
  openSheet(`<h3>تدوين جديد</h3><div class="pick">${b(`entryForm('مهمة'${bid})`)}${ICON.task}مهمة</button>${b(`entryForm('مسألة'${bid})`)}${ICON.masala}مسألة علمية</button>${b(`entryForm('ملاحظة'${bid})`)}${ICON.note}ملاحظة</button>${b(`entryForm('تصحيح'${bid})`)}${ICON.note}تصحيح</button>${b(`entryForm('إضافة'${bid})`)}${ICON.note}إضافة</button>${b(`entryForm('تذكير'${bid})`)}${ICON.bell}تذكير</button>${b(`txForm(null${bookId ? `,{bookId:'${bookId}'}` : ""})`)}${ICON.money}قيد حساب</button>${bookId ? "" : `${b("entryForm('فكرة')")}${ICON.idea}فكرة</button>${b("entryForm('يومية')")}${ICON.day}يومية</button>${b("bookForm()")}${ICON.book}مؤلَّف جديد</button>${b("go('vault');setTimeout(()=>V.items&&vItemForm(),50)")}${ICON.lock}سرّ في الخزانة</button>`}</div>`);
}
function bookForm(id) {
  const b = id ? bookById(id) : {};
  openSheet(`<h3>${id ? "تعديل بيانات المؤلَّف" : "مؤلَّف جديد"}</h3>
  <label>العنوان</label><input id="f_title" value="${esc(b.title)}">
  <label>التصنيف</label><select id="f_cat">${opts(CATS, b.cat || (F.cat && F.cat !== "الكل" ? F.cat : "أخرى"))}</select>
  <div class="row2"><div><label>نوع العمل</label><select id="f_type"><option></option>${opts(BOOK_TYPES, b.type)}</select></div><div><label>الحالة</label><select id="f_status"><option></option>${opts(BOOK_STATUS, b.status)}</select></div></div>
  <div class="row2"><div><label>اللغة</label><input id="f_lang" value="${esc(b.lang)}"></div><div><label>الأجزاء أو الصفحات</label><input id="f_vol" value="${esc(b.volumes)}"></div></div>
  <label>وصف ومعلومات</label><textarea id="f_desc" style="min-height:80px">${esc(b.desc)}</textarea>
  <div class="sacts"><button class="b pri" onclick="saveBook('${id || ""}')">حفظ</button><button class="b" onclick="closeSheet()">إلغاء</button></div><div class="msg" id="smsg"></div>`);
}
function saveBook(id) {
  const title = $("#f_title").value.trim(); if (!title) return msg("اكتب العنوان.", true);
  const old = id ? bookById(id) : null, maxO = Math.max(0, ...S.books.map(x => x.order || 0));
  const b = Object.assign({}, old || { id: "b" + uid(), createdAt: now(), order: maxO + 1 }, { title, cat: $("#f_cat").value, type: $("#f_type").value, status: $("#f_status").value, lang: $("#f_lang").value.trim(), volumes: $("#f_vol").value.trim(), desc: $("#f_desc").value.trim() });
  upsert(S.books, b); closeSheet(); toast("حُفظ"); if (!id) go("book", b.id); else render();
}
function bookOptions(sel) {
  let h = "", last = null, open = false;
  for (const b of sortedBooks()) { const c = b.cat || "أخرى"; if (c !== last) { if (open) h += "</optgroup>"; h += `<optgroup label="${esc(c)}">`; open = true; last = c; } h += `<option value="${b.id}"${b.id === sel ? " selected" : ""}>${esc(b.title)}</option>`; }
  return h + (open ? "</optgroup>" : "");
}
function toLocalInput(v) { if (!v) return ""; const d = new Date(v); if (isNaN(d)) return ""; const p = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; }
function switchKind(k, id) { entryForm(k, id || null, { text: $("#n_text")?.value || "", bookId: $("#n_book")?.value || "", place: $("#n_place")?.value || "" }); }
function entryForm(kind, id, draft) {
  let e = id ? Object.assign({}, entryById(id)) : { kind, bookId: view.v === "book" ? view.id : "", priority: "عادية" };
  if (draft) e = Object.assign(e, draft);
  const k = e.kind || "ملاحظة", isIdea = k === "فكرة", isDay = k === "يومية", task = k === "مهمة" || k === "تذكير";
  const ksel = (isIdea || isDay) ? "" : `<label>النوع</label><select id="n_kind" onchange="switchKind(this.value,'${id || ""}')">${opts(KINDS, k)}</select>`;
  const bsel = (isIdea || isDay) ? "" : `<label>المؤلَّف أو المشروع</label><select id="n_book"><option value="">— عام —</option>${bookOptions(e.bookId)}</select>`;
  let body = "";
  if (k === "مسألة") body = `<label>عنوان المسألة (مختصر)</label><input id="n_title" value="${esc(e.title)}"><div class="row2"><div><label>الباب</label><select id="n_bab"><option value=""></option>${opts(BABS, e.bab)}</select></div><div><label>الحالة</label><select id="n_mst">${opts(MSTATUS, mst(e))}</select></div></div>
    <label>المسألة (السؤال)</label><textarea id="n_text">${esc(e.text)}</textarea><label>الأقوال</label><textarea id="n_pos" style="min-height:90px">${esc(e.positions)}</textarea><label>الأدلة (الآيات والأحاديث وتخريجها)</label><textarea id="n_dal" style="min-height:90px">${esc(e.dalil)}</textarea><label>الراجح ودليله</label><textarea id="n_raj" style="min-height:80px">${esc(e.rajih)}</textarea><label>المصادر (الكتاب الجزء/الصفحة)</label><textarea id="n_src" style="min-height:60px">${esc(e.sources)}</textarea>`;
  else if (isIdea) body = `<label>عنوان الكتاب أو الفكرة</label><input id="n_title" value="${esc(e.title)}"><label>الفكرة والخطة</label><textarea id="n_text">${esc(e.text)}</textarea>`;
  else if (isDay) body = `<label>اليوم</label><input id="n_day" type="date" value="${esc(e.day || dayKey(now()))}"><label>ما جرى</label><textarea id="n_text" class="big">${esc(e.text)}</textarea>`;
  else body = `${NOTE_KINDS.includes(k) ? `<label>العنوان (اختياري)</label><input id="n_title" value="${esc(e.title)}">` : ""}<label>${k === "تذكير" ? "نص التذكير" : k === "مهمة" ? "المهمة" : "النص"}</label><textarea id="n_text" class="${NOTE_KINDS.includes(k) && (e.text || "").length > 400 ? "big" : ""}">${esc(e.text)}</textarea>${NOTE_KINDS.includes(k) ? `<div class="sub">للعناوين داخل الملاحظة: اكتب العنوان في سطر وحده ينتهي بنقطتين «:»، أو ابدأه بـ«#»، فيظهر في فهرسها ويُطوى قسمه.</div>` : ""}`;
  const place = (task || isIdea || isDay || k === "مسألة") ? "" : `<label>الموضع (الجزء، الصفحة، رقم الحديث، السورة والآية…)</label><input id="n_place" value="${esc(e.place)}">`;
  let tf = "";
  if (task) {
    const dOnly = e.dueTime === false, dv = e.due ? (dOnly ? dayKey(e.due) : toLocalInput(e.due)) : "";
    tf = `<div class="row2"><div><label>الموعد ${k === "مهمة" ? "(اختياري)" : ""}</label><input id="n_due" type="${dOnly ? "date" : "datetime-local"}" value="${esc(dv)}"></div><div><label>الأهمية</label><select id="n_pri">${opts(PRIORITY, e.priority || "عادية")}</select></div></div>
    <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="n_donly" style="width:auto" ${dOnly ? "checked" : ""} onchange="const i=$('#n_due');const v=i.value;i.type=this.checked?'date':'datetime-local';i.value=v?(this.checked?v.slice(0,10):v+'T09:00'):''"> يوم بلا ساعة (بلا تنبيه)</label>
    <div class="row2"><div><label>التكرار</label><select id="n_rep">${Object.entries(REPEAT).map(([v, n]) => `<option value="${v}"${(e.repeat || "") === v ? " selected" : ""}>${n}</option>`).join("")}</select></div><div><label>التنبيه قبل الموعد</label><select id="n_rem">${[0, 5, 15, 30, 60, 1440].map(m => `<option value="${m}"${(e.remind || 0) === m ? " selected" : ""}>${m === 0 ? "عند الموعد" : m === 1440 ? "قبله بيوم" : num(m) + " دقيقة"}</option>`).join("")}</select></div></div>
    ${k === "مهمة" ? `<label>مهام فرعية (كل واحدة في سطر)</label><textarea id="n_subs" style="min-height:70px">${esc((e.subs || []).map(s => (s.d ? "[x] " : "") + s.t).join("\n"))}</textarea>` : ""}`;
  }
  openSheet(`<h3>${id ? "تعديل" : "تدوين"} ${isIdea ? "فكرة" : k}</h3>${ksel}${bsel}${body}${place}${tf}
  <div class="sacts"><button class="b pri" onclick="saveEntry('${id || ""}','${k}')">حفظ</button>${id ? `<button class="b dang" onclick="askDel('e','${id}')">حذف</button>` : `<button class="b" onclick="saveEntry('','${k}',true)">حفظ وتدوين آخر</button>`}<button class="b" onclick="closeSheet()">إلغاء</button></div><div class="msg" id="smsg"></div>`);
  setTimeout(() => { const t = $("#n_title") || $("#n_text"); if (t && !id) t.focus(); }, 60);
}
function saveEntry(id, k, again, force) {
  const kind = $("#n_kind") ? $("#n_kind").value : k, g = s => ($(s)?.value || "").trim();
  const text = g("#n_text"), title = g("#n_title");
  if ((kind === "فكرة" ? !title : !text) && !(kind === "مسألة" && title)) return msg(kind === "فكرة" ? "اكتب عنوان الفكرة." : "اكتب النص.", true);
  let due = "", dOnly = $("#n_donly")?.checked;
  const dv = g("#n_due"); if (dv) due = dOnly ? new Date(dv + "T23:59").toISOString() : new Date(dv).toISOString();
  if (kind === "تذكير" && !due) return msg("حدّد موعد التذكير.", true);
  const rep = $("#n_rep")?.value || ""; if (rep && !due) return msg("المهمة المتكررة تحتاج موعدًا أول.", true);
  const old = id ? entryById(id) : null;
  const e = Object.assign({}, old || { id: "e" + uid(), createdAt: now(), done: false }, {
    kind, text, title, bookId: (kind === "فكرة" || kind === "يومية") ? "" : g("#n_book"), place: g("#n_place"),
    positions: g("#n_pos"), rajih: g("#n_raj"), dalil: g("#n_dal"), sources: g("#n_src"), bab: g("#n_bab"),
    due, dueTime: dOnly ? false : undefined, priority: $("#n_pri")?.value || (old?.priority || ""), repeat: rep, remind: +($("#n_rem")?.value || 0)
  });
  if (kind === "مسألة") { e.mstatus = $("#n_mst").value; e.done = e.mstatus === "حُرِّر الراجح"; }
  if (kind === "يومية") e.day = g("#n_day") || dayKey(now());
  if ($("#n_subs")) e.subs = $("#n_subs").value.split("\n").map(s => s.trim()).filter(Boolean).map(s => ({ t: s.replace(/^\[x\]\s*/i, ""), d: /^\[x\]/i.test(s) }));
  if (old && old.due !== e.due) e.alerted = false;
  if (!force && !e.notSecret && entrySecret(e)) {
    secretAsk.text = [e.title, e.text].filter(Boolean).join("\n");
    secretAsk.go = () => { e.notSecret = true; finishSave(e, kind, again); }; secretAsk.held = () => finishSave(e, kind, again);
    return openSheet(`<h3>في النص رمز</h3><div class="warnbox">يبدو أن في هذا القيد ${entrySecret(e) === "key" ? "مفتاح خادم" : "رمزًا أو كلمة سر"}؛ فإن حفظته هكذا بقي في هذا الجهاز وحده، ولا يُرفع إلى المستودع.</div>
      <div class="sacts">${V.items ? `<button class="b pri" onclick="closeSheet();secretToVault()">ضعه في الخزانة بدلًا من القيد</button>` : `<button class="b pri" onclick="closeSheet();secretAsk.held()">احفظه في هذا الجهاز</button>`}<button class="b" onclick="closeSheet();secretAsk.go()">ليس سرًّا، احفظه قيدًا</button><button class="b" onclick="closeSheet()">إلغاء</button></div>`);
  }
  finishSave(e, kind, again);
}
function finishSave(e, kind, again) {
  upsert(S.entries, e);
  if (e.due) { askNotifPermission(); rescheduleAll(); }
  if (again) { entryForm(kind); msg("حُفظ. دوّن التالي."); } else { closeSheet(); toast("حُفظ"); }
  render();
}
function toggleDone(id) {
  const e = Object.assign({}, entryById(id)); if (!e.id) return;
  if (!e.done && e.repeat && e.due) {   // المتكررة: تُسجَّل مرة، وينتقل موعدها إلى التالي
    e.streak = (e.streak || 0) + 1; e.lastDone = now(); e.due = nextDue(e.due, e.repeat); e.alerted = false;
    if (e.subs) e.subs = e.subs.map(s => Object.assign({}, s, { d: false }));
    upsert(S.entries, e); toast("أُنجزت، وموعدها التالي " + fmtDue(e)); rescheduleAll(); keep(); return;
  }
  e.done = !e.done; e.doneAt = e.done ? now() : null;
  upsert(S.entries, e); rescheduleAll(); keep();
}
function ideaToBook(id) {
  const e = entryById(id); if (!e) return;
  const maxO = Math.max(0, ...S.books.map(x => x.order || 0));
  const b = { id: "b" + uid(), title: e.title, cat: "أخرى", type: "تأليف", status: "فكرة", lang: "", volumes: "", desc: e.text || "", order: maxO + 1, createdAt: now() };
  upsert(S.books, b); upsert(S.entries, Object.assign({}, e, { done: true })); toast("أُضيف إلى المؤلفات"); go("book", b.id);
}
function askDel(t, id) {
  const isB = t === "b", b = isB ? bookById(id) : null, n = isB ? entriesOf(id).length : 0;
  openSheet(`<h3>تأكيد الحذف</h3><p>${isB ? `سيُحذف «${esc(b?.title)}»${n ? ` ومعه ${num(n)} قيدًا` : ""}.` : "سيُحذف هذا القيد."}</p><div class="sacts"><button class="b dang" onclick="doDel('${t}','${id}')">احذف</button><button class="b" onclick="closeSheet()">إلغاء</button></div>`);
}
function doDel(t, id) {
  if (t === "b") { entriesOf(id).forEach(e => remove(S.entries, e.id)); remove(S.books, id); closeSheet(); go("books"); }
  else if (t === "t") { remove(S.tx, id); closeSheet(); render(); }
  else { remove(S.entries, id); closeSheet(); render(); }
  rescheduleAll(); toast("حُذف");
}

/* ---------- النسخ والتصدير ---------- */
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); toast("نُسخ"); return; } catch (e) { }
  try { const ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); toast("نُسخ"); } catch (e) { toast("تعذّر النسخ"); }
}
function exportBook(id) {
  const b = bookById(id), es = entriesOf(id).sort((a, c) => (a.createdAt || 0) - (c.createdAt || 0));
  let t = b.title + "\n" + "—".repeat(12) + "\n";
  for (const k of KINDS) {
    const g = es.filter(e => e.kind === k); if (!g.length) continue;
    t += `\n[${k}]\n`;
    g.forEach((e, i) => { t += `${num(i + 1)}. ${e.place ? "(" + e.place + ") " : ""}${e.title ? e.title + ": " : ""}${e.text}${e.due ? " — الموعد: " + fmtDate(e.due, true) : ""}${e.done ? " [تمّ]" : ""}\n`; if (e.positions) t += `   الأقوال: ${e.positions}\n`; if (e.rajih) t += `   الراجح: ${e.rajih}\n`; });
  }
  openSheet(`<h3>قيود «${esc(b.title)}»</h3><textarea id="ex" style="min-height:300px" readonly>${esc(t)}</textarea><div class="sacts"><button class="b pri" onclick="copyText($('#ex').value)">نسخ</button><button class="b" onclick="closeSheet()">إغلاق</button></div>`);
}
const backupObj = () => ({ app: "دفتري", version: 2, savedAt: new Date().toISOString(), books: S.books, entries: S.entries, tx: S.tx, vault: S.vault });
function downloadBackup() {
  if (Cap) {   // في أندرويد والآيباد لا تعمل روابط التنزيل: تُنسخ النسخة نصًّا، وتُستورد باللصق
    const t = JSON.stringify(backupObj());
    openSheet(`<h3>النسخة الاحتياطية</h3><div class="help">انسخها والصقها في ملاحظة أو رسالة إلى نفسك. ولاسترجاعها: «استيراد نسخة» ثم الصق.</div><textarea id="ex" class="ltr" style="min-height:160px" readonly>${esc(t)}</textarea><div class="sacts"><button class="b pri" onclick="copyText($('#ex').value)">نسخ</button><button class="b" onclick="closeSheet()">إغلاق</button></div>`);
    return;
  }
  try {
    const blob = new Blob([JSON.stringify(backupObj(), null, 1)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "دفتري-" + new Date().toISOString().slice(0, 10) + ".json"; document.body.appendChild(a); a.click(); a.remove();
  } catch (e) { toast("تعذّر الحفظ"); }
}
function importForm() {
  openSheet(`<h3>استيراد نسخة</h3><div class="help">اختر ملف النسخة، أو الصق نصّها. تُدمج مع بياناتك، ولا يُحذف شيء.</div><div class="acts" style="margin:6px 0"><button class="b" onclick="importFile()">اختر ملفًّا</button></div><textarea id="im" class="ltr" style="min-height:160px"></textarea><div class="sacts"><button class="b pri" onclick="doImport()">استيراد</button><button class="b" onclick="closeSheet()">إلغاء</button></div><div class="msg" id="smsg"></div>`);
}
function importFile() {
  const i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json,text/plain";
  i.onchange = async () => { const f = i.files && i.files[0]; if (!f) return; const t = await f.text(); const im = $("#im"); if (im) { im.value = t; doImport(); } };
  i.click();
}
function doImport() {
  let o; try { o = JSON.parse($("#im").value); } catch (e) { return msg("النص غير صالح.", true); }
  const books = (o.books || []).filter(x => x && x.id), ents = (o.entries || o.notes || []).filter(x => x && x.id).map(x => x.kind ? x : Object.assign({}, x, { kind: "ملاحظة" })), tx = (o.tx || []).filter(x => x && x.id);
  S.books = mergeArr(S.books, books); S.entries = mergeArr(S.entries, ents); S.tx = mergeArr(S.tx, tx); if (o.vault) S.vault = newer(S.vault, o.vault); persist(true);
  msg(`دُمج ${num(books.length)} مؤلَّف و${num(ents.length)} قيد و${num(tx.length)} قيد حساب.`); rescheduleAll(); render();
}
function saveSync() {
  CFG.owner = $("#c_owner").value.trim(); CFG.repo = $("#c_repo").value.trim() || "daftari-data"; CFG.branch = $("#c_branch").value.trim() || "main";
  CFG.path = $("#c_path").value.trim() || "data/daftar.json"; CFG.token = $("#c_token2").value.trim(); CFG.auto = $("#c_auto").checked;
  saveCfg().then(() => { render(); if (CFG.token) sync(false); });
}
async function pasteToken() {
  try { const t = await navigator.clipboard.readText(); if (t) $("#c_token").value = t.trim(); else toast("اضغط مطولًا في الخانة واختر «لصق»"); }
  catch (e) { toast("اضغط مطولًا في الخانة واختر «لصق»"); $("#c_token").focus(); }
}
async function quickSync() {
  const t = ($("#c_token").value || "").trim();
  if (!/^(github_pat_|ghp_)/.test(t)) { toast("الرمز يبدأ بـ github_pat_ — انسخه كاملًا"); return; }
  CFG.token = t; CFG.auto = true;
  if (!CFG.owner) { try { const r = await fetch("https://api.github.com/user", { headers: ghH({}) }); if (r.ok) CFG.owner = (await r.json()).login || ""; } catch (e) { } }
  if (!CFG.owner) { CFG.token = ""; toast("تعذّر التحقق من الرمز؛ تأكد من الاتصال ومن نسخ الرمز كاملًا"); return; }
  await saveCfg();
  S.meta.syncErr = ""; await sync(false);
  if (S.meta.syncErr) { CFG.token = ""; await saveCfg(); toast("لم تنجح: " + S.meta.syncErr); }
  render();
}


/* ---------- ٢٫٢: التحديث الذاتي لأصل التطبيق (ويندوز والماك وأندرويد) — مع التطبيق المثبّت الجديد ---------- */
const SHELLV = (window.BOOT_CFG || {}).shell || "1.0.0";
const UPD = (() => {
  if (window.daftarShell && daftarShell.upd) return daftarShell.upd;
  if (!NATIVE || !(window.Capacitor && Capacitor.getPlatform && Capacitor.getPlatform() === "android")) return null;
  const P = capPlug("DaftarUpdate"); if (!P) return null;
  const cmp = (a, b) => String(a).localeCompare(String(b), "en", { numeric: true });
  const ST = { state: "idle", cur: SHELLV }, L = []; let busy = false, last = 0;
  const tell = o => { Object.assign(ST, o); L.forEach(f => { try { f(ST); } catch (e) { } }); };
  try { P.addListener("progress", d => tell({ got: d && d.got })); } catch (e) { }
  async function check() {
    if (busy) return ST; busy = true; last = now();
    try {
      tell({ state: "checking" });
      const M = JSON.parse((await P.manifest()).text);
      if (!M || !M.ver || cmp(M.ver, SHELLV) <= 0) { tell({ state: "latest", latest: M && M.ver }); return ST; }
      let ready = false; try { ready = localStorage.getItem("upd.ready") === M.ver && (await P.ready()).ready; } catch (e) { }
      if (!ready) { tell({ state: "downloading", latest: M.ver, got: 0, size: M.size || 0 }); await P.download({ file: M.file, sha256: M.sha256 }); try { localStorage.setItem("upd.ready", M.ver); } catch (e) { } }
      tell({ state: "ready", latest: M.ver });
    } catch (e) { tell({ state: "error", error: String(e && e.message || e) }); }
    finally { busy = false; }
    return ST;
  }
  setTimeout(check, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && now() - last > 6 * 3600e3) check(); });
  return { state: async () => ST, check, install: async () => { const r = await P.install(); return r && r.perm ? "perm" : !!(r && r.ok); }, on: cb => { L.push(cb); } };
})();
let UPDS = { state: "idle" };
function updLine() {
  const S2 = UPDS;
  return S2.state === "ready" ? `وصل تحديث لأصل التطبيق (${esc(S2.latest)}) وهو جاهز.` : S2.state === "downloading" ? "يُنزَّل تحديث لأصل التطبيق…" : S2.state === "checking" ? "يبحث عن تحديث…" : S2.state === "latest" ? "أصل التطبيق على آخر نسخة." : S2.state === "error" ? "تعذّر البحث عن تحديث لأصل التطبيق الآن، وسيُعاد البحث وحده." : "";
}
async function updGo() {
  try { const r = await UPD.install(); if (r === "perm") toast("اسمح لـ«دفتري» بتثبيت التطبيقات في الصفحة التي فُتحت، ثم ارجع واضغط «ثبّته» مرة أخرى"); else if (!r) toast("تعذّر تثبيت التحديث، وسيُحاوَل لاحقًا"); }
  catch (e) { toast("تعذّر تثبيت التحديث، وسيُحاوَل لاحقًا"); }
}
if (UPD && typeof UPD.on === "function") {
  UPD.on(s => {
    const was = UPDS.state; UPDS = Object.assign({}, s);
    if (view.v === "settings") keep();
    if (s.state === "ready" && was !== "ready" && !CALC.on) {
      const d = document.createElement("div"); d.className = "updbar";
      d.innerHTML = `<div style="flex:1"><b>وصل تحديث لأصل التطبيق (${esc(s.latest)})</b><br><small>${NATIVE ? "اضغط «ثبّته» ثم «تحديث»، وتبقى بياناتك كما هي." : "يُثبَّت وحده عند إغلاق البرنامج، أو ثبّته الآن فيُعاد فتحه."}</small></div><button class="b pri" data-a="go">${NATIVE ? "ثبّته" : "ثبّته الآن"}</button><button class="b" data-a="x">لاحقًا</button>`;
      d.addEventListener("click", ev => { const k = ev.target.dataset && ev.target.dataset.a; if (k === "go") updGo(); if (k) d.remove(); });
      document.body.appendChild(d);
    }
  });
  UPD.state().then(s => { UPDS = Object.assign({}, s); }).catch(() => { });
}

/* ---------- البدء ---------- */
document.querySelectorAll("#nav button[data-v]").forEach(b => b.addEventListener("click", () => go(b.dataset.v)));
$("#fab").addEventListener("click", () => {
  if (view.v === "money") return txForm();
  if (view.v === "masail") return entryForm("مسألة");
  if (view.v === "vault" && V.items) return vNewPick();
  addPick(view.v === "book" ? view.id : "");
});
$("#btnSync").addEventListener("click", () => sync(false));
$("#btnSearch").addEventListener("click", () => { go("search"); qf = true; render(); });
$("#brand").addEventListener("click", () => go("home"));
document.addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });
window.addEventListener("online", () => { if (CFG.auto && CFG.token) sync(true); });
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    const picking = V.picking && now() - V.picking < 180000;   // اختيار ملف أو إرساله لا يُقفل الخزانة
    if (CALC.on && !picking) { vLock(); return; }               // الحاسبة المستقلة: تُقفل فورًا وترجع حاسبةً
    if (V.items) { clearTimeout(V.t); V.t = setTimeout(vLock, picking ? 180000 : 60000); } return;
  }
  if (CFG.auto && CFG.token && S.meta.dirty) sync(true);
});
try { if (Cap && Cap.App) Cap.App.addListener("backButton", () => { if ($("#sheet").classList.contains("on")) closeSheet(); else if (CALC.on) { if (V.items) vLock(); else Cap.App.minimizeApp ? Cap.App.minimizeApp() : Cap.App.exitApp(); } else if (view.v === "book") go("books"); else if (view.v !== "home") go(["masail", "books", "notes", "money", "ideas", "journal", "vault"].includes(view.v) ? "hub" : "home"); else Cap.App.exitApp(); }); } catch (e) { }

// إذا جاء التصميم الجديد بالتحديث التلقائي، فملف التصميم القديم المثبَّت يُزال حتى لا يختلط به
if (document.querySelector('style[data-f="style.css"]')) document.querySelectorAll('link[rel=stylesheet][href="style.css"]').forEach(l => l.remove());
(async function start() {
  $("#hdate").textContent = hijriToday();
  await loadAll();
  let cm = calcFromURL(location.href);
  if (cm == null && Cap && Cap.App && Cap.App.getLaunchUrl) { try { const r = await Promise.race([Cap.App.getLaunchUrl(), new Promise(res => setTimeout(() => res(null), 700))]); cm = calcFromURL(r && r.url); } catch (e) { } }
  try { if (Cap && Cap.App) Cap.App.addListener("appUrlOpen", d => { const c = calcFromURL(d && d.url); if (c === true) calcMode(true); else if (c === false && CALC.on) { calcMode(false); go("home"); } }); } catch (e) { }
  if (cm) calcMode(true); else render();
  document.body.classList.add("ready", "lh" + (CFG.lh || 1));
  setDot(S.meta.dirty ? "pending" : (S.meta.lastSync ? "ok" : ""));
  rescheduleAll();
  setInterval(webAlerts, 30000); webAlerts();
  if (CFG.auto && CFG.token) sync(true);
})();
