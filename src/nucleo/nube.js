// Copia de las partidas en la cuenta de quien juega, para que no dependan de un solo navegador.
// Cada partida tiene su ranura (un id): empezar otra, traer una de fuera o jugar en otro aparato nunca escribe encima de otra distinta.
import { CLAVE_PARTIDA } from '../config.js';
import { al, avisar } from './eventos.js';

const RANURA = 'brisalta.ranura', APARTADAS = 'brisalta.anteriores', ENVIADAS = 'brisalta.enviadas', PASAJEROS = ['unavailable', 'resource_exhausted'], CADA = 45000, MAXIMO = 240000;
const lee = k => { try { return localStorage.getItem(k); } catch { return null; } }, pon = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
const objeto = t => { try { return JSON.parse(t); } catch { return null; } }, nuevoId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const nube = { estado: 'buscando', cuando: 0 }; // buscando, bien, no (quien juega no puede guardar en la cuenta: invitado o sin sesión) o fallo
const enviadas = new Set(objeto(lee(ENVIADAS)) || []);
const separadas = new Map(); // las que ya se han puesto en otra ranura, para no repetirlas
let coleccion = null, enCuenta = new Map(), subiendo = null, ultimaSubida = 0, buscando = null;

/** Ranura de la partida de este navegador: { id, sync }. sync es la hora de la última copia igual a la de la cuenta. */
const ranura = () => { const r = objeto(lee(RANURA)); if (r?.id) return r; const n = { id: nuevoId(), sync: null }; pon(RANURA, JSON.stringify(n)); return n; };
const ponerRanura = r => pon(RANURA, JSON.stringify(r));
const apartadas = () => { const l = objeto(lee(APARTADAS)); return Array.isArray(l) ? l.filter(o => o?.id && typeof o.texto === 'string') : []; };
function ficha(id, texto, donde) { const d = objeto(texto), q = d?.personajes?.[d.activo] || d?.personajes?.[0]; return q ? { id, texto, donde, ultima: +d.ultima || 0, dia: +d.dia || 1, pueblo: String(d.pueblo || ''), nombre: String(q.nombre || 'Vecino') } : null; }

/** Todas las partidas conocidas, la más reciente primero. */
export function partidas() {
  const m = new Map(), mete = f => { if (f && (!m.has(f.id) || f.ultima > m.get(f.id).ultima)) m.set(f.id, f); }, t = lee(CLAVE_PARTIDA);
  if (t) mete(ficha(ranura().id, t, 'aqui')); for (const o of apartadas()) mete(ficha(o.id, o.texto, 'apartada')); for (const [id, texto] of enCuenta) mete(ficha(id, texto, 'cuenta'));
  return [...m.values()].sort((a, b) => b.ultima - a.ultima);
}
/** Antes de poner otra partida en su sitio, guarda aparte la que hay, aunque no se pueda leer. Devuelve false si no ha podido. */
export function apartar() {
  const texto = lee(CLAVE_PARTIDA); if (!texto) return true; const r = ranura(), igual = o => (objeto(o.texto)?.ultima || 0) === (objeto(enCuenta.get(o.id))?.ultima ?? -1);
  let l = [{ id: r.id, sync: r.sync, texto }, ...apartadas().filter(o => o.id !== r.id)]; while (l.length > 6 && l.some(igual)) l.splice(l.findLastIndex(igual), 1); // solo se sueltan las que ya están en la cuenta
  const bien = pon(APARTADAS, JSON.stringify(l)) || igual(l[0]); if (bien) subirApartadas(); return bien;
}
/** La partida que se va a jugar ahora ocupa esta ranura. Sin ficha, es una partida nueva. */
export function ocupar(f = null) { const o = f && apartadas().find(q => q.id === f.id); ponerRanura(f ? { id: f.id, sync: f.donde === 'cuenta' ? f.ultima : o?.sync ?? null } : { id: nuevoId(), sync: null }); }

