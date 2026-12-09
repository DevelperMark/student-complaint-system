'use strict';
/* common.js: helpers shared by every page.
   All data is kept in localStorage, so the app needs no server. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const Store = {
  get(key, fallback) { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch (e) { return fallback; } },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
};
const CATS = ['Academic', 'Hostel', 'Fees', 'Facilities', 'Lecturer conduct', 'Other'];
const STATUS = ['Pending', 'In Progress', 'Resolved'];
const CAT_ICON = { Academic: 'book', Hostel: 'home', Fees: 'coin', Facilities: 'building', 'Lecturer conduct': 'user', Other: 'dots' };
const PATHS = {
  eye: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M17.9 17.9A10.9 10.9 0 0 1 12 19c-7 0-11-7-11-7a19 19 0 0 1 5-5.9M9.9 4.2A10.9 10.9 0 0 1 12 4c7 0 11 7 11 7a19 19 0 0 1-3.2 4.2M1 1l22 22"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM6.5 17H20v4H6.5a2.5 2.5 0 0 1 0-4"/>',
  home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>',
  building: '<path d="M4 21V5l8-3 8 3v16M9 21v-5h6v5M9 9h2M13 9h2M9 12h2M13 12h2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  dots: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-5.4A8 8 0 1 1 21 12z"/>',
  idcard: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16c.5-2 5.5-2 6 0M14 10h5M14 14h4"/>',
  check: '<circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-6"/>',
  download: '<path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const badge = s => `<span class="badge ${s.replace(/\s/g, '').toLowerCase()}">${s}</span>`;
const catTag = c => `<span class="cat">${icon(CAT_ICON[c] || 'dots')}${esc(c)}</span>`;
const fmt = d => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
function ago(d) {
  const m = Math.round((Date.now() - new Date(d)) / 60000);
  if (m < 1) return 'just now'; if (m < 60) return m + ' min ago';
  if (m < 1440) return Math.round(m / 60) + ' hr ago'; return Math.round(m / 1440) + ' day(s) ago';
}
function hello() { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; }
async function hash(text) {
  // SHA-256 so we never keep plain passwords. Falls back to btoa if crypto.subtle is blocked.
  try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  catch (e) { return btoa(text); }
}
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 3500); }

/* First run: admin, a demo student (no matric yet), two classmates and sample complaints.
   DATA_VERSION lets us reset old test data from earlier versions. */
const DATA_VERSION = 3;
async function seed() {
  if (Store.get('dataVersion') === DATA_VERSION && Store.get('users', []).length) return;
  ['users', 'complaints', 'notes', 'session'].forEach(k => localStorage.removeItem(k));
  const iso = days => new Date(Date.now() - days * 864e5).toISOString(), pw = await hash('student123');
  Store.set('users', [
    { id: 1, role: 'admin', name: 'Administrator', email: 'admin@school.edu', matric: '', pass: await hash('admin123') },
    { id: 2, role: 'student', name: 'Demo Student', email: 'student@school.edu', matric: '', pass: pw },
    { id: 3, role: 'student', name: 'Aisha Bello', email: 'aisha@school.edu', matric: 'FUKU/SCI/25/COM/0014', matricDate: iso(4), pass: pw },
    { id: 4, role: 'student', name: 'Musa Danladi', email: 'musa@school.edu', matric: 'FUKU/SCI/25/COM/0025', matricDate: iso(2), pass: pw }
  ]);
  Store.set('complaints', [
    { id: 'SC-1001', studentId: 2, student: 'Demo Student', category: 'Fees', title: 'Fee receipt shows the wrong amount', description: 'My receipt says a higher amount than I actually paid at the bank.', file: '', status: 'Resolved', date: iso(6), reply: 'We checked with the bursary and your receipt has been corrected. Please collect the new copy.' },
    { id: 'SC-1002', studentId: 2, student: 'Demo Student', category: 'Hostel', title: 'No running water in Block C', description: 'There has been no water in Block C for three days now.', file: '', status: 'In Progress', date: iso(3), reply: 'Maintenance has been informed. A technician will visit on Monday.' },
    { id: 'SC-1003', studentId: 2, student: 'Demo Student', category: 'Academic', title: 'CSC 201 test score is missing', description: 'My score for the CSC 201 mid-semester test is not on the portal.', file: '', status: 'Pending', date: iso(1), reply: '' }
  ]);
  Store.set('notes', [
    { id: 1, to: 2, text: 'Your complaint SC-1001 is now "Resolved". The admin replied.', date: iso(0.2), read: false },
    { id: 2, to: 2, text: 'Your complaint SC-1002 is now "In Progress". The admin replied.', date: iso(0.5), read: false },
    { id: 3, to: 'admin', text: 'New complaint SC-1003 from Demo Student: CSC 201 test score is missing', date: iso(1), read: false }
  ]);
  Store.set('dataVersion', DATA_VERSION);
}
function ready(fn) { document.addEventListener('DOMContentLoaded', async () => { await seed(); fn(); }); }

