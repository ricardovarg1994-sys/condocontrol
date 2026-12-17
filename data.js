export const PLANES = { 'Básico': { limite: 15, precio: 20 }, 'Residencial': { limite: 40, precio: 45 }, 'Conjunto': { limite: 100, precio: 90 } };
export const day = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const ts = (n, h) => { const x = new Date(); x.setDate(x.getDate() - n); x.setHours(h, 0, 0, 0); return x.getTime(); };
const inq = (id, cid, user, nombre, apto, tel, pisos, cocheras, extras = []) =>
  ({ id, rol: 'inq', cid, user, pass: '1234', nombre, apto, tel, mail: user + '@mail.com', pisos, cocheras, extras });
export const seed = () => ({
  condos: [
    { id: 'c1', nombre: 'Residencial Los Pinos', dir: 'Av. Principal 123', tipo: 'Edificio', moneda: 'USD', plan: 'Básico', limite: 15, venc: day(10), estado: 'Activo', ciclo: 'Mensual', precio: 20, cmon: 'USD', gracia: 7, wa: 'https://chat.whatsapp.com/demo', medios: [{ id: 'md1', tipo: 'Banco', nombre: 'Banco de ejemplo', dato: '0000-0000-00-0000000000', titular: 'Junta Residencial Los Pinos', extra: 'Cuenta de ahorro' }, { id: 'md2', tipo: 'Billetera', nombre: 'Yape', dato: '999 888 777', titular: 'Junta Los Pinos', extra: '' }] },
    { id: 'c2', nombre: 'Torres del Sol', dir: 'Calle 8 #45', tipo: 'Edificio', moneda: 'USD', plan: 'Residencial', limite: 40, venc: day(-20), estado: 'Suspendido', ciclo: 'Mensual', precio: 45, cmon: 'USD', gracia: 7, wa: '' },
    { id: 'c3', nombre: 'Urbanización Los Cedros', dir: 'Vía Norte km 4', tipo: 'Conjunto', moneda: 'USD', plan: 'Conjunto', limite: 100, venc: day(40), estado: 'Activo', ciclo: 'Anual', precio: 900, cmon: 'USD', gracia: 7, wa: '' }
  ],
  users: [
    { id: 'u0', rol: 'super', user: 'super', pass: '1234', nombre: 'Dueño de la Plataforma' },
    { id: 'u1', rol: 'adm', cid: 'c1', user: 'admin1', pass: '1234', nombre: 'Junta Los Pinos' },
    inq('u2', 'c1', 'apto101', 'María Pérez', '101', '584120000001', 1, 0),
    inq('u3', 'c1', 'apto201', 'Luis Gómez', '201', '584120000002', 2, 1, [{ d: 'Reparación de tubería', m: 25 }]),
    inq('u4', 'c1', 'apto301', 'Carla Ruiz', '301', '584120000003', 3, 2),
    { id: 'u5', rol: 'trab', cid: 'c1', user: 'pedro', pass: '1234', nombre: 'Pedro Salas', cargo: 'Vigilante', horario: '18:00 - 06:00', modo: 'hora', monto: 2.5, tarifa: 2.5, activo: true, inicio: '18:02' },
    { id: 'u6', rol: 'trab', cid: 'c1', user: 'ana', pass: '1234', nombre: 'Ana Rojas', cargo: 'Conserje', horario: '07:00 - 15:00', modo: 'mensual', monto: 400, tarifa: 2, activo: false, inicio: '' },
    { id: 'u7', rol: 'adm', cid: 'c2', user: 'admin2', pass: '1234', nombre: 'Junta Torres del Sol' },
    inq('u8', 'c2', 'apto5a', 'Jorge Díaz', '5A', '584120000008', 2, 1),
    { id: 'u9', rol: 'adm', cid: 'c3', user: 'admin3', pass: '1234', nombre: 'Junta Los Cedros' },
    inq('u10', 'c3', 'casa12', 'Rosa Medina', '12', '584120000010', 2, 1),
    inq('u11', 'c3', 'casa15', 'Pablo León', '15', '584120000011', 1, 2)
  ],
  gastos: [
    { id: 'g1', cid: 'c1', cat: 'Agua', tipo: 'g', desc: 'Agua', m: 300, pag: true },
    { id: 'g2', cid: 'c1', cat: 'Luz', tipo: 'g', desc: 'Electricidad áreas comunes', m: 200, pag: true },
    { id: 'g3', cid: 'c1', cat: 'Trabajadores', tipo: 'g', desc: 'Vigilancia', m: 800, pag: true },
    { id: 'g4', cid: 'c1', cat: 'Contratas', tipo: 'c', desc: 'Mantenimiento del portón (técnico)', m: 120 },
    { id: 'g5', cid: 'c1', cat: 'Contratas', tipo: 'g', desc: 'Limpieza de tanque', m: 90 },
    { id: 'g6', cid: 'c1', cat: 'Otros', tipo: 'i', desc: 'Papelería y fotocopias', m: 25 }
  ],
  recibos: [
    { id: 'r1', cid: 'c1', uid: 'u2', mes: 'noviembre de 2026', mk: '2026-11', gen: 120, coc: 0, ext: 0, total: 120, venc: day(-5), code: 'CC-A1B2C3' },
    { id: 'r2', cid: 'c1', uid: 'u3', mes: 'noviembre de 2026', mk: '2026-11', gen: 150, coc: 35, ext: 25, total: 210, venc: day(-5), code: 'CC-D4E5F6' },
    { id: 'r3', cid: 'c1', uid: 'u4', mes: 'noviembre de 2026', mk: '2026-11', gen: 200, coc: 60, ext: 0, total: 260, venc: day(-5), code: 'CC-G7H8J9' }
  ],
  pagos: [
    { id: 'p1', cid: 'c1', rid: 'r2', uid: 'u3', m: 210, ref: 'TR-889', foto: '', estado: 'Aprobado' },
    { id: 'p2', cid: 'c1', rid: 'r3', uid: 'u4', m: 100, ref: 'TR-901', foto: '', estado: 'Aprobado' },
    { id: 'p3', cid: 'c1', rid: 'r1', uid: 'u2', m: 50, ref: 'TR-955', foto: '', estado: 'Pendiente' }
  ],
  msgs: [{ id: 'm1', cid: 'c1', uid: 'u3', nombre: 'Luis Gómez (201)', tipo: 'Queja', texto: 'El ascensor hace ruido por las noches.', resp: '' },
    { id: 'm2', cid: 'c1', uid: 'u3', nombre: 'Luis Gómez (201)', tipo: 'Sugerencia', texto: '¿Pueden reforzar la ronda nocturna?', para: 'u5', ts: Date.now() - 4e5, resp: '' }],
  avisos: [{ id: 'a1', cid: 'c1', texto: 'Corte de agua el sábado de 8:00 a 12:00.' }],
  areas: [
    { id: 'ar1', cid: 'c1', nombre: 'Salón de fiestas', desc: 'Capacidad 40 personas. Música hasta las 11 pm. Entregar limpio.', precio: 30 },
    { id: 'ar2', cid: 'c1', nombre: 'Piscina', desc: 'Abierta de 8 am a 8 pm. Menores con un adulto.', precio: 0 },
    { id: 'ar3', cid: 'c3', nombre: 'Cancha deportiva', desc: 'Fútbol y baloncesto. Reserva por horas.', precio: 5 },
    { id: 'ar4', cid: 'c3', nombre: 'Casa club', desc: 'Salón con parrillera y baños. Capacidad 60 personas.', precio: 40 }
  ],
  reservas: [{ id: 'rv1', cid: 'c1', aid: 'ar1', uid: 'u3', fecha: day(6), desde: '18:00', hasta: '23:00', estado: 'Pendiente' }],
  turnos: [1, 2, 3, 4, 5].map(n => ({ id: 't' + n, cid: 'c1', wid: 'u5', ini: ts(n, 18), fin: ts(n, 18) + 12 * 36e5 }))
    .concat([2, 3, 4, 5].map(n => ({ id: 'ta' + n, cid: 'c1', wid: 'u6', ini: ts(n, 7), fin: ts(n, 7) + 8 * 36e5 })))
    .concat([{ id: 'ts1', cid: 'c1', wid: 'u6', ini: ts(6, 7), fin: 0 }])
    .concat([{ id: 'tp', cid: 'c1', wid: 'u5', ini: Date.now() - 2 * 36e5, fin: 0 }]),
  regs: [{ id: 'g1', cid: 'c1', wid: 'u6', tipo: 'Día libre', fecha: day(-1), horas: 0, monto: 0, nota: '' },
    { id: 'g2', cid: 'c1', wid: 'u5', tipo: 'Feriado trabajado', fecha: day(-6), horas: 8, monto: 0, nota: 'Feriado' }],
  nov: [
    { id: 'nv1', cid: 'c1', uid: 'u3', tipo: 'Mudanza', desc: 'Mudanza el sábado desde las 8 am. El portón permanecerá abierto durante la mañana.', fecha: day(2), estado: 'Activa', por: 'u1', ts: Date.now() - 3e6 },
    { id: 'nv2', cid: 'c1', uid: 'u2', tipo: 'Entrega de materiales', desc: 'Esperando materiales para reparar el piso. Ingreso de proveedor el lunes.', fecha: day(0), estado: 'Activa', por: 'u1', ts: Date.now() - 2e6 }
  ],
  port: [
    { id: 'pt1', cid: 'c1', uid: 'u3', tipo: 'Delivery', nombre: 'Rappi', obs: '', estado: 'Pendiente', ts: Date.now() - 6e5, por: 'u5' },
    { id: 'pt2', cid: 'c1', uid: 'u2', tipo: 'Visita', nombre: 'Juan Pérez (plomero)', obs: 'Dice que viene a revisar una filtración', estado: 'Pendiente', ts: Date.now() - 3e5, por: 'u5' }
  ],
  caja: [{ id: 'cj1', cid: 'c1', tipo: 'Ingreso', desc: 'Saldo inicial de caja chica', m: 2000, fecha: day(-20), ts: Date.now() - 2e9 }],
  prov: [
    { id: 'pv1', cid: 'c1', nombre: 'Carlos Fontanería', oficio: 'Plomero', tel: '584121110001', nota: 'Atiende 24 horas' },
    { id: 'pv2', cid: 'c1', nombre: 'Electro Servicios', oficio: 'Electricista', tel: '584121110002', nota: 'Lunes a sábado' }
  ],
  tickets: [{ id: 'tk1', cid: 'c1', n: 1, uid: 'u3', por: 'u3', cat: 'Plomería', prio: 'Alta', desc: 'Gotera en el techo del baño.', foto: '', estado: 'Abierto', asig: '', ts: Date.now() - 864e5, hist: [{ ts: Date.now() - 864e5, txt: 'Ticket creado por Luis Gómez' }] }],
  votaciones: [{ id: 'vo1', cid: 'c1', titulo: 'Reparación del portón eléctrico', desc: 'Presupuesto de 600. ¿Aprobamos la reparación con cargo al fondo?', opciones: ['A favor', 'En contra', 'Me abstengo'], cierre: day(7), pond: 'unidad', estado: 'Abierta', por: 'u1', ts: Date.now() - 36e5 }],
  sufragios: [],
  nomina: [],
  subs: [
    { id: 'sb1', cid: 'c1', monto: 20, mon: 'USD', ciclo: 'Mensual', desde: day(-20), hasta: day(10), metodo: 'Transferencia', nota: '', fecha: day(-20) },
    { id: 'sb2', cid: 'c3', monto: 900, mon: 'USD', ciclo: 'Anual', desde: day(-325), hasta: day(40), metodo: 'Zelle', nota: 'Pago anual', fecha: day(-325) }
  ],
  cierre: {},
  notifs: [{ id: 'n1', cid: 'c1', texto: 'Apto 101 · María Pérez reportó un pago de USD 50.00 (ref TR-955)', fecha: '', leida: false }]
});