const conTope = (p, ms) => Promise.race([p, new Promise((_, mal) => setTimeout(() => mal(new Error('tarda')), ms))]);
/** Escribe una partida en su ranura. La copia de la cuenta recuerda sus últimas horas (pasos): si esta ya pasó por ahí, está atrasada y no se sube; si en la cuenta hay algo que no viene de aquí, se queda como está y esta pasa a una ranura nueva. */
async function escribir(id, sync, texto) {
  const ultima = objeto(texto)?.ultima || 0, hay = await coleccion.doc(id).get(), alli = hay.exists ? hay.data() : null; let pasos = alli?.pasos || []; if (alli) enCuenta.set(id, alli.texto);
  if (alli && (alli.ultima === ultima || pasos.includes(ultima))) return { id, sync: ultima }; if (alli && alli.ultima !== sync && !enviadas.has(alli.ultima)) {
    if (sync != null && pasos.includes(sync) && ultima - sync < 120000) return { id, sync: ultima }; // solo difiere en los últimos instantes: manda la de la cuenta, que siguió adelante
    const k = id + ultima; if (separadas.has(k)) return { id: separadas.get(k), sync: ultima }; id = nuevoId(); separadas.set(k, id); pasos = [];
  }
  enviadas.add(ultima); pon(ENVIADAS, JSON.stringify([...enviadas].slice(-20))); // si se cierra antes de saber si llegó, la próxima vez se reconoce como propia
  await coleccion.doc(id).set({ texto, ultima, pasos: [...pasos, ultima].slice(-60), guardada: Date.now() }); enCuenta.set(id, texto); return { id, sync: ultima };
}
/** Copia en la cuenta la partida de este navegador. De una en una y solo si ha cambiado. */
export function subir(ya = false) {
  if (!coleccion || subiendo || !ya && Date.now() - ultimaSubida < CADA) return subiendo || Promise.resolve(); const texto = lee(CLAVE_PARTIDA); if (!texto || !objeto(texto)?.personajes || texto.length > MAXIMO) return Promise.resolve();
  const r = ranura(); if ((objeto(texto).ultima || 0) === r.sync) return Promise.resolve(); ultimaSubida = Date.now();
  subiendo = escribir(r.id, r.sync, texto).then(n => { if (ranura().id === r.id) ponerRanura(n); else if (n.id !== r.id) { const l = apartadas(); const o = l.find(q => q.id === r.id); if (o) { Object.assign(o, n); pon(APARTADAS, JSON.stringify(l)); } } nube.estado = 'bien'; nube.cuando = Date.now(); }).catch(() => { nube.estado = 'fallo'; }).finally(() => { subiendo = null; avisar('nube'); }); return subiendo;
}
async function subirApartadas() {
  if (!coleccion) return; await subiendo; for (const { id } of apartadas()) { const o = apartadas().find(q => q.id === id); if (!o || o.texto.length > MAXIMO || !objeto(o.texto)?.personajes || (objeto(o.texto).ultima || 0) === o.sync) continue; try { const n = await escribir(o.id, o.sync, o.texto), l = apartadas(), q = l.find(q => q.id === id); if (q && q.texto === o.texto) { Object.assign(q, n); pon(APARTADAS, JSON.stringify(l)); } } catch { nube.estado = 'fallo'; } }
}
/** Conecta con la cuenta y trae las partidas que haya. Avisa con «nube» al terminar, bien o mal. */
export function buscar() {
  if (buscando) return buscando; nube.estado = 'buscando'; const lento = setTimeout(() => { nube.estado = 'fallo'; avisar('nube'); }, 10000);
  buscando = (async () => {
    if (!window.claude?.use) { nube.estado = 'no'; return; } const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]), id = await user?.id(); if (!db || !id) { nube.estado = 'no'; return; }
    const c = db.collection('data/users/' + id), s = await conTope(c.get(), 60000); for (const d of s.docs) { const v = d.data(); if (typeof v?.texto === 'string') enCuenta.set(d.id, v.texto); }
    // Con el enlace compartido se puede leer pero no escribir: antes de prometer nada se comprueba con una escritura suelta. Quien ya tiene partidas ahí no la necesita
    if (!enCuenta.size && !(await user.isOwner?.())) try { await conTope(c.doc('prueba').set({ prueba: Date.now() }), 20000); } catch (e) { if (!PASAJEROS.includes(e?.code) && e?.message !== 'tarda') { nube.estado = 'no'; return; } throw e; }
    coleccion = c; nube.estado = 'bien'; nube.cuando = Date.now();
  })().catch(() => { nube.estado = 'fallo'; }).finally(async () => { clearTimeout(lento); buscando = null; avisar('nube'); if (coleccion) { await subir(true); await subirApartadas(); avisar('nube'); } }); return buscando;
}
al('guardado', bien => { if (bien) subir(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) setTimeout(() => subir(true), 0); });