/* Password eye button */
function initEyes() {
  $$('.pw').forEach(w => {
    const input = $('input', w), btn = $('button', w); btn.innerHTML = icon('eye');
    btn.onclick = () => {
      const show = input.type === 'password'; input.type = show ? 'text' : 'password';
      btn.innerHTML = icon(show ? 'eyeOff' : 'eye'); btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    };
  });
}

/* Notifications: each note belongs to a user id (or 'admin') */
let WHO = null, onData = () => {};
function notify(to, text) {
  const n = Store.get('notes', []); n.push({ id: Date.now() + Math.random(), to, text, date: new Date().toISOString(), read: false }); Store.set('notes', n);
}
const myNotes = () => Store.get('notes', []).filter(n => n.to === WHO).reverse();
function renderBell() {
  const mine = myNotes(), unread = mine.filter(n => !n.read).length, dot = $('#dot');
  dot.hidden = !unread; dot.textContent = unread;
  $('#bellMenu').innerHTML = '<div class="mh"><b>Notifications</b><button id="readAll" class="link">Mark all as read</button></div>' +
    (mine.length ? mine.slice(0, 8).map(n => `<div class="note ${n.read ? '' : 'new'}">${esc(n.text)}<small>${ago(n.date)}</small></div>`).join('') : '<p class="empty">Nothing new yet.</p>');
  $('#readAll').onclick = () => { Store.set('notes', Store.get('notes', []).map(n => n.to === WHO ? { ...n, read: true } : n)); renderBell(); };
}

/* App shell: top bar, desktop menu, phone bottom bar */
const NAV = [['dashboard.html', 'Dashboard', 'grid', 'dashboard'], ['complaints.html', 'Complaints', 'chat', 'complaints'], ['matric.html', 'Matric No.', 'idcard', 'matric']];
function buildShell(u) {
  WHO = u.role === 'admin' ? 'admin' : u.id;
  const here = document.body.dataset.page, initials = u.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const links = cls => NAV.map(n => `<a href="${n[0]}" class="${n[3] === here ? 'on' : ''}">${icon(n[2])}<span>${n[1]}</span></a>`).join('');
  $('#topbar').innerHTML = `<a class="brand" href="dashboard.html"><img src="images/Picture1.png" alt=""><span><b>Federal University Of Kashere</b><small>Student Complaint System</small></span></a>
    <nav class="navlinks">${links()}</nav><span class="sp"></span>
    <div class="bellwrap"><button id="bell" class="iconbtn" aria-label="Notifications">${icon('bell')}<span id="dot" class="dot" hidden></span></button><div id="bellMenu" class="menu" hidden></div></div>
    <div class="avatar">${esc(initials)}</div><span class="who">${esc(u.name)}</span><button id="logout" class="btn small light">Log out</button>`;
  $('#bottomnav').innerHTML = links();
  $('#bell').onclick = e => { e.stopPropagation(); $('#bellMenu').hidden = !$('#bellMenu').hidden; };
  document.addEventListener('click', e => { if (!e.target.closest('.bellwrap')) $('#bellMenu').hidden = true; });
  $('#logout').onclick = () => { localStorage.removeItem('session'); location.href = 'index.html'; };
  window.addEventListener('storage', () => { renderBell(); onData(); }); // updates from another tab
  renderBell();
}
const currentUser = () => { const s = Store.get('session'); return s ? Store.get('users', []).find(u => u.id === s.id) || null : null; };
function guard() {
  const u = currentUser();
  if (!u) { localStorage.removeItem('session'); location.href = 'index.html'; return null; }
  buildShell(u); return u;
}
function stats(list) {
  $('#stats').innerHTML = ['Total', ...STATUS].map(k => {
    const n = k === 'Total' ? list.length : list.filter(c => c.status === k).length;
    return `<a class="stat ${k.replace(/\s/g, '').toLowerCase()}" href="complaints.html"><b>${n}</b><span>${k}</span></a>`;
  }).join('');
}
const students = () => Store.get('users', []).filter(u => u.role === 'student');
const registered = () => students().filter(u => u.matric);
