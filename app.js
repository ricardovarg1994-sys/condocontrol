import { seed, PLANES, day } from './data.js';
const K = 'condocontrol_v1';
let S = JSON.parse(localStorage.getItem(K) || 'null') || seed();
S.notifs = S.notifs || [];
let U = null, tab = '';
const save = () => localStorage.setItem(K, JSON.stringify(S));
const $ = s => document.querySelector(s);
const v = id => ($('#' + id)?.value || '').trim();
const uid = () => 'i' + Math.random().toString(36).slice(2, 9);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cond = id => S.condos.find(c => c.id === id);
const apts = cid => S.users.filter(u => u.rol === 'inq' && u.cid === cid);
const usr = id => S.users.find(u => u.id === id);
const $$ = (n, c) => `${c || ''} ${(+n).toFixed(2)}`.trim();
const W = { 1: 1, 2: 1.5, 3: 2 };
const sum = a => a.reduce((s, g) => s + g.m, 0);
const EMAILJS = { on: false, service: '', template: '', key: '' };

async function sendEmail(u, r) {
  if (EMAILJS.on && window.emailjs) return emailjs.send(EMAILJS.service, EMAILJS.template, { to_email: u.mail, to_name: u.nombre, total: r.total, code: r.code }, EMAILJS.key);
  return 'simulado';
}
function flash(t) {
  const d = document.createElement('div');
  d.className = 'fixed top-3 left-1/2 -translate-x-1/2 bg-black text-white text-sm px-4 py-2 rounded-lg z-50';
  d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2500);
}
function calc(cid) {
  const a = apts(cid), e = S.gastos.filter(g => g.cid === cid && !g.cerrado);
  const G = sum(e.filter(g => g.tipo === 'g')), C = sum(e.filter(g => g.tipo === 'c'));
  const tw = a.reduce((s, u) => s + W[u.pisos], 0), tc = a.reduce((s, u) => s + u.cocheras, 0);
  return a.map(u => {
    const gen = tw ? G * W[u.pisos] / tw : 0, coc = tc ? C * u.cocheras / tc : 0, ext = sum(u.extras.map(x => ({ m: x.m })));
    return { u, gen, coc, ext, total: gen + coc + ext };
  });
}
const paid = r => sum(S.pagos.filter(p => p.rid === r.id && p.estado === 'Aprobado'));
const stat = r => { const p = paid(r); return p >= r.total - .005 ? 'Pagado' : new Date(r.venc) < new Date() ? 'Mora' : p > 0 ? 'Abonado' : 'Pendiente'; };
const COL = { Pagado: 'bg-green-100 text-green-700', Mora: 'bg-red-100 text-red-700', Abonado: 'bg-yellow-100 text-yellow-700', Pendiente: 'bg-gray-200 text-gray-700' };
const badge = s => `<span class="text-xs px-2 py-0.5 rounded-full ${COL[s] || ''}">${s}</span>`;

const btn = (a, t, x = '', cls = 'btn-main') => `<button data-a="${a}" data-x="${esc(x)}" class="btn ${cls}">${t}</button>`;
const inp = (id, ph, t = 'text') => `<input id="${id}" type="${t}" placeholder="${ph}" class="field">`;
const sel = (id, opts) => `<select id="${id}" class="field">${opts.map(o => `<option value="${esc(o[0])}">${esc(o[1])}</option>`).join('')}</select>`;
const card = h => `<div class="card">${h}</div>`;
const h2 = t => `<h3 class="font-bold mb-2">${t}</h3>`;

