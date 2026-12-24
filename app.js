import { seed, PLANES, day } from './data.js';
import { MODE } from './mode.js';
import { ONLINE, COLS, push, startSync, findUser, initCloud } from './sync.js';
import * as CFG from './firebase-config.js';
const { WEB, DEMO, EMAIL, FB } = CFG, IA_ON = !!(CFG.IA && CFG.FB);
const PERM = { staff: ['adm', 'trab'], tenant: ['inq'], master: ['super'], web: ['super', 'adm'], portal: ['super', 'adm', 'inq', 'trab'], all: ['super', 'adm', 'inq', 'trab'] };
const WRONG = { staff: 'Esta es la app del administrador y el personal. Los vecinos usan CondoControl Vecinos.', tenant: 'Esta es la app de vecinos. El administrador y el personal usan CondoControl Admin.', master: 'Esta app es solo para el administrador general.', web: 'El portal web es para administradores.', portal: 'Este acceso es para administradores. Los vecinos y el personal usan su propio enlace.', all: '' };
const TITLES = { staff: 'CondoControl Admin', tenant: 'CondoControl Vecinos', master: 'CondoControl Master', web: 'CondoControl Web', portal: 'Acceso CondoControl', all: 'CondoControl' };
if (!window.Capacitor?.isNativePlatform?.() && document.body.classList) document.body.classList.add('wide');
const vacio = () => ({ condos: [], users: [], gastos: [], recibos: [], pagos: [], msgs: [], avisos: [], cierre: {}, notifs: [], areas: [], reservas: [], turnos: [], regs: [], nov: [], port: [], caja: [], nomina: [], subs: [], votaciones: [], sufragios: [], tickets: [], prov: [] });
const K = 'condocontrol_v1';
let S = ONLINE ? vacio() : (JSON.parse(localStorage.getItem(K) || 'null') || (DEMO ? seed() : vacio()));
S.notifs = S.notifs || []; S.modal = null;
let falta = !ONLINE && !(S.users || []).length;
['areas', 'reservas', 'turnos', 'regs', 'nov', 'port', 'caja', 'nomina', 'subs', 'votaciones', 'sufragios', 'tickets', 'prov'].forEach(k => S[k] = S[k] || []);
let U = null, tab = '';
const save = () => { if (ONLINE) return push(S); try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) { flash('Memoria llena: no se pudo guardar'); } };
const $ = s => document.querySelector(s);
const v = id => ($('#' + id)?.value || '').trim();
const uid = () => 'i' + Math.random().toString(36).slice(2, 9);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cond = id => S.condos.find(c => c.id === id);
const apts = cid => S.users.filter(u => u.rol === 'inq' && u.cid === cid);
const usr = id => S.users.find(u => u.id === id);
const trabs = cid => S.users.filter(u => u.rol === 'trab' && u.cid === cid);
const UL = c => (c || cond(U?.cid))?.tipo === 'Conjunto' ? 'Casa' : 'Apto';
const sm = (a, f) => a.reduce((s, x) => s + f(x), 0);
const mkey = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
const mesLabel = mk => new Date(mk + '-15').toLocaleDateString('es', { month: 'long', year: 'numeric' });
const meses = () => Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); return mkey(d.getTime()); });
const IC = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6', users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  calendar: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4', wallet: 'M3 7h16a2 2 0 0 1 2 2v10H5a2 2 0 0 1-2-2zM3 7l2-3h12M16 14h2', check: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM8 12l3 3 5-6',
  message: 'M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z', sliders: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  clipboard: 'M9 3h6v3H9zM7 5H5v16h14V5h-2M9 12h6M9 16h6', file: 'M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6', card: 'M2 5h20v14H2zM2 10h20M6 15h4',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2', building: 'M5 21V3h9v18M14 9h5v12M2 21h20M9 7h1M9 11h1M9 15h1', clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  activity: 'M22 12h-4l-3 9L9 3l-3 9H2', download: 'M12 3v12M7 10l5 5 5-5M4 21h16', logout: 'M9 21H5V3h4M16 17l5-5-5-5M21 12H9', lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', x: 'M18 6L6 18M6 6l12 12', bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M10 21h4', door: 'M6 21V3h12v18M3 21h18M14 12h.01', coins: 'M12 8c4 0 7-1.3 7-3s-3-3-7-3-7 1.3-7 3 3 3 7 3zM5 5v6c0 1.7 3 3 7 3s7-1.3 7-3V5M5 11v6c0 1.7 3 3 7 3s7-1.3 7-3v-6', menu: 'M3 6h18M3 12h18M3 18h18', vote: 'M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h9', tools: 'M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5l-2.4 2.4-2.6-.6-.6-2.6z', book: 'M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4zM8 4v16', spark: 'M12 3l2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4z'
};
const ic = (n, z = 22) => `<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[n]}"/></svg>`;
const ROLES = { super: 'Super-Administrador', adm: 'Administrador', inq: 'Propietario / Inquilino', trab: 'Personal' };
const CF = c => ({ jornada: 8, extraPct: 50, feriadoPct: 100, maxTurno: 16, diasMes: 30, diasSemana: 6, ...(c?.cfg || {}) });
const fd = t => new Date(t).toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' });
const openT = u => S.turnos.filter(t => t.wid === u.id && !t.fin).sort((a, b) => b.ini - a.ini)[0];
function estT(t) { const h = ((t.fin || Date.now()) - t.ini) / 36e5, mx = CF(cond(t.cid)).maxTurno;
  if (!t.fin) return h > mx ? 'Sin cierre' : 'En curso';
  return h > mx ? 'Revisar' : t.man ? 'Manual' : t.edit ? 'Editado' : 'Correcto'; }
const hrs = t => ['Sin cierre', 'Revisar'].includes(estT(t)) ? 0 : ((t.fin || Date.now()) - t.ini) / 36e5;
function normaliza() { S.users.filter(u => u.rol === 'trab' && u.activo).forEach(u => { const o = openT(u); if (!o || estT(o) === 'Sin cierre') { u.activo = false; u.inicio = ''; } }); }
const bdg = k => { const n = k === 'est' ? nun() : k === 'nov' ? S.nov.filter(x => x.cid === U.cid && x.estado === 'Activa').length : k === 'port' ? S.port.filter(x => (U.rol === 'inq' ? x.uid === U.id : x.cid === U.cid) && x.estado === 'Pendiente' && !(U.rol === 'inq' && x.visto)).length : k === 'bz' && U.rol === 'adm' ? S.msgs.filter(m => m.cid === U.cid && (!m.para || m.para === 'adm') && !m.resp).length : k === 'msg' ? S.msgs.filter(m => m.para === U.id && !m.resp).length : k === 'votos' && U.rol === 'inq' ? S.votaciones.filter(p => p.cid === U.cid && estV(p) === 'Abierta' && !S.sufragios.some(x => x.pid === p.id && x.uid === U.id)).length : k === 'tick' ? S.tickets.filter(t => t.cid === U.cid && (U.rol === 'adm' ? t.estado === 'Abierto' : U.rol === 'trab' ? t.asig === 'w:' + U.id && ['Abierto', 'En proceso'].includes(t.estado) : false)).length : 0; return n ? `<b class="bdg">${n}</b>` : ''; };
const hm = (base, tm, after) => { const d = new Date(base), [h, m] = tm.split(':'); d.setHours(+h, +m, 0, 0); if (after && d.getTime() <= after) d.setDate(d.getDate() + 1); return d.getTime(); };
let edT = null, acc = null, edA = null, edW = null, menu = false, edC = null, edP = null, SU = null, vU = null, qA = '', iaRes = '', iaErr = '', iaBusy = false, iaK = '', iaQ = '', iaOpen = false, animar = false;
const hh = t => new Date(t).toTimeString().slice(0, 5);
const TIPOS = ['Día libre', 'Feriado trabajado', 'Horas extra', 'Bono', 'Descuento'];
function resumen(w, mk) {
  const cf = CF(cond(w.cid)), ts = S.turnos.filter(t => t.wid === w.id && mkey(t.ini) === mk), rg = S.regs.filter(r => r.wid === w.id && r.fecha.slice(0, 7) === mk), of = t => rg.filter(r => r.tipo === t);
  const pd = {}; ts.forEach(t => { const k = new Date(t.ini).toDateString(); pd[k] = (pd[k] || 0) + hrs(t); });
  const hn = sm(Object.values(pd), h => Math.min(h, cf.jornada)), ha = sm(Object.values(pd), h => Math.max(0, h - cf.jornada));
  const fer = of('Feriado trabajado'), dt = Object.keys(pd).filter(k => pd[k] > 0).length, dias = new Set([...Object.keys(pd).filter(k => pd[k] > 0), ...fer.map(r => new Date(r.fecha + 'T12:00').toDateString())]).size;
  const sem = new Set(ts.filter(t => hrs(t) > 0).map(t => semKey(t.ini))).size;
  const hf = sm(fer, r => r.horas), he = ha + sm(of('Horas extra'), r => r.horas), bonos = sm(of('Bono'), r => r.monto), desc = sm(of('Descuento'), r => r.monto), M = modo(w), mt = monto(w);
  const hora = M === 'hora' ? mt : M === 'mensual' ? mt / (cf.diasMes * cf.jornada) : M === 'semanal' ? mt / (cf.diasSemana * cf.jornada) : mt / cf.jornada;
  const base = M === 'hora' ? hn * mt : M === 'mensual' ? mt : M === 'semanal' ? mt * sem : mt * dt;
  const fm = 1 + cf.feriadoPct / 100, em = 1 + cf.extraPct / 100;
  return { dias, sem, hn, hf, he, ht: hn + ha, libres: of('Día libre').length, bonos, desc, fm, em, hora, base, pend: ts.filter(x => ['Sin cierre', 'Revisar'].includes(estT(x))).length, pago: base + hf * hora * fm + he * hora * em + bonos - desc };
}
const $$ = (n, c) => `${c || ''} ${(+n).toFixed(2)}`.trim();
const W = { 1: 1, 2: 1.5, 3: 2 };
const sum = a => a.reduce((s, g) => s + g.m, 0);
const EMAILJS = { on: false, service: '', template: '', key: '' };

async function sendEmail(u, r) {
  if (!EMAIL || !u.mail) return 'pendiente'; const c = cond(r.cid);
  try { const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ service_id: EMAIL.service, template_id: EMAIL.template, user_id: EMAIL.key, template_params: { to_email: u.mail, to_name: u.nombre, subject: `Recibo de condominio ${r.mes} - ${c.nombre}`, message: reciboTexto(r), reply_to: c.mail || '' } }) }); return res.ok ? 'enviado' : 'error'; } catch (e) { return 'error'; }
}
const cargaLogo = f => { const fr = new FileReader(); fr.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 320 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); cond(U.cid).logo = cv.toDataURL('image/png'); done(); flash('Logo guardado'); }; im.src = fr.result; }; fr.readAsDataURL(f); };
async function bajar(nombre, dataUrl) {
  const b64 = dataUrl.split(',')[1], P = window.Capacitor?.Plugins;
  if (P?.Filesystem && P?.Share) {
    try { const f = await P.Filesystem.writeFile({ path: nombre, data: b64, directory: 'CACHE' }); await P.Share.share({ title: nombre, url: f.uri, dialogTitle: 'Guardar o enviar' }); return; }
    catch (e) { if (/cancel/i.test(String(e))) return; }
  }
  const a = document.createElement('a'); a.href = dataUrl; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
}
const encC = c => ({ nombre: c.nombre, logo: c.logo, datos: [c.dir, c.idf ? 'ID fiscal: ' + c.idf : '', [c.tel && 'Tel. ' + c.tel, c.mail].filter(Boolean).join(' · ')] });
async function imgFilas(titulo, filas, pie, enc = {}) {
  const logo = enc.logo ? await new Promise(res => { if (typeof Image === 'undefined') return res(null); const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = enc.logo; }) : null;
  const datos = (enc.datos || []).filter(Boolean), top = 170 + datos.length * 32;
  const cv = document.createElement('canvas'); cv.width = 800; cv.height = top + filas.length * 52 + 140;
  const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 800, cv.height); g.fillStyle = '#4f46e5'; g.fillRect(0, 0, 800, 130);
  let x = 40;
  if (logo) { g.fillStyle = '#fff'; g.fillRect(30, 20, 90, 90); const k = Math.min(80 / logo.width, 80 / logo.height); g.drawImage(logo, 35 + (80 - logo.width * k) / 2, 25 + (80 - logo.height * k) / 2, logo.width * k, logo.height * k); x = 145; }
  g.fillStyle = '#fff'; g.font = '22px sans-serif'; g.fillText(titulo, x, 50); g.font = 'bold 34px sans-serif'; g.fillText(enc.nombre || '', x, 96);
  let y = 172; g.fillStyle = '#6b7280'; g.font = '22px sans-serif'; datos.forEach(d => { g.fillText(d, 40, y); y += 32; }); y += 28; g.fillStyle = '#111';
  filas.forEach(f => { if (f) { g.font = (f[2] ? 'bold ' : '') + '28px sans-serif'; g.textAlign = 'left'; g.fillText(f[0], 40, y); g.textAlign = 'right'; g.fillText(String(f[1]), 760, y); } y += f ? 52 : 24; });
  g.textAlign = 'left'; g.font = '22px sans-serif'; g.fillStyle = '#555'; g.fillText(pie, 40, y + 20);
  return cv.toDataURL('image/png');
}
const lineas = r => { if (!r.det) return [['Cuota por dimensión', r.gen], ['Cuota de cochera', r.coc], ['Cargos extra', r.ext]];
  const g = {}; r.det.forEach(x => { const k = x.c === 'Cargo extra' ? 'Cargo extra: ' + x.d : x.c; g[k] = (g[k] || 0) + x.m; }); return Object.entries(g); };
async function reciboImg(r) {
  const u = usr(r.uid), c = cond(r.cid);
  return imgFilas('RECIBO DE CONDOMINIO', [['Propiedad', c.nombre], [c.tipo === 'Conjunto' ? 'Casa' : 'Apartamento', u.apto], ['Propietario', u.nombre], ['Período', r.mes], ...(r.emi ? [['Emitido', r.emi]] : []), ['Vence', r.venc], null,
    ...lineas(r).map(([a, b]) => [a, $$(b, c.moneda)]), ['TOTAL', $$(r.total, c.moneda), 1], ['Pagado', $$(paid(r), c.moneda)], ['Pendiente', $$(Math.max(0, r.total - paid(r)), c.moneda)], ['Estado', stat(r)], ...medImg(r, c)], 'Código de validación: ' + r.code + (c.pie ? ' · ' + c.pie : ''), encC(c));
}
async function pagoImg(w, mk) {
  const c = cond(w.cid), cf = CF(c), r = resumen(w, mk), m = x => $$(x, c.moneda), M = modo(w);
  const bl = M === 'hora' ? `Horas normales (${r.hn.toFixed(1)} h)` : M === 'dia' ? `Días trabajados (${r.dias})` : M === 'semanal' ? `Semanas trabajadas (${r.sem})` : 'Sueldo mensual';
  return imgFilas('RECIBO DE PAGO', [['Trabajador', w.nombre], ['Cargo', w.cargo], ['Período', mesLabel(mk)], ['Días trabajados', r.dias], null,
    [bl, m(r.base)], [`Horas extra +${cf.extraPct}% (${r.he.toFixed(1)} h)`, m(r.he * r.hora * r.em)], [`Feriado +${cf.feriadoPct}% (${r.hf.toFixed(1)} h)`, m(r.hf * r.hora * r.fm)], ['Bonos', m(r.bonos)], ['Descuentos', '-' + m(r.desc)], null,
    ['TOTAL A PAGAR', m(r.pago), 1]], `${MODOS.find(x => x[0] === M)[1]}: ${m(monto(w))} · Jornada ${cf.jornada} h/día · Días libres: ${r.libres}`, encC(c));
}
function flash(t) {
  const d = document.createElement('div');
  d.className = 'fixed top-3 left-1/2 -translate-x-1/2 bg-black text-white text-sm px-4 py-2 rounded-lg z-50';
  d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2500);
}
function calc(cid) {
  const a = apts(cid), e = S.gastos.filter(g => g.cid === cid && !g.cerrado);
  const tw = a.reduce((s, u) => s + W[u.pisos], 0), tc = a.reduce((s, u) => s + u.cocheras, 0), n = a.length;
  return a.map(u => { const det = [];
    e.forEach(g => { const f = g.tipo === 'c' ? (tc ? u.cocheras / tc : 0) : g.tipo === 'i' ? (n ? 1 / n : 0) : (tw ? W[u.pisos] / tw : 0); if (f) det.push({ c: g.cat || 'Otros', d: g.desc, m: g.m * f, k: g.tipo }); });
    const ext = u.extras.map(x => ({ c: 'Cargo extra', d: x.d, m: x.m, k: 'x' })), k = t => sm(det.filter(x => x.k === t), x => x.m);
    const gen = k('g'), coc = k('c'), igu = k('i'), ex = sm(ext, x => x.m);
    return { u, det: det.concat(ext), gen, coc, igu, ext: ex, total: gen + coc + igu + ex }; });
}
const paid = r => sum(S.pagos.filter(p => p.rid === r.id && p.estado === 'Aprobado'));
const stat = r => { const p = paid(r); return p >= r.total - .005 ? 'Pagado' : new Date(r.venc) < new Date() ? 'Mora' : p > 0 ? 'Abonado' : 'Pendiente'; };
const COL = { Abierto: 'bg-yellow-100 text-yellow-700', 'En proceso': 'bg-blue-100 text-blue-700', Resuelto: 'bg-green-100 text-green-700', Cerrado: 'bg-gray-200 text-gray-700', Abierta: 'bg-green-100 text-green-700', Cerrada: 'bg-gray-200 text-gray-700', Activo: 'bg-green-100 text-green-700', Gracia: 'bg-yellow-100 text-yellow-700', Suspendido: 'bg-red-100 text-red-700', 'En turno': 'bg-green-100 text-green-700', 'Fuera de turno': 'bg-gray-200 text-gray-700', Completado: 'bg-green-100 text-green-700', Autorizada: 'bg-green-100 text-green-700', Rechazada: 'bg-red-100 text-red-700', Pendiente: 'bg-yellow-100 text-yellow-700', Activa: 'bg-yellow-100 text-yellow-700', Finalizada: 'bg-green-100 text-green-700', 'En curso': 'bg-yellow-100 text-yellow-700', 'Sin cierre': 'bg-red-100 text-red-700', Revisar: 'bg-red-100 text-red-700', Correcto: 'bg-green-100 text-green-700', Editado: 'bg-blue-100 text-blue-700', Manual: 'bg-gray-200 text-gray-700', Aprobada: 'bg-green-100 text-green-700', Rechazada: 'bg-red-100 text-red-700', Pagado: 'bg-green-100 text-green-700', Mora: 'bg-red-100 text-red-700', Abonado: 'bg-yellow-100 text-yellow-700', Pendiente: 'bg-gray-200 text-gray-700' };
const badge = s => `<span class="chip ${COL[s] || 'bg-gray-100 text-gray-700'}">${s}</span>`;

const btn = (a, t, x = '', cls = 'btn-main') => `<button data-a="${a}" data-x="${esc(x)}" class="btn ${/bg-gray/.test(cls) ? 'btn-sec' : cls}">${t}</button>`;
const inp = (id, ph, t = 'text') => `<input id="${id}" type="${t}" placeholder="${ph}" class="field">`;
const sel = (id, opts) => `<select id="${id}" class="field">${opts.map(o => `<option value="${esc(o[0])}">${esc(o[1])}</option>`).join('')}</select>`;
const card = h => `<div class="card">${h}</div>`;
const h2 = t => `<div class="ttl">${t}</div>`;

const TABS = {
  super: [['dash', 'Panel', 'chart'], ['ed', 'Propiedades', 'building'], ['cobros', 'Cobros', 'coins'], ['perfil', 'Perfil', 'sliders']],
  adm: [['est', 'Estado', 'activity'], ['nov', 'Novedades', 'bell'], ['tick', 'Mantenimiento', 'tools'], ['votos', 'Votaciones', 'vote'], ['apt', 'Unidades', 'home'], ['accesos', 'Accesos', 'lock'], ['gas', 'Gastos', 'wallet'], ['caja', 'Caja', 'coins'], ['pag', 'Pagos', 'check'], ['hist', 'Historial', 'file'], ['per', 'Personal', 'users'], ['hoja', 'Horarios', 'clock'], ['areas', 'Áreas', 'calendar'], ['dir', 'Directorio', 'book'], ['bz', 'Buzón', 'message'], ['perfil', 'Ajustes', 'sliders']],
  inq: [['res', 'Resumen', 'clipboard'], ['cta', 'Cuenta', 'file'], ['pagar', 'Pagar', 'card'], ['port', 'Portería', 'door'], ['nov', 'Novedades', 'bell'], ['tick', 'Mantenimiento', 'tools'], ['votos', 'Votaciones', 'vote'], ['areas', 'Áreas', 'calendar'], ['dir', 'Directorio', 'book'], ['turno', 'Personal', 'users'], ['bz', 'Buzón', 'message'], ['perfil', 'Perfil', 'sliders']],
  trab: [['main', 'Turno', 'clock'], ['port', 'Portería', 'door'], ['nov', 'Novedades', 'bell'], ['tick', 'Mantenimiento', 'tools'], ['msg', 'Mensajes', 'message'], ['perfil', 'Perfil', 'sliders']]
};
const V = { super: {}, adm: {}, inq: {}, trab: {} };
const lum = h => { const n = parseInt(h.slice(1), 16); return .299 * (n >> 16) + .587 * ((n >> 8) & 255) + .114 * (n & 255); };
function theme() {
  const c = U?.color || '#4f46e5', bg = U?.bg || '#f3f4f6', r = document.documentElement.style;
  r.setProperty('--c', c); r.setProperty('--on', lum(c) > 160 ? '#111' : '#fff');
  r.setProperty('--bg', bg); r.setProperty('--txt', lum(bg) < 110 ? '#f9fafb' : '#1f2937');
}
const sw = (a, cs) => cs.map(c => `<button data-a="${a}" data-x="${c}" class="w-10 h-10 rounded-full border-2 border-white shadow" style="background:${c}"></button>`).join('');
const perfil = () => card(h2(' Mis colores') + `<div class="text-xs text-gray-500 mb-1">Color principal (cabecera y botones)</div><div class="flex gap-2 flex-wrap items-center mb-4">${sw('col', ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#111827'])}<input id="pc" type="color" value="${U.color || '#4f46e5'}" class="w-10 h-10 rounded-full"></div>`
  + `<div class="text-xs text-gray-500 mb-1">Color de fondo</div><div class="flex gap-2 flex-wrap items-center mb-4">${sw('bgc', ['#f3f4f6', '#fff7ed', '#ecfdf5', '#eff6ff', '#fdf2f8', '#fefce8'])}<input id="pb" type="color" value="${U.bg || '#f3f4f6'}" class="w-10 h-10 rounded-full"></div>` + btn('colReset', 'Restablecer colores', '', 'bg-gray-600'))
  + card(`<div class="text-sm"> ${esc(U.nombre)} · usuario ${esc(U.user)}</div>`) + card(h2('Cambiar mi clave') + inp('np', 'Nueva clave (mínimo 4 caracteres)', 'password') + btn('cambiarClave', 'Guardar clave'));
