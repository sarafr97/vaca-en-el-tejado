// El álbum: qué fotos hay, qué recuerdos se han conseguido y dónde se guardan las imágenes.
// Los datos de cada foto van en la partida. La imagen, que pesa más, en la base de datos del navegador.
import { AL_POSAR, HITOS_ALBUM, MAX_FOTOS, RECUERDOS } from '../datos/album.js';
import { todosLosMuebles } from './casa.js';
import { juego } from './estado.js';
import { contar, sumarAmistad } from './amistad.js';
import { avisar } from './eventos.js';

const A = () => juego.partida.album;
export const fotos = () => A().fotos;
export const foto = id => fotos().find(f => f.id === id);
export const sello = k => A().sellos[k];
export const conseguidos = () => Object.keys(A().sellos).length;
export const lleno = () => fotos().length >= MAX_FOTOS;

// ---------- Imágenes ----------
let base; const urls = new Map(), PRE = 'brisalta.foto.';
const abrir = () => (base ??= new Promise(bien => { try { const q = indexedDB.open('brisalta', 1); q.onupgradeneeded = () => q.result.createObjectStore('fotos'); q.onsuccess = () => bien(q.result); q.onerror = q.onblocked = () => bien(null); } catch { bien(null); } }));
const pedir = (modo, f) => abrir().then(b => new Promise((bien, mal) => { if (!b) { mal(new Error('sin base')); return; } const t = b.transaction('fotos', modo), q = f(t.objectStore('fotos')); if (modo === 'readonly') q.onsuccess = () => bien(q.result); else t.oncomplete = () => bien(true); t.onerror = t.onabort = () => mal(t.error); }));
const texto = blob => new Promise(bien => { const r = new FileReader(); r.onload = () => bien(r.result); r.readAsDataURL(blob); });
/** Guarda la imagen. Si no hay base de datos, prueba en el almacén pequeño. Devuelve si se ha podido. */
async function guardarImagen(id, blob) {
  const u = await texto(blob); urls.set(id, u); try { return await pedir('readwrite', s => s.put(blob, id)); } catch { try { localStorage.setItem(PRE + id, u); return true; } catch { return false; } }
}
/** La imagen como dirección «data:», o null si no está en este navegador. */
export async function imagen(id) {
  if (urls.has(id)) return urls.get(id); let u = null; try { const b = await pedir('readonly', s => s.get(id)); if (b) u = await texto(b); } catch { /* sin base de datos */ }
  try { u ??= localStorage.getItem(PRE + id); } catch { /* sin almacén */ } if (u) urls.set(id, u); return u;
}
export async function blobDe(id) { const u = await imagen(id); return u ? new Blob([Uint8Array.from(atob(u.split(',')[1]), q => q.charCodeAt(0))], { type: 'image/jpeg' }) : null; }

// ---------- Fotos y recuerdos ----------
/** Añade una foto. l: recuerdos que salen [{ k, e }]. Devuelve lo que se ha ganado. */
export async function anadir({ blob, titulo, lugar, l, e, vertical }) {
  const p = juego.partida, id = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), f = { id, t: titulo, lugar, dia: p.dia, minuto: Math.floor(p.minuto), e, k: l.map(q => q.k), v: !!vertical }, nuevos = []; let monedas = 0;
  if (!await guardarImagen(id, blob)) return null; if (juego.partida !== p) return null; A().fotos.push(f);
  for (const q of l) { const s = sello(q.k); if (!s) { A().sellos[q.k] = { f: id, e: q.e }; nuevos.push(q.k); monedas += RECUERDOS[q.k].monedas; const v = q.k.startsWith('v:') && q.k.slice(2); if (v && AL_POSAR[v]) sumarAmistad(v, 10); } else if (q.e > s.e || !s.f) { s.f = id; s.e = Math.max(s.e, q.e); } }
  p.monedas += monedas; const hay = k => l.some(q => q.k === k), de = c => l.filter(q => q.k.startsWith(c)).length; contar('foto'); for (const c of ['v:jacinta', 'a:buho', 'm:grupo']) if (hay(c)) contar(`foto_${c.slice(2)}`); if (de('a:')) contar('fotoanimal', de('a:'));
  avisar('foto', f); return { foto: f, nuevos, monedas };
}
/** Borra una foto. El recuerdo no se pierde: usa otra foto en la que salga o se queda sin imagen. */
export async function borrar(id) {
  const a = A(); a.fotos = a.fotos.filter(f => f.id !== id); for (const [k, s] of Object.entries(a.sellos)) if (s.f === id) s.f = a.fotos.findLast(f => f.k.includes(k))?.id || null;
  for (const o of Object.values(juego.partida.interiores)) for (const m of todosLosMuebles(o)) if (m.f === id) delete m.f;
  urls.delete(id); try { localStorage.removeItem(PRE + id); await pedir('readwrite', s => s.delete(id)); } catch { /* ya no está */ } avisar('fotoBorrada', id);
}
export const hitoListo = h => conseguidos() >= h.n && !A().hitos.includes(h.n);
export const hitosListos = () => HITOS_ALBUM.filter(hitoListo);
export function cobrarHito(h) { if (!hitoListo(h)) return; const p = juego.partida; A().hitos.push(h.n); p.monedas += h.monedas; p.baul[h.mueble] = (p.baul[h.mueble] || 0) + 1; }