const TABS = {
  super: [['dash', 'Panel', '📊'], ['ed', 'Edificios', '🏢'], ['perfil', 'Perfil', '🎨']],
  adm: [['est', 'Estado', '🚦'], ['apt', 'Aptos', '🏠'], ['per', 'Personal', '👷'], ['gas', 'Gastos', '💰'], ['pag', 'Pagos', '✅'], ['bz', 'Buzón', '💬'], ['perfil', 'Perfil', '🎨']],
  inq: [['res', 'Resumen', '📋'], ['cta', 'Cuenta', '🧾'], ['pagar', 'Pagar', '💳'], ['turno', 'Turno', '👷'], ['bz', 'Buzón', '💬'], ['perfil', 'Perfil', '🎨']],
  trab: [['main', 'Turno', '⏱️'], ['perfil', 'Perfil', '🎨']]
};
const V = { super: {}, adm: {}, inq: {}, trab: {} };
const lum = h => { const n = parseInt(h.slice(1), 16); return .299 * (n >> 16) + .587 * ((n >> 8) & 255) + .114 * (n & 255); };
function theme() {
  const c = U?.color || '#4f46e5', bg = U?.bg || '#f3f4f6', r = document.documentElement.style;
  r.setProperty('--c', c); r.setProperty('--on', lum(c) > 160 ? '#111' : '#fff');
  r.setProperty('--bg', bg); r.setProperty('--txt', lum(bg) < 110 ? '#f9fafb' : '#1f2937');
}
const sw = (a, cs) => cs.map(c => `<button data-a="${a}" data-x="${c}" class="w-10 h-10 rounded-full border-2 border-white shadow" style="background:${c}"></button>`).join('');
const perfil = () => card(h2('🎨 Mis colores') + `<div class="text-xs text-gray-500 mb-1">Color principal (cabecera y botones)</div><div class="flex gap-2 flex-wrap items-center mb-4">${sw('col', ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#111827'])}<input id="pc" type="color" value="${U.color || '#4f46e5'}" class="w-10 h-10 rounded-full"></div>`
  + `<div class="text-xs text-gray-500 mb-1">Color de fondo</div><div class="flex gap-2 flex-wrap items-center mb-4">${sw('bgc', ['#f3f4f6', '#fff7ed', '#ecfdf5', '#eff6ff', '#fdf2f8', '#fefce8'])}<input id="pb" type="color" value="${U.bg || '#f3f4f6'}" class="w-10 h-10 rounded-full"></div>` + btn('colReset', 'Restablecer colores', '', 'bg-gray-600'))
  + card(`<div class="text-sm">👤 ${esc(U.nombre)} · usuario ${esc(U.user)}</div>`);
['super', 'adm', 'inq', 'trab'].forEach(r => V[r].perfil = perfil);
const nun = () => U && U.rol === 'adm' ? S.notifs.filter(n => n.cid === U.cid && !n.leida).length : 0;
const entrar = () => { render(); if (nun()) flash(`🔔 ${nun()} pago(s) nuevo(s) por verificar`); };
V.adm.est = () => { const c = cond(U.cid), nt = S.notifs.filter(n => n.cid === c.id && !n.leida);
  const st = u => { const rs = S.recibos.filter(r => r.uid === u.id), pend = S.pagos.some(p => p.uid === u.id && p.estado === 'Pendiente'),
      deuda = sum(rs.map(r => ({ m: Math.max(0, r.total - paid(r)) })));
    if (pend) return ['Por verificar', 'bg-yellow-100 border-yellow-500', deuda];
    if (rs.some(r => stat(r) === 'Mora')) return ['Atrasado', 'bg-red-100 border-red-600', deuda];
    if (deuda > .005) return ['Pendiente', 'bg-gray-100 border-gray-400', deuda];
    return ['Al día', 'bg-green-100 border-green-600', 0]; };
  return (nt.length ? card(`<div class="font-bold mb-1">🔔 Pagos reportados</div>${nt.map(n => `<div class="text-sm">• ${esc(n.texto)}</div>`).join('')}<div class="flex gap-2 mt-2">${btn('tab', 'Ir a validar', 'pag')}${btn('leer', 'Marcar leídas', '', 'bg-gray-600')}</div>`) : '')
  + card(h2('Estado de inquilinos') + '<div class="text-xs mb-2">🔴 Atrasado · 🟡 Por verificar · 🟢 Al día · ⚪ Pendiente</div>'
    + apts(c.id).map(u => { const [t, cl, d] = st(u); return `<div class="border-l-4 ${cl} rounded p-2 mb-2 flex justify-between items-center"><div><b>Apto ${esc(u.apto)}</b> · ${esc(u.nombre)}<div class="text-xs">Debe: ${$$(d, c.moneda)}</div></div><b class="text-sm">${t}</b></div>`; }).join('')); };