['super', 'adm', 'inq', 'trab'].forEach(r => V[r].perfil = perfil);
const nun = () => U && U.rol === 'adm' ? S.notifs.filter(n => n.cid === U.cid && !n.leida && !n.uid).length : 0;
let visto = null, pend = false;
const entrar = () => { render(); const p = (U.rol === 'inq' ? S.port.filter(x => x.uid === U.id && x.estado === 'Pendiente').length : 0) + S.notifs.filter(n => n.uid === U.id && !n.leida).length; if (nun()) flash(` ${nun()} aviso(s) nuevo(s)`); else if (p) flash(`Tienes ${p} aviso(s) de portería`); };
async function avisoLocal(t, b) { const P = window.Capacitor?.Plugins?.LocalNotifications; if (!P) return; try { await P.schedule({ notifications: [{ id: Math.floor(Math.random() * 2e9), title: t, body: b }] }); } catch (e) {} }
async function permisoNotif() { try { await window.Capacitor?.Plugins?.LocalNotifications?.requestPermissions(); } catch (e) {} }
function hookNuevos() { if (!U) return;
  const m = S.notifs.filter(n => n.uid === U.id && !n.leida).map(n => [n.id, n.texto]).concat(U.rol === 'inq' ? S.port.filter(x => x.uid === U.id && x.estado === 'Pendiente').map(x => [x.id, `Portería: ${x.tipo}${x.nombre ? ' (' + x.nombre + ')' : ''} en espera`])
    : U.rol === 'adm' ? S.notifs.filter(n => n.cid === U.cid && !n.leida && !n.uid).map(n => [n.id, n.texto]) : []);
  if (!visto) { visto = new Set(m.map(x => x[0])); return; }
  m.filter(x => !visto.has(x[0])).forEach(([id, t]) => { visto.add(id); flash(t); avisoLocal('CondoControl', t); }); }
const onRemote = () => { hookNuevos(); if (!U) return; const f = document.activeElement; if (f && /INPUT|TEXTAREA|SELECT/.test(f.tagName)) { pend = true; return; } render(); };
document.addEventListener('focusout', () => { if (pend) setTimeout(() => { if (pend) { pend = false; render(); } }, 400); });
const AppP = window.Capacitor?.Plugins?.App;
const tabsDe = () => TABS[U.rol].filter(t => (t[0] !== 'port' || U.rol === 'inq' || U.cargo === 'Vigilante') && (t[0] !== 'ia' || IA_ON));
const hayAtras = () => !!U && !!(iaOpen || menu || acc || S.modal || edT || edA || edW || edC || edP || tab !== tabsDe()[0][0]);
function atras() { if (iaOpen) iaOpen = false; else if (menu) menu = false; else if (acc) acc = null; else if (S.modal) S.modal = null; else if (edT || edA || edW || edC || edP) { edT = null; edA = null; edW = null; edC = null; edP = null; } else tab = tabsDe()[0][0]; render(); }
let cent = false; const armar = () => { if (!AppP && !cent) { history.pushState({ c: 1 }, ''); cent = true; } };
if (AppP?.addListener) AppP.addListener('backButton', () => { if (hayAtras()) atras(); else AppP.exitApp?.(); });
addEventListener('popstate', () => { cent = false; if (hayAtras()) { atras(); armar(); } });
let cloudErr = '', cloudOk = false;
const ayudaErr = e => /permission/i.test(e) ? 'Las reglas de Firestore no permiten el acceso. Revisa la pestaña Reglas de tu base de datos (el modo de prueba puede haber caducado).'
  : /import|fetch|load|module/i.test(e) ? 'No se pudo cargar Firebase. Revisa tu conexión a Internet (si usas VPN o un bloqueador, desactívalo e intenta de nuevo).'
  : /unavailable|offline|timeout/i.test(e) ? 'No se pudo comunicar con Firestore. Revisa que la base de datos esté creada (Firestore Database), que los datos de firebase-config.js estén bien copiados y tu conexión a Internet.'
  : /api-key|invalid|not-found|app/i.test(e) ? 'Algún dato de firebase-config.js parece incorrecto (apiKey, projectId...). Cópialos de nuevo desde Firebase.' : 'Revisa los datos de firebase-config.js y que la base de datos esté creada.';
const conectar = () => { cloudErr = ''; cloudOk = false; return initCloud(DEMO ? seed : null).then(h => { falta = !h; cloudOk = true; if (!U) render(); }).catch(e => { cloudErr = String((e && (e.code || e.message)) || 'error'); if (!U) render(); }); };
let cloudReady = ONLINE ? conectar() : null;
V.adm.est = () => { const c = cond(U.cid), nt = S.notifs.filter(n => n.cid === c.id && !n.leida && !n.uid);
  const st = u => { const rs = S.recibos.filter(r => r.uid === u.id), pend = S.pagos.some(p => p.uid === u.id && p.estado === 'Pendiente'),
      deuda = sum(rs.map(r => ({ m: Math.max(0, r.total - paid(r)) })));
    if (pend) return ['Por verificar', 'bg-yellow-100 border-yellow-500', deuda];
    if (rs.some(r => stat(r) === 'Mora')) return ['Atrasado', 'bg-red-100 border-red-600', deuda];
    if (deuda > .005) return ['Pendiente', 'bg-gray-100 border-gray-400', deuda];
    return ['Al día', 'bg-green-100 border-green-600', 0]; };
  const ct = k => apts(c.id).filter(u => st(u)[0] === k).length, tile = (l, n) => `<div class="card" style="margin:0"><div class="text-xs text-gray-500">${l}</div><div class="text-2xl font-bold">${n}</div></div>`;
  return balCard(c, bal(c.id)) + `<div class="grid grid-cols-2 gap-2 mb-3">${tile('Al día', ct('Al día'))}${tile('Atrasados', ct('Atrasado'))}${tile('Por verificar', ct('Por verificar'))}${tile('Pendientes', ct('Pendiente'))}</div>` + (nt.length ? card(`<div class="font-bold mb-1"> Avisos nuevos</div>${nt.map(n => `<div class="text-sm">• ${esc(n.texto)}</div>`).join('')}<div class="flex gap-2 mt-2">${btn('tab', 'Ver pagos', 'pag')}${btn('tab', 'Ver reservas', 'areas')}${btn('tab', 'Ver novedades', 'nov')}${btn('leer', 'Marcar leídas', '', 'bg-gray-600')}</div>`) : '')
  + card(h2('Estado de inquilinos') + btn('exportar', ic('download', 16) + ' Exportar a Excel') + '<div class="h-2"></div>' + '<div class="text-xs mb-2 flex gap-3 flex-wrap"><span><i class="dot bad"></i>Atrasado</span><span><i class="dot warn"></i>Por verificar</span><span><i class="dot ok"></i>Al día</span><span><i class="dot off"></i>Pendiente</span></div>'
    + apts(c.id).map(u => { const [t, cl, d] = st(u); return `<div class="border-l-4 ${cl} rounded p-2 mb-2 flex justify-between items-center"><div><b>${UL()} ${esc(u.apto)}</b> · ${esc(u.nombre)}<div class="text-xs">Debe: ${$$(d, c.moneda)}</div></div><b class="text-sm">${t}</b></div>`; }).join('')); };

V.super.dash = () => { const c = S.condos, act = c.filter(x => estEf(x) !== 'Suspendido'), mk = mkey(Date.now()), yr = String(new Date().getFullYear()), mm = x => ({ mon: x.mon, m: x.monto });
  const prox = c.filter(x => diasPara(x) <= 30).sort((a, z) => diasPara(a) - diasPara(z)), fila = (a, b) => `<div class="flex justify-between text-sm py-1 border-t"><span>${a}</span><b>${b}</b></div>`;
  return `<div class="grid grid-cols-2 gap-2">${[['Propiedades', c.length], ['Activas', act.length], ['Vencen en 30 días', prox.filter(x => diasPara(x) >= 0).length], ['Vencidas o suspendidas', c.filter(x => diasPara(x) < 0 || estEf(x) === 'Suspendido').length]]
    .map(([a, b]) => card(`<div class="text-xs text-gray-500">${a}</div><div class="text-2xl font-bold">${b}</div>`)).join('')}</div>`
  + card(h2('Ingresos por suscripciones') + fila('Cobrado este mes', sumMon(S.subs.filter(x => x.fecha.slice(0, 7) === mk).map(mm))) + fila('Cobrado este año', sumMon(S.subs.filter(x => x.fecha.slice(0, 4) === yr).map(mm))) + fila('Ingreso mensual estimado', sumMon(act.filter(x => !x.prueba).map(x => ({ mon: monedaC(x), m: precioMes(x) })))))
  + card(h2('Próximos vencimientos') + (prox.map(x => `<div class="py-2 border-t"><div class="flex justify-between items-center"><b class="text-sm">${esc(x.nombre)}</b>${badge(estEf(x))}</div><div class="text-xs ${diasPara(x) < 0 ? 'text-red-600' : 'text-gray-500'}">${diasPara(x) >= 0 ? 'Vence ' + x.venc + ' (en ' + diasPara(x) + ' día(s))' : 'Venció el ' + x.venc + ' (hace ' + (-diasPara(x)) + ' día(s))'}</div><div class="flex gap-2 mt-1">${btn('payC', 'Registrar pago', x.id)}${remBtn(x)}</div></div>`).join('') || '<div class="text-sm text-gray-500">Nada por vencer en los próximos 30 días</div>'))
  + h2('Estado de cuentas por propiedad') + c.map(x => card(`<div class="font-semibold">${esc(x.nombre)}</div><div class="text-xs text-gray-500">${x.tipo || 'Edificio'} · ${estEf(x)}</div>` + resumenCta(x))).join(''); };
V.super.ed = () => S.condos.map(c => edC === c.id ? formC(c) : edP === c.id ? formP(c) : subCard(c)).join('')
  + card(h2('Nueva propiedad') + inp('c_n', 'Nombre') + inp('c_d', 'Dirección') + sel('c_t', [['Edificio', 'Edificio / condominio'], ['Conjunto', 'Urbanización / conjunto de casas']]) + sel('c_m', MON)
    + sel('c_p', Object.entries(PLANES).map(([k, p]) => [k, `${k} (${p.limite} unidades · ${p.precio ? p.precio + '/mes' : 'a cotizar'})`])) + sel('c_k', [['Mensual', 'Cobro mensual'], ['Semestral', 'Cobro semestral (6 meses)'], ['Anual', 'Cobro anual']]) + inp('c_r', 'Precio de la suscripción (vacío = precio del plan)', 'number') + inp('c_u', 'Número de unidades (apartamentos o casas; vacío = las del plan)', 'number') + sel('c_i', [['prueba', 'Prueba gratis de 30 días'], ['pago', 'Suscripción pagada']]) + inp('c_v', 'Vence el (solo si es suscripción pagada)', 'date') + btn('newCondo', 'Crear propiedad'))
  + card(h2('Asignar administrador') + sel('n_c', S.condos.map(c => [c.id, c.nombre])) + inp('n_u', 'Usuario') + inp('n_p', 'Clave') + inp('n_n', 'Nombre completo') + inp('n_t', 'WhatsApp (con código de país)') + btn('newAdmin', 'Crear administrador'));
V.super.cobros = () => { const l = S.subs.slice().sort((a, z) => z.fecha.localeCompare(a.fecha)), por = {};
  l.forEach(x => { const k = x.fecha.slice(0, 7); (por[k] ||= []).push({ mon: x.mon, m: x.monto }); });
  return card(h2('Cobrado por mes') + (Object.entries(por).map(([k, it]) => `<div class="flex justify-between text-sm py-1 border-t"><span>${mesLabel(k)}</span><b>${sumMon(it)}</b></div>`).join('') || '<div class="text-sm text-gray-500">Aún no hay cobros</div>'))
    + h2('Historial de cobros') + (l.map(x => { const c = cond(x.cid); return card(`<div class="flex justify-between items-start"><div><b>${esc(c?.nombre || 'Propiedad eliminada')}</b><div class="text-xs text-gray-500">${x.fecha} · ${esc(x.metodo || 'sin método')} · ${x.ciclo}</div><div class="text-xs text-gray-500">Cubre ${x.desde} a ${x.hasta}${x.nota ? ' · ' + esc(x.nota) : ''}</div></div><div class="text-right"><b>${x.mon} ${x.monto.toFixed(2)}</b><div class="mt-1">${btn('subDel', ic('x', 14), x.id, 'bg-red-600')}</div></div></div>`); }).join('') || card('Sin cobros registrados')); };
V.adm.apt = () => { const c = cond(U.cid);
  return card(`<div class="text-sm">Plan <b>${c.plan}</b>: ${apts(c.id).length}/${c.limite} unidades</div>`)
  + apts(c.id).map(u => card(`<b>${UL()} ${esc(u.apto)}</b> · ${esc(u.nombre)}<div class="text-xs text-gray-500">${u.pisos} piso(s) · ${u.cocheras} cochera(s) · ${esc(u.tel)} · ${esc(u.mail)} · usuario ${esc(u.user)}</div>
    ${u.extras.map(x => `<div class="text-xs">+ ${esc(x.d)}: ${$$(x.m, c.moneda)}</div>`).join('')}
    <div class="flex gap-1 mt-2"><input id="x_d${u.id}" placeholder="Cargo extra" class="border rounded p-1 text-xs flex-1"><input id="x_m${u.id}" type="number" placeholder="Monto" class="border rounded p-1 text-xs w-20">${btn('addExtra', '+', u.id)}</div><div class="mt-2">${accesoBtn(u, c)}</div>`)).join('')
  + card(h2('Nueva unidad (apartamento o casa)') + inp('a_u', 'Usuario') + inp('a_p', 'Clave') + inp('a_n', 'Nombre') + inp('a_a', 'N° de apartamento o casa') + inp('a_t', 'WhatsApp (con código país)') + inp('a_m', 'Correo', 'email')
    + sel('a_pi', [[1, '1 nivel/piso'], [2, '2 niveles/pisos'], [3, '3 niveles/pisos']]) + sel('a_co', [[0, 'Sin cochera'], [1, '1 cochera'], [2, '2+ cocheras']]) + btn('addApt', 'Agregar')); };

const PTIPOS = ['Visita', 'Delivery', 'Paquete o encomienda', 'Servicio técnico', 'Otro'], PERSONA = ['Visita', 'Servicio técnico'];
const portCard = x => { const c = cond(x.cid), u = usr(x.uid), t = U.rol === 'inq', g = U.rol === 'trab';
  const vis = t && x.estado === 'Pendiente' && !x.visto ? `<div class="mt-2">${btn('ptVisto', 'Ya vi el aviso', x.id)}</div>` : '', seen = x.visto ? `<div class="text-xs text-green-700 mt-1">Visto por el vecino · ${new Date(x.visto).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}</div>` : '';
  const acc = t && x.estado === 'Pendiente' && PERSONA.includes(x.tipo) ? `<div class="flex gap-2 mt-2">${btn('ptResp', 'Autorizar', x.id + '|ok', 'bg-green-600')}${btn('ptResp', 'No autorizar', x.id + '|no', 'bg-red-600')}</div>`
    : g && ['Pendiente', 'Autorizada'].includes(x.estado) ? `<div class="mt-2">${btn('ptFin', PERSONA.includes(x.tipo) ? 'Marcar ingreso' : 'Marcar entregado', x.id, 'bg-gray-700')}</div>` : '';
  return card(`<div class="flex justify-between items-start"><div><div class="ttl" style="margin:0">${esc(x.tipo)}${x.nombre ? ' · ' + esc(x.nombre) : ''}</div><div class="text-xs text-gray-500">${UL(c)} ${esc(u?.apto)} · ${new Date(x.ts).toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div></div>${badge(x.estado)}</div>${x.obs ? `<div class="text-sm mt-1">${esc(x.obs)}</div>` : ''}${seen}${acc}${vis}`); };
V.trab.port = () => { const c = cond(U.cid), l = S.port.filter(x => x.cid === c.id).sort((a, z) => z.ts - a.ts).slice(0, 20);
  return (U.activo ? card(h2('Registrar llegada') + sel('pt_u', apts(c.id).map(u => [u.id, `${UL(c)} ${u.apto} · ${u.nombre}`])) + sel('pt_t', PTIPOS.map(x => [x, x])) + inp('pt_n', 'Nombre o empresa (ej. Rappi, Juan Pérez)') + inp('pt_o', 'Observación (opcional)') + btn('ptAdd', 'Registrar y avisar al vecino'))
    : card('<div class="text-sm">Inicia tu turno para registrar llegadas y visitas.</div>')) + h2('Últimos registros') + (l.map(portCard).join('') || card('Sin registros')); };
V.inq.port = () => S.port.filter(x => x.uid === U.id).sort((a, z) => z.ts - a.ts).slice(0, 20).map(portCard).join('') || card('Sin llegadas registradas');
const NOV = ['Mudanza', 'Obra o reparación', 'Entrega de materiales', 'Portón abierto', 'Visita de contratista', 'Otro'];
const novView = () => { const c = cond(U.cid), adm = U.rol === 'adm', l = S.nov.filter(n => n.cid === c.id).sort((a, b) => a.estado === b.estado ? b.ts - a.ts : a.estado === 'Activa' ? -1 : 1);
  return (U.rol === 'trab' && !U.activo ? card('<div class="text-sm">Inicia tu turno para registrar novedades.</div>') : card(h2('Informar novedad') + sel('nv_t', NOV.map(x => [x, x])) + (U.rol === 'inq' ? '' : sel('nv_u', [['', 'Área común / general'], ...apts(c.id).map(u => [u.id, `${UL(c)} ${u.apto} · ${u.nombre}`])])) + inp('nv_f', 'Fecha', 'date')
    + '<textarea id="nv_d" class="field" placeholder="Descripción (ej. mudanza, portón abierto, esperando materiales)"></textarea>' + btn('novAdd', 'Publicar novedad')))
  + (l.map(n => { const u = n.uid ? usr(n.uid) : null, puede = adm || n.por === U.id;
    return card(`<div class="flex justify-between items-start"><div><div class="ttl" style="margin:0">${esc(n.tipo)}</div><div class="text-xs text-gray-500">${u ? UL(c) + ' ' + esc(u.apto) : 'Área común'} · ${n.fecha} · ${esc(usr(n.por)?.nombre || '')}</div></div>${badge(n.estado)}</div><div class="text-sm mt-2">${esc(n.desc)}</div>
      ${puede ? `<div class="flex gap-2 mt-2">${n.estado === 'Activa' ? btn('novFin', 'Marcar finalizada', n.id, 'bg-gray-700') : ''}${adm ? btn('novDel', ic('x', 14), n.id, 'bg-red-600') : ''}</div>` : ''}`); }).join('') || card('Sin novedades por ahora')) + (adm ? h2('Portería (últimos registros)') + (S.port.filter(x => x.cid === c.id).sort((a, z) => z.ts - a.ts).slice(0, 15).map(portCard).join('') || card('Sin registros')) : ''); };
