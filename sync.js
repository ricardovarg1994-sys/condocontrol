import { FB } from './firebase-config.js';
export const ONLINE = !!FB;
const G = 'https://www.gstatic.com/firebasejs/10.12.2/';
export const COLS = ['condos', 'users', 'gastos', 'recibos', 'pagos', 'msgs', 'avisos', 'notifs', 'areas', 'reservas', 'turnos', 'regs', 'nov', 'port', 'caja', 'nomina', 'subs', 'votaciones', 'sufragios', 'tickets', 'prov'];
let db, fs, ready, unsub; const last = new Map();
const cidOf = (c, r) => c === 'condos' ? r.id : (r.cid || '');
function connect() {
  return ready ||= (async () => {
    const app = await import(G + 'firebase-app.js'); fs = await import(G + 'firebase-firestore.js');
    const a = app.initializeApp(FB);
    try { db = fs.initializeFirestore(a, { localCache: fs.memoryLocalCache(), experimentalAutoDetectLongPolling: true }); } catch (e) { db = fs.getFirestore(a); }
  })().catch(e => { ready = null; throw e; });
}
const limite = (p, ms = 15000) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('timeout'), { code: 'timeout' })), ms))]);
function rows(S) {
  const m = new Map();
  COLS.forEach(c => (S[c] || []).forEach(r => m.set(c + '~' + r.id, [c, r])));
  Object.entries(S.cierre || {}).forEach(([cid, ids]) => m.set('cierre~' + cid, ['cierre', { id: cid, cid, ids }]));
  return m;
}
export function push(S) {
  if (!db) return;
  const now = rows(S), ps = [];
  now.forEach(([c, r], k) => {
    const j = JSON.stringify(r);
    if (last.get(k) !== j) { last.set(k, j); ps.push(fs.setDoc(fs.doc(db, 'rec', k), { col: c, id: String(r.id), cid: cidOf(c, r), u: r.user || '', j }).catch(console.error)); }
  });
  [...last.keys()].forEach(k => { if (!now.has(k)) { last.delete(k); fs.deleteDoc(fs.doc(db, 'rec', k)).catch(console.error); } });
  return Promise.all(ps);
}
function apply(S, d, removed) {
  const c = d.col, rec = JSON.parse(d.j);
  if (c === 'cierre') { if (removed) delete S.cierre[d.id]; else S.cierre[d.id] = rec.ids; return; }
  const arr = S[c] ||= [], i = arr.findIndex(x => String(x.id) === d.id);
  if (removed) { if (i >= 0) arr.splice(i, 1); }
  else if (i >= 0) { Object.keys(arr[i]).forEach(x => delete arr[i][x]); Object.assign(arr[i], rec); }
  else arr.push(rec);
}
export async function startSync(S, cid, onChange) {
  await connect(); unsub?.();
  const col = fs.collection(db, 'rec'), q = cid ? fs.query(col, fs.where('cid', '==', cid)) : col;
  return new Promise(res => {
    let first = true;
    unsub = fs.onSnapshot(q, snap => {
      snap.docChanges().forEach(ch => {
        const d = ch.doc.data();
        if (ch.type === 'removed') { last.delete(ch.doc.id); apply(S, d, true); } else { last.set(ch.doc.id, d.j); apply(S, d, false); }
      });
      if (first) { first = false; res(); }
      onChange();
    }, err => { console.error(err); res(); });
  });
}
export async function findUser(name) {
  await connect();
  const s = await limite(fs.getDocs(fs.query(fs.collection(db, 'rec'), fs.where('col', '==', 'users'), fs.where('u', '==', name))));
  return s.docs.map(d => JSON.parse(d.data().j));
}
export async function initCloud(seedFn) {
  await connect();
  const s = await limite(fs.getDocs(fs.query(fs.collection(db, 'rec'), fs.where('col', '==', 'users'), fs.limit(1))));
  if (s.empty && seedFn) { await Promise.race([push(seedFn()), new Promise(r => setTimeout(r, 8000))]); last.clear(); return true; }
  return !s.empty;
}