V.super.dash = () => {
  const c = S.condos, act = c.filter(x => x.estado !== 'Suspendido');
  const prox = act.filter(x => (new Date(x.venc) - Date.now()) / 864e5 <= 15);
  const ing = act.reduce((s, x) => s + PLANES[x.plan].precio, 0);
  return `<div class="grid grid-cols-2 gap-2">${[['Edificios', c.length], ['Activos', act.length], ['Próximos a vencer', prox.length], ['Ingreso mensual est.', '$' + ing]]
    .map(([a, b]) => card(`<div class="text-xs text-gray-500">${a}</div><div class="text-2xl font-bold">${b}</div>`)).join('')}</div>`;
};
V.super.ed = () => S.condos.map(c => card(`<b>${esc(c.nombre)}</b><div class="text-xs text-gray-500">${esc(c.dir)} · ${c.moneda}</div>
  <div class="text-sm">Plan ${c.plan} · ${apts(c.id).length}/${c.limite} aptos · vence ${c.venc}</div>
  <select data-s="${c.id}" class="border rounded p-1 text-sm mt-1">${['Activo', 'Gracia', 'Suspendido'].map(e => `<option ${e === c.estado ? 'selected' : ''}>${e}</option>`).join('')}</select>`)).join('')
  + card(h2('Nuevo edificio') + inp('c_n', 'Nombre') + inp('c_d', 'Dirección') + inp('c_m', 'Moneda (USD, PEN...)')
    + sel('c_p', Object.entries(PLANES).map(([k, p]) => [k, `${k} (${p.limite} aptos)`])) + inp('c_v', 'Vencimiento', 'date') + btn('newCondo', 'Crear edificio'))
  + card(h2('Asignar administrador') + sel('n_c', S.condos.map(c => [c.id, c.nombre])) + inp('n_u', 'Usuario') + inp('n_p', 'Clave') + inp('n_n', 'Nombre completo') + btn('newAdmin', 'Crear administrador'));

V.adm.apt = () => { const c = cond(U.cid);
  return card(`<div class="text-sm">Plan <b>${c.plan}</b>: ${apts(c.id).length}/${c.limite} unidades</div>`)
  + apts(c.id).map(u => card(`<b>Apto ${esc(u.apto)}</b> · ${esc(u.nombre)}<div class="text-xs text-gray-500">${u.pisos} piso(s) · ${u.cocheras} cochera(s) · ${esc(u.tel)} · ${esc(u.mail)} · usuario ${esc(u.user)}</div>
    ${u.extras.map(x => `<div class="text-xs">+ ${esc(x.d)}: ${$$(x.m, c.moneda)}</div>`).join('')}
    <div class="flex gap-1 mt-2"><input id="x_d${u.id}" placeholder="Cargo extra" class="border rounded p-1 text-xs flex-1"><input id="x_m${u.id}" type="number" placeholder="Monto" class="border rounded p-1 text-xs w-20">${btn('addExtra', '+', u.id)}</div>`)).join('')
  + card(h2('Nuevo apartamento') + inp('a_u', 'Usuario') + inp('a_p', 'Clave') + inp('a_n', 'Nombre') + inp('a_a', 'N° apartamento') + inp('a_t', 'WhatsApp (con código país)') + inp('a_m', 'Correo', 'email')
    + sel('a_pi', [[1, '1 piso'], [2, '2 pisos'], [3, '3 pisos']]) + sel('a_co', [[0, 'Sin cochera'], [1, '1 cochera'], [2, '2+ cocheras']]) + btn('addApt', 'Agregar')); };