['adm', 'inq', 'trab'].forEach(r => V[r].nov = novView);
const mesSel = mk => card(`<div class="text-xs text-gray-500 mb-1">Mes</div><select id="mes" class="field" style="margin:0">${meses().map(m => `<option value="${m}" ${m === mk ? 'selected' : ''}>${mesLabel(m)}</option>`).join('')}</select>`);
const numF = (id, l, v0) => `<label class="text-xs text-gray-600">${l}</label><input id="${id}" type="number" step="any" value="${v0}" class="field">`;
V.adm.per = () => { const c = cond(U.cid), mk = S.mes || mkey(Date.now()), ws = trabs(c.id), cf = CF(c);
  return mesSel(mk) + nominaCard(c, ws, mk)
  + ws.map(u => { const r = resumen(u, mk); if (edW === u.id) return formW(u, c); return card(`<div class="flex justify-between items-start"><div><div class="ttl" style="margin:0">${u.activo ? '<i class="dot ok"></i>' : '<i class="dot off"></i>'}${esc(u.nombre)}</div><div class="text-xs text-gray-500">${esc(u.cargo)} · ${esc(u.horario)} · usuario ${esc(u.user)}</div></div><div class="text-right"><div class="text-xs text-gray-500">A pagar</div><div class="font-bold">${$$(r.pago, c.moneda)}</div></div></div>
    <div class="grid grid-cols-4 gap-1 text-center my-2">${[['Días', r.dias], ['Normal', r.hn.toFixed(1) + ' h'], ['Extra', r.he.toFixed(1) + ' h'], ['Feriado', r.hf.toFixed(1) + ' h']].map(([a, b]) => `<div class="bg-gray-50 rounded-lg py-1"><div class="text-xs text-gray-500">${a}</div><div class="text-sm font-semibold">${b}</div></div>`).join('')}</div>
    ${r.pend ? `<div class="text-xs text-red-600 mb-2">${r.pend} turno(s) sin cerrar o por revisar. Corrígelos en Horarios.</div>` : ''}
    <div class="text-xs text-gray-500 mb-1">Modalidad: ${MODOS.find(m => m[0] === modo(u))[1]} · ${$$(monto(u), c.moneda)}</div><div class="flex gap-2 items-center"><select id="pm${u.id}" class="field" style="width:125px;margin:0">${MODOS.map(([k, l]) => `<option value="${k}" ${k === modo(u) ? 'selected' : ''}>${l}</option>`).join('')}</select><input id="pv${u.id}" type="number" step="any" placeholder="Monto" class="field" style="width:100px;margin:0">${btn('paga', 'Guardar', u.id, 'bg-gray-700')}</div><div class="flex gap-2 mt-2 flex-wrap">${btn('recPago', ic('file', 16) + ' Recibo de pago', u.id)}${btn('editW', ic('edit', 14) + ' Editar', u.id, 'bg-gray-700')}${btn('quitaSueldo', 'Quitar sueldo', u.id, 'bg-gray-700')}${btn('delW', ic('x', 14), u.id, 'bg-red-600')}</div><div class="mt-2">${accesoBtn(u, c)}</div>
    ${S.regs.filter(g => g.wid === u.id && g.fecha.slice(0, 7) === mk).map(g => `<div class="text-xs flex justify-between items-center mt-2"><span>${g.fecha} · ${g.tipo}${g.horas ? ' ' + g.horas + ' h' : ''}${g.monto ? ' ' + $$(g.monto) : ''}${g.nota ? ' · ' + esc(g.nota) : ''}</span>${btn('delReg', ic('x', 14), g.id, 'bg-red-600')}</div>`).join('')}`); }).join('')
  + card(h2('Reglas de pago') + '<div class="text-xs text-gray-500 mb-2">Ajústalas según la ley y las costumbres de tu país. Las horas que pasen de la jornada se pagan como extra automáticamente.</div>'
    + numF('cf_j', 'Jornada normal (horas por día)', cf.jornada) + numF('cf_e', 'Recargo por hora extra (%)', cf.extraPct) + numF('cf_f', 'Recargo por feriado trabajado (%)', cf.feriadoPct) + numF('cf_m', 'Máximo de horas por turno (para detectar olvidos)', cf.maxTurno) + numF('cf_d', 'Días del mes para convertir un sueldo mensual a valor por hora', cf.diasMes) + numF('cf_s', 'Días de trabajo por semana (sueldo semanal)', cf.diasSemana) + btn('saveCfg', 'Guardar reglas'))
  + card(h2('Agregar día libre, feriado u otro') + (ws.length ? sel('r_w', ws.map(u => [u.id, u.nombre])) : '') + sel('r_t', TIPOS.map(x => [x, x])) + inp('r_f', 'Fecha', 'date') + inp('r_h', 'Horas (feriado o extra)', 'number') + inp('r_m', 'Monto (bono / descuento)', 'number') + inp('r_n', 'Nota (opcional)') + btn('addReg', 'Guardar registro'))
  + card(h2('Nuevo trabajador') + inp('w_u', 'Usuario') + inp('w_p', 'Clave') + inp('w_n', 'Nombre completo') + sel('w_c', ['Vigilante', 'Conserje', 'Limpieza', 'Mantenimiento'].map(x => [x, x])) + inp('w_h', 'Horario (ej. 07:00 - 15:00)') + sel('w_m', MODOS) + inp('w_t', 'Monto (por hora, día, semana o mes)', 'number') + btn('addWorker', 'Agregar')); };
V.adm.hoja = () => { const c = cond(U.cid), mk = S.mes || mkey(Date.now()), ws = trabs(c.id), stale = S.turnos.filter(t => t.cid === c.id && estT(t) === 'Sin cierre');
  return mesSel(mk)
  + (stale.length ? card(`<div class="ttl text-red-700">Turnos sin cerrar (${stale.length})</div><div class="text-xs text-gray-500 mb-2">El trabajador no finalizó. Indica la hora de salida real; hasta entonces no se pagan.</div>` + stale.map(t => `<div class="flex items-center gap-2 mb-2"><div class="text-sm flex-1">${esc(usr(t.wid).nombre)}<div class="text-xs text-gray-500">${fd(t.ini)} · entrada ${hh(t.ini)}</div></div><input id="cf${t.id}" type="time" class="field" style="width:120px;margin:0">${btn('cerrarT', 'Cerrar', t.id)}</div>`).join('')) : '')
  + ws.map(u => { const l = S.turnos.filter(t => t.wid === u.id && mkey(t.ini) === mk).sort((a, b) => b.ini - a.ini), r = resumen(u, mk);
    return card(`<div class="flex justify-between items-start"><div><div class="ttl" style="margin:0">${esc(u.nombre)}</div><div class="text-xs text-gray-500">${esc(u.cargo)}</div></div><div class="text-right text-xs text-gray-500">${r.dias} día(s)<div class="text-sm font-bold text-gray-800">${r.ht.toFixed(1)} h</div></div></div>
      <div class="flex gap-2 my-2 items-center"><input id="hz${u.id}" class="field" style="margin:0" value="${esc(u.horario)}" placeholder="Horario asignado">${btn('horario', 'Guardar', u.id, 'bg-gray-700')}</div>
      ${l.map(t => edT === t.id ? `<div class="py-2 border-t"><div class="text-xs mb-1">${fd(t.ini)}: entrada y salida</div><div class="flex gap-2 items-center"><input id="ei${t.id}" type="time" class="field" style="margin:0" value="${hh(t.ini)}"><input id="ef${t.id}" type="time" class="field" style="margin:0" value="${t.fin ? hh(t.fin) : ''}">${btn('saveT', 'Guardar', t.id)}${btn('cancelT', ic('x', 14), '', 'bg-gray-700')}</div></div>`
        : `<div class="flex items-center justify-between py-2 border-t text-sm"><div><div>${fd(t.ini)}</div><div class="text-xs text-gray-500">${hh(t.ini)} a ${t.fin ? hh(t.fin) : '--:--'} · ${hrs(t).toFixed(1)} h</div></div><div class="flex items-center gap-2">${badge(estT(t))}${btn('editT', ic('edit', 14), t.id, 'bg-gray-700')}${btn('delT', ic('x', 14), t.id, 'bg-red-600')}</div></div>`).join('') || '<div class="text-xs text-gray-400">Sin turnos este mes</div>'}`); }).join('')
  + card(h2('Agregar turno manual') + (ws.length ? sel('tw_w', ws.map(u => [u.id, u.nombre])) : '') + inp('tw_f', 'Fecha', 'date') + inp('tw_i', 'Entrada', 'time') + inp('tw_o', 'Salida', 'time') + btn('addTurno', 'Agregar turno')); };
const AREAS_SUG = ['Salón de fiestas', 'Piscina', 'Parrillera', 'Cancha deportiva', 'Gimnasio', 'Sala de reuniones', 'Terraza', 'Lavandería', 'Casa club', 'Parque infantil'];
const areasBase = () => { const c = cond(U.cid), adm = U.rol === 'adm'; return S.areas.filter(a => a.cid === c.id).map(a => {
  if (adm && edA === a.id) return card(h2('Editar área') + `<input id="ea_n" class="field" value="${esc(a.nombre)}"><input id="ea_d" class="field" value="${esc(a.desc)}" placeholder="Descripción y reglas"><select id="ea_g" class="field"><option value="0" ${a.precio ? 'selected' : ''}>De pago</option><option value="1" ${a.precio ? '' : 'selected'}>Gratis</option></select><input id="ea_p" type="number" step="any" class="field" value="${a.precio || 0}" placeholder="Costo por reserva"><div class="flex gap-2">${btn('saveArea', 'Guardar', a.id)}${btn('cancelArea', 'Cancelar', '', 'bg-gray-700')}</div>`);
  const ocu = S.reservas.filter(r => r.aid === a.id && r.estado !== 'Rechazada' && r.fecha >= day(0)).sort((x, y) => (x.fecha + x.desde).localeCompare(y.fecha + y.desde));
  return card(`<div class="flex justify-between items-start gap-2"><div><b>${esc(a.nombre)}</b> <span class="chip ${a.precio ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}">${a.precio ? $$(a.precio, c.moneda) + ' por reserva' : 'Gratis'}</span></div>${adm ? `<div class="flex gap-2">${btn('editArea', ic('edit', 14), a.id, 'bg-gray-700')}${btn('delArea', ic('x', 14), a.id, 'bg-red-600')}</div>` : ''}</div><div class="text-sm text-gray-600">${esc(a.desc)}</div>${ocu.length ? '<div class="text-xs mt-1">Ocupado: ' + ocu.map(r => `${r.fecha} ${r.desde}-${r.hasta}`).join(' · ') + '</div>' : ''}`); }).join('') || card('Aún no hay áreas comunes'); };
const resCard = (r, adm) => { const a = S.areas.find(x => x.id === r.aid), u = usr(r.uid), c = cond(r.cid);
  return card(`<b>${esc(a?.nombre)}</b> ${badge(r.estado)}<div class="text-sm">${r.fecha} · ${r.desde} a ${r.hasta}${adm ? ` · ${UL(c)} ${esc(u.apto)} ${esc(u.nombre)}` : ''}${a?.precio ? ' · ' + $$(a.precio, c.moneda) : ''}</div>${adm && r.estado === 'Pendiente' ? `<div class="flex gap-2 mt-2">${btn('resv', 'Aprobar', r.id + '|ok', 'bg-green-600')}${btn('resv', 'Rechazar', r.id + '|no', 'bg-red-600')}</div>` : ''}`); };
V.adm.areas = () => areasBase() + card(h2('Nueva área común') + inp('ar_n', 'Nombre del área (toca para ver sugerencias)').replace('<input', '<input list="arlist"') + '<datalist id="arlist">' + AREAS_SUG.map(x => `<option value="${x}">`).join('') + '</datalist>' + inp('ar_d', 'Descripción y reglas') + sel('ar_g', [['0', 'De pago'], ['1', 'Gratis']]) + inp('ar_p', 'Costo por reserva (si es de pago)', 'number') + btn('addArea', 'Agregar área'))
  + h2('Reservas') + (S.reservas.filter(r => r.cid === U.cid).sort((a, b) => (b.fecha + b.desde).localeCompare(a.fecha + a.desde)).map(r => resCard(r, true)).join('') || card('Sin reservas'));
V.inq.areas = () => { const as = S.areas.filter(a => a.cid === U.cid);
  return areasBase() + (as.length ? card(h2('Reservar') + sel('rs_a', as.map(a => [a.id, a.nombre])) + inp('rs_f', 'Fecha', 'date') + inp('rs_d', 'Desde', 'time') + inp('rs_h', 'Hasta', 'time') + btn('reservar', 'Solicitar reserva')) : '')
    + h2('Mis reservas') + (S.reservas.filter(r => r.uid === U.id).map(r => resCard(r, false)).join('') || card('Aún no tienes reservas')); };
const baseWeb = () => { let w = WEB || ''; if (!w && /^https?:/.test(location.protocol) && !/localhost|127\.0\.0\.1/.test(location.hostname)) w = location.origin + location.pathname.replace(/(vecinos\/|personal\/|admin\/|master\/|acceso\/)?(index\.html)?$/, ''); return w ? w.replace(/\/?$/, '/') : ''; };
const accesoMsg = (u, c) => { const w = baseWeb(), ruta = u.rol === 'inq' ? 'vecinos/' : 'admin/';
  return `Hola ${u.nombre.split(' ')[0]}, ya tienes acceso a ${c.nombre} en CondoControl.\n\nEntra sin instalar nada:\n${w ? w + ruta + '?u=' + encodeURIComponent(u.user) : '(tu administrador te enviará el enlace)'}\n\nUsuario: ${u.user}\nClave: ${u.pass}\n\nPuedes cambiar tu clave en la pestaña Perfil.`; };
const accesoBtn = (u, c) => `<a target="_blank" href="https://wa.me/${(u.tel || '').replace(/\D/g, '')}?text=${encodeURIComponent(accesoMsg(u, c))}" class="btn btn-main" style="text-decoration:none">${ic('message', 16)} Enviar acceso por WhatsApp</a>`;
const accModal = () => { const u = acc && usr(acc); if (!u) return ''; const c = cond(u.cid);
  return `<div class="fixed inset-0 bg-black/60 z-40 flex items-center p-4"><div class="card w-full" style="margin:0 auto;max-width:480px"><div class="ttl">Acceso creado</div><div class="text-sm mb-3">${esc(u.nombre)} ya puede entrar con el usuario <b>${esc(u.user)}</b>. Envíale el enlace para que entre sin instalar la app.</div><div class="flex gap-2 flex-wrap">${accesoBtn(u, c)}${btn('accOk', 'Listo', '', 'bg-gray-700')}</div></div></div>`; };
const MON = [['USD', 'Dólares (USD)'], ['PEN', 'Soles peruanos (PEN)'], ['MXN', 'Pesos mexicanos (MXN)'], ['COP', 'Pesos colombianos (COP)'], ['BRL', 'Real brasileño (BRL)'], ['VES', 'Bolívares (VES)']];
const MODOS = [['hora', 'Por hora'], ['dia', 'Por día'], ['semanal', 'Por semana'], ['mensual', 'Sueldo mensual']];
const modo = w => w.modo || 'hora', monto = w => w.monto ?? w.tarifa ?? 0;
const semKey = t => { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toDateString(); };
const rmk = r => r.mk || mkey(new Date(r.venc).getTime() - 10 * 864e5);
const meses12 = () => Array.from({ length: 12 }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); return mkey(d.getTime()); });
const filaMes = (cid, m) => { const r = S.recibos.filter(x => x.cid === cid && rmk(x) === m), fac = sm(r, x => x.total), cob = sm(r, paid); return { m, n: r.length, fac, cob, pen: fac - cob, gas: sm(S.gastos.filter(g => g.cid === cid && g.mk === m), g => g.m) }; };
const medioHtml = m => `<div class="py-2 border-t text-sm"><div class="font-semibold">${esc(m.nombre)} <span class="text-xs text-gray-500">${m.tipo === 'Banco' ? 'Cuenta bancaria' : 'Billetera móvil'}</span></div><div>${m.tipo === 'Banco' ? 'Cuenta' : 'Número'}: <b>${esc(m.dato)}</b> ${btn('copiar', 'Copiar', m.dato, 'bg-gray-700')}</div><div class="text-xs text-gray-500">${esc(m.titular || '')}${m.extra ? ' · ' + esc(m.extra) : ''}</div></div>`;
const medImg = (r, c) => { const md = (c.medios || []).slice(0, 3); if (!md.length || r.total - paid(r) <= .005) return []; return [null, ['PAGAR A:', '', 1], ...md.flatMap(m => [[m.nombre, m.dato], ['   Titular', m.titular || '-']])]; };
const formW = (u, c) => { const l = (t, h) => `<label class="text-xs text-gray-600">${t}</label>${h}`;
  return card(h2('Editar trabajador') + l('Nombre completo', `<input id="ew_n" class="field" value="${esc(u.nombre)}">`) + l('Cargo', `<select id="ew_c" class="field">${['Vigilante', 'Conserje', 'Limpieza', 'Mantenimiento'].map(x => `<option ${x === u.cargo ? 'selected' : ''}>${x}</option>`).join('')}</select>`)
    + l('Horario', `<input id="ew_h" class="field" value="${esc(u.horario)}">`) + l('Modalidad de pago', `<select id="ew_m" class="field">${MODOS.map(([k, t]) => `<option value="${k}" ${k === modo(u) ? 'selected' : ''}>${t}</option>`).join('')}</select>`)
    + l('Monto (' + c.moneda + ')', `<input id="ew_v" type="number" step="any" class="field" value="${monto(u)}">`) + `<div class="flex gap-2">${btn('saveW', 'Guardar', u.id)}${btn('cancelW', 'Cancelar', '', 'bg-gray-700')}</div>`); };
const nominaCard = (c, ws, mk) => { const rows = ws.map(u => ({ u, r: resumen(u, mk), n: S.nomina.find(x => x.wid === u.id && x.mes === mk) })), tot = sm(rows, x => x.r.pago), pg = sm(rows.filter(x => x.n), x => x.n.monto);
  return card(h2('Nómina de ' + mesLabel(mk)) + rows.map(x => `<div class="flex justify-between items-center py-2 border-t"><div><div class="text-sm font-semibold">${esc(x.u.nombre)}</div><div class="text-xs text-gray-500">${MODOS.find(m => m[0] === modo(x.u))[1]} · ${$$(x.r.pago, c.moneda)}</div></div>${x.n ? `<div class="flex items-center gap-2">${badge('Pagado')}${btn('nomDel', ic('x', 14), x.n.id, 'bg-gray-700')}</div>` : btn('nomPag', 'Marcar pagado', x.u.id, 'bg-gray-700')}</div>`).join('')
    + `<div class="flex justify-between border-t pt-2 mt-1 text-sm"><span>Total nómina</span><b>${$$(tot, c.moneda)}</b></div><div class="flex justify-between text-sm"><span>Pagado</span><b>${$$(pg, c.moneda)}</b></div><div class="flex justify-between text-sm"><span>Pendiente</span><b>${$$(tot - pg, c.moneda)}</b></div>`); };
const resumenCta = c => { const b = bal(c.id), mor = apts(c.id).filter(u => S.recibos.some(r => r.uid === u.id && stat(r) === 'Mora')).length, fac = sm(S.recibos.filter(r => r.cid === c.id), r => r.total);
  return `<div class="grid grid-cols-3 gap-2 my-2">${kpi('En caja', b.caja, c)}${kpi('Por cobrar', b.porCobrar, c)}${kpi('Por pagar', b.deuda, c)}</div><div class="text-xs text-gray-500 mb-1">Balance ${$$(b.proy, c.moneda)} · Facturado ${$$(fac, c.moneda)} · ${mor} unidad(es) en mora</div>`; };
const ajustes = () => { const c = cond(U.cid), md = c.medios || [];
  return card(h2('Moneda del edificio') + `<select id="mon" class="field">${MON.map(([k, l]) => `<option value="${k}" ${k === c.moneda ? 'selected' : ''}>${l}</option>`).join('')}</select>` + btn('saveMon', 'Guardar moneda') + '<div class="text-xs text-gray-500 mt-2">Cambia la moneda que se muestra en todo el edificio. Los montos ya registrados no se convierten.</div>')
  + card(h2('Datos para recibir pagos') + (md.map(m => `<div class="flex justify-between items-start gap-2"><div class="flex-1">${medioHtml(m)}</div>${btn('delMedio', ic('x', 14), m.id, 'bg-red-600')}</div>`).join('') || '<div class="text-sm text-gray-500 mb-2">Aún no agregas cuentas ni billeteras.</div>')
    + '<div class="text-xs text-gray-500 mt-3 mb-1">Agregar</div>' + sel('md_t', [['Banco', 'Cuenta bancaria'], ['Billetera', 'Billetera móvil (Yape, Plin, PagoMóvil, Nequi, PIX...)']]) + inp('md_n', 'Banco o billetera (ej. Banesco, Yape, PagoMóvil)') + inp('md_d', 'Número de cuenta o teléfono') + inp('md_h', 'Titular') + inp('md_e', 'Cédula, RIF o DNI / tipo de cuenta (opcional)') + btn('addMedio', 'Agregar')); };
const datosLinea = c => { const d = [c.dir, c.idf && 'ID fiscal: ' + c.idf, c.tel && 'Tel. ' + c.tel, c.mail].filter(Boolean); return d.length ? `<div class="text-xs text-gray-500 mb-3">${d.map(esc).join(' · ')}</div>` : ''; };
const datosEdif = () => { const c = cond(U.cid), f = (id, l, v0) => `<label class="text-xs text-gray-600">${l}</label><input id="${id}" class="field" value="${esc(v0 || '')}">`;
  return card(h2('Datos del edificio y logo') + `<div class="flex items-center gap-3 mb-3">${c.logo ? `<img src="${c.logo}" style="width:72px;height:72px;object-fit:contain;border:1px solid #e5e7eb;border-radius:12px;padding:4px">` : `<div class="logo" style="background:#f3f4f6;color:#6b7280;width:72px;height:72px">${ic('building', 28)}</div>`}<div class="flex-1"><div class="text-xs text-gray-600 mb-1">Logo (aparece en los recibos)</div><input id="logoF" type="file" accept="image/*" class="text-sm w-full">${c.logo ? `<div class="mt-2">${btn('delLogo', 'Quitar logo', '', 'bg-gray-700')}</div>` : ''}</div></div>`
    + f('dt_n', 'Nombre del edificio o conjunto', c.nombre) + f('dt_d', 'Dirección', c.dir) + f('dt_i', 'Identificación fiscal (RIF, RUC, NIT, RFC, CNPJ...)', c.idf) + f('dt_t', 'Teléfono de contacto', c.tel) + f('dt_m', 'Correo de contacto', c.mail) + f('dt_j', 'Administrador o junta', c.junta) + f('dt_p', 'Mensaje al pie del recibo (opcional)', c.pie) + `<label class="text-xs text-gray-600">Reglamento o normas del edificio (el asistente de IA lo usa para responder a los vecinos)</label><textarea id="dt_r" class="field" style="min-height:120px">${esc(c.reglamento || '')}</textarea>` + btn('saveDatos', 'Guardar datos')); };
