export const PLANES = { 'Básico': { limite: 15, precio: 20 }, 'Residencial': { limite: 40, precio: 45 }, 'Conjunto': { limite: 100, precio: 90 } };
export const day = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const inq = (id, cid, user, nombre, apto, tel, pisos, cocheras, extras = []) =>
  ({ id, rol: 'inq', cid, user, pass: '1234', nombre, apto, tel, mail: user + '@mail.com', pisos, cocheras, extras });
export const seed = () => ({
  condos: [
    { id: 'c1', nombre: 'Residencial Los Pinos', dir: 'Av. Principal 123', moneda: 'USD', plan: 'Básico', limite: 15, venc: day(10), estado: 'Activo', wa: 'https://chat.whatsapp.com/demo' },
    { id: 'c2', nombre: 'Torres del Sol', dir: 'Calle 8 #45', moneda: 'USD', plan: 'Residencial', limite: 40, venc: day(-20), estado: 'Suspendido', wa: '' }
  ],
  users: [
    { id: 'u0', rol: 'super', user: 'super', pass: '1234', nombre: 'Dueño de la Plataforma' },
    { id: 'u1', rol: 'adm', cid: 'c1', user: 'admin1', pass: '1234', nombre: 'Junta Los Pinos' },
    inq('u2', 'c1', 'apto101', 'María Pérez', '101', '584120000001', 1, 0),
    inq('u3', 'c1', 'apto201', 'Luis Gómez', '201', '584120000002', 2, 1, [{ d: 'Reparación de tubería', m: 25 }]),
    inq('u4', 'c1', 'apto301', 'Carla Ruiz', '301', '584120000003', 3, 2),
    { id: 'u5', rol: 'trab', cid: 'c1', user: 'pedro', pass: '1234', nombre: 'Pedro Salas', cargo: 'Vigilante', horario: '18:00 - 06:00', activo: true, inicio: '18:02' },
    { id: 'u6', rol: 'trab', cid: 'c1', user: 'ana', pass: '1234', nombre: 'Ana Rojas', cargo: 'Conserje', horario: '07:00 - 15:00', activo: false, inicio: '' },
    { id: 'u7', rol: 'adm', cid: 'c2', user: 'admin2', pass: '1234', nombre: 'Junta Torres del Sol' },
    inq('u8', 'c2', 'apto5a', 'Jorge Díaz', '5A', '584120000008', 2, 1)
  ],
  gastos: [
    { id: 'g1', cid: 'c1', tipo: 'g', desc: 'Agua', m: 300 },
    { id: 'g2', cid: 'c1', tipo: 'g', desc: 'Electricidad áreas comunes', m: 200 },
    { id: 'g3', cid: 'c1', tipo: 'g', desc: 'Vigilancia', m: 800 },
    { id: 'g4', cid: 'c1', tipo: 'c', desc: 'Mantenimiento del portón', m: 120 }
  ],
  recibos: [
    { id: 'r1', cid: 'c1', uid: 'u2', mes: 'noviembre de 2026', gen: 120, coc: 0, ext: 0, total: 120, venc: day(-5), code: 'CC-A1B2C3' },
    { id: 'r2', cid: 'c1', uid: 'u3', mes: 'noviembre de 2026', gen: 150, coc: 35, ext: 25, total: 210, venc: day(-5), code: 'CC-D4E5F6' },
    { id: 'r3', cid: 'c1', uid: 'u4', mes: 'noviembre de 2026', gen: 200, coc: 60, ext: 0, total: 260, venc: day(-5), code: 'CC-G7H8J9' }
  ],
  pagos: [
    { id: 'p1', cid: 'c1', rid: 'r2', uid: 'u3', m: 210, ref: 'TR-889', foto: '', estado: 'Aprobado' },
    { id: 'p2', cid: 'c1', rid: 'r3', uid: 'u4', m: 100, ref: 'TR-901', foto: '', estado: 'Aprobado' },
    { id: 'p3', cid: 'c1', rid: 'r1', uid: 'u2', m: 50, ref: 'TR-955', foto: '', estado: 'Pendiente' }
  ],
  msgs: [{ id: 'm1', cid: 'c1', uid: 'u3', nombre: 'Luis Gómez (201)', tipo: 'Queja', texto: 'El ascensor hace ruido por las noches.', resp: '' }],
  avisos: [{ id: 'a1', cid: 'c1', texto: 'Corte de agua el sábado de 8:00 a 12:00.' }],
  cierre: {},
  notifs: [{ id: 'n1', cid: 'c1', texto: 'Apto 101 · María Pérez reportó un pago de USD 50.00 (ref TR-955)', fecha: '', leida: false }]
});