V.adm.per = () => S.users.filter(u => u.rol === 'trab' && u.cid === U.cid).map(u => card(`<b>${esc(u.nombre)}</b> · ${esc(u.cargo)}<div class="text-xs">${esc(u.horario)} · ${u.activo ? '🟢 En turno desde ' + u.inicio : '⚪ Fuera de turno'} · usuario ${esc(u.user)}</div>`)).join('')
  + card(h2('Nuevo trabajador') + inp('w_u', 'Usuario') + inp('w_p', 'Clave') + inp('w_n', 'Nombre completo') + sel('w_c', ['Vigilante', 'Conserje', 'Limpieza', 'Mantenimiento'].map(x => [x, x])) + inp('w_h', 'Horario (ej. 07:00 - 15:00)') + btn('addWorker', 'Agregar'));

V.adm.gas = () => { const c = cond(U.cid), ab = S.gastos.filter(g => g.cid === c.id && !g.cerrado), cal = calc(c.id), ci = S.cierre[c.id];
  return card(h2('Gastos abiertos del mes') + (ab.map(g => `<div class="text-sm flex justify-between"><span>${g.tipo === 'g' ? '🏢' : '🚗'} ${esc(g.desc)}</span><b>${$$(g.m, c.moneda)}</b></div>`).join('') || '<div class="text-sm text-gray-500">Sin gastos abiertos</div>'))
  + card(h2('Registrar gasto') + sel('g_t', [['g', 'General (por alícuota/pisos)'], ['c', 'Cochera (solo con cochera)']]) + inp('g_d', 'Descripción') + inp('g_m', 'Monto', 'number') + btn('addGasto', 'Registrar'))
  + card(h2('Vista previa de reparto') + cal.map(x => `<div class="text-xs border-b py-1">Apto ${esc(x.u.apto)}: ${$$(x.gen)} + cochera ${$$(x.coc)} + extra ${$$(x.ext)} = <b>${$$(x.total, c.moneda)}</b></div>`).join('') + '<div class="mt-2">' + btn('cierre', 'Cerrar mes y enviar recibos', '', 'bg-green-600') + '</div>')
  + (ci ? card(h2('Envío masivo') + ci.map(id => { const r = S.recibos.find(x => x.id === id), u = usr(r.uid);
    const m = `Hola ${u.nombre}, tu recibo de ${r.mes} (Apto ${u.apto}) es ${$$(r.total, c.moneda)}. Código ${r.code}. Ver: ${location.origin}/#recibo=${r.code}`;
    return `<div class="text-sm border-b py-2"><b>Apto ${esc(u.apto)}</b> ${esc(u.nombre)}<div class="text-xs text-gray-500">📱 Publicado en APK ✓ · 📧 ${esc(u.mail)} (simulado) ✓</div>
      <a target="_blank" href="https://wa.me/${u.tel}?text=${encodeURIComponent(m)}" class="inline-block mt-1 bg-green-500 text-white text-xs rounded px-2 py-1">WhatsApp</a></div>`; }).join('')) : '');
};