V.adm.perfil = () => datosEdif() + moraAjuste() + ajustes() + perfil();
V.adm.hist = () => { const c = cond(U.cid), mk = S.hmes || mkey(Date.now()), ms = meses12(), tb = ms.map(m => filaMes(c.id, m)), rs = S.recibos.filter(r => r.cid === c.id && rmk(r) === mk), gcat = {};
  S.gastos.filter(g => g.cid === c.id && g.mk === mk).forEach(g => gcat[g.cat || 'Otros'] = (gcat[g.cat || 'Otros'] || 0) + g.m);
  return card(h2('Estado del último año') + '<div class="grid grid-cols-4 gap-1 text-xs text-gray-500 mb-1"><span>Mes</span><span class="text-right">Facturado</span><span class="text-right">Cobrado</span><span class="text-right">Gastos</span></div>'
    + tb.map(f => `<div class="grid grid-cols-4 gap-1 text-xs py-1 border-t"><span>${mesLabel(f.m).slice(0, 3)} ${f.m.slice(2, 4)}</span><span class="text-right">${f.fac.toFixed(0)}</span><span class="text-right">${f.cob.toFixed(0)}</span><span class="text-right">${f.gas.toFixed(0)}</span></div>`).join('')
    + `<div class="grid grid-cols-4 gap-1 text-xs py-1 border-t font-bold"><span>Total</span><span class="text-right">${sm(tb, f => f.fac).toFixed(0)}</span><span class="text-right">${sm(tb, f => f.cob).toFixed(0)}</span><span class="text-right">${sm(tb, f => f.gas).toFixed(0)}</span></div><div class="text-xs text-gray-500 mt-1">Montos en ${c.moneda}</div>`)
  + card(`<div class="text-xs text-gray-500 mb-1">Ver recibos y gastos de</div><select id="hmes" class="field" style="margin:0">${ms.map(m => `<option value="${m}" ${m === mk ? 'selected' : ''}>${mesLabel(m)}</option>`).join('')}</select>`)
  + card(h2('Recibos de ' + mesLabel(mk)) + (rs.map(r => { const u = usr(r.uid); return `<div class="flex justify-between items-center py-2 border-t text-sm"><div><b>${UL(c)} ${esc(u?.apto)}</b> ${esc(u?.nombre)}<div class="text-xs text-gray-500">${$$(r.total, c.moneda)} · pagado ${$$(paid(r), c.moneda)}</div></div><div class="flex items-center gap-2">${badge(stat(r))}${btn('ver', 'Ver', r.code, 'bg-gray-700')}</div></div><div class="flex gap-2 pb-2 flex-wrap">${envBtns(r, c)}</div>`; }).join('') || '<div class="text-sm text-gray-500">No hay recibos en este mes</div>'))
  + card(h2('Gastos de ' + mesLabel(mk)) + (Object.entries(gcat).map(([k, m]) => `<div class="flex justify-between text-sm py-1"><span>${esc(k)}</span><b>${$$(m, c.moneda)}</b></div>`).join('') || '<div class="text-sm text-gray-500">Sin gastos cerrados en este mes</div>')); };
const gr = c => c.gracia ?? 7;
const mesesC = c => ({ Anual: 12, Semestral: 6 }[c.ciclo] || 1);
const precioDef = (p, ciclo) => Math.round((PLANES[p]?.precio || 0) * ({ Anual: 12 * 0.8, Semestral: 6 * 0.9 }[ciclo] || 1));
const addMes = (d, n) => { const x = new Date(d + 'T12:00'); x.setMonth(x.getMonth() + n); return x.toISOString().slice(0, 10); };
const addDias = (d, n) => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
const diasPara = c => Math.ceil((new Date(c.venc + 'T23:59:59').getTime() - Date.now()) / 864e5);
const estEf = c => { if (c.estado === 'Suspendido') return 'Suspendido'; const pas = Math.floor((Date.now() - new Date(c.venc + 'T23:59:59').getTime()) / 864e5); return pas > gr(c) ? 'Suspendido' : pas >= 0 ? 'Gracia' : c.estado; };
const precioC = c => c.precio ?? PLANES[c.plan]?.precio ?? 0, monedaC = c => c.cmon || 'USD', precioMes = c => precioC(c) / (mesesC(c));
const sumMon = it => { const m = {}; it.forEach(x => m[x.mon] = (m[x.mon] || 0) + x.m); const e = Object.entries(m); return e.length ? e.map(([k, v]) => `${k} ${v.toFixed(2)}`).join(' · ') : '0.00'; };
const aviso = c => U.rol === 'adm' && c && !SU && estEf(c) === 'Gracia' ? card(`<div class="ttl text-red-700">Tu suscripción venció el ${c.venc}</div><div class="text-sm">Renuévala antes del ${addDias(c.venc, gr(c))} para no perder el acceso. Comunícate con CondoControl.</div>`) : '';
const bannerSU = c => SU ? `<div style="background:#f59e0b;color:#111;padding:6px 12px;font-size:12px;display:flex;justify-content:space-between;align-items:center;gap:8px"><span>Viendo como administrador de ${esc(c?.nombre || '')}</span>${btn('volverMaster', 'Volver a Master', '', 'bg-gray-700')}</div>` : '';
const remBtn = c => { const a = S.users.find(u => u.rol === 'adm' && u.cid === c.id), d = diasPara(c);
  const m = `Hola ${a ? a.nombre.split(' ')[0] : ''}, te escribo de CondoControl: la suscripción de ${c.nombre} ${d >= 0 ? 'vence el ' + c.venc : 'venció el ' + c.venc}. Plan ${c.plan} (${c.ciclo || 'Mensual'}): ${monedaC(c)} ${precioC(c).toFixed(2)}. ¿Te envío los datos para renovar?`;
  return `<a target="_blank" href="https://wa.me/${((a && a.tel) || c.tel || '').replace(/\D/g, '')}?text=${encodeURIComponent(m)}" class="btn btn-sec" style="text-decoration:none">${ic('message', 16)} Recordar</a>`; };
