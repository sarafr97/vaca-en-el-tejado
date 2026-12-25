// Lo que cambia cuando el juego es una app instalada: copia de seguridad, copias fuera del juego, instalación y actualizaciones.
// El resto del código es el mismo del juego y no sabe nada de esto.
import { CLAVE_PARTIDA } from './config.js';
import { al } from './nucleo/eventos.js';
import { el } from './nucleo/util.js';

const $ = id => document.getElementById(id), DIA = 864e5, COPIA = 'vaca.copia';
const lee = k => { try { return localStorage.getItem(k); } catch { return null; } }, pon = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const instalada = () => navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;

// ---------- Segunda copia dentro del aparato ----------
// Las partidas van a localStorage. Aquí se repiten en IndexedDB: si un día falta lo primero, se recupera al abrir.
let base, version;
const abrir = () => (base ??= new Promise(bien => { try { const q = indexedDB.open('vaca', 1); q.onupgradeneeded = () => q.result.createObjectStore('copias'); q.onsuccess = () => bien(q.result); q.onerror = q.onblocked = () => bien(null); } catch { bien(null); } }));
const claves = () => Object.keys(localStorage).filter(k => k.startsWith('brisalta.') && !k.startsWith('brisalta.foto.'));
async function repetir() {
  const b = await abrir(); if (!b || !lee(CLAVE_PARTIDA)) return;
  try { b.transaction('copias', 'readwrite').objectStore('copias').put(Object.fromEntries(claves().map(k => [k, lee(k)])), 'ultima'); } catch { /* sin sitio: queda la de localStorage */ }
}
async function recuperar() {
  if (lee(CLAVE_PARTIDA)) return; const b = await abrir(); if (!b) return;
  const d = await new Promise(bien => { const q = b.transaction('copias').objectStore('copias').get('ultima'); q.onsuccess = () => bien(q.result); q.onerror = () => bien(null); });
  if (d?.[CLAVE_PARTIDA] && !lee(CLAVE_PARTIDA)) for (const [k, v] of Object.entries(d)) pon(k, v);
}
al('guardado', bien => { if (bien) repetir(); });

// ---------- Sacar archivos ----------
/** En iPhone se abre la hoja de compartir (Guardar en Archivos, enviar...); en los demás, se descarga. */
async function guardarArchivo(nombre, datos) {
  const tipo = datos.type || (/\.json$/.test(nombre) ? 'application/json' : 'application/octet-stream'), f = new File([datos], nombre, { type: tipo });
  if (iOS && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { throw Object.assign(new Error('No se ha guardado'), { code: e?.name === 'AbortError' ? 'declined' : 'fallo' }); } }
  else { const u = URL.createObjectURL(f), a = el('a', { href: u, download: nombre }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
  if (/\.json$/.test(nombre)) pon(COPIA, String(Date.now()));
}
// El juego pide las descargas a la página que lo aloja con esta función. Aquí la página es la app. No hay cuenta: `db` y `user` no existen.
window.claude = { use: async q => (q === 'downloads' ? { save: ({ filename, data }) => guardarArchivo(filename, data) } : null) };

// ---------- Portada ----------
let instalar = null, nueva = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalar = e; pintar(); });
addEventListener('appinstalled', () => { instalar = null; pintar(); });