V.adm.pag = () => { const c = cond(U.cid), l = S.pagos.filter(p => p.cid === c.id);
  return l.map(p => { const r = S.recibos.find(x => x.id === p.rid), u = usr(p.uid);
    return card(`<b>Apto ${esc(u.apto)}</b> · ${esc(u.nombre)} · ${esc(r.mes)} ${badge(p.estado === 'Aprobado' ? 'Pagado' : p.estado === 'Rechazado' ? 'Mora' : 'Pendiente')}
    <div class="text-sm">Reporta ${$$(p.m, c.moneda)} de ${$$(r.total, c.moneda)} · ref ${esc(p.ref)}</div>
    ${p.foto ? `<img src="${p.foto}" class="w-full max-h-60 object-contain my-2 rounded">` : '<div class="text-xs text-gray-400">Sin foto</div>'}
    ${p.estado === 'Pendiente' ? `<div class="flex gap-2 mt-2">${btn('pay', 'Aprobar', p.id + '|ok', 'bg-green-600')}${btn('pay', 'Rechazar', p.id + '|no', 'bg-red-600')}</div>` : `<div class="text-xs">${p.estado}</div>`}`); }).join('') || card('Sin pagos reportados'); };

const buzon = adm => { const c = cond(U.cid);
  const l = S.msgs.filter(m => m.cid === c.id && (adm || m.uid === U.id));
  return card(h2('Cartelera') + S.avisos.filter(a => a.cid === c.id).map(a => `<div class="text-sm">📌 ${esc(a.texto)}</div>`).join('')
    + (adm ? inp('av', 'Nuevo aviso') + btn('aviso', 'Publicar') : '') + (c.wa ? `<div class="mt-2"><a target="_blank" href="${esc(c.wa)}" class="text-green-600 text-sm underline">Grupo de WhatsApp</a></div>` : ''))
  + (adm ? card(h2('Enlace del grupo de WhatsApp') + inp('wa', 'https://chat.whatsapp.com/...') + btn('saveWa', 'Guardar')) : card(h2('Enviar mensaje') + sel('b_t', ['Duda', 'Sugerencia', 'Queja'].map(x => [x, x])) + `<textarea id="b_x" class="field" placeholder="Escribe aquí"></textarea>` + btn('msg', 'Enviar')))
  + l.map(m => card(`<div class="text-xs text-gray-500">${esc(m.tipo)} · ${esc(m.nombre)}</div><div class="text-sm">${esc(m.texto)}</div>${m.resp ? `<div class="text-sm text-main mt-1">↳ ${esc(m.resp)}</div>` : adm ? `<input id="rp${m.id}" class="border rounded p-1 text-sm w-full my-1" placeholder="Responder">${btn('reply', 'Responder', m.id)}` : ''}`)).join(''); };
V.adm.bz = () => buzon(true);
V.inq.bz = () => buzon(false);

V.inq.res = () => { const c = cond(U.cid), cal = calc(c.id), me = cal.find(x => x.u.id === U.id), ab = S.gastos.filter(g => g.cid === c.id && !g.cerrado);
  return card(h2('Mes en curso') + `<div class="text-sm">Gasto total del edificio: <b>${$$(sum(ab), c.moneda)}</b></div>`
    + ab.map(g => `<div class="text-xs flex justify-between"><span>${g.tipo === 'g' ? '🏢' : '🚗'} ${esc(g.desc)}</span><span>${$$(g.m)}</span></div>`).join(''))
  + (me ? card(h2('Tu cuota exacta') + `<div class="text-sm">Cuota por dimensión (${U.pisos} piso/s): ${$$(me.gen, c.moneda)}</div><div class="text-sm">Cochera (${U.cocheras}): ${$$(me.coc, c.moneda)}</div><div class="text-sm">Cargos extra: ${$$(me.ext, c.moneda)}</div><div class="text-xl font-bold mt-1">${$$(me.total, c.moneda)}</div>`) : ''); };