const formC = c => { const l = (t, h) => `<label class="text-xs text-gray-600">${t}</label>${h}`, o = (arr, cur) => arr.map(([k, t]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${t}</option>`).join('');
  return card(h2('Plan y datos de ' + esc(c.nombre)) + l('Nombre', `<input id="ec_n" class="field" value="${esc(c.nombre)}">`) + l('Dirección', `<input id="ec_d" class="field" value="${esc(c.dir || '')}">`)
    + l('Tipo', `<select id="ec_t" class="field">${o([['Edificio', 'Edificio / condominio'], ['Conjunto', 'Urbanización / conjunto de casas']], c.tipo || 'Edificio')}</select>`)
    + l('Plan', `<select id="ec_p" class="field">${o([...(PLANES[c.plan] ? [] : [[c.plan, c.plan + ' (actual)']]), ...Object.entries(PLANES).map(([k, p]) => [k, `${k} (${p.limite} unidades · ${p.precio ? p.precio + '/mes' : 'a cotizar'})`])], c.plan)}</select>`)
    + l('Límite de unidades', `<input id="ec_l" type="number" class="field" value="${c.limite}">`) + l('Ciclo de cobro', `<select id="ec_k" class="field">${o([['Mensual', 'Mensual'], ['Semestral', 'Semestral (6 meses)'], ['Anual', 'Anual']], c.ciclo || 'Mensual')}</select>`)
    + l('Precio de la suscripción', `<input id="ec_r" type="number" step="any" class="field" value="${precioC(c)}">`) + l('Moneda de cobro', `<select id="ec_m" class="field">${o(MON.map(m => [m[0], m[1]]), monedaC(c))}</select>`)
    + l('Vence el', `<input id="ec_v" type="date" class="field" value="${c.venc}">`) + l('Días de gracia después de vencer', `<input id="ec_g" type="number" class="field" value="${gr(c)}">`)
    + `<div class="flex gap-2">${btn('saveC', 'Guardar', c.id)}${btn('cancelC', 'Cancelar', '', 'bg-gray-700')}</div>`); };
const formP = c => { const ini = c.venc > day(0) ? c.venc : day(0), hasta = addMes(ini, mesesC(c));
  return card(h2('Registrar pago de ' + esc(c.nombre)) + `<div class="text-xs text-gray-500 mb-2">Cubre desde ${ini} hasta ${hasta} (${c.ciclo || 'Mensual'}).</div><label class="text-xs text-gray-600">Monto (${monedaC(c)})</label><input id="pg_m" type="number" step="any" class="field" value="${precioC(c)}">`
    + inp('pg_t', 'Método (transferencia, efectivo, Yape, Zelle...)') + inp('pg_n', 'Nota (opcional)') + `<div class="flex gap-2">${btn('payOk', 'Confirmar pago', c.id)}${btn('cancelC', 'Cancelar', '', 'bg-gray-700')}</div>`); };
const subCard = c => { const adm = S.users.find(u => u.rol === 'adm' && u.cid === c.id), ef = estEf(c), d = diasPara(c), ult = S.subs.filter(x => x.cid === c.id).sort((a, z) => z.fecha.localeCompare(a.fecha)).slice(0, 3);
  return card(`<div class="flex justify-between items-start gap-2"><div data-a="verU" data-x="${c.id}" style="cursor:pointer"><b>${esc(c.nombre)}</b><div class="text-xs text-gray-500">${S.users.filter(u => u.cid === c.id).length} usuarios · ${c.tipo || 'Edificio'} · ${esc(c.dir || '')} · ${c.moneda}${adm ? ' · Admin: ' + esc(adm.nombre) : ' · sin administrador'}</div></div>${badge(ef)}</div>
    <div class="text-sm mt-1">Plan ${c.plan}${c.prueba ? ' (prueba gratis)' : ''} · ${c.ciclo || 'Mensual'} · ${monedaC(c)} ${precioC(c).toFixed(2)} · ${apts(c.id).length}/${c.limite} unidades</div>
    <div class="text-xs ${d < 0 ? 'text-red-600' : 'text-gray-500'}">${d >= 0 ? 'Vence ' + c.venc + ' (en ' + d + ' día(s))' : 'Venció el ' + c.venc + ' (hace ' + (-d) + ' día(s))'}</div>${resumenCta(c)}
    ${ult.map(x => `<div class="text-xs text-gray-500">Pagó ${x.mon} ${x.monto.toFixed(2)} el ${x.fecha} · cubre hasta ${x.hasta}</div>`).join('')}
    <div class="flex gap-2 items-center mt-2"><input id="uq${c.id}" type="number" class="field" style="width:130px;margin:0" placeholder="Unidades: ${c.limite}">${btn('setU', 'Cambiar unidades', c.id, 'bg-gray-700')}</div><div class="flex gap-2 flex-wrap mt-2">${btn('verU', ic('lock', 14) + ' Usuarios y claves', c.id, 'bg-gray-700')}${btn('payC', 'Registrar pago', c.id)}${btn('editC', ic('edit', 14) + ' Plan', c.id, 'bg-gray-700')}${remBtn(c)}${btn('verComo', 'Ver como admin', c.id, 'bg-gray-700')}${btn('prorC', 'Prórroga 7 días', c.id, 'bg-gray-700')}${btn('toggleC', c.estado === 'Suspendido' ? 'Reactivar' : 'Suspender', c.id, c.estado === 'Suspendido' ? 'bg-green-600' : 'bg-gray-700')}${btn('delC', ic('x', 14), c.id, 'bg-red-600')}</div>${vU === c.id ? listaAccesos(c, true) : ''}`); };
const reciboTexto = r => { const u = usr(r.uid), c = cond(r.cid), md = c.medios || [], pen = Math.max(0, r.total - paid(r)), w = baseWeb();
  return [`*RECIBO DE CONDOMINIO*`, c.nombre, `${UL(c)} ${u.apto} · ${u.nombre}`, `Período: ${r.mes}${r.emi ? ' · Emitido: ' + r.emi : ''} · Vence: ${r.venc}`, '', ...lineas(r).map(([a, b]) => `${a}: ${$$(b, c.moneda)}`), '', `*TOTAL: ${$$(r.total, c.moneda)}*`,
    ...(pen > 0 && md.length ? ['', 'Datos para pagar:', ...md.map(m => `${m.nombre}: ${m.dato}${m.titular ? ' (' + m.titular + ')' : ''}`)] : []), '', `Código: ${r.code}`, w ? `Ver y descargar tu recibo: ${w}vecinos/?u=${encodeURIComponent(u.user)}` : ''].join('\n'); };
const envBtns = (r, c) => { const u = usr(r.uid), t = reciboTexto(r);
  return `<a target="_blank" href="https://wa.me/${(u.tel || '').replace(/\D/g, '')}?text=${encodeURIComponent(t)}" class="btn btn-main" style="text-decoration:none;background:#16a34a">WhatsApp</a>` + (u.mail ? `<a href="mailto:${esc(u.mail)}?subject=${encodeURIComponent('Recibo de condominio ' + r.mes + ' - ' + c.nombre)}&body=${encodeURIComponent(t)}" class="btn btn-sec" style="text-decoration:none">Correo</a>` : ''); };
const envioCard = (c, ci) => card(h2('Envío de recibos') + '<div class="text-xs text-gray-500 mb-2">Ya están publicados en la app de cada vecino. Envíalos también por WhatsApp o correo.</div>' + (EMAIL ? btn('mailAll', 'Enviar correo a todos') : '')
  + ci.map(id => { const r = S.recibos.find(x => x.id === id); if (!r) return ''; const u = usr(r.uid); return `<div class="py-2 border-t"><div class="flex justify-between text-sm"><b>${UL(c)} ${esc(u.apto)} · ${esc(u.nombre)}</b><span>${$$(r.total, c.moneda)}</span></div><div class="text-xs text-gray-500 mb-1">App: publicado · Correo: ${esc(r.env?.mail || 'pendiente')}${u.mail ? '' : ' (sin correo registrado)'}</div><div class="flex gap-2 flex-wrap">${envBtns(r, c)}${EMAIL && u.mail ? btn('mailOne', 'Enviar correo', r.id, 'bg-gray-700') : ''}</div></div>`; }).join(''));
const comprime = (f, max, cb) => { const fr = new FileReader(); fr.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); cb(cv.toDataURL('image/jpeg', .65)); }; im.src = fr.result; }; fr.readAsDataURL(f); };
const TKE = ['Abierto', 'En proceso', 'Resuelto', 'Cerrado'], TKC = ['Plomería', 'Electricidad', 'Ascensor', 'Portón o acceso', 'Limpieza', 'Áreas comunes', 'Seguridad', 'Otro'], TKP = { Alta: 'bg-red-100 text-red-700', Media: 'bg-yellow-100 text-yellow-700', Baja: 'bg-gray-200 text-gray-700' };
const tkn = t => 'T-' + String(t.n).padStart(3, '0');
const asigNom = t => !t.asig ? 'Sin asignar' : t.asig.startsWith('w:') ? (usr(t.asig.slice(2))?.nombre || 'Trabajador') : (S.prov.find(p => p.id === t.asig.slice(2))?.nombre || 'Proveedor');
const tickCard = t => { const c = cond(t.cid), u = t.uid ? usr(t.uid) : null, adm = U.rol === 'adm', mio = U.rol === 'trab' && t.asig === 'w:' + U.id, dueno = t.por === U.id, prov = t.asig.startsWith('p:') ? S.prov.find(p => p.id === t.asig.slice(2)) : null;
  const opts = [['', 'Sin asignar'], ...trabs(c.id).map(w => ['w:' + w.id, `${w.nombre} (${w.cargo})`]), ...S.prov.filter(p => p.cid === c.id).map(p => ['p:' + p.id, `${p.nombre} · ${p.oficio}`])];
  const wa = prov ? `https://wa.me/${(prov.tel || '').replace(/\D/g, '')}?text=${encodeURIComponent(`Hola ${prov.nombre}, necesitamos tu servicio en ${c.nombre}${u ? ' (' + UL(c) + ' ' + u.apto + ')' : ' (área común)'}: ${t.cat}. ${t.desc}`)}` : '';
  return card(`<div class="flex justify-between items-start gap-2"><div><b>${tkn(t)} · ${esc(t.cat)}</b><div class="text-xs text-gray-500">${u ? UL(c) + ' ' + esc(u.apto) : 'Área común'} · ${new Date(t.ts).toLocaleDateString('es')} · ${esc(usr(t.por)?.nombre || '')}</div></div><div class="flex flex-col items-end gap-1"><span class="chip ${TKP[t.prio] || ''}">${t.prio}</span>${badge(t.estado)}</div></div>
    <div class="text-sm mt-2">${esc(t.desc)}</div>${t.foto ? `<img src="${t.foto}" class="w-full rounded-lg my-2" style="max-height:220px;object-fit:cover">` : ''}
    <div class="text-xs text-gray-500">Asignado a: ${esc(asigNom(t))}</div>${(t.hist || []).slice(-3).map(h => `<div class="text-xs text-gray-400">${new Date(h.ts).toLocaleDateString('es')} · ${esc(h.txt)}</div>`).join('')}
    ${adm ? `<div class="mt-2"><select id="ts_e${t.id}" class="field" style="margin-bottom:6px">${TKE.map(e => `<option ${e === t.estado ? 'selected' : ''}>${e}</option>`).join('')}</select><select id="ts_a${t.id}" class="field" style="margin-bottom:6px">${opts.map(([k, l]) => `<option value="${k}" ${k === t.asig ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select><input id="ts_n${t.id}" class="field" placeholder="Nota (opcional)"><div class="flex gap-2 flex-wrap">${btn('tkSave', 'Guardar', t.id)}${prov ? `<a target="_blank" href="${wa}" class="btn btn-sec" style="text-decoration:none">Avisar al proveedor</a>` : ''}${btn('tkDel', ic('x', 14), t.id, 'bg-red-600')}</div></div>`
      : mio && ['Abierto', 'En proceso'].includes(t.estado) ? `<div class="flex gap-2 mt-2">${t.estado === 'Abierto' ? btn('tkEst', 'En proceso', t.id + '|En proceso', 'bg-gray-700') : ''}${btn('tkEst', 'Marcar resuelto', t.id + '|Resuelto')}</div>`
      : dueno && t.estado === 'Resuelto' ? `<div class="flex gap-2 mt-2">${btn('tkEst', 'Confirmar y cerrar', t.id + '|Cerrado')}${btn('tkEst', 'Reabrir', t.id + '|Abierto', 'bg-gray-700')}</div>` : ''}`); };
const tickView = () => { const c = cond(U.cid), us = apts(c.id), rol = U.rol;
  const l = S.tickets.filter(t => t.cid === c.id && (rol !== 'inq' || t.por === U.id || t.uid === U.id)).sort((a, z) => TKE.indexOf(a.estado) - TKE.indexOf(z.estado) || z.ts - a.ts).slice(0, 40);
  return card(h2('Nuevo ticket de mantenimiento') + sel('tk_c', TKC.map(x => [x, x])) + sel('tk_p', ['Baja', 'Media', 'Alta'].map(x => [x, x]))
    + (rol === 'inq' ? sel('tk_u', [['mi', 'Mi ' + (c.tipo === 'Conjunto' ? 'casa' : 'apartamento')], ['comun', 'Área común']]) : sel('tk_u', [['', 'Área común'], ...us.map(u => [u.id, `${UL(c)} ${u.apto} · ${u.nombre}`])]))
    + '<textarea id="tk_d" class="field" placeholder="Describe el problema"></textarea><label class="text-xs text-gray-600">Foto (opcional)</label><input id="tk_f" type="file" accept="image/*" class="text-sm w-full mb-2">' + btn('tkAdd', 'Crear ticket'))
    + (l.map(tickCard).join('') || card('Sin tickets por ahora')); };
['adm', 'inq', 'trab'].forEach(r => V[r].tick = tickView);
const OFICIOS = ['Plomero', 'Electricista', 'Cerrajero', 'Técnico de ascensor', 'Técnico de portón', 'Aire acondicionado', 'Pintor', 'Fumigación', 'Jardinería', 'Vidriería', 'Otro'];
const dirView = () => { const c = cond(U.cid), adm = U.rol === 'adm', l = S.prov.filter(p => p.cid === c.id).sort((a, z) => a.oficio.localeCompare(z.oficio) || a.nombre.localeCompare(z.nombre));
  return (adm ? card(h2('Agregar proveedor') + inp('pv_n', 'Nombre o empresa') + inp('pv_o', 'Oficio (toca para ver sugerencias)').replace('<input', '<input list="oflist"') + `<datalist id="oflist">${OFICIOS.map(x => `<option value="${x}">`).join('')}</datalist>` + inp('pv_t', 'Teléfono o WhatsApp (con código de país)') + inp('pv_x', 'Horario o nota (opcional)') + btn('pvAdd', 'Agregar')) : '')
    + (l.map(p => card(`<div class="flex justify-between items-start gap-2"><div><b>${esc(p.nombre)}</b><div class="text-xs text-gray-500">${esc(p.oficio)}${p.nota ? ' · ' + esc(p.nota) : ''}</div><div class="text-sm">${esc(p.tel)}</div></div>${adm ? btn('pvDel', ic('x', 14), p.id, 'bg-red-600') : ''}</div><div class="flex gap-2 mt-2"><a href="tel:${esc(p.tel.replace(/[^\d+]/g, ''))}" class="btn btn-sec" style="text-decoration:none">Llamar</a><a target="_blank" href="https://wa.me/${p.tel.replace(/\D/g, '')}" class="btn btn-main" style="text-decoration:none;background:#16a34a">WhatsApp</a></div>`)).join('') || card('Aún no hay proveedores en el directorio')); };
['adm', 'inq'].forEach(r => V[r].dir = dirView);
const estV = p => p.estado === 'Cerrada' || (p.cierre && p.cierre < day(0)) ? 'Cerrada' : 'Abierta';
const resV = p => { const us = apts(p.cid), w = u => p.pond === 'alicuota' ? W[u.pisos] : 1, su = S.sufragios.filter(x => x.pid === p.id && usr(x.uid)), n = p.opciones.map((t, i) => sm(su.filter(x => x.op === i), x => w(usr(x.uid)))), vot = sm(su, x => w(usr(x.uid)));
  return { filas: p.opciones.map((t, i) => ({ t, n: n[i], pct: vot ? n[i] / vot * 100 : 0 })), vv: su.length, uni: us.length }; };
const barras = r => r.filas.map(f => `<div class="mb-2"><div class="flex justify-between text-sm"><span>${esc(f.t)}</span><span>${f.n % 1 ? f.n.toFixed(1) : f.n} · ${f.pct.toFixed(0)}%</span></div><div class="rounded bg-gray-100" style="height:8px"><div class="rounded" style="height:8px;width:${f.pct.toFixed(0)}%;background:var(--c)"></div></div></div>`).join('');
const votoCard = p => { const adm = U.rol === 'adm', e = estV(p), r = resV(p), mio = S.sufragios.find(x => x.pid === p.id && x.uid === U.id);
  return card(`<div class="flex justify-between items-start gap-2"><b>${esc(p.titulo)}</b>${badge(e)}</div><div class="text-xs text-gray-500">${p.cierre ? 'Cierra el ' + p.cierre + ' · ' : ''}${p.pond === 'alicuota' ? 'Voto ponderado por alícuota' : 'Un voto por unidad'}</div>${p.desc ? `<div class="text-sm mt-1">${esc(p.desc)}</div>` : ''}
    <div class="mt-2">${adm || e === 'Cerrada' ? barras(r) + `<div class="text-xs text-gray-500">Participación: ${r.vv} de ${r.uni} unidades</div>` : `<div class="text-xs text-gray-500 mb-1">${mio ? 'Tu voto: ' + esc(p.opciones[mio.op]) + '. Puedes cambiarlo hasta que cierre.' : 'Elige tu voto:'}</div>${p.opciones.map((o, i) => btn('votar', esc(o), p.id + '|' + i, mio && mio.op === i ? 'btn-main' : 'bg-gray-700')).join(' ')}<div class="text-xs text-gray-500 mt-1">Los resultados se muestran al cerrar la votación.</div>`}</div>
    ${adm ? `<div class="flex gap-2 mt-2">${e === 'Abierta' ? btn('cerrarV', 'Cerrar votación', p.id, 'bg-gray-700') : ''}${btn('delV', ic('x', 14), p.id, 'bg-red-600')}</div>` : ''}`); };
V.adm.votos = () => card(h2('Nueva votación') + inp('vt_t', 'Título (ej. Reparación del portón)') + '<textarea id="vt_d" class="field" placeholder="Descripción o propuesta"></textarea>' + sel('vt_o', [['sino', 'A favor / En contra / Me abstengo'], ['otras', 'Mis propias opciones']]) + inp('vt_x', 'Mis opciones separadas por coma (solo si elegiste propias)') + inp('vt_c', 'Cierra el', 'date') + sel('vt_p', [['unidad', 'Un voto por unidad'], ['alicuota', 'Voto ponderado por alícuota']]) + btn('votoAdd', 'Crear votación'))
  + (S.votaciones.filter(p => p.cid === U.cid).sort((a, z) => z.ts - a.ts).map(votoCard).join('') || card('Aún no hay votaciones'));
V.inq.votos = () => S.votaciones.filter(p => p.cid === U.cid).sort((a, z) => z.ts - a.ts).map(votoCard).join('') || card('No hay votaciones por ahora');
const rolTxt = u => u.rol === 'adm' ? 'Administrador' : u.rol === 'trab' ? 'Personal · ' + (u.cargo || '') : (UL(cond(u.cid)) + ' ' + (u.apto || ''));
const accRow = (u, c) => `<div class="py-2 border-t"><div class="text-sm font-semibold">${esc(u.nombre)}</div><div class="text-xs text-gray-500">${esc(rolTxt(u))}${u.tel ? ' · ' + esc(u.tel) : ''}</div>
  <div class="text-sm mt-1">Usuario: <b>${esc(u.user)}</b> · Clave: <b>${esc(u.pass || '(sin clave)')}</b></div>
  <div class="flex gap-2 items-center flex-wrap mt-2"><input id="cn${u.id}" class="field" style="width:125px;margin:0" placeholder="Nueva clave">${btn('claveNueva', 'Cambiar clave', u.id, 'bg-gray-700')}${btn('copiar', 'Copiar', `Usuario: ${u.user}\nClave: ${u.pass}`, 'bg-gray-700')}${accesoBtn(u, c)}</div></div>`;
const listaAccesos = (c, conAdm) => { const q = qA.toLowerCase(), ord = { adm: 0, trab: 1, inq: 2 };
  const us = S.users.filter(u => u.cid === c.id && (conAdm || u.rol !== 'adm') && (!q || [u.nombre, u.user, u.apto, u.cargo].join(' ').toLowerCase().includes(q))).sort((a, z) => ord[a.rol] - ord[z.rol] || (a.nombre || '').localeCompare(z.nombre || ''));
  return `<div class="mt-3 pt-2 border-t-2"><div class="ttl">Usuarios y claves (${us.length})</div><div class="text-xs text-gray-500 mb-2">Cuida esta información: quien la vea puede entrar como ese usuario.</div><input id="qa" class="field" placeholder="Buscar por nombre, usuario o apartamento" value="${esc(qA)}">${us.map(u => accRow(u, c)).join('') || '<div class="text-sm text-gray-500">No hay usuarios todavía</div>'}</div>`; };
V.adm.accesos = () => { const c = cond(U.cid); return card(h2('Accesos de ' + esc(c.nombre)) + '<div class="text-xs text-gray-500">Aquí ves los usuarios y claves que creaste para el personal y los vecinos. Puedes copiarlos, reenviarlos por WhatsApp o asignar una clave nueva.</div>' + listaAccesos(c, false)); };
const IA_TAREAS = {
  adm: { resumen: ['Resumen del mes', 'Redacta un resumen claro del estado del edificio para el administrador: caja, cobranza, gastos principales, pendientes (mantenimiento, votaciones, novedades) y 3 recomendaciones prácticas. Máximo 200 palabras.'], informe: ['Informe para la junta', 'Redacta un informe formal de gestión para presentar a la junta de condominio, con las secciones: situación financiera, gastos, morosidad, mantenimiento, asuntos pendientes y recomendaciones.'], cobro: ['Recordatorio de cobro', 'Redacta un mensaje amable y respetuoso para WhatsApp que recuerde el pago de la cuota a los vecinos con deuda. No menciones nombres. Máximo 80 palabras.'], aviso: ['Redactar un aviso', 'Redacta un aviso o comunicado para los vecinos según esta instrucción del administrador:'], queja: ['Responder una queja', 'Redacta una respuesta cordial y profesional del administrador al siguiente mensaje de un vecino:'] },
  inq: { cuenta: ['Explicar mi estado de cuenta', 'Explica con palabras sencillas mi estado de cuenta: cuánto debo, qué incluye cada recibo y cómo pagar.'], edificio: ['¿Qué pasa en mi edificio?', 'Resume en pocas líneas los avisos, novedades y votaciones abiertas que me interesan como vecino.'], pregunta: ['Hacer una pregunta', 'Responde la siguiente pregunta del vecino usando solo los datos entregados (incluido el reglamento si existe):'] },
  super: { cartera: ['Resumen de mi cartera', 'Resume la situación de mi cartera de propiedades: ingresos, vencimientos próximos, propiedades en riesgo y acciones sugeridas.'], renov: ['Mensaje de renovación', 'Redacta un mensaje cordial de WhatsApp para recordar la renovación de la suscripción a los administradores cuyo vencimiento esté próximo o vencido. No inventes precios distintos a los datos.'] }
};
const ctxAdm = c => { const b = bal(c.id), ab = S.gastos.filter(g => g.cid === c.id && !g.cerrado), cats = {}; ab.forEach(g => cats[g.cat || 'Otros'] = (cats[g.cat || 'Otros'] || 0) + g.m);
  const deb = apts(c.id).map(u => ({ u, d: sm(S.recibos.filter(r => r.uid === u.id), r => Math.max(0, r.total - paid(r))), mora: S.recibos.some(r => r.uid === u.id && stat(r) === 'Mora') })).filter(x => x.d > .005).sort((a, z) => z.d - a.d).slice(0, 10);
  return [`Propiedad: ${c.nombre} (${c.tipo === 'Conjunto' ? 'urbanización' : 'edificio'}), moneda ${c.moneda}`, `Unidades registradas: ${apts(c.id).length} de ${c.limite}`, `Caja disponible: ${b.caja.toFixed(2)}`, `Por cobrar: ${b.porCobrar.toFixed(2)}`, `Por pagar: ${b.deuda.toFixed(2)}`, `Balance proyectado: ${b.proy.toFixed(2)}`,
    `Gastos del mes en curso por categoría: ${Object.entries(cats).map(([k, x]) => k + ' ' + x.toFixed(2)).join(', ') || 'ninguno'}`, `Unidades con deuda (sin nombres): ${deb.map(x => `${UL(c)} ${x.u.apto} debe ${x.d.toFixed(2)}${x.mora ? ' (en mora)' : ''}`).join('; ') || 'ninguna'}`,
    `Tickets de mantenimiento abiertos: ${S.tickets.filter(t => t.cid === c.id && ['Abierto', 'En proceso'].includes(t.estado)).length}`, `Votaciones abiertas: ${S.votaciones.filter(p => p.cid === c.id && estV(p) === 'Abierta').map(p => p.titulo).join('; ') || 'ninguna'}`,
    `Novedades activas: ${S.nov.filter(n => n.cid === c.id && n.estado === 'Activa').map(n => n.tipo + ': ' + n.desc).join('; ') || 'ninguna'}`, `Reservas pendientes: ${S.reservas.filter(r => r.cid === c.id && r.estado === 'Pendiente').length}`].join('\n'); };
const ctxInq = (u, c) => { const mis = S.recibos.filter(r => r.uid === u.id).sort((a, z) => rmk(z).localeCompare(rmk(a))).slice(0, 4), md = c.medios || [];
  return [`Propiedad: ${c.nombre}, moneda ${c.moneda}`, `Vecino de ${UL(c)} ${u.apto}`, `Mis recibos recientes: ${mis.map(r => `${r.mes}: total ${r.total.toFixed(2)}, pagado ${paid(r).toFixed(2)}, estado ${stat(r)}, vence ${r.venc}, detalle: ${lineas(r).map(([a, b]) => a + ' ' + b.toFixed(2)).join(', ')}`).join(' | ') || 'ninguno'}`,
    `Áreas comunes: ${S.areas.filter(a => a.cid === c.id).map(a => `${a.nombre} (${a.precio ? a.precio.toFixed(2) + ' por reserva' : 'gratis'}): ${a.desc}`).join(' | ') || 'ninguna'}`, `Datos para pagar: ${md.map(m => `${m.nombre} ${m.dato} (${m.titular || ''})`).join('; ') || 'no registrados'}`,
    `Avisos: ${S.avisos.filter(a => a.cid === c.id).map(a => a.texto).join('; ') || 'ninguno'}`, `Novedades activas: ${S.nov.filter(n => n.cid === c.id && n.estado === 'Activa').map(n => n.tipo + ': ' + n.desc).join('; ') || 'ninguna'}`,
    `Votaciones abiertas: ${S.votaciones.filter(p => p.cid === c.id && estV(p) === 'Abierta').map(p => p.titulo + (p.cierre ? ' (cierra ' + p.cierre + ')' : '')).join('; ') || 'ninguna'}`, `Directorio de proveedores: ${S.prov.filter(p => p.cid === c.id).map(p => `${p.nombre} (${p.oficio}) ${p.tel}`).join('; ') || 'vacío'}`,
    c.reglamento ? `Reglamento del edificio:\n${c.reglamento.slice(0, 6000)}` : 'Reglamento: no cargado'].join('\n'); };
const ctxMaster = () => S.condos.map(c => `${c.nombre} (${c.tipo || 'Edificio'}): plan ${c.plan}${c.prueba ? ' en prueba gratis' : ''}, estado ${estEf(c)}, vence ${c.venc} (${diasPara(c)} días), unidades ${apts(c.id).length}/${c.limite}, precio ${precioC(c)} ${monedaC(c)} ${c.ciclo || 'Mensual'}`).join('\n') + `\nCobrado este mes: ${sumMon(S.subs.filter(x => x.fecha.slice(0, 7) === mkey(Date.now())).map(x => ({ mon: x.mon, m: x.monto })))}`;
const iaLimite = () => { try { const k = 'cc_ia_' + day(0), n = +(localStorage.getItem(k) || 0); if (n >= 20) return false; localStorage.setItem(k, n + 1); } catch (e) {} return true; };
const ayudaIA = e => /SERVICE_DISABLED|has not been used|is disabled|API_KEY_SERVICE_BLOCKED|not been enabled/i.test(e) ? 'La API de IA todavía no está activada en tu proyecto. En Firebase abre AI Logic y completa "Comenzar" con Gemini Developer API; luego espera un par de minutos.'
  : /app.?check|attest|recaptcha|token/i.test(e) ? 'Firebase bloqueó la consulta por seguridad (App Check). Revisa que la clave de reCAPTCHA esté en firebase-config.js (appCheckKey), registrada en App Check, y que tu dirección esté permitida en reCAPTCHA.'
  : /\b404\b|not.?found|models?\//i.test(e) ? 'El modelo configurado no existe o ya no está disponible. Cambia IA.modelo en firebase-config.js por uno vigente (lo ves en Firebase, en AI Logic).'
  : /\b429\b|quota|rate|exhaust/i.test(e) ? 'Se alcanzó el límite de consultas. Intenta más tarde.'
  : /\b403\b|permission|denied|\b401\b/i.test(e) ? 'Firebase rechazó la consulta. Revisa que AI Logic esté activado y el estado de App Check (puede estar exigido sin la clave de reCAPTCHA).'
  : /failed to fetch|networkerror|load failed|timeout|offline/i.test(e) ? 'No se pudo llegar a Firebase. Revisa tu Internet; si usas VPN, apágala e intenta de nuevo.'
  : /dynamically imported|import|module/i.test(e) ? 'No se pudo cargar el módulo de IA. Revisa tu conexión a Internet.' : 'Revisa que Firebase AI Logic esté activado y la configuración IA en firebase-config.js. Mira el detalle de abajo.';
V.adm.ia = V.inq.ia = V.super.ia = () => { const ts = IA_TAREAS[U.rol];
  return card(h2('Asistente con IA') + '<div class="text-xs text-gray-500 mb-2">Elige una opción. Las cifras salen de tu información real y la IA solo las explica o redacta. Revisa siempre el texto antes de enviarlo.</div>'
    + `<textarea id="ia_q" class="field" placeholder="Escribe aquí tu pregunta, instrucción o el mensaje a responder (solo para las opciones que lo necesitan)">${esc(iaQ)}</textarea><div class="flex flex-wrap gap-2">${Object.entries(ts).map(([k, t]) => btn('iaRun', t[0], k, iaK === k && iaBusy ? 'bg-gray-700' : 'btn-main')).join('')}</div>`)
  + (iaBusy ? card('<div class="text-sm text-gray-500">Pensando…</div>') : '')
  + (iaErr ? card(`<div class="ttl text-red-700">No se pudo usar la IA</div><div class="text-sm">${ayudaIA(iaErr)}</div><div class="text-xs text-gray-500 mt-2">Detalle: ${esc(iaErr.slice(0, 500))}</div>`) : '')
  + (iaRes ? card(`<div class="text-sm" style="white-space:pre-wrap">${esc(iaRes)}</div><div class="flex gap-2 flex-wrap mt-3">${btn('copiar', 'Copiar', iaRes, 'bg-gray-700')}<a target="_blank" href="https://wa.me/?text=${encodeURIComponent(iaRes)}" class="btn btn-sec" style="text-decoration:none">Enviar por WhatsApp</a></div>`) : ''); };
const iaFab = () => IA_ON && U && ['adm', 'inq', 'super'].includes(U.rol) && !iaOpen ? `<button data-a="iaToggle" class="ia-fab" aria-label="Asistente con IA">${ic('spark', 26)}</button>` : '';
const iaPanel = () => iaOpen && V[U.rol].ia ? `<div class="ia-wrap"><div class="ia-bg" data-a="iaToggle"></div><div class="ia-box"><div class="ia-h"><div class="flex items-center gap-2">${ic('spark', 20)}<b>Asistente con IA</b></div><button data-a="iaToggle" class="ia-x" aria-label="Cerrar">${ic('x', 18)}</button></div><div class="ia-b">${V[U.rol].ia()}</div></div></div>` : '';
const moraLista = c => apts(c.id).map(u => { const rs = S.recibos.filter(r => r.uid === u.id && stat(r) === 'Mora'); return { u, n: rs.length, d: sm(rs, r => Math.max(0, r.total - paid(r))) }; }).filter(x => x.n).sort((a, z) => z.d - a.d);
const moraCard = c => { if (!c.verMora) return ''; const l = moraLista(c);
  return card(h2('Unidades en mora') + '<div class="text-xs text-gray-500 mb-2">Información publicada por la administración. Solo se muestra la unidad.</div>' + (l.length ? `<div class="grid grid-cols-${c.verMonto ? 3 : 2} gap-1 text-xs text-gray-500 mb-1"><span>${c.tipo === 'Conjunto' ? 'Casa' : 'Apartamento'}</span><span class="text-right">Recibos en mora</span>${c.verMonto ? '<span class="text-right">Monto</span>' : ''}</div>` + l.map(x => `<div class="grid grid-cols-${c.verMonto ? 3 : 2} gap-1 text-sm py-1 border-t"><b>${esc(x.u.apto)}</b><span class="text-right">${x.n}</span>${c.verMonto ? `<span class="text-right">${$$(x.d, c.moneda)}</span>` : ''}</div>`).join('') : '<div class="text-sm text-gray-500">No hay unidades en mora. ¡Gracias a todos!</div>')); };
const moraAjuste = () => { const c = cond(U.cid), sw = (on, a, t, d) => `<div class="flex justify-between items-start gap-3 py-2 border-t"><div><div class="text-sm font-semibold">${t}</div><div class="text-xs text-gray-500">${d}</div></div>${btn(a, on ? 'Activado' : 'Desactivado', '', on ? 'btn-main' : 'bg-gray-700')}</div>`;
  return card(h2('Transparencia de morosidad') + '<div class="text-xs text-gray-500 mb-1">Decide si todos los vecinos pueden ver qué apartamentos o casas están en mora. En algunos países publicar esta información está restringido por la ley de protección de datos; actívala solo si tu normativa y el reglamento de tu edificio lo permiten. Si tienes dudas, consulta con un abogado.</div>'
    + sw(c.verMora, 'togMora', 'Mostrar listado de unidades en mora a los vecinos', 'Aparece en el Resumen de cada vecino, solo con el número de la unidad.') + sw(c.verMonto, 'togMonto', 'Mostrar también el monto adeudado', 'Solo tiene efecto si el listado está activado.')); };
const bal = cid => {
  const cob = sm(S.pagos.filter(p => p.cid === cid && p.estado === 'Aprobado'), p => p.m), cj = S.caja.filter(x => x.cid === cid);
  const ing = sm(cj.filter(x => x.tipo === 'Ingreso'), x => x.m), egr = sm(cj.filter(x => x.tipo === 'Egreso'), x => x.m);
  const gp = sm(S.gastos.filter(g => g.cid === cid && g.pag), g => g.m), deuda = sm(S.gastos.filter(g => g.cid === cid && !g.pag), g => g.m);
  const porCobrar = sm(S.recibos.filter(r => r.cid === cid), r => Math.max(0, r.total - paid(r))), caja = cob + ing - gp - egr;
  return { cob, ing, egr, gp, deuda, porCobrar, caja, proy: caja + porCobrar - deuda };
};
const kpi = (a, x, c) => `<div class="bg-gray-50 rounded-lg py-2 text-center"><div class="text-xs text-gray-500">${a}</div><div class="text-sm font-bold ${x < 0 ? 'text-red-600' : ''}">${$$(x, c.moneda)}</div></div>`;
const balCard = (c, b) => card(`<div class="text-xs text-gray-500">Caja chica disponible</div><div class="text-3xl font-bold ${b.caja < 0 ? 'text-red-600' : ''}">${$$(b.caja, c.moneda)}</div>
  <div class="grid grid-cols-3 gap-2 mt-3">${kpi('Por cobrar', b.porCobrar, c)}${kpi('Por pagar', b.deuda, c)}${kpi('Balance', b.proy, c)}</div><div class="text-xs text-gray-500 mt-2">Balance = caja + por cobrar - por pagar</div>`);
const dinero = c => { const b = bal(c.id), ab = S.gastos.filter(g => g.cid === c.id && !g.cerrado), ult = S.recibos.filter(r => r.cid === c.id).slice(-1)[0]?.mes, src = ab.length ? ab : S.gastos.filter(g => g.cid === c.id && g.mes === ult), tot = sum(src), cats = {};
  src.forEach(g => cats[g.cat || 'Otros'] = (cats[g.cat || 'Otros'] || 0) + g.m);
  return card(h2('¿A dónde va el dinero?') + `<div class="text-xs text-gray-500 mb-2">${ab.length ? 'Gastos del mes en curso' : 'Gastos del último mes cerrado'}</div>`
    + (Object.entries(cats).sort((a, z) => z[1] - a[1]).map(([k, m]) => `<div class="mb-2"><div class="flex justify-between text-sm"><span>${esc(k)}</span><span>${$$(m, c.moneda)} · ${(m / tot * 100).toFixed(0)}%</span></div><div class="rounded bg-gray-100" style="height:8px"><div class="rounded" style="height:8px;width:${(m / tot * 100).toFixed(0)}%;background:var(--c)"></div></div></div>`).join('') || '<div class="text-sm text-gray-500">Aún no hay gastos registrados</div>'))
    + card(h2('Fondo del edificio') + `<div class="grid grid-cols-3 gap-2">${kpi('En caja', b.caja, c)}${kpi('Por cobrar', b.porCobrar, c)}${kpi('Por pagar', b.deuda, c)}</div>`); };
V.adm.caja = () => { const c = cond(U.cid), b = bal(c.id), pend = S.gastos.filter(g => g.cid === c.id && !g.pag), mv = S.caja.filter(x => x.cid === c.id).sort((a, z) => z.ts - a.ts);
  return balCard(c, b)
  + card(h2('Por pagar') + (pend.map(g => `<div class="flex justify-between items-center text-sm py-2 border-t"><div>${esc(g.cat || 'Otros')} · ${esc(g.desc)}<div class="text-xs text-gray-500">${$$(g.m, c.moneda)}${g.mes ? ' · ' + esc(g.mes) : ''}</div></div>${btn('gPag', 'Marcar pagado', g.id, 'bg-gray-700')}</div>`).join('') || '<div class="text-sm text-gray-500">Sin deudas pendientes</div>'))
  + card(h2('Cómo se compone la caja') + `<div class="text-sm">Pagos aprobados: <b>${$$(b.cob, c.moneda)}</b></div><div class="text-sm">Ingresos manuales: <b>${$$(b.ing, c.moneda)}</b></div><div class="text-sm">Gastos pagados: <b>${$$(b.gp, c.moneda)}</b></div><div class="text-sm">Egresos manuales: <b>${$$(b.egr, c.moneda)}</b></div>`)
  + card(h2('Movimiento de caja chica') + sel('cj_t', [['Ingreso', 'Ingreso'], ['Egreso', 'Egreso']]) + inp('cj_d', 'Descripción (ej. compra de bombillos)') + inp('cj_m', 'Monto', 'number') + btn('cjAdd', 'Registrar')
    + mv.map(x => `<div class="flex justify-between items-center text-sm py-2 border-t"><div>${esc(x.desc)}<div class="text-xs text-gray-500">${x.fecha}</div></div><div class="flex items-center gap-2"><b class="${x.tipo === 'Egreso' ? 'text-red-600' : 'text-green-600'}">${x.tipo === 'Egreso' ? '-' : '+'}${$$(x.m, c.moneda)}</b>${btn('cjDel', ic('x', 14), x.id, 'bg-red-600')}</div></div>`).join('')); };
const CATS = ['Agua', 'Luz', 'Trabajadores', 'Contratas', 'Mantenimiento', 'Limpieza e insumos', 'Seguros', 'Ascensor', 'Gas', 'Fondo de reserva', 'Otros'];
const REP = [['g', 'Por dimensión (alícuota)'], ['i', 'Partes iguales por unidad'], ['c', 'Solo unidades con cochera']];
V.adm.gas = () => { const c = cond(U.cid), ab = S.gastos.filter(g => g.cid === c.id && !g.cerrado), cal = calc(c.id), ci = S.cierre[c.id], cats = [...new Set([...CATS, ...ab.map(g => g.cat || 'Otros')])];
  return card(`<div class="flex justify-between items-end"><div><div class="text-xs text-gray-500">Gastos abiertos del mes</div><div class="text-2xl font-bold">${$$(sum(ab), c.moneda)}</div></div><div class="text-xs text-gray-500 text-right">${ab.length} partida(s)<br>${cal.length} unidad(es)</div></div>`)
  + cats.filter(k => ab.some(g => (g.cat || 'Otros') === k)).map(k => { const it = ab.filter(g => (g.cat || 'Otros') === k);
    return card(`<div class="flex justify-between"><div class="ttl" style="margin:0">${esc(k)}</div><b>${$$(sum(it), c.moneda)}</b></div>${it.map(g => `<div class="flex justify-between items-center text-sm py-1 border-t mt-1"><div>${esc(g.desc || '-')}<div class="text-xs text-gray-500">${REP.find(r => r[0] === g.tipo)?.[1] || ''}${g.ref ? ' · ref ' + esc(g.ref) : ''}</div></div><div class="flex items-center gap-2">${$$(g.m)}${btn('delG', ic('x', 14), g.id, 'bg-red-600')}</div></div>`).join('')}`); }).join('')
  + card(h2('Agregar gasto') + sel('g_k', CATS.map(x => [x, x])) + inp('g_d', 'Descripción (proveedor, mes, detalle...)') + inp('g_m', 'Monto', 'number') + sel('g_t', REP) + sel('g_p', [['0', 'Por pagar al proveedor'], ['1', 'Ya pagado']]) + inp('g_r', 'Referencia o factura (opcional)') + btn('addGasto', 'Registrar gasto')
    + '<div class="mt-2">' + btn('gastoTrab', ic('users', 16) + ' Traer pago del personal', '', 'bg-gray-700') + '</div><div class="text-xs text-gray-500 mt-1">Usa el mes elegido en Personal u Horarios.</div>')
  + card(h2('Reparto por unidad') + cal.map(x => `<div class="py-2 border-t"><div class="flex justify-between text-sm"><b>${UL(c)} ${esc(x.u.apto)} · ${esc(x.u.nombre)}</b><b>${$$(x.total, c.moneda)}</b></div><div class="text-xs text-gray-500">${Object.entries(x.det.reduce((g, d) => (g[d.c] = (g[d.c] || 0) + d.m, g), {})).map(([k, v]) => `${esc(k)} ${$$(v)}`).join(' · ') || 'Sin gastos'}</div></div>`).join('') + '<div class="mt-3">' + btn('cierre', 'Cerrar mes y enviar recibos', '', 'bg-green-600') + '</div>')
  + (ci ? envioCard(c, ci) : ''); };
V.adm.pag = () => { const c = cond(U.cid), l = S.pagos.filter(p => p.cid === c.id);
  return l.map(p => { const r = S.recibos.find(x => x.id === p.rid), u = usr(p.uid);
    return card(`<b>${UL()} ${esc(u.apto)}</b> · ${esc(u.nombre)} · ${esc(r.mes)} ${badge(p.estado === 'Aprobado' ? 'Pagado' : p.estado === 'Rechazado' ? 'Mora' : 'Pendiente')}
    <div class="text-sm">Reporta ${$$(p.m, c.moneda)} de ${$$(r.total, c.moneda)} · ref ${esc(p.ref)}</div>
    ${p.foto ? `<img src="${p.foto}" class="w-full max-h-60 object-contain my-2 rounded">` : '<div class="text-xs text-gray-400">Sin foto</div>'}
    <div class="flex gap-2 mb-2">${p.foto ? btn('bajarFoto', ic('download', 16) + ' Foto', p.id, 'bg-gray-700') : ''}${btn('bajarRecibo', ic('download', 16) + ' Recibo', r.code, 'bg-gray-700')}</div>
    ${p.estado === 'Pendiente' ? `<div class="flex gap-2 mt-2">${btn('pay', 'Aprobar', p.id + '|ok', 'bg-green-600')}${btn('pay', 'Rechazar', p.id + '|no', 'bg-red-600')}</div>` : `<div class="text-xs">${p.estado}</div>`}`); }).join('') || card('Sin pagos reportados'); };

const msgCard = (m, puede) => { const para = m.para && m.para !== 'adm' ? usr(m.para) : null;
  return card(`<div class="flex justify-between items-start gap-2"><div class="text-xs text-gray-500">${esc(m.tipo)} · ${esc(m.nombre)}</div><span class="chip bg-gray-100 text-gray-700">Para: ${para ? esc(para.nombre) : 'Administrador'}</span></div><div class="text-sm mt-1">${esc(m.texto)}</div>${m.resp ? `<div class="text-sm text-main mt-1">↳ ${esc(m.resp)}</div>` : puede ? `<input id="rp${m.id}" class="field" style="margin:6px 0" placeholder="Responder">${btn('reply', 'Responder', m.id)}` : '<div class="text-xs text-gray-400 mt-1">Esperando respuesta</div>'}`); };
const buzon = adm => { const c = cond(U.cid), ws = trabs(c.id);
  const l = S.msgs.filter(m => m.cid === c.id && (adm ? (!m.para || m.para === 'adm') : m.uid === U.id)).sort((a, z) => (z.ts || 0) - (a.ts || 0));
  return card(h2('Cartelera') + S.avisos.filter(a => a.cid === c.id).map(a => `<div class="text-sm">${esc(a.texto)}</div>`).join('')
    + (adm ? inp('av', 'Nuevo aviso') + btn('aviso', 'Publicar') : '') + (c.wa ? `<div class="mt-2"><a target="_blank" href="${esc(c.wa)}" class="text-green-600 text-sm underline">Grupo de WhatsApp</a></div>` : ''))
  + (adm ? card(h2('Enlace del grupo de WhatsApp') + inp('wa', 'https://chat.whatsapp.com/...') + btn('saveWa', 'Guardar'))
    : card(h2('Escribir un mensaje') + sel('b_p', [['adm', 'Administrador'], ...ws.map(w => [w.id, `${w.nombre} · ${w.cargo}`])]) + sel('b_t', ['Duda', 'Sugerencia', 'Queja'].map(x => [x, x])) + '<textarea id="b_x" class="field" placeholder="Escribe tu mensaje"></textarea>' + btn('msg', 'Enviar')))
  + (adm ? h2('Mensajes de los vecinos') : h2('Mis mensajes')) + (l.map(m => msgCard(m, adm)).join('') || card('Sin mensajes')); };
V.trab.msg = () => { const l = S.msgs.filter(m => m.para === U.id).sort((a, z) => (z.ts || 0) - (a.ts || 0)); return h2('Mensajes de los vecinos') + (l.map(m => msgCard(m, true)).join('') || card('Sin mensajes por ahora')); };
V.adm.bz = () => buzon(true);
V.inq.bz = () => buzon(false);

V.inq.res = () => { const c = cond(U.cid), cal = calc(c.id), me = cal.find(x => x.u.id === U.id), ab = S.gastos.filter(g => g.cid === c.id && !g.cerrado);
  return card(h2('Mes en curso') + `<div class="text-sm">Gasto total del edificio: <b>${$$(sum(ab), c.moneda)}</b></div>`
    + ab.map(g => `<div class="text-xs flex justify-between"><span>${esc(g.cat || 'Otros')} · ${esc(g.desc)}</span><span>${$$(g.m)}</span></div>`).join(''))
  + (me ? card(h2('Tu cuota exacta') + lineas({ det: me.det }).map(([a, b]) => `<div class="flex justify-between text-sm py-1"><span>${esc(a)}</span><span>${$$(b, c.moneda)}</span></div>`).join('') + `<div class="flex justify-between font-bold border-t mt-2 pt-2"><span>Total</span><span>${$$(me.total, c.moneda)}</span></div>`) : '') + dinero(c) + moraCard(c); };
V.inq.cta = () => { const c = cond(U.cid), mis = S.recibos.filter(r => r.uid === U.id).sort((a, z) => rmk(z).localeCompare(rmk(a))).slice(0, 12);
  return (mis.length ? card(h2('Mi estado de cuenta (últimos 12 meses)') + `<div class="grid grid-cols-3 gap-2">${kpi('Facturado', sm(mis, r => r.total), c)}${kpi('Pagado', sm(mis, paid), c)}${kpi('Pendiente', sm(mis, r => Math.max(0, r.total - paid(r))), c)}</div>`) : '')
    + (mis.map(r => card(`<div class="flex justify-between items-center"><b>${esc(r.mes)}</b>${badge(stat(r))}</div><div class="text-sm mb-2">Total ${$$(r.total, c.moneda)} · pagado ${$$(paid(r), c.moneda)}</div>${btn('ver', 'Ver recibo', r.code)}`)).join('') || card('Sin recibos')); };
V.inq.pagar = () => { const c = cond(U.cid), pend = S.recibos.filter(r => r.uid === U.id && stat(r) !== 'Pagado');
  return ((c.medios || []).length ? card(h2('Datos para pagar') + c.medios.map(medioHtml).join('')) : '') + card(h2('Reportar pago') + (pend.length ? sel('p_r', pend.map(r => [r.id, `${r.mes} (debe ${$$(r.total - paid(r), c.moneda)})`])) + inp('p_m', 'Monto', 'number') + inp('p_f', 'Referencia')
    + `<input id="p_i" type="file" accept="image/*" class="text-sm mb-2 w-full">` + btn('report', 'Enviar comprobante') : 'No tienes deudas pendientes')); };
V.inq.turno = () => { const mk = mkey(Date.now()), c = cond(U.cid), ws = trabs(U.cid).slice().sort((a, z) => (z.activo ? 1 : 0) - (a.activo ? 1 : 0));
  const fila = u => `<div class="flex justify-between items-center py-2 border-t"><div><div class="text-sm font-semibold">${esc(u.nombre)}</div><div class="text-xs text-gray-500">${esc(u.cargo)} · ${esc(u.horario)}${u.activo ? ' · desde ' + u.inicio : ''}</div></div>${badge(u.activo ? 'En turno' : 'Fuera de turno')}</div>`;
  return card(h2('Personal del ' + (c.tipo === 'Conjunto' ? 'conjunto' : 'edificio')) + `<div class="text-xs text-gray-500">${ws.filter(u => u.activo).length} en turno · ${ws.filter(u => !u.activo).length} fuera de turno</div>` + (ws.map(fila).join('') || '<div class="text-sm text-gray-500">Aún no hay personal registrado</div>'))
  + card(h2('Días trabajados este mes') + ws.map(u => { const r = resumen(u, mk); return `<div class="text-sm py-1 border-b"><b>${esc(u.nombre)}</b> · ${esc(u.cargo)}<div class="text-xs text-gray-500">${r.dias} día(s) · ${r.ht.toFixed(1)} h${r.libres ? ' · ' + r.libres + ' libre(s)' : ''}</div></div>`; }).join('')); };
V.trab.main = () => { const r = resumen(U, mkey(Date.now())), ult = S.turnos.filter(t => t.wid === U.id).sort((a, b) => b.ini - a.ini).slice(0, 6);
  return card(`<div class="text-center py-6"><div class="text-xl font-bold">${esc(U.nombre)}</div><div>${esc(U.cargo)} · ${esc(U.horario)}</div>
  <div class="my-4 text-lg">${U.activo ? '<i class="dot ok"></i> En turno desde ' + U.inicio : '<i class="dot off"></i> Fuera de turno'}</div>
  <button data-a="turno" class="w-full py-8 text-xl font-bold text-white rounded-2xl ${U.activo ? 'bg-red-600' : 'bg-green-600'}">${U.activo ? 'Finalizar Turno' : 'Iniciar Turno (Estoy trabajando)'}</button></div>`)
  + card(h2('Mi mes') + (S.turnos.some(t => t.wid === U.id && estT(t) === 'Sin cierre') ? '<div class="text-xs text-red-600 mb-2">Tienes un turno anterior sin cerrar. Avisa a tu administrador para corregirlo.</div>' : '') + `<div class="text-sm mb-2"> ${r.dias} día(s) trabajado(s) · ${r.ht.toFixed(1)} h${r.libres ? ' · ' + r.libres + ' libre(s)' : ''}</div>` + ult.map(t => `<div class="text-xs flex justify-between border-b py-1"><span>${new Date(t.ini).toLocaleDateString('es')} ${hh(t.ini)} → ${t.fin ? hh(t.fin) : 'en curso'}</span><span>${badge(estT(t))} <b>${hrs(t).toFixed(1)} h</b></span></div>`).join('')); };

function loginView() {
  if (restaurando) return '<div class="p-6 pt-32 text-center text-gray-500 lg">Cargando…</div>';
  const demos = DEMO ? [['super', 'Super-Admin', 'super'], ['admin1', 'Admin Los Pinos', 'adm'], ['admin3', 'Admin Conjunto', 'adm'], ['apto201', 'Apto 201', 'inq'], ['casa12', 'Casa 12', 'inq'], ['pedro', 'Seguridad', 'trab'], ['ana', 'Conserje', 'trab'], ['apto5a', 'Edificio suspendido', 'inq']].filter(d => PERM[MODE].includes(d[2])) : [];
  const head = `<div class="text-center"><div class="inline-flex w-20 h-20 rounded-3xl items-center justify-center btn-main shadow-lg">${ic('building', 36)}</div></div><h1 class="text-3xl font-bold text-center mt-3">${TITLES[MODE]}</h1>`;
  if (ONLINE && cloudErr) return `<div class="p-6 pt-16 lg">${head}${card(`<div class="ttl text-red-700">No hay conexión con la base de datos</div><div class="text-sm">${ayudaErr(cloudErr)}</div><div class="text-xs text-gray-500 mt-2">Detalle: ${esc(cloudErr)}<br>Proyecto configurado: ${esc((FB && FB.projectId) || '(vacío)')}</div><div class="mt-3">${btn('reintentar', 'Reintentar')}</div>`)}</div>`;
  if (ONLINE && !cloudOk) return `<div class="p-6 pt-16 lg">${head}<p class="text-center text-sm text-gray-500 mt-4">Conectando con la nube…</p></div>`;
  if (falta) return `<div class="p-6 pt-16 lg">${head}${['master', 'all', 'portal'].includes(MODE) ? `<p class="text-center text-sm text-gray-500 mb-4">Primer uso: crea la cuenta del administrador general.</p>${inp('s_n', 'Tu nombre completo')}${inp('s_u', 'Usuario')}${inp('s_p', 'Clave (mínimo 6 caracteres)', 'password')}${inp('s_p2', 'Repite la clave', 'password')}${btn('setupMaster', 'Crear cuenta')}` : '<p class="text-center text-sm text-gray-500 mt-4">El sistema aún no está configurado. Comunícate con tu proveedor.</p>'}</div>`;
  return `<div class="p-6 pt-16 lg">${head}<p class="text-center text-sm text-gray-500 mb-6">Administración de condominios</p>
  ${inp('l_u', 'Usuario')}${inp('l_p', 'Clave', 'password')}<label class="flex items-center gap-2 text-sm text-gray-600 mb-3"><input id="l_k" type="checkbox" checked> Mantener sesión iniciada</label>${btn('login', 'Entrar')}
  ${demos.length ? `<div class="mt-6 text-xs text-gray-500">Acceso rápido demo (clave 1234):</div><div class="flex flex-wrap gap-2 mt-2">${demos.map(d => btn('demo', d[1], d[0], 'bg-gray-600')).join('')}</div>` : ''}
  ${DEMO && !ONLINE ? `<div class="mt-4"><button data-a="reset" class="text-xs underline text-gray-500">Restablecer datos demo</button></div>` : ''}</div>`;
}
function modal() {
  const r = S.recibos.find(x => x.code === S.modal); if (!r) return '';
  const u = usr(r.uid), c = cond(r.cid), pg = paid(r), pen = Math.max(0, r.total - pg), md = c.medios || [];
  return `<div class="fixed inset-0 bg-black/60 z-40 flex items-center p-3"><div class="bg-white rounded-2xl w-full overflow-hidden" style="max-height:92vh;overflow-y:auto;color:#1f2937;max-width:520px;margin:0 auto">
    <div style="background:var(--c);color:var(--on);padding:16px;display:flex;gap:12px;align-items:center">${c.logo ? `<img src="${c.logo}" style="width:56px;height:56px;object-fit:contain;background:#fff;border-radius:12px;padding:4px">` : ''}<div><div class="text-xs opacity-80">RECIBO DE CONDOMINIO</div><div class="text-lg font-bold">${esc(c.nombre)}</div><div class="text-xs opacity-80">N.º ${r.code}</div></div></div>
    <div class="p-4 text-sm">${datosLinea(c)}
      <div class="grid grid-cols-2 gap-2 mb-3">${[[c.tipo === 'Conjunto' ? 'Casa' : 'Apartamento', u.apto], ['Propietario', u.nombre], ['Período', r.mes], ...(r.emi ? [['Emitido', r.emi]] : []), ['Vence', r.venc]].map(([a, b]) => `<div><div class="text-xs text-gray-500">${a}</div><div class="font-semibold">${esc(b)}</div></div>`).join('')}</div>
      <div class="text-xs text-gray-500 mb-1">Detalle</div>
      ${lineas(r).map(([a, b]) => `<div class="flex justify-between py-1 border-b"><span>${esc(a)}</span><span>${$$(b, c.moneda)}</span></div>`).join('')}
      <div class="flex justify-between items-center mt-3 p-3 rounded-xl" style="background:#f3f4f6"><span class="font-bold">TOTAL</span><span class="text-xl font-bold">${$$(r.total, c.moneda)}</span></div>
      <div class="grid grid-cols-3 gap-2 mt-2">${kpi('Total', r.total, c)}${kpi('Pagado', pg, c)}${kpi('Pendiente', pen, c)}</div>
      <div class="mt-2">${badge(stat(r))}</div>
      ${md.length && pen > 0 ? `<div class="mt-3"><div class="text-xs text-gray-500 mb-1">Datos para pagar</div>${md.map(medioHtml).join('')}</div>` : ''}
      ${c.pie || c.junta ? `<div class="text-xs text-gray-500 mt-3">${esc(c.pie || '')}${c.junta ? ' · Administración: ' + esc(c.junta) : ''}</div>` : ''}<div class="flex gap-2 mt-4 flex-wrap">${btn('bajarRecibo', ic('download', 16) + ' Descargar', r.code)}${btn('print', 'Imprimir', '', 'bg-gray-700')}${btn('close', 'Cerrar', '', 'bg-gray-700')}</div>
    </div></div></div>`;
}
const drawer = (tabs, c) => !menu ? '' : `<div class="fixed inset-0 z-40 flex" style="max-width:var(--w,448px);margin:auto"><div class="flex flex-col" style="width:290px;max-width:84%;background:#fff;color:#1f2937;box-shadow:4px 0 24px rgba(0,0,0,.25);overflow-y:auto">
  <div style="background:var(--c);color:var(--on);padding:18px 16px;padding-top:max(18px,env(safe-area-inset-top))"><div class="logo" style="margin-bottom:10px">${c && c.logo ? `<img src="${c.logo}" style="width:100%;height:100%;object-fit:contain;border-radius:10px;background:#fff;padding:2px">` : ic('building', 22)}</div><div class="font-semibold">${c ? esc(c.nombre) : 'CondoControl'}</div><div class="text-xs opacity-80">${esc(U.nombre)} · ${ROLES[U.rol]}</div></div>
  <div class="flex-1 py-2">${tabs.map(t => `<button data-a="tab" data-x="${t[0]}" class="dr ${t[0] === tab ? 'on' : ''}">${ic(t[2], 20)}<span>${t[1]}</span>${bdg(t[0])}</button>`).join('')}</div>
  <div class="p-3 border-t">${btn('logout', ic('logout', 16) + ' Cerrar sesión', '', 'bg-gray-700')}</div></div><div class="flex-1" data-a="menuOff" style="background:rgba(0,0,0,.45)"></div></div>`;
const portalAdm = c => { const ef = estEf(c), d = diasPara(c), n = apts(c.id).length, f = (a, b) => `<div class="flex justify-between items-center py-2 border-t text-sm"><span class="text-gray-500">${a}</span><span class="text-right font-semibold">${b}</span></div>`;
  return `<div class="hdr flex justify-between items-center"><div class="flex items-center gap-3"><div class="logo">${c.logo ? `<img src="${c.logo}" style="width:100%;height:100%;object-fit:contain;border-radius:10px;background:#fff;padding:2px">` : ic('building', 22)}</div><div><div class="font-semibold leading-tight">CondoControl</div><div class="text-xs opacity-80">Acceso de administradores</div></div></div>${btn('logout', ic('logout', 18), '', 'bg-black/25')}</div>
  <main class="p-3 cx">${card(`<div class="flex items-center gap-3"><div class="logo" style="background:var(--c);color:var(--on);width:52px;height:52px;font-size:22px;font-weight:700">${esc((U.nombre || '?').trim()[0].toUpperCase())}</div><div><div class="ttl" style="margin:0">${esc(U.nombre)}</div><div class="text-xs text-gray-500">Administrador · usuario ${esc(U.user)}${U.tel ? ' · ' + esc(U.tel) : ''}</div></div></div>`)}
  ${card(h2(esc(c.nombre)) + `<div class="text-xs text-gray-500 mb-1">${c.tipo === 'Conjunto' ? 'Urbanización / conjunto de casas' : 'Edificio / condominio'}${c.dir ? ' · ' + esc(c.dir) : ''}</div>`
    + f('Estado', badge(ef)) + f('Plan', esc(c.plan) + (c.prueba ? ' · prueba gratis' : '')) + f(c.tipo === 'Conjunto' ? 'Casas registradas' : 'Apartamentos registrados', `${n} de ${c.limite}`) + f(c.prueba ? 'La prueba termina el' : 'Vence el', `${c.venc} <span class="text-xs ${d < 0 ? 'text-red-600' : 'text-gray-500'}">(${d >= 0 ? 'en ' + d + ' día(s)' : 'hace ' + (-d) + ' día(s)'})</span>`) + f('Moneda', esc(c.moneda)))}
  ${ef === 'Suspendido' ? card('<div class="ttl text-red-700">Suscripción vencida</div><div class="text-sm">Comunícate con CondoControl para renovar y recuperar el acceso a tu administración.</div>') : ef === 'Gracia' ? card(`<div class="ttl text-red-700">Tu suscripción venció</div><div class="text-sm">Renuévala antes del ${addDias(c.venc, gr(c))} para no perder el acceso.</div>`) : c.prueba ? card(`<div class="ttl">Estás en tu prueba gratis</div><div class="text-sm">Te quedan ${Math.max(d, 0)} día(s) para probar todas las funciones.</div>`) : ''}
  <div class="mt-2">${btn('irAdmin', 'Ir a mi administración', '', 'btn-main')}</div></main>`; };
function render() {
  theme(); normaliza();
  const app = $('#app');
  if (!U) { app.innerHTML = loginView(); const q = new URLSearchParams(typeof location !== 'undefined' ? location.search || '' : '').get('u'); if (q && $('#l_u')) $('#l_u').value = q; return; }
  const c = U.cid ? cond(U.cid) : null;
  if (MODE === 'portal' && U.rol === 'adm' && c) { app.innerHTML = portalAdm(c); return; }
  if (c && !SU && estEf(c) === 'Suspendido') { app.innerHTML = `<div class="p-6 text-center mt-20"><div class="inline-flex w-16 h-16 rounded-2xl bg-red-100 text-red-600 items-center justify-center">${ic('lock', 32)}</div><h2 class="font-bold text-xl mt-3">Suscripción vencida</h2><p class="text-sm text-gray-600 my-3">El acceso a ${esc(c.nombre)} está suspendido. ${U.rol === 'adm' ? 'Comunícate con CondoControl para renovar la suscripción.' : 'Contacta al administrador del edificio.'}</p>${btn('logout', 'Salir')}</div>`; return; }
  const tabs = TABS[U.rol].filter(t => (t[0] !== 'port' || U.rol === 'inq' || U.cargo === 'Vigilante') && (t[0] !== 'ia' || IA_ON)); if (!tabs.some(t => t[0] === tab)) tab = tabs[0][0];
  const an = animar; animar = false;
  const nv0 = document.querySelector('.nav'), sl0 = nv0 && nv0.scrollLeft || 0;
  app.innerHTML = `${bannerSU(c)}<div class="hdr flex justify-between items-center"><div class="flex items-center gap-3">${btn('menu', ic('menu', 22), '', 'bg-black/25 ham')}<div class="logo">${c && c.logo ? `<img src="${c.logo}" style="width:100%;height:100%;object-fit:contain;border-radius:10px;background:#fff;padding:2px">` : ic('building', 22)}</div><div><div class="font-semibold leading-tight">${c ? esc(c.nombre) : 'CondoControl'}</div><div class="text-xs opacity-80">${esc(U.nombre)} · ${ROLES[U.rol]}</div></div></div>${btn('logout', ic('logout', 18), '', 'bg-black/25')}</div>
  <main class="p-3 pb-28${an ? ' anim' : ''}">${aviso(c)}${V[U.rol][tab]()}</main>
  <nav class="nav">${tabs.map(t => `<button data-a="tab" data-x="${t[0]}" class="nb ${t[0] === tab ? 'on' : ''}">${ic(t[2], 22)}<em>${t[1]}</em>${bdg(t[0])}</button>`).join('')}</nav>${drawer(tabs, c)}${S.modal ? modal() : ''}${accModal()}${iaFab()}${iaPanel()}`;
  const nv = document.querySelector('.nav'); if (nv && nv.style !== undefined) { nv.scrollLeft = sl0; const on = nv.querySelector && nv.querySelector('.on'); if (on && (on.offsetLeft < nv.scrollLeft || on.offsetLeft + on.offsetWidth > nv.scrollLeft + nv.clientWidth)) nv.scrollLeft = on.offsetLeft - (nv.clientWidth - on.offsetWidth) / 2; }
}
const done = () => { save(); render(); };

const A = {
  async setupMaster() { const n = v('s_n'), u = v('s_u'), p = v('s_p'); if (!n || !u) return flash('Completa tu nombre y usuario'); if (p.length < 6) return flash('La clave debe tener al menos 6 caracteres'); if (p !== v('s_p2')) return flash('Las claves no coinciden');
    if (ONLINE) await cloudReady;
    S.users.push({ id: uid(), rol: 'super', user: u, pass: p, nombre: n }); await save(); falta = false; render(); flash('Cuenta creada. Ya puedes iniciar sesión.'); },
  async login(c) { const nm = c && c.u ? c.u : v('l_u'), pw = c && c.p ? c.p : v('l_p'); if (!nm || !pw) return flash('Escribe usuario y clave');
    if (ONLINE) await cloudReady;
    if (ONLINE && cloudErr) return flash('Sin conexión con la base de datos. Toca Reintentar.');
    let u = ONLINE ? (await findUser(nm).catch(() => null))?.find(x => x.pass === pw) : S.users.find(x => x.user === nm && x.pass === pw);
    if (!u) return flash('Usuario o clave incorrectos'); if (!PERM[MODE].includes(u.rol)) return flash(WRONG[MODE]);
    if (MODE === 'portal' && (u.rol === 'inq' || u.rol === 'trab')) { try { sessionStorage.setItem('cc_login', JSON.stringify({ u: nm, p: pw })); } catch (e) {} location.href = (baseWeb() || '../') + (u.rol === 'inq' ? 'vecinos/' : 'admin/'); return; }
    if (ONLINE) { await startSync(S, u.rol === 'super' ? null : u.cid, onRemote); u = S.users.find(x => x.id === u.id) || u; }
    U = u; tab = ''; visto = null; menu = false; entrar(); permisoNotif(); armar();
    try { const k = $('#l_k'); if (!k || k.checked !== false) localStorage.setItem('cc_sesion_' + MODE, JSON.stringify({ u: nm, p: pw, t: Date.now() })); } catch (e) {}
    try { const tb = sessionStorage.getItem('cc_tab'); if (tb && tabsDe().some(t => t[0] === tb)) { tab = tb; render(); } } catch (e) {} },
  demo(x) { $('#l_u').value = x; $('#l_p').value = '1234'; A.login(); },
  logout() { try { localStorage.removeItem('cc_sesion_' + MODE); sessionStorage.removeItem('cc_tab'); } catch (e) {} if (ONLINE) return location.reload(); U = null; S.modal = null; menu = false; render(); },
  reset() { S = seed(); save(); flash('Datos restablecidos'); },
  tab(x) { animar = true; try { sessionStorage.setItem('cc_tab', x); } catch (e) {} tab = x; menu = false; if (window.scrollTo) scrollTo(0, 0); if (U && U.rol !== 'adm') { let ch = false; S.notifs.forEach(n => { if (n.uid === U.id && !n.leida) { n.leida = true; ch = true; } }); if (ch) save(); } render(); },
  newCondo() { const p = v('c_p'), pr = v('c_i') === 'prueba'; if (!v('c_n')) return flash('Escribe el nombre'); if (!pr && !v('c_v')) return flash('Indica la fecha de vencimiento');
    S.condos.push({ id: uid(), nombre: v('c_n'), dir: v('c_d'), tipo: v('c_t'), moneda: v('c_m') || 'USD', plan: p, limite: +v('c_u') || PLANES[p].limite, ciclo: v('c_k') || 'Mensual', precio: +v('c_r') || precioDef(p, v('c_k') || 'Mensual'), cmon: 'USD', gracia: 7, venc: pr ? addDias(day(0), 30) : v('c_v'), prueba: pr, estado: 'Activo', wa: '' }); done(); flash(pr ? 'Propiedad creada con 30 días de prueba' : 'Propiedad creada'); },
  newAdmin() { if (!v('n_u') || !v('n_p')) return flash('Completa usuario y clave'); const nid = uid(); acc = nid; S.users.push({ id: nid, rol: 'adm', cid: v('n_c'), user: v('n_u'), pass: v('n_p'), nombre: v('n_n') || v('n_u'), tel: v('n_t') }); done(); },
  addApt() { const c = cond(U.cid);
    if (apts(c.id).length >= c.limite) return flash(`Límite del plan ${c.plan}: ${c.limite} unidades`);
    if (!v('a_u') || !v('a_p') || !v('a_n') || !v('a_a')) return flash('Completa usuario, clave, nombre y apto');
    const nid = uid(); acc = nid; S.users.push({ id: nid, rol: 'inq', cid: c.id, user: v('a_u'), pass: v('a_p'), nombre: v('a_n'), apto: v('a_a'), tel: v('a_t'), mail: v('a_m'), pisos: +v('a_pi'), cocheras: +v('a_co'), extras: [] }); done(); },
  addExtra(id) { const m = +v('x_m' + id); if (!v('x_d' + id) || !m) return flash('Describe el cargo y el monto'); usr(id).extras.push({ d: v('x_d' + id), m }); done(); },
  addWorker() { if (!v('w_u') || !v('w_p') || !v('w_n')) return flash('Completa usuario, clave y nombre');
    const nid = uid(); acc = nid; S.users.push({ id: nid, rol: 'trab', cid: U.cid, user: v('w_u'), pass: v('w_p'), nombre: v('w_n'), cargo: v('w_c'), horario: v('w_h'), modo: v('w_m') || 'hora', monto: +v('w_t') || 0, tarifa: +v('w_t') || 0, activo: false, inicio: '' }); done(); },
  addGasto() { const m = +v('g_m'); if (!v('g_d') || !m) return flash('Descripción y monto obligatorios'); S.gastos.push({ id: uid(), cid: U.cid, cat: v('g_k') || 'Otros', tipo: v('g_t'), desc: v('g_d'), ref: v('g_r'), pag: v('g_p') === '1', m }); done(); },
  delG(id) { S.gastos = S.gastos.filter(g => g.id !== id); done(); },
  gastoTrab() { const mk = S.mes || mkey(Date.now()), t = sm(trabs(U.cid), w => resumen(w, mk).pago); if (!(t > 0)) return flash('No hay pagos de personal en ese mes');
    S.gastos.push({ id: uid(), cid: U.cid, cat: 'Trabajadores', tipo: 'g', desc: 'Pago de personal ' + mesLabel(mk), ref: '', m: +t.toFixed(2) }); done(); },
  async cierre() { const cid = U.cid;
    if (!S.gastos.some(g => g.cid === cid && !g.cerrado)) return flash('No hay gastos abiertos');
    const mes = new Date().toLocaleDateString('es', { month: 'long', year: 'numeric' }), ids = [];
    for (const x of calc(cid)) {
      const r = { id: uid(), cid, uid: x.u.id, mes, mk: mkey(Date.now()), emi: day(0), gen: x.gen, coc: x.coc, igu: x.igu, ext: x.ext, det: x.det, total: x.total, venc: day(10), code: 'CC-' + Math.random().toString(36).slice(2, 8).toUpperCase() };
      r.env = { app: true, mail: 'pendiente' }; S.recibos.push(r); ids.push(r.id); x.u.extras = []; r.env.mail = await sendEmail(x.u, r); S.notifs.push({ id: uid(), cid, uid: x.u.id, texto: `Ya está disponible tu recibo de ${mes}: ${$$(r.total, cond(cid).moneda)}`, fecha: new Date().toLocaleString('es'), leida: false });
    }
    S.gastos.filter(g => g.cid === cid).forEach(g => { if (!g.cerrado) { g.mes = mes; g.mk = mkey(Date.now()); } g.cerrado = true; }); S.cierre[cid] = ids; done(); flash('Recibos publicados y enviados'); },
  pay(x) { const [id, op] = x.split('|'), p = S.pagos.find(q => q.id === id); p.estado = op === 'ok' ? 'Aprobado' : 'Rechazado'; done(); },
  aviso() { if (!v('av')) return; S.avisos.push({ id: uid(), cid: U.cid, texto: v('av') }); done(); },
  saveWa() { cond(U.cid).wa = v('wa'); done(); },
  msg() { if (!v('b_x')) return; S.msgs.push({ id: uid(), cid: U.cid, uid: U.id, nombre: `${U.nombre} (${U.apto})`, tipo: v('b_t'), texto: v('b_x'), para: v('b_p') || 'adm', ts: Date.now(), resp: '' }); done(); },
  reply(id) { S.msgs.find(m => m.id === id).resp = v('rp' + id); done(); },
  report() { const m = +v('p_m'); if (!m || !v('p_f')) return flash('Monto y referencia obligatorios');
    const f = $('#p_i').files[0], push = foto => { S.notifs.push({ id: uid(), cid: U.cid, texto: `${UL()} ${U.apto} · ${U.nombre} reportó un pago de ${$$(m, cond(U.cid).moneda)} (ref ${v('p_f')})`, fecha: new Date().toLocaleString('es'), leida: false }); S.pagos.push({ id: uid(), cid: U.cid, rid: v('p_r'), uid: U.id, m, ref: v('p_f'), foto, estado: 'Pendiente' }); done(); flash('Comprobante enviado'); };
    if (!f) return push(''); const fr = new FileReader();
    fr.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 1000 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = im.width * k; cv.height = im.height * k; cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); push(cv.toDataURL('image/jpeg', .7)); }; im.src = fr.result; };
    fr.readAsDataURL(f); },
  bajarFoto(id) { const p = S.pagos.find(q => q.id === id), u = usr(p.uid), ext = p.foto.slice(5, p.foto.indexOf(';')).split('/')[1] || 'jpg'; bajar(`comprobante-apto${u.apto}-${p.ref.replace(/[^\w-]/g, '')}.${ext}`, p.foto); },
  async bajarRecibo(code) { const r = S.recibos.find(x => x.code === code); bajar(`recibo-${r.code}.png`, await reciboImg(r)); },
  col(x) { U.color = x; done(); }, bgc(x) { U.bg = x; done(); }, colReset() { delete U.color; delete U.bg; done(); },
  novAdd() { const d = v('nv_d'); if (!d) return flash('Escribe la descripción');
    const n = { id: uid(), cid: U.cid, uid: U.rol === 'inq' ? U.id : (v('nv_u') || null), tipo: v('nv_t'), desc: d, fecha: v('nv_f') || day(0), estado: 'Activa', por: U.id, ts: Date.now() }; S.nov.push(n);
    if (U.rol !== 'adm') S.notifs.push({ id: uid(), cid: U.cid, texto: `${n.tipo}${n.uid ? ' · ' + UL() + ' ' + usr(n.uid).apto : ''}: ${d.slice(0, 70)}`, fecha: new Date().toLocaleString('es'), leida: false }); done(); flash('Novedad publicada'); },
  ptAdd() { if (!v('pt_u')) return flash('Elige la casa o apartamento'); S.port.push({ id: uid(), cid: U.cid, uid: v('pt_u'), tipo: v('pt_t'), nombre: v('pt_n'), obs: v('pt_o'), estado: 'Pendiente', ts: Date.now(), por: U.id }); done(); flash('Aviso enviado al vecino'); },
  ptResp(x) { const [id, op] = x.split('|'), r = S.port.find(q => q.id === id); r.estado = op === 'ok' ? 'Autorizada' : 'Rechazada'; r.visto = r.visto || Date.now(); done(); },
  ptVisto(id) { S.port.find(q => q.id === id).visto = Date.now(); done(); },
  ptFin(id) { S.port.find(q => q.id === id).estado = 'Completado'; done(); },
  gPag(id) { const g = S.gastos.find(x => x.id === id); g.pag = true; g.fpag = day(0); done(); },
  cjAdd() { const m = +v('cj_m'); if (!v('cj_d') || !m) return flash('Descripción y monto obligatorios'); S.caja.push({ id: uid(), cid: U.cid, tipo: v('cj_t'), desc: v('cj_d'), m, fecha: day(0), ts: Date.now() }); done(); },
  cjDel(id) { if (confirm('¿Eliminar este movimiento?')) { S.caja = S.caja.filter(x => x.id !== id); done(); } },
  novFin(id) { S.nov.find(n => n.id === id).estado = 'Finalizada'; done(); },
  novDel(id) { if (confirm('¿Eliminar esta novedad?')) { S.nov = S.nov.filter(n => n.id !== id); done(); } },
  horario(id) { usr(id).horario = v('hz' + id); done(); },
  editT(id) { edT = id; render(); }, cancelT() { edT = null; render(); },
  saveT(id) { const t = S.turnos.find(x => x.id === id); if (!v('ei' + id) || !v('ef' + id)) return flash('Indica entrada y salida');
    t.ini = hm(t.ini, v('ei' + id)); t.fin = hm(t.ini, v('ef' + id), t.ini); t.edit = true; edT = null; done(); },
  cerrarT(id) { const t = S.turnos.find(x => x.id === id); if (!v('cf' + id)) return flash('Indica la hora de salida'); t.fin = hm(t.ini, v('cf' + id), t.ini); t.edit = true; done(); },
  delT(id) { if (confirm('¿Eliminar este turno?')) { S.turnos = S.turnos.filter(t => t.id !== id); done(); } },
  addTurno() { if (!v('tw_w') || !v('tw_f') || !v('tw_i') || !v('tw_o')) return flash('Completa trabajador, fecha, entrada y salida');
    const ini = new Date(v('tw_f') + 'T' + v('tw_i')).getTime(); S.turnos.push({ id: uid(), cid: U.cid, wid: v('tw_w'), ini, fin: hm(ini, v('tw_o'), ini), man: true }); done(); },
  saveCfg() { const c = cond(U.cid), cf = CF(c), n = (id, d) => v(id) === '' ? d : +v(id);
    const nc = { jornada: n('cf_j', cf.jornada), extraPct: n('cf_e', cf.extraPct), feriadoPct: n('cf_f', cf.feriadoPct), maxTurno: n('cf_m', cf.maxTurno), diasMes: n('cf_d', cf.diasMes), diasSemana: n('cf_s', cf.diasSemana) };
    if (Object.values(nc).some(x => isNaN(x) || x < 0) || !nc.jornada || !nc.maxTurno || !nc.diasMes || !nc.diasSemana) return flash('Revisa los valores'); c.cfg = nc; done(); flash('Reglas guardadas'); },
  paga(id) { const w = usr(id); w.modo = v('pm' + id) || 'hora'; const m = v('pv' + id); if (m !== '') w.monto = +m || 0; if (w.modo === 'hora') w.tarifa = monto(w); done(); },
  nomPag(wid) { const w = usr(wid), mk = S.mes || mkey(Date.now()), r = resumen(w, mk); S.nomina.push({ id: uid(), cid: U.cid, wid, mes: mk, monto: +r.pago.toFixed(2), fecha: day(0) }); done(); },
  nomDel(id) { S.nomina = S.nomina.filter(n => n.id !== id); done(); },
  saveDatos() { const c = cond(U.cid); c.nombre = v('dt_n') || c.nombre; c.dir = v('dt_d'); c.idf = v('dt_i'); c.tel = v('dt_t'); c.mail = v('dt_m'); c.junta = v('dt_j'); c.pie = v('dt_p'); c.reglamento = v('dt_r'); done(); flash('Datos guardados'); },
  delLogo() { delete cond(U.cid).logo; done(); },
  saveMon() { cond(U.cid).moneda = v('mon') || 'USD'; done(); flash('Moneda actualizada'); },
  addMedio() { const c = cond(U.cid); if (!v('md_n') || !v('md_d')) return flash('Indica el banco o billetera y el número'); c.medios = [...(c.medios || []), { id: uid(), tipo: v('md_t'), nombre: v('md_n'), dato: v('md_d'), titular: v('md_h'), extra: v('md_e') }]; done(); },
  delMedio(id) { const c = cond(U.cid); c.medios = (c.medios || []).filter(m => m.id !== id); done(); },
  copiar(x) { try { navigator.clipboard.writeText(x); flash('Copiado'); } catch (e) { flash(x); } },
  tarifa(id) { usr(id).tarifa = +v('tf' + id) || 0; done(); },
  async recPago(id) { const w = usr(id), mk = S.mes || mkey(Date.now()); bajar(`pago-${w.user}-${mk}.png`, await pagoImg(w, mk)); },
  addReg() { const t = v('r_t'), h = +v('r_h') || 0, m = +v('r_m') || 0, f = v('r_f');
    if (!v('r_w') || !f) return flash('Elige trabajador y fecha');
    if (['Feriado trabajado', 'Horas extra'].includes(t) && !h) return flash('Indica las horas');
    if (['Bono', 'Descuento'].includes(t) && !m) return flash('Indica el monto');
    S.regs.push({ id: uid(), cid: U.cid, wid: v('r_w'), tipo: t, fecha: f, horas: h, monto: m, nota: v('r_n') }); done(); },
  delReg(id) { S.regs = S.regs.filter(g => g.id !== id); done(); },
  addArea() { if (!v('ar_n')) return flash('Escribe el nombre del área'); S.areas.push({ id: uid(), cid: U.cid, nombre: v('ar_n'), desc: v('ar_d'), precio: v('ar_g') === '1' ? 0 : +v('ar_p') || 0 }); done(); },
  editArea(id) { edA = id; render(); }, cancelArea() { edA = null; render(); },
  saveArea(id) { const a = S.areas.find(x => x.id === id); a.nombre = v('ea_n') || a.nombre; a.desc = v('ea_d'); a.precio = v('ea_g') === '1' ? 0 : +v('ea_p') || 0; edA = null; done(); },
  delArea(id) { if (confirm('¿Eliminar esta área y sus reservas?')) { S.areas = S.areas.filter(a => a.id !== id); S.reservas = S.reservas.filter(r => r.aid !== id); done(); } },
  resv(x) { const [id, op] = x.split('|'), r = S.reservas.find(q => q.id === id), a = S.areas.find(q => q.id === r.aid);
    r.estado = op === 'ok' ? 'Aprobada' : 'Rechazada';
    if (op === 'ok' && a.precio && !r.cargado) { usr(r.uid).extras.push({ d: `Reserva ${a.nombre} ${r.fecha}`, m: a.precio }); r.cargado = true; } done(); },
  reservar() { const a = S.areas.find(x => x.id === v('rs_a')), f = v('rs_f'), d = v('rs_d'), h = v('rs_h');
    if (!a) return flash('No hay áreas disponibles'); if (!f || !d || !h || h <= d) return flash('Revisa fecha y horario'); if (f < day(0)) return flash('La fecha ya pasó');
    if (S.reservas.some(r => r.aid === a.id && r.fecha === f && r.estado !== 'Rechazada' && d < r.hasta && h > r.desde)) return flash('Ese horario ya está ocupado');
    S.reservas.push({ id: uid(), cid: U.cid, aid: a.id, uid: U.id, fecha: f, desde: d, hasta: h, estado: 'Pendiente' });
    S.notifs.push({ id: uid(), cid: U.cid, texto: `${UL()} ${U.apto} · ${U.nombre} solicitó ${a.nombre} el ${f} de ${d} a ${h}`, fecha: new Date().toLocaleString('es'), leida: false }); done(); flash('Reserva enviada'); },
  async exportar() { const c = cond(U.cid), mk = S.mes || mkey(Date.now()), a = apts(c.id), L = UL(c);
    const rows = a.map(u => { const rs = S.recibos.filter(r => r.uid === u.id), fac = sm(rs, r => r.total), pag = sm(rs, paid);
      return { [L]: u.apto, Nombre: u.nombre, WhatsApp: u.tel, Correo: u.mail, Niveles: u.pisos, Cocheras: u.cocheras, Facturado: +fac.toFixed(2), Pagado: pag, Saldo: +(fac - pag).toFixed(2), Estado: fac - pag <= .005 ? 'Al día' : rs.some(r => stat(r) === 'Mora') ? 'Atrasado' : 'Pendiente' }; });
    const pagos = S.pagos.filter(p => p.cid === c.id).map(p => { const r = S.recibos.find(x => x.id === p.rid), u = usr(p.uid); return { [L]: u.apto, Nombre: u.nombre, Recibo: r.mes, Monto: p.m, Referencia: p.ref, Estado: p.estado }; });
    const recibos = S.recibos.filter(r => r.cid === c.id).map(r => { const u = usr(r.uid); return { [L]: u.apto, Nombre: u.nombre, Mes: r.mes, Dimensión: +r.gen.toFixed(2), Cochera: +r.coc.toFixed(2), Extras: r.ext, Total: +r.total.toFixed(2), Pagado: paid(r), Estado: stat(r), Vence: r.venc, Código: r.code }; });
    const pers = trabs(c.id).map(w => { const r = resumen(w, mk); return { Nombre: w.nombre, Cargo: w.cargo, Mes: mk, Días: r.dias, 'Horas normales': +r.hn.toFixed(1), 'Horas extra': +r.he.toFixed(1), 'Horas feriado': r.hf, 'Turnos sin cerrar': r.pend, Libres: r.libres, Tarifa: w.tarifa || 0, 'A pagar': +r.pago.toFixed(2) }; });
    const res = S.reservas.filter(r => r.cid === c.id).map(r => { const u = usr(r.uid), ar = S.areas.find(x => x.id === r.aid); return { Área: ar?.nombre, [L]: u.apto, Nombre: u.nombre, Fecha: r.fecha, Desde: r.desde, Hasta: r.hasta, Estado: r.estado }; });
    const tur = S.turnos.filter(t => t.cid === c.id && mkey(t.ini) === mk).sort((a, b) => a.ini - b.ini).map(t => ({ Trabajador: usr(t.wid).nombre, Fecha: new Date(t.ini).toLocaleDateString('es'), Entrada: hh(t.ini), Salida: t.fin ? hh(t.fin) : '', Horas: +hrs(t).toFixed(2), Estado: estT(t) }));
    const nomX = S.nomina.filter(n => n.cid === c.id).map(n => ({ Trabajador: usr(n.wid)?.nombre, Mes: n.mes, Monto: n.monto, 'Fecha de pago': n.fecha }));
    const his = meses12().map(m => { const f = filaMes(c.id, m); return { Mes: m, Recibos: f.n, Facturado: +f.fac.toFixed(2), Cobrado: +f.cob.toFixed(2), Pendiente: +f.pen.toFixed(2), Gastos: +f.gas.toFixed(2) }; });
    const hojas = [['Unidades', rows], ['Pagos', pagos], ['Recibos', recibos], ['Personal', pers], ['Hoja de trabajo', tur], ['Nómina', nomX], ['Historial año', his], ['Reservas', res]], nom = 'CondoControl-' + c.nombre.replace(/\W+/g, '_');
    if (window.XLSX) {
      const wb = XLSX.utils.book_new(); hojas.forEach(([n, d]) => XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(d.length ? d : [{ Aviso: 'Sin datos' }]), n));
      return bajar(nom + '.xlsx', 'data:application/octet-stream;base64,' + XLSX.write(wb, { type: 'base64', bookType: 'xlsx' }));
    }
    const csv = '\ufeff' + [Object.keys(rows[0] || {}).join(';'), ...rows.map(o => Object.values(o).join(';'))].join('\n');
    bajar(nom + '.csv', 'data:text/csv;base64,' + btoa(unescape(encodeURIComponent(csv)))); },
  payC(id) { edP = id; edC = null; tab = 'ed'; render(); }, editC(id) { edC = id; edP = null; render(); }, cancelC() { edC = null; edP = null; render(); },
  payOk(id) { const c = cond(id), m = +v('pg_m'); if (!m) return flash('Indica el monto'); const ini = c.venc > day(0) ? c.venc : day(0), hasta = addMes(ini, mesesC(c));
    S.subs.push({ id: uid(), cid: id, monto: m, mon: monedaC(c), ciclo: c.ciclo || 'Mensual', desde: ini, hasta, metodo: v('pg_t'), nota: v('pg_n'), fecha: day(0) }); c.venc = hasta; c.estado = 'Activo'; c.prueba = false; edP = null; done(); flash('Pago registrado'); },
  saveC(id) { const c = cond(id), p = v('ec_p') || c.plan; c.nombre = v('ec_n') || c.nombre; c.dir = v('ec_d'); c.tipo = v('ec_t') || c.tipo; c.plan = p; c.ciclo = v('ec_k') || 'Mensual'; c.precio = +v('ec_r') || 0; c.limite = +v('ec_l') || PLANES[p].limite; c.venc = v('ec_v') || c.venc; c.gracia = v('ec_g') === '' ? 7 : +v('ec_g'); c.cmon = v('ec_m') || 'USD'; edC = null; done(); },
  toggleC(id) { const c = cond(id); c.estado = c.estado === 'Suspendido' ? 'Activo' : 'Suspendido'; done(); },
  prorC(id) { const c = cond(id); c.venc = addDias(day(0), 7); if (c.estado === 'Suspendido') c.estado = 'Activo'; done(); flash('Prórroga de 7 días'); },
  delC(id) { const c = cond(id); if (!confirm('¿Eliminar ' + c.nombre + ' y TODOS sus datos (vecinos, recibos, pagos, personal)? No se puede deshacer.')) return; if (!confirm('Última confirmación: se borrará ' + c.nombre + ' para siempre.')) return;
    COLS.forEach(k => { if (k !== 'condos') S[k] = (S[k] || []).filter(x => x.cid !== id); }); delete S.cierre[id]; S.condos = S.condos.filter(x => x.id !== id); done(); },
  subDel(id) { if (confirm('¿Eliminar este cobro del historial? La fecha de vencimiento no cambia.')) { S.subs = S.subs.filter(x => x.id !== id); done(); } },
  verComo(id) { const a = S.users.find(u => u.rol === 'adm' && u.cid === id); if (!a) return flash('Esta propiedad aún no tiene administrador'); SU = U; U = a; tab = ''; render(); },
  volverMaster() { U = SU; SU = null; tab = ''; render(); },
  tkAdd() { const d = v('tk_d'); if (!d) return flash('Describe el problema'); const f = $('#tk_f') && $('#tk_f').files && $('#tk_f').files[0];
    const crear = foto => { const n = S.tickets.filter(t => t.cid === U.cid).length + 1, unit = U.rol === 'inq' ? (v('tk_u') === 'comun' ? null : U.id) : (v('tk_u') || null);
      const t = { id: uid(), cid: U.cid, n, uid: unit, por: U.id, cat: v('tk_c'), prio: v('tk_p'), desc: d, foto: foto || '', estado: 'Abierto', asig: '', ts: Date.now(), hist: [{ ts: Date.now(), txt: 'Ticket creado por ' + U.nombre }] };
      S.tickets.push(t); if (U.rol !== 'adm') S.notifs.push({ id: uid(), cid: U.cid, texto: `Ticket ${tkn(t)} (${t.cat}, prioridad ${t.prio}): ${d.slice(0, 60)}`, fecha: new Date().toLocaleString('es'), leida: false }); done(); flash('Ticket creado'); };
    if (f) comprime(f, 900, crear); else crear(''); },
  tkSave(id) { const t = S.tickets.find(x => x.id === id), e = v('ts_e' + id) || t.estado, a = v('ts_a' + id), nota = v('ts_n' + id), cambio = e !== t.estado || a !== t.asig;
    t.estado = e; t.asig = a; t.hist.push({ ts: Date.now(), txt: `${e}${a ? ' · ' + asigNom(t) : ''}${nota ? ' · ' + nota : ''}` });
    if (cambio && t.por !== U.id) S.notifs.push({ id: uid(), cid: t.cid, uid: t.por, texto: `Tu ticket ${tkn(t)} ahora está: ${e}`, fecha: new Date().toLocaleString('es'), leida: false }); done(); },
  tkEst(x) { const [id, e] = x.split('|'), t = S.tickets.find(q => q.id === id); t.estado = e; t.hist.push({ ts: Date.now(), txt: `${e} (${U.nombre})` });
    if (U.rol !== 'adm') S.notifs.push({ id: uid(), cid: t.cid, texto: `Ticket ${tkn(t)}: ${e} (${U.nombre})`, fecha: new Date().toLocaleString('es'), leida: false }); done(); },
  tkDel(id) { if (confirm('¿Eliminar este ticket?')) { S.tickets = S.tickets.filter(t => t.id !== id); done(); } },
  pvAdd() { if (!v('pv_n') || !v('pv_t')) return flash('Indica el nombre y el teléfono'); S.prov.push({ id: uid(), cid: U.cid, nombre: v('pv_n'), oficio: v('pv_o') || 'Otro', tel: v('pv_t'), nota: v('pv_x') }); done(); },
  pvDel(id) { if (confirm('¿Quitar este proveedor del directorio?')) { S.prov = S.prov.filter(p => p.id !== id); done(); } },
  votoAdd() { const t = v('vt_t'); if (!t) return flash('Escribe el título'); const op = v('vt_o') === 'sino' ? ['A favor', 'En contra', 'Me abstengo'] : v('vt_x').split(',').map(x => x.trim()).filter(Boolean); if (op.length < 2) return flash('Indica al menos 2 opciones separadas por coma');
    S.votaciones.push({ id: uid(), cid: U.cid, titulo: t, desc: v('vt_d'), opciones: op, cierre: v('vt_c'), pond: v('vt_p') || 'unidad', estado: 'Abierta', por: U.id, ts: Date.now() }); done(); flash('Votación creada'); },
  votar(x) { const [pid, i] = x.split('|'), p = S.votaciones.find(q => q.id === pid); if (!p || estV(p) !== 'Abierta') return flash('La votación ya cerró'); const prev = S.sufragios.find(s => s.pid === pid && s.uid === U.id);
    if (prev) { prev.op = +i; prev.ts = Date.now(); } else S.sufragios.push({ id: pid + '~' + U.id, cid: U.cid, pid, uid: U.id, op: +i, ts: Date.now() }); done(); flash('Voto registrado'); },
  cerrarV(id) { S.votaciones.find(p => p.id === id).estado = 'Cerrada'; done(); },
  delV(id) { if (confirm('¿Eliminar esta votación y sus votos?')) { S.votaciones = S.votaciones.filter(p => p.id !== id); S.sufragios = S.sufragios.filter(s => s.pid !== id); done(); } },
  setU(id) { const c = cond(id), n = +v('uq' + id); if (!n || n < 1) return flash('Indica la cantidad de unidades'); c.limite = n; done(); flash('Unidades actualizadas'); },
  async mailOne(rid) { const r = S.recibos.find(x => x.id === rid); r.env = { ...(r.env || {}), app: true, mail: await sendEmail(usr(r.uid), r) }; done(); flash(r.env.mail === 'enviado' ? 'Correo enviado' : 'No se pudo enviar el correo'); },
  async mailAll() { const ids = S.cierre[U.cid] || []; let ok = 0; for (const id of ids) { const r = S.recibos.find(x => x.id === id), u = r && usr(r.uid); if (!r || !u || !u.mail || r.env?.mail === 'enviado') continue; r.env = { ...(r.env || {}), app: true, mail: await sendEmail(u, r) }; if (r.env.mail === 'enviado') ok++; } done(); flash(`Correos enviados: ${ok}`); },
  irAdmin() { try { sessionStorage.setItem('cc_login', JSON.stringify({ u: U.user, p: U.pass })); } catch (e) {} const w = baseWeb(); location.href = (w || '../') + 'admin/'; },
  verU(id) { vU = vU === id ? null : id; render(); },
  claveNueva(id) { const u = usr(id), n = v('cn' + id); if (!u) return; const ok = U.rol === 'super' || (U.rol === 'adm' && u.cid === U.cid && u.rol !== 'adm'); if (!ok) return flash('No tienes permiso para cambiar esta clave'); if (n.length < 4) return flash('La clave debe tener al menos 4 caracteres'); u.pass = n; done(); flash('Clave actualizada'); },
  reintentar() { cloudReady = conectar(); render(); },
  async iaRun(k) { if (iaBusy) return; const t = (IA_TAREAS[U.rol] || {})[k]; if (!t) return; const q = v('ia_q'); iaQ = q;
    if (['aviso', 'queja', 'pregunta'].includes(k) && !q) return flash('Escribe tu texto en el cuadro');
    if (!iaLimite()) return flash('Llegaste al límite de consultas de hoy. Vuelve mañana.');
    const c = U.cid ? cond(U.cid) : null, ctx = U.rol === 'adm' ? ctxAdm(c) : U.rol === 'inq' ? ctxInq(U, c) : ctxMaster();
    iaBusy = true; iaRes = ''; iaErr = ''; iaK = k; render();
    try { const m = await import('./ia.js'); iaRes = await m.preguntarIA(`${t[1]}${q ? '\n\n' + q : ''}\n\nDATOS DE LA APP:\n${ctx}`); } catch (e) { iaErr = e ? [e.code, e.message].filter(Boolean).join(' · ') || String(e) : 'error'; }
    iaBusy = false; render(); },
  iaToggle() { iaOpen = !iaOpen; render(); },
  togMora() { const c = cond(U.cid); c.verMora = !c.verMora; done(); },
  togMonto() { const c = cond(U.cid); c.verMonto = !c.verMonto; done(); },
  accOk() { acc = null; render(); },
  menu() { menu = !menu; render(); }, menuOff() { menu = false; render(); },
  editW(id) { edW = id; render(); }, cancelW() { edW = null; render(); },
  saveW(id) { const w = usr(id); w.nombre = v('ew_n') || w.nombre; w.cargo = v('ew_c') || w.cargo; w.horario = v('ew_h'); w.modo = v('ew_m') || 'hora'; w.monto = +v('ew_v') || 0; if (w.modo === 'hora') w.tarifa = w.monto; edW = null; done(); },
  quitaSueldo(id) { const w = usr(id); if (confirm('¿Quitar el sueldo de ' + w.nombre + '?')) { w.monto = 0; w.tarifa = 0; done(); } },
  delW(id) { const w = usr(id); if (!confirm('¿Eliminar a ' + w.nombre + '? Se borrarán sus turnos, registros y pagos de nómina.')) return;
    S.users = S.users.filter(u => u.id !== id); S.turnos = S.turnos.filter(t => t.wid !== id); S.regs = S.regs.filter(r => r.wid !== id); S.nomina = S.nomina.filter(n => n.wid !== id); S.msgs.forEach(m => { if (m.para === id) m.para = 'adm'; }); done(); },
  cambiarClave() { const n = v('np'); if (n.length < 4) return flash('Mínimo 4 caracteres'); U.pass = n; done(); flash('Clave actualizada'); },
  leer() { S.notifs.filter(n => n.cid === U.cid && !n.uid).forEach(n => n.leida = true); done(); },
  ver(x) { S.modal = x; render(); }, close() { S.modal = null; render(); }, print() { window.print(); },
  turno() { const now = Date.now();
    if (!U.activo) { U.activo = true; U.inicio = hh(now); S.turnos.push({ id: uid(), cid: U.cid, wid: U.id, ini: now, fin: 0 }); }
    else { U.activo = false; U.inicio = ''; const t = openT(U); if (t) t.fin = now; }
    done(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a](b.dataset.x); });
document.addEventListener('change', e => { const t = e.target, s = t.dataset.s; if (s) { cond(s).estado = t.value; done(); } else if (t.id === 'pc') { U.color = t.value; done(); } else if (t.id === 'pb') { U.bg = t.value; done(); } else if (t.id === 'mes') { S.mes = t.value; done(); } else if (t.id === 'hmes') { S.hmes = t.value; done(); } else if (t.id === 'qa') { qA = t.value; render(); } else if (t.id === 'logoF' && t.files && t.files[0]) cargaLogo(t.files[0]); });
const SES = 'cc_sesion_' + MODE;
const leeSes = () => { try { const d = JSON.parse(localStorage.getItem(SES) || 'null'); return d && d.u && d.p && Date.now() - (d.t || 0) < 30 * 864e5 ? d : null; } catch (e) { return null; } };
let restaurando = !!leeSes() || (() => { try { return typeof sessionStorage !== 'undefined' && !!sessionStorage.getItem('cc_login'); } catch (e) { return false; } })();
render();
(async () => { try {
  let d = null; const raw = typeof sessionStorage !== 'undefined' && sessionStorage.getItem('cc_login');
  if (raw) { sessionStorage.removeItem('cc_login'); d = JSON.parse(raw); } else d = leeSes();
  if (!d) { restaurando = false; return; }
  if (ONLINE) await cloudReady;
  if (!falta) await A.login({ u: d.u, p: d.p });
} catch (e) {} finally { restaurando = false; if (!U) { try { localStorage.removeItem(SES); } catch (e) {} render(); } } })();