async function ventanaCopia() {
  const [{ partidas }, { abrirVentana }] = await Promise.all([import('./nucleo/nube.js'), import('./ui/ventana.js')]), p = partidas()[0]; if (!p) return;
  const nota = el('p', { class: 'nota', role: 'status' }), hecha = t => { nota.textContent = t; pintar(); };
  const archivo = async () => { try { await guardarArchivo(`vaca-en-el-tejado-${p.nombre.normalize('NFD').replace(/[^\w]/g, '') || 'partida'}-dia-${p.dia}.json`, p.texto); hecha(iOS ? 'Copia hecha.' : 'Copia descargada.'); } catch (e) { hecha(e.code === 'declined' ? 'No se ha guardado ninguna copia.' : 'No se ha podido. Prueba con «Copiar como texto».'); } };
  const copiar = async () => { try { await navigator.clipboard.writeText(p.texto); pon(COPIA, String(Date.now())); hecha('Copiada. Pégala en una nota para conservarla.'); } catch { hecha('No se ha podido copiar. Prueba con «Guardar archivo».'); } };
  abrirVentana({ titulo: 'Guardar una copia', clase: 'pregunta', contenido: el('div', { class: 'cuerpo' }, el('p', {}, `${p.nombre}, día ${p.dia}. ${iOS ? 'Toca «Guardar archivo» y elige «Guardar en Archivos», o envíatelo.' : 'El archivo queda en tus descargas.'}`), el('p', { class: 'nota' }, 'Las fotos del álbum no van en la copia.'), el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: archivo }, 'Guardar archivo'), el('button', { class: 'boton', onclick: copiar }, 'Copiar como texto')), nota) });
}
async function ventanaTraer() {
  const [{ desdeTexto }, { apartar, ocupar }, { abrirVentana }] = await Promise.all([import('./nucleo/guardado.js'), import('./nucleo/nube.js'), import('./ui/ventana.js')]);
  const nota = el('p', { class: 'nota', role: 'status' }), hueco = el('textarea', { rows: 4, placeholder: 'Pega aquí el texto de la partida', spellcheck: 'false', autocapitalize: 'off', 'aria-label': 'Texto de la partida' });
  const cargar = async t => {
    let p; try { p = desdeTexto(t.trim()); } catch (e) { nota.textContent = e.message; return; }
    if (!apartar()) { nota.textContent = 'No queda sitio en este aparato para otra partida.'; return; }
    p.ultima = Date.now(); // la recién traída es la que se ofrece primero
    if (!pon(CLAVE_PARTIDA, JSON.stringify(p))) { nota.textContent = 'Este navegador no deja guardar la partida.'; return; }
    ocupar(); await Promise.race([repetir(), new Promise(r => setTimeout(r, 800))]); location.reload(); // la portada ya la enseña en «Seguir con…»
  };
  const archivo = el('input', { type: 'file', accept: '.json,.txt,application/json,text/plain', hidden: true, onchange: async e => { const f = e.target.files[0]; e.target.value = ''; if (f) cargar(await f.text()); } });
  abrirVentana({ titulo: 'Traer una partida', clase: 'pregunta', contenido: el('div', { class: 'cuerpo' }, el('p', {}, 'En el juego donde la tengas: Ajustes, «Copiar como texto». Luego pégala aquí.'), hueco, el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: () => cargar(hueco.value) }, 'Cargar texto'), el('button', { class: 'boton', onclick: () => archivo.click() }, 'Elegir archivo'), archivo), el('p', { class: 'nota' }, 'Si ya tienes otra partida en este aparato, no se borra.'), nota) });
}
function pintar() {
  const hay = !!lee(CLAVE_PARTIDA), ultima = +lee(COPIA) || 0, dias = Math.floor((Date.now() - ultima) / DIA), caja = $('app-inicio'); if (!caja) return;
  caja.replaceChildren(...[
    nueva && el('button', { class: 'boton principal', onclick: () => nueva.postMessage('ya') }, 'Hay novedades: actualizar'),
    !instalada() && (instalar ? el('button', { class: 'boton', onclick: async () => { const i = instalar; instalar = null; await i.prompt(); pintar(); } }, 'Instalar en este aparato')
      : iOS && el('p', { class: 'instalar' }, el('strong', {}, 'Antes de jugar, instálalo'), ' En Safari, toca Compartir y «Añadir a pantalla de inicio». Juega siempre desde el icono: lo que empieces aquí no pasa al icono.')),
    (hay || instalada() || !iOS) && el('div', { class: 'copias' }, // en Safari sin instalar y sin partida, traerla aquí no serviría para el icono
      el('p', {}, 'Tu partida se guarda solo en este aparato.', hay && (!ultima || dias >= 7) && (ultima ? ` Tu última copia es de hace ${dias} días.` : ' Aún no tienes ninguna copia aparte.')),
      el('div', { class: 'enlaces' }, hay && el('button', { class: 'enlace', onclick: ventanaCopia }, 'Guardar una copia'), el('button', { class: 'enlace', onclick: ventanaTraer }, 'Traer una partida')), version && el('p', { class: 'version' }, `Versión ${version}`)),
  ].filter(Boolean));
}
al('nube', pintar);

// ---------- Sin conexión y actualizaciones ----------
/** Jugando no se ve la portada, y el iPhone reanuda la app sin pasar por ella: la novedad se ofrece ahí mismo, una vez, cuando no haya otra ventana. */
let ofrecida = null;
async function ofrecer() {
  const b = window.brisalta; if (!nueva || ofrecida === nueva || document.hidden || !b?.sesion.jugando || b.sesion.ventanas || $('decorar')?.offsetParent) return; const w = ofrecida = nueva, { abrirVentana } = await import('./ui/ventana.js');
  const cerrar = abrirVentana({ titulo: 'Hay novedades', clase: 'pregunta', contenido: el('div', { class: 'cuerpo' }, el('p', {}, 'El juego tiene una versión nueva. Tu partida se guarda y sigues donde estabas.'), el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: async () => { (await import('./nucleo/guardado.js')).guardar(); w.postMessage('ya'); } }, 'Actualizar ahora'), el('button', { class: 'boton', onclick: () => cerrar() }, 'Luego'))) });
}
async function servicio() {
  if (!('serviceWorker' in navigator)) return; let habia = !!navigator.serviceWorker.controller, recarga = false, mirado = Date.now();
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia && !recarga) { recarga = true; location.reload(); } habia = true; }); // al irse, el juego guarda
  const r = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }), lista = w => { if (w && navigator.serviceWorker.controller) { nueva = w; pintar(); ofrecer(); } },
    sigue = () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') lista(w); }); };
  navigator.serviceWorker.ready.then(() => caches.keys()).then(l => { version = l.filter(k => k.startsWith('vaca-')).map(k => k.slice(5, 9))[0]; pintar(); }).catch(() => {});
  lista(r.waiting); sigue(); r.addEventListener('updatefound', sigue); r.update().catch(() => {}); // sin conexión, se queda la versión que hay
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - mirado > 6e4) { mirado = Date.now(); r.update().catch(() => {}); } });
  setInterval(ofrecer, 5000);
}

await Promise.race([recuperar().catch(() => {}), new Promise(r => setTimeout(r, 2000))]);
navigator.storage?.persist?.().catch(() => {}); // que el sistema no borre las partidas para hacer sitio
await import('./main.js'); pintar(); servicio().catch(() => {});