V.inq.cta = () => { const c = cond(U.cid); return S.recibos.filter(r => r.uid === U.id).map(r => card(`<b>${esc(r.mes)}</b> ${badge(stat(r))}<div class="text-sm">Total ${$$(r.total, c.moneda)} · pagado ${$$(paid(r), c.moneda)}</div>${btn('ver', 'Ver recibo', r.code)}`)).join('') || card('Sin recibos'); };
V.inq.pagar = () => { const c = cond(U.cid), pend = S.recibos.filter(r => r.uid === U.id && stat(r) !== 'Pagado');
  return card(h2('Reportar pago') + (pend.length ? sel('p_r', pend.map(r => [r.id, `${r.mes} (debe ${$$(r.total - paid(r), c.moneda)})`])) + inp('p_m', 'Monto', 'number') + inp('p_f', 'Referencia')
    + `<input id="p_i" type="file" accept="image/*" class="text-sm mb-2 w-full">` + btn('report', 'Enviar comprobante') : 'No tienes deudas pendientes')); };
V.inq.turno = () => { const t = S.users.filter(u => u.rol === 'trab' && u.cid === U.cid && u.activo); return card(h2('Personal en turno ahora') + (t.map(u => `<div class="text-sm py-1">🟢 <b>${esc(u.nombre)}</b> · ${esc(u.cargo)} · ${esc(u.horario)} (desde ${u.inicio})</div>`).join('') || 'Nadie en turno')); };
V.trab.main = () => card(`<div class="text-center py-6"><div class="text-xl font-bold">${esc(U.nombre)}</div><div>${esc(U.cargo)} · ${esc(U.horario)}</div>
  <div class="my-4 text-lg">${U.activo ? '🟢 En turno desde ' + U.inicio : '⚪ Fuera de turno'}</div>
  <button data-a="turno" class="w-full py-8 text-xl font-bold text-white rounded-2xl ${U.activo ? 'bg-red-600' : 'bg-green-600'}">${U.activo ? 'Finalizar Turno' : 'Iniciar Turno (Estoy trabajando)'}</button></div>`);

function loginView() {
  const demos = [['super', 'Super-Admin'], ['admin1', 'Admin Los Pinos'], ['apto201', 'Inquilino 201'], ['pedro', 'Trabajador'], ['apto5a', 'Edificio suspendido']];
  return `<div class="p-6 pt-16"><div class="text-center"><div class="inline-flex w-20 h-20 rounded-3xl items-center justify-center text-4xl btn-main shadow-lg">🏢</div></div><h1 class="text-3xl font-bold text-center mt-3">CondoControl</h1><p class="text-center text-sm text-gray-500 mb-6">Administración de condominios</p>
  ${inp('l_u', 'Usuario')}${inp('l_p', 'Clave', 'password')}${btn('login', 'Entrar')}
  <div class="mt-6 text-xs text-gray-500">Acceso rápido demo (clave 1234):</div><div class="flex flex-wrap gap-2 mt-2">${demos.map(d => btn('demo', d[1], d[0], 'bg-gray-600')).join('')}</div>
  <div class="mt-4"><button data-a="reset" class="text-xs underline text-gray-500">Restablecer datos demo</button></div></div>`;
}
function modal() {
  const r = S.recibos.find(x => x.code === S.modal); if (!r) return '';
  const u = usr(r.uid), c = cond(r.cid);
  return `<div class="fixed inset-0 bg-black/60 z-40 flex items-center p-4"><div class="bg-white rounded-xl p-4 w-full text-sm">
  <div class="text-center font-bold text-lg">RECIBO DE CONDOMINIO</div><div class="text-center text-xs text-gray-500">${esc(c.nombre)}</div><hr class="my-2">
  <div>Apto ${esc(u.apto)} · ${esc(u.nombre)}</div><div>Período: ${esc(r.mes)}</div><div>Vence: ${r.venc}</div>
  <div class="mt-2 flex justify-between"><span>Cuota por dimensión</span><span>${$$(r.gen, c.moneda)}</span></div><div class="flex justify-between"><span>Cuota de cochera</span><span>${$$(r.coc, c.moneda)}</span></div>
  <div class="flex justify-between"><span>Cargos extra</span><span>${$$(r.ext, c.moneda)}</span></div><div class="flex justify-between font-bold border-t mt-1 pt-1"><span>TOTAL</span><span>${$$(r.total, c.moneda)}</span></div>
  <div class="text-xs mt-2">Estado: ${stat(r)} · Código de validación: <b>${r.code}</b></div>
  <div class="flex gap-2 mt-3">${btn('print', 'Descargar / Imprimir')}${btn('close', 'Cerrar', '', 'bg-gray-600')}</div></div></div>`;
}
function render() {
  theme();
  const app = $('#app');
  if (!U) { app.innerHTML = loginView(); return; }
  const c = U.cid ? cond(U.cid) : null;
  if (c && c.estado === 'Suspendido') { app.innerHTML = `<div class="p-6 text-center mt-20"><div class="text-5xl">⛔</div><h2 class="font-bold text-xl mt-3">Suscripción vencida</h2><p class="text-sm text-gray-600 my-3">El acceso a ${esc(c.nombre)} está suspendido. Contacta al administrador para renovar el servicio.</p>${btn('logout', 'Salir')}</div>`; return; }
  const tabs = TABS[U.rol]; if (!tabs.some(t => t[0] === tab)) tab = tabs[0][0];
  app.innerHTML = `<div class="hdr flex justify-between items-center"><div><div class="font-bold text-lg">${c ? esc(c.nombre) : 'CondoControl · Super-Admin'}</div><div class="text-xs opacity-80">${esc(U.nombre)}</div></div>${btn('logout', 'Salir', '', 'bg-black/25')}</div>
  <main class="p-3 pb-28">${V[U.rol][tab]()}</main>
  <nav class="nav">${tabs.map(t => `<button data-a="tab" data-x="${t[0]}" class="nb ${t[0] === tab ? 'on' : ''}"><span>${t[2]}</span>${t[1]}${t[0] === 'est' && nun() ? ' 🔔' + nun() : ''}</button>`).join('')}</nav>${S.modal ? modal() : ''}`;
}
const done = () => { save(); render(); };

const A = {
  login() { const u = S.users.find(x => x.user === v('l_u') && x.pass === v('l_p')); if (!u) return flash('Usuario o clave incorrectos'); U = u; tab = ''; entrar(); },
  demo(x) { U = S.users.find(u => u.user === x); tab = ''; entrar(); },
  logout() { U = null; S.modal = null; render(); },
  reset() { S = seed(); save(); flash('Datos restablecidos'); },
  tab(x) { tab = x; render(); },
  newCondo() { const p = v('c_p'); if (!v('c_n') || !v('c_v')) return flash('Nombre y vencimiento obligatorios');
    S.condos.push({ id: uid(), nombre: v('c_n'), dir: v('c_d'), moneda: v('c_m') || 'USD', plan: p, limite: PLANES[p].limite, venc: v('c_v'), estado: 'Activo', wa: '' }); done(); },
  newAdmin() { if (!v('n_u') || !v('n_p')) return flash('Completa usuario y clave'); S.users.push({ id: uid(), rol: 'adm', cid: v('n_c'), user: v('n_u'), pass: v('n_p'), nombre: v('n_n') || v('n_u') }); done(); flash('Administrador creado'); },
  addApt() { const c = cond(U.cid);
    if (apts(c.id).length >= c.limite) return flash(`Límite del plan ${c.plan}: ${c.limite} unidades`);
    if (!v('a_u') || !v('a_p') || !v('a_n') || !v('a_a')) return flash('Completa usuario, clave, nombre y apto');
    S.users.push({ id: uid(), rol: 'inq', cid: c.id, user: v('a_u'), pass: v('a_p'), nombre: v('a_n'), apto: v('a_a'), tel: v('a_t'), mail: v('a_m'), pisos: +v('a_pi'), cocheras: +v('a_co'), extras: [] }); done(); },
  addExtra(id) { const m = +v('x_m' + id); if (!v('x_d' + id) || !m) return flash('Describe el cargo y el monto'); usr(id).extras.push({ d: v('x_d' + id), m }); done(); },
  addWorker() { if (!v('w_u') || !v('w_p') || !v('w_n')) return flash('Completa usuario, clave y nombre');
    S.users.push({ id: uid(), rol: 'trab', cid: U.cid, user: v('w_u'), pass: v('w_p'), nombre: v('w_n'), cargo: v('w_c'), horario: v('w_h'), activo: false, inicio: '' }); done(); },
  addGasto() { const m = +v('g_m'); if (!v('g_d') || !m) return flash('Descripción y monto obligatorios'); S.gastos.push({ id: uid(), cid: U.cid, tipo: v('g_t'), desc: v('g_d'), m }); done(); },
  async cierre() { const cid = U.cid;
    if (!S.gastos.some(g => g.cid === cid && !g.cerrado)) return flash('No hay gastos abiertos');
    const mes = new Date().toLocaleDateString('es', { month: 'long', year: 'numeric' }), ids = [];
    for (const x of calc(cid)) {
      const r = { id: uid(), cid, uid: x.u.id, mes, gen: x.gen, coc: x.coc, ext: x.ext, total: x.total, venc: day(10), code: 'CC-' + Math.random().toString(36).slice(2, 8).toUpperCase() };
      S.recibos.push(r); ids.push(r.id); x.u.extras = []; await sendEmail(x.u, r);
    }
    S.gastos.filter(g => g.cid === cid).forEach(g => g.cerrado = true); S.cierre[cid] = ids; done(); flash('Recibos publicados y enviados'); },
  pay(x) { const [id, op] = x.split('|'), p = S.pagos.find(q => q.id === id); p.estado = op === 'ok' ? 'Aprobado' : 'Rechazado'; done(); },
  aviso() { if (!v('av')) return; S.avisos.push({ id: uid(), cid: U.cid, texto: v('av') }); done(); },
  saveWa() { cond(U.cid).wa = v('wa'); done(); },
  msg() { if (!v('b_x')) return; S.msgs.push({ id: uid(), cid: U.cid, uid: U.id, nombre: `${U.nombre} (${U.apto})`, tipo: v('b_t'), texto: v('b_x'), resp: '' }); done(); },
  reply(id) { S.msgs.find(m => m.id === id).resp = v('rp' + id); done(); },
  report() { const m = +v('p_m'); if (!m || !v('p_f')) return flash('Monto y referencia obligatorios');
    const f = $('#p_i').files[0], push = foto => { S.notifs.push({ id: uid(), cid: U.cid, texto: `Apto ${U.apto} · ${U.nombre} reportó un pago de ${$$(m, cond(U.cid).moneda)} (ref ${v('p_f')})`, fecha: new Date().toLocaleString('es'), leida: false }); S.pagos.push({ id: uid(), cid: U.cid, rid: v('p_r'), uid: U.id, m, ref: v('p_f'), foto, estado: 'Pendiente' }); done(); flash('Comprobante enviado'); };
    if (!f) return push(''); const fr = new FileReader(); fr.onload = () => push(fr.result); fr.readAsDataURL(f); },
  col(x) { U.color = x; done(); }, bgc(x) { U.bg = x; done(); }, colReset() { delete U.color; delete U.bg; done(); },
  leer() { S.notifs.filter(n => n.cid === U.cid).forEach(n => n.leida = true); done(); },
  ver(x) { S.modal = x; render(); }, close() { S.modal = null; render(); }, print() { window.print(); },
  turno() { U.activo = !U.activo; U.inicio = U.activo ? new Date().toTimeString().slice(0, 5) : ''; done(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a](b.dataset.x); });
document.addEventListener('change', e => { const t = e.target, s = t.dataset.s; if (s) { cond(s).estado = t.value; done(); } else if (t.id === 'pc') { U.color = t.value; done(); } else if (t.id === 'pb') { U.bg = t.value; done(); } });
render();
