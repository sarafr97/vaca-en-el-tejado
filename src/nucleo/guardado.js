// Guardado en el navegador, y exportar e importar la partida como texto JSON.
import { CLAVE_PARTIDA, VERSION_PARTIDA, DURACION_DIA, ANCHO_MAPA, ALTO_MAPA, MUNDO_X, MUNDO_Y, MUNDO_W, MUNDO_H } from '../config.js';
import { juego, sesion, crearPartida } from './estado.js';
import { avisar } from './eventos.js';
import { limitar } from './util.js';
import * as A from '../datos/apariencia.js';
import { TUTORIAL } from '../datos/textos.js';
import { CULTIVOS } from '../datos/cultivos.js';
import { RECETAS } from '../datos/recetas.js';
import { MUEBLES, SUELOS, PAREDES, COLORES_SUELO, COLORES_PARED, NIVELES, NIVELES_ALA, SALAS } from '../datos/muebles.js';
import { medida, ponerEscaleraCasa } from './casa.js';
import { FACHADA, EDIFICIOS } from '../datos/mapa.js';
import { VECINOS, CASAS_VECINOS } from '../datos/vecinos.js';
import { TIPOS, PRODUCTOS, MEJORAS, crearNegocio } from '../datos/negocio.js';
import { EN_VENTA, LIBROS, LOTES, PROYECTOS } from '../datos/comercios.js';
import { MISIONES } from '../datos/misiones.js';
import { MASCOTAS, GANADO, ACCESORIOS, COLORES_ACCESORIO, CARACTERES, MAX_MASCOTAS, EDIFICIOS_GRANJA, TEJIDOS } from '../datos/animales.js';
import { PARCELAS, FIJAS, PISOS, MUROS, HUECOS, TEJADOS, ADORNOS, PINTURAS, PLANOS, esVentana } from '../datos/construir.js';
import { COLORES_TREN, ESTACIONES_TREN } from '../datos/tren.js';
import { OBRAS_PUEBLO } from '../datos/pueblo.js';
import { ADORNOS_ARBOL, crearFiestas, FIESTAS, LUCES_ARBOL, MAX_ADORNOS, MONTONES, PETALOS, ROPA_FIESTA } from '../datos/fiestas.js';
import { SUCESOS, TESOROS, HITOS } from '../datos/sucesos.js';
import { CARTAS } from '../datos/correo.js';
import { MOSAICO, NIEBLA } from '../datos/zonas.js';
import { PUNTOS_METEORITO } from './sucesos.js';
import { HITOS_ALBUM, MAX_FOTOS, RECUERDOS } from '../datos/album.js';
import { sanear } from './bancales.js';
import { madura } from './huerta.js';
import { obraNueva } from './obras.js';
import { ficha as fichaSolar, MAX_SOLARES, TOPE } from './solares.js';
import { claveColeccion, ficha } from './inventario.js';
import { revisarEspeciales, revisarGigantes, revisarParcela } from './especiales.js';
import { AFICIONES, COLORES_PLACA, DIBUJOS_PLACA, MAX_NOMBRE_CASA, RUTINAS } from '../datos/hogar.js';
import { CUENTAS, MAX_PERSONAS, POR_CASA, LUGARES, TAREAS } from '../datos/equipo.js';

/** Revisa una partida que viene de fuera y completa lo que falte. */
export function revisar(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.personajes) || !d.personajes.length) throw new Error('Ese texto no parece una partida del juego.');
  if (d.version > VERSION_PARTIDA) throw new Error('Esa partida es de una versión más nueva del juego.');
  const texto = (v, def, max) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : def);
  const num = (v, def, a, b) => (Number.isFinite(v) ? limitar(v, a, b) : def);
  const uno = (v, lista, def) => (lista.some(o => (o.id ?? o) === v) ? v : def);
  const I = A.APARIENCIA_INICIAL;
  const n = crearPartida({ pueblo: texto(d.pueblo, 'Brisalta', 18) });
  const base = n.personajes[0];
  n.personajes = d.personajes.slice(0, MAX_PERSONAS).map(p => {
    const a = p?.apariencia || {};
    return {
      nombre: texto(p?.nombre, 'Vecino', 14), talento: uno(p?.talento, A.TALENTOS, 'huerta'),
      apariencia: {
        piel: uno(a.piel, A.PIELES, I.piel), peinado: uno(a.peinado, A.PEINADOS, I.peinado), pelo: uno(a.pelo, A.COLORES_PELO, I.pelo),
        ropa: uno(a.ropa, A.ROPAS, I.ropa), colorRopa: uno(a.colorRopa, A.COLORES_ROPA, I.colorRopa),
        sombrero: uno(a.sombrero, A.SOMBREROS, 'nada'), detalle: uno(a.detalle, A.DETALLES, 'nada'), colorAccesorio: uno(a.colorAccesorio, A.COLORES_ROPA, I.colorAccesorio),
      },
      x: num(p?.x, base.x, MUNDO_X, MUNDO_W), y: num(p?.y, base.y, MUNDO_Y, MUNDO_H), dir: uno(p?.dir, ['abajo', 'arriba', 'izquierda', 'derecha'], 'abajo'),
    };
  });
  n.activo = Math.floor(num(d.activo, 0, 0, n.personajes.length - 1));
  n.dia = Math.floor(num(d.dia, 1, 1, 1e6)); n.minuto = num(d.minuto, 480, 0, 1439); n.monedas = Math.floor(num(d.monedas, 100, 0, 1e9));
  // Desde la versión 2: huerta, mochila, interiores y fachadas. Una partida anterior recibe lo inicial.
  const ent = (v, a, b) => Math.floor(num(v, a, a, b)), tiene = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
  if (d.inventario && typeof d.inventario === 'object') { n.inventario = {}; for (const [k, v] of Object.entries(d.inventario)) if (ficha(k) && v > 0) n.inventario[k] = ent(v, 1, 9999); }
  if (tiene(CULTIVOS, d.semilla)) n.semilla = d.semilla;
  const parcelaDe = q => { q = q && typeof q === 'object' ? q : {}; const c = tiene(CULTIVOS, q.c) ? q.c : null, s = { a: !!q.a || !!c, c, d: c ? ent(q.d, 0, CULTIVOS[c].dias) : 0, r: !!q.r }; revisarParcela(s, q); return s; };
  if (Array.isArray(d.huerta)) n.huerta = n.huerta.map((p, i) => parcelaDe(d.huerta[i]));
  if (Array.isArray(d.huerta)) revisarGigantes(n.huerta, d.huerta); revisarEspeciales(n.especiales, d.especiales); // desde la versión 12
  if (tiene(n.interiores, d.lugar) || tiene(CASAS_VECINOS, d.lugar) && !LOTES.includes(d.lugar)) n.lugar = d.lugar; // si se guardó en una tienda de Valdetoldos, se sigue en la puerta
  const revestir = q => ({ suelo: { tipo: uno(q.suelo?.tipo, SUELOS, 'tablas'), color: uno(q.suelo?.color, COLORES_SUELO, COLORES_SUELO[0]) }, pared: { tipo: uno(q.pared?.tipo, PAREDES, 'lisa'), color: uno(q.pared?.color, COLORES_PARED, COLORES_PARED[0]) } });
  const amueblar = (l, t, escalera) => { let una = !!escalera; return (Array.isArray(l) ? l : []).filter(m => tiene(MUEBLES, m?.id) && (m.id !== 'escalera' || (una && !(una = false)))).slice(0, 120).map(m => ({ id: m.id, x: ent(m.x, 0, t.ancho - 1), y: MUEBLES[m.id].tipo === 'pared' ? -1 : ent(m.y, 0, t.fondo - 1), g: ent(m.g, 0, 3), c: uno(m.c, MUEBLES[m.id].colores, MUEBLES[m.id].colores[0]), ...(m.id === 'marco' && typeof m.f === 'string' && (d.album?.fotos || []).some?.(f => f?.id === m.f) && { f: m.f }) })); };
  for (const k of Object.keys(n.interiores)) {
    const q = d.interiores?.[k]; if (!q) continue;
    const nivel = ent(q.nivel, 0, NIVELES.length - 1), t = NIVELES[nivel];
    n.interiores[k] = { nivel, ...revestir(q), muebles: amueblar(q.muebles, t, k === 'casa' && q.salas?.alta) };
    // Desde la versión 14: las habitaciones añadidas a tu casa
    if (k === 'casa' && q.salas && typeof q.salas === 'object') {
      const c = n.interiores.casa; c.salas = {}; for (const [s, S] of Object.entries(SALAS)) { const v = q.salas[s]; if (s === 'principal' || !v || !(S.antes || []).every(a => a === 'principal' || c.salas[a])) continue; const u = c.salas[s] = { nivel: S.sobre || !S.lado ? 0 : ent(v.nivel, 0, NIVELES_ALA.length - 1), puerta: 0, ...revestir(v), muebles: [] }, m = medida(c, s); u.puerta = S.lado ? ent(v.puerta, 0, Math.min(m.fondo, medida(c, 'principal').fondo) - 1) : 0; u.muebles = amueblar(v.muebles, m); }
      if (c.salas.alta) ponerEscaleraCasa(c); if (!Object.keys(c.salas).length) delete c.salas;
    }
  }
  if (d.baul && typeof d.baul === 'object') { n.baul = {}; for (const [k, v] of Object.entries(d.baul)) if (tiene(MUEBLES, k) && v > 0) n.baul[k] = ent(v, 1, 999); }
  for (const b of EDIFICIOS) { const q = d.fachadas?.[b.id]; if (!q) continue; const f = n.fachadas[b.id] = {}; for (const [k, lista] of Object.entries(FACHADA.colores)) if (lista.includes(q[k])) f[k] = q[k]; for (const k of FACHADA.extras) if (typeof q[k[0]] === 'boolean') f[k[0]] = q[k[0]]; }
  for (const k of Object.keys(RECETAS)) if (d.recetas?.[k]) n.recetas[k] = ent(d.recetas[k], 1, 3);
  // Desde la versión 3: vecinos, misiones, tablón, campo y colección
  for (const k of Object.keys(VECINOS)) { const q = d.vecinos?.[k]; if (q) n.vecinos[k] = { p: ent(q.p, 0, 9999), visto: !!q.visto, hablo: ent(q.hablo, 0, 1e6), regalo: ent(q.regalo, 0, 1e6), dichas: (Array.isArray(q.dichas) ? q.dichas : []).filter(Number.isInteger).slice(0, 40) }; }
  // En la versión 11, las misiones de la familia pisaron a las del negocio (g1 a g3): se separan sin quitar nada a nadie
  if (d.version === 11 && d.misiones && typeof d.misiones === 'object') {
    const c = +d.negocio?.clientes || 0, m = d.misiones = { ...d.misiones }; [['g1', 3], ['g2', 12], ['g3', 30]].forEach(([k, meta], i) => { const q = m[k]; if (!q) return; delete m[k]; if (q.e === 'activa' || c < meta) m[`fam${i + 1}`] = q; if (c >= meta && q.e === 'hecha') m[k] = q; else if (d.negocio?.tipo && q.e === 'activa') m[k] = { e: 'activa', n: Math.min(c, meta) }; if (d.seguir === k && !m[k]) d.seguir = `fam${i + 1}`; });
  }
  if (d.misiones && typeof d.misiones === 'object') { n.misiones = {}; for (const k of Object.keys(MISIONES)) { const q = d.misiones[k]; if (q) n.misiones[k] = { e: q.e === 'hecha' ? 'hecha' : 'activa', n: ent(q.n, 0, 999) }; } n.misiones.h1 ??= { e: 'activa', n: 0 }; n.seguir = tiene(MISIONES, d.seguir) && n.misiones[d.seguir]?.e === 'activa' ? d.seguir : null; }
  const rec = d.recados; if (Array.isArray(rec?.lista) && rec.lista.length <= 3 && rec.lista.every(r => r && tiene(VECINOS, r.quien) && (tiene(RECETAS, r.id) || ficha(r.id)))) n.recados = { dia: ent(rec.dia, 0, 1e6), lista: rec.lista.map(r => ({ quien: r.quien, id: r.id, q: ent(r.q, 1, 20), f: ent(r.f, 0, 1), pago: ent(r.pago, 0, 5000), hecho: !!r.hecho })) };
  if (Array.isArray(d.campo?.hechos)) n.campo = { dia: ent(d.campo.dia, 0, 1e6), hechos: d.campo.hechos.filter(Number.isInteger).slice(0, 300) };
  if (d.coleccion && typeof d.coleccion === 'object') for (const [k, v] of Object.entries(d.coleccion)) if (ficha(k) || tiene(RECETAS, k)) n.coleccion[k] = num(v, 1, 1, 999);
  for (const k of Object.keys(n.inventario)) { const b = claveColeccion(k); if (!['semilla', 'despensa', 'articulo'].includes(ficha(k).tipo)) n.coleccion[b] ??= 1; } for (const k of Object.keys(d.recetas || {})) if (tiene(RECETAS, k)) n.coleccion[k] ??= 1;
  if (Array.isArray(d.sabidas)) n.sabidas = d.sabidas.filter(k => tiene(RECETAS, k)); n.cana = !!d.cana; n.fiesta = ent(d.fiesta, 0, 1e6);
  // Desde la versión 4: el negocio
  const unNegocio = g => Object.assign(crearNegocio(), { tipo: tiene(TIPOS, g.tipo) ? g.tipo : null, nombre: texto(g.nombre, '', 24), fama: ent(g.fama, 0, 1e6), clientes: ent(g.clientes, 0, 1e7), stock: g.stock !== false, quita: (Array.isArray(g.quita) ? g.quita : []).filter(k => tiene(PRODUCTOS, k)), mejoras: (Array.isArray(g.mejoras) ? g.mejoras : []).filter(k => tiene(MEJORAS, k)), puestos: (Array.isArray(g.puestos) ? g.puestos : []).filter(k => tiene(TIPOS, k)), maestria: Object.fromEntries(Object.entries(g.maestria || {}).filter(([k]) => tiene(PRODUCTOS, k)).map(([k, v]) => [k, ent(v, 1, 3)])), hoy: { dia: ent(g.hoy?.dia, 0, 1e6), clientes: ent(g.hoy?.clientes, 0, 1e5), ventas: ent(g.hoy?.ventas, 0, 1e7), propinas: ent(g.hoy?.propinas, 0, 1e7), vecinos: (Array.isArray(g.hoy?.vecinos) ? g.hoy.vecinos : []).filter(k => tiene(VECINOS, k)) } });
  if (d.negocio && typeof d.negocio === 'object') n.negocio = unNegocio(d.negocio);
  // Desde la versión 18: los locales de Valdetoldos y las tiendas de los vecinos
  for (const k of Object.keys(EN_VENTA)) { const g = d.negocios?.[k]; if (g && typeof g === 'object') n.negocios[k] = unNegocio(g); }
  if (tiene(EN_VENTA, n.lugar) && !n.negocios[n.lugar]) n.lugar = null;
  // Desde la versión 5: mascotas, granja y ropa del telar
  let num0 = 0; const animal = (q, O) => { const o = O[q?.tipo]; num0 = Math.max(num0, ent(+String(q?.id).slice(1), 0, 1e6)); return { id: String(q.id).slice(0, 12), tipo: q.tipo, variedad: uno(q.variedad, o.variedades, o.variedades[0].id), nombre: texto(q.nombre, o.nombre, 16) }; }, dia = v => ent(v, 0, 1e6);
  n.mascotas = (Array.isArray(d.mascotas) ? d.mascotas : []).filter(q => tiene(MASCOTAS, q?.tipo)).slice(0, MAX_MASCOTAS).map(q => ({ ...animal(q, MASCOTAS), acc: { tipo: ACCESORIOS.some(a => a[0] === q.acc?.tipo) ? q.acc.tipo : 'nada', color: uno(q.acc?.color, COLORES_ACCESORIO, COLORES_ACCESORIO[0]) }, p: ent(q.p, 0, 9999), mimo: dia(q.mimo), jugo: dia(q.jugo), premio: dia(q.premio), sigue: q.sigue !== false, hallo: [dia(q.hallo?.[0]), ent(q.hallo?.[1], 0, 9)] }));
  const casaFuera = q => typeof q.casa === 'string' && q.casa.length < 40 && q.casa.startsWith(`${GANADO[q.tipo].casa}#`) && Object.values(d.obras || {}).some(o => Array.isArray(o?.muebles) && o.muebles.some(m => m?.k === q.casa)); // versión 19
  const r = d.granja; if (r && typeof r === 'object') {
    for (const k of Object.keys(EDIFICIOS_GRANJA)) n.granja[k] = ent(r[k], 0, 3);
    n.granja.animales = (Array.isArray(r.animales) ? r.animales : []).filter(q => tiene(GANADO, q?.tipo) && (n.granja[GANADO[q.tipo].casa] > 0 || casaFuera(q))).slice(0, 40).map(q => ({ ...animal(q, GANADO), caracter: tiene(CARACTERES, q.caracter) ? q.caracter : 'tranquila', f: ent(q.f, 50, 100), comio: dia(q.comio), mimo: dia(q.mimo), pasto: dia(q.pasto), dias: ent(q.dias, 0, 99), listo: ent(q.listo, 0, 3), q: ent(q.q, 1, 3), corta: !!q.corta, edad: Number.isFinite(q.edad) ? ent(q.edad, 0, 9) : null, ...(casaFuera(q) && { casa: q.casa }) }));
    Object.assign(n.granja, { criaEn: tiene(GANADO, r.cria) && casaFuera({ tipo: r.cria, casa: r.criaEn }) ? r.criaEn : null, prado: dia(r.prado), cria: tiene(GANADO, r.cria) ? r.cria : null, telar: !!r.telar });
  }
  n.granja.sig = num0 + 1; n.prendas = [...Object.values(TEJIDOS).map(t => t.prenda?.[1]), ...Object.values(ROPA_FIESTA).flat().map(r => r[1])].filter(k => k && Array.isArray(d.prendas) && d.prendas.includes(k)); n.novedad = !!d.novedad;
  // Desde la versión 6: casas construidas, materiales recogidos y herramientas
  const limpia = (v, tipos, clave, adornos) => { if (!clave || !tiene(tipos, v?.t)) return null; const r = { t: v.t }, donde = esVentana(v.h) ? ['ventana', 'muro'] : adornos; if (PINTURAS.includes(v.c)) r.c = v.c; if (tipos === MUROS && tiene(HUECOS, v.h) && !MUROS[v.t].baja === !HUECOS[v.h].baja) { r.h = v.h; if (PINTURAS.includes(v.p)) r.p = v.p; } if (tiene(ADORNOS, v.a) && donde.includes(ADORNOS[v.a].en) && !MUROS[v.t]?.baja) r.a = v.a; return r; };
  // Desde la versión 16: obras sueltas, en cualquier claro del mapa
  for (const [id, q] of Object.entries(d.solares || {}).slice(0, MAX_SOLARES)) { const m = /^s(\d{1,3})$/.exec(id); if (!m || !d.obras?.[id] || ![q?.x, q?.y].every(v => Number.isFinite(v) && Math.abs(v - Math.floor(v) - 0.25) < 1e-6)) continue; const s = n.solares[id] = fichaSolar(+m[1], num(q.x, 0.25, -36, ANCHO_MAPA), num(q.y, 0.25, -60, ALTO_MAPA), ent(q.ancho, 1, TOPE[0]), ent(q.fondo, 1, TOPE[1])); if (Array.isArray(q.cartel) && q.cartel.length === 2 && q.cartel.every(Number.isFinite)) s.cartel = [...q.cartel]; if (Array.isArray(q.plano) && q.plano.length === 2 && q.plano.every(Number.isInteger)) s.plano = [...q.plano]; n.obras[id] = obraNueva(); }
  const SOLARES = { ...Object.fromEntries(FIJAS.map(k => [k, PARCELAS[k]])), ...n.solares };
  for (const [id, P] of Object.entries(SOLARES)) {
    const q = d.obras?.[id], o = n.obras[id]; if (!q) continue; const casilla = k => { const m = /^(\d+),(\d+)$/.exec(k); return m && +m[1] < P.ancho && +m[2] < P.fondo; }, borde = k => { const m = /^([hv]),(\d+),(\d+)$/.exec(k); return m && +m[2] <= P.ancho - (m[1] === 'h') && +m[3] <= P.fondo - (m[1] === 'v'); };
    const planta = (q, o, escalera) => {
      for (const [capa, tipos, vale, ad] of [['suelo', PISOS, casilla, []], ['techo', TEJADOS, casilla, ['techo']], ['muro', MUROS, borde, ['muro']]]) for (const [k, v] of Object.entries(q[capa] || {})) { const r = limpia(v, tipos, vale(k), ad); if (r) o[capa][k] = r; if (r?.t === 'bancal') r.q = parcelaDe(v.q); if (r?.t === 'bancal' && r.q.c && madura(r.q) && !r.q.v && [0, 1, 2, 3].includes(v.q?.g)) r.q.g = v.q.g; } sanear(o.suelo);
      let una = escalera; o.muebles = (Array.isArray(q.muebles) ? q.muebles : []).filter(m => tiene(MUEBLES, m?.id) && (m.id !== 'escalera' || (una && !(una = false)))).slice(0, 60).map(m => ({ id: m.id, x: ent(m.x, 0, P.ancho - 1), y: ent(m.y, 0, P.fondo - 1), g: ent(m.g, 0, 3), c: uno(m.c, MUEBLES[m.id].colores, MUEBLES[m.id].colores[0]), ...(MUEBLES[m.id].casa && typeof m.k === 'string' && m.k.length < 40 && m.k.startsWith(`${MUEBLES[m.id].casa}#`) && { k: m.k, n: ent(m.n, 1, 3) }) })); o.hecha = !!q.hecha;
    };
    planta(q, o, Object.keys(q.alta?.suelo || {}).length > 2); if (q.alta && typeof q.alta === 'object') planta(q.alta, o.alta, false); o.plano = tiene(PLANOS, q.plano) ? q.plano : null;
  }
  if (d.recursos && typeof d.recursos === 'object') for (const [k, v] of Object.entries(d.recursos).slice(0, 2000)) if (/^-?\d+,-?\d+$/.test(k) && Number.isFinite(v)) n.recursos[k] = ent(v, 0, 1e6);
  n.herramientas = ent(d.herramientas, 1, 2); n.pintura = d.version >= 6 ? ent(d.pintura, 0, 20) : 20; n.notaBruna = !!d.notaBruna;
  // Desde la versión 7: el pueblo que crece
  const w = d.crece; if (w && typeof w === 'object') {
    for (const [k, O] of Object.entries(OBRAS_PUEBLO)) { const h = w.hechas?.[k]; if (Number.isFinite(h)) n.crece.hechas[k] = ent(h, 0, 1e6); else if (w.dado?.[k] && typeof w.dado[k] === 'object') { n.crece.dado[k] = {}; for (const [m, q] of Object.entries(O.usa)) if (w.dado[k][m] > 0) n.crece.dado[k][m] = ent(w.dado[k][m], 1, q); } }
    if (tiene(SOLARES, w.inquilina?.parcela)) n.crece.inquilina = { parcela: w.inquilina.parcela, dia: ent(w.inquilina.dia, 0, 1e6) }; n.crece.nota = !!w.nota; n.crece.botella = ent(w.botella, 0, 1e6);
  }
  // Desde la versión 19: el tren
  { const t = d.tren; if (t && typeof t === 'object') n.tren = { nombre: typeof t.nombre === 'string' ? t.nombre.trim().slice(0, 16) : '', color: ent(t.color, 0, COLORES_TREN.length - 1), viajes: ent(t.viajes, 0, 1e6), estaciones: ESTACIONES_TREN.map(E => E.id).filter(id => Array.isArray(t.estaciones) && t.estaciones.includes(id)), carga: ent(t.carga, 0, 1e6) }; }
  const hecha = k => n.crece.hechas[k] != null, sitio = EDIFICIOS.find(b => b.interior === n.lugar); if (d.lugar === 'cueva' && hecha('cueva')) n.lugar = 'cueva'; else if (sitio?.obra && !hecha(sitio.obra)) n.lugar = null;
  // Desde la versión 8: el calendario y las fiestas
  n.calendario = { salto: ent(d.calendario?.salto, 0, 1e6), carta: !!d.calendario?.carta }; n.mojado = ent(d.mojado, 0, 1e6);
  const fi = d.fiestas; if (fi && typeof fi === 'object') {
    const v = crearFiestas(); n.fiestas = v; for (const k of Object.keys(FIESTAS)) for (const c of ['vista', 'hecho']) if (fi[c]?.[k]) v[c][k] = ent(fi[c][k], 1, 1e6);
    if (Array.isArray(fi.alfombra)) v.alfombra = v.alfombra.map((_, i) => Math.floor(num(fi.alfombra[i], -1, -1, PETALOS.length - 1)));
    v.arbol = { adornos: (Array.isArray(fi.arbol?.adornos) ? fi.arbol.adornos : []).filter(a => tiene(ADORNOS_ARBOL, a)).slice(0, MAX_ADORNOS), luces: LUCES_ARBOL.some(l => l[0] === fi.arbol?.luces) ? fi.arbol.luces : 'calida' };
    v.munecos = { anio: ent(fi.munecos?.anio, 0, 1e6), hechos: (Array.isArray(fi.munecos?.hechos) ? fi.munecos.hechos : []).filter(m => Array.isArray(m) && MONTONES[m[0]]).slice(0, MONTONES.length).map(m => [m[0], ent(m[1], 0, 9)]) }; v.regalos = ent(fi.regalos, 0, 1e6); v.pisada = ent(fi.pisada, 0, 1e6);
  }
  // Desde la versión 9: sucesos sorpresa, buzón y ausencias
  const su = d.sucesos; if (su && typeof su === 'object') {
    const v = n.sucesos, h = su.hoy, dato = q => (Array.isArray(q) ? q.filter(x => typeof x === 'string' || Number.isInteger(x)).slice(0, 12) : typeof q === 'string' ? q.slice(0, 20) : Number.isFinite(q) ? ent(q, 0, 99) : !!q), DE = { patitos: { i: 0 }, arcoiris: { i: 0 }, ranas: { i: 0, n: [] }, vendaval: { l: [0, 1, 2, 3], n: [] }, ovejas: { n: 0 }, globo: { n: 0 }, patocasa: { n: [] }, fantasma: { n: 0 } };
    if (tiene(SUCESOS, h?.id)) { const x = { ...DE[h.id] }; for (const [k, q] of Object.entries(h.d || {}).slice(0, 12)) if (!(k in x) || typeof x[k] === typeof q) x[k] = dato(q); v.hoy = { id: h.id, dia: dia(h.dia), desde: num(h.desde, 0, 0, 3000), e: ent(h.e, 0, 2), ver: !!h.ver, d: x }; }
    for (const k of Object.keys(SUCESOS)) if (su.vistos?.[k] > 0) v.vistos[k] = ent(su.vistos[k], 1, 1e5);
    v.sorteo = dia(su.sorteo); v.primera = !!su.primera; v.ultimo = tiene(SUCESOS, su.ultimo) ? su.ultimo : null; v.cayeron = dia(su.cayeron); if (Number.isInteger(su.mapa) && TESOROS[su.mapa]) v.mapa = su.mapa;
    if (su.oveja) { const a = su.oveja.a; v.oveja = { vuelve: dia(su.oveja.vuelve), a: a && a.tipo === 'oveja' && n.granja.establo > 0 ? { ...animal(a, GANADO), caracter: tiene(CARACTERES, a.caracter) ? a.caracter : 'tranquila', f: 90, comio: dia(a.comio), mimo: dia(a.mimo), pasto: dia(a.pasto), dias: ent(a.dias, 0, 99), listo: ent(a.listo, 0, 3), q: ent(a.q, 1, 3), corta: false, edad: null } : null }; n.granja.sig = Math.max(n.granja.sig, num0 + 1); }
    if (su.perro) v.perro = { v: uno(su.perro.v, MASCOTAS.perro.variedades, MASCOTAS.perro.variedades[0].id), n: ent(su.perro.n, 0, 9), dia: dia(su.perro.dia) };
    v.meteoritos = (Array.isArray(su.meteoritos) ? su.meteoritos : []).filter(i => Number.isInteger(i) && PUNTOS_METEORITO[i]); v.hitos = HITOS.map(q => q.n).filter(q => Array.isArray(su.hitos) && su.hitos.includes(q));
    if (su.chubasco) v.chubasco = { dia: dia(su.chubasco.dia), desde: num(su.chubasco.desde, 0, 0, 25), hasta: num(su.chubasco.hasta, 0, 0, 26) };
  }
  if (d.correo && typeof d.correo === 'object') { n.correo.cola = (Array.isArray(d.correo.cola) ? d.correo.cola : []).filter(q => tiene(CARTAS, q?.k)).slice(0, 12).map(q => ({ k: q.k, dia: dia(q.dia) })); for (const k of [...Object.keys(CARTAS), 'radio']) if (d.correo.enviadas?.[k]) n.correo.enviadas[k] = 1; }
  n.ultima = num(d.ultima, 0, 0, 1e14); if (d.ausencia && typeof d.ausencia === 'object') n.ausencia = { dia: dia(d.ausencia.dia), n: ent(d.ausencia.n, 0, 9999), dicho: Object.fromEntries(Object.keys(VECINOS).filter(k => d.ausencia.dicho?.[k]).map(k => [k, 1])) };
  // Desde la versión 10: el álbum de fotos
  const al = d.album; if (al && typeof al === 'object') {
    n.album.fotos = (Array.isArray(al.fotos) ? al.fotos : []).filter(f => /^[a-z0-9]{6,20}$/.test(f?.id)).slice(0, MAX_FOTOS).map(f => ({ id: f.id, t: texto(f.t, 'Sin título', 60), lugar: texto(f.lugar, 'en el pueblo', 60), dia: ent(f.dia, 1, 1e6), minuto: ent(f.minuto, 0, 1439), e: ent(f.e, 1, 3), k: (Array.isArray(f.k) ? f.k : []).filter(k => tiene(RECUERDOS, k)), v: !!f.v }));
    for (const k of Object.keys(RECUERDOS)) { const s = al.sellos?.[k]; if (s) n.album.sellos[k] = { f: n.album.fotos.some(f => f.id === s.f) ? s.f : null, e: ent(s.e, 1, 3) }; } n.album.hitos = HITOS_ALBUM.map(h => h.n).filter(h => Array.isArray(al.hitos) && al.hitos.includes(h));
  }
  // Desde la versión 11: dónde vive cada persona y su tarea. Como mucho dos por casa
  const jornada = q => (q && typeof q === 'object' ? { dia: dia(q.dia), gasto: num(q.gasto, 0, 0, 2), c: Object.fromEntries(Object.keys(CUENTAS).filter(k => q.c?.[k] > 0).map(k => [k, ent(q.c[k], 1, 1e5)])) } : null), casas = ['casa', ...Object.keys(SOLARES)], viven = {};
  n.personajes.forEach((p, i) => { const q = d.personajes[i] || {}, quiere = casas.includes(q.casa) && q.casa !== n.crece.inquilina?.parcela ? q.casa : 'casa', casa = [quiere, ...casas].find(c => (viven[c] || 0) < POR_CASA); viven[casa] = (viven[casa] || 0) + 1; Object.assign(p, { casa, tarea: tiene(TAREAS, q.tarea) ? q.tarea : 'libre', sitio: tiene(LUGARES, q.sitio) ? q.sitio : null, rutina: tiene(RUTINAS, q.rutina) ? q.rutina : 'mixta', aficion: tiene(AFICIONES, q.aficion) ? q.aficion : null, hoy: jornada(q.hoy), ayer: jornada(q.ayer) }); }); n.notaGente = !!d.notaGente;
  // Desde la versión 17: la placa de cada casa
  for (const id of Object.keys(SOLARES)) { const q = d.casas && typeof d.casas === 'object' ? d.casas[id] : null; if (q && typeof q === 'object') n.casas[id] = { nombre: texto(q.nombre, '', MAX_NOMBRE_CASA), color: ent(q.color, 0, COLORES_PLACA.length - 1), dibujo: tiene(DIBUJOS_PLACA, q.dibujo) ? q.dibujo : 'corazon' }; }
  { // Desde la versión 18. Una tienda por persona, y como mucho una a medio hacer
    const co = d.comercios, k = n.comercios; if (co && typeof co === 'object') {
      if (Number.isFinite(co.abre)) k.abre = ent(co.abre, 1, 1e6); let obra = false; const ya = new Set();
      for (const id of LOTES) { const c = co.lotes?.[id], P = PROYECTOS.find(p => p.quien === c?.quien); if (!P || !tiene(P.dudas, c.tipo) || ya.has(c.quien) || !c.hecha && obra) continue; ya.add(c.quien); if (!c.hecha) obra = true; k.lotes[id] = { quien: c.quien, tipo: c.tipo, dia: dia(c.dia), hecha: !!c.hecha, consejo: !!c.consejo }; }
      const q = co.propuesta, P = PROYECTOS.find(p => p.quien === q?.quien); if (P && !ya.has(q.quien)) k.propuesta = { quien: q.quien, dia: dia(q.dia), tipo: tiene(P.dudas, q.tipo) ? q.tipo : null };
      const h = co.hoy, lista = l => (Array.isArray(l) ? l : []).filter(x => LOTES.includes(x)); if (h && typeof h === 'object') k.hoy = { dia: dia(h.dia), encargos: lista(h.encargos), tomado: lista(h.tomado), vendido: Object.fromEntries(Object.entries(h.vendido || {}).filter(([, v]) => Number.isFinite(v)).slice(0, 200).map(([x, v]) => [x.slice(0, 40), ent(v, 0, 99)])) };
      if (tiene(LIBROS, co.libro?.id)) k.libro = { dia: dia(co.libro.dia), id: co.libro.id };
    }
  }
  // Desde la versión 13: las zonas de fuera del pueblo
  const zo = d.zonas; if (zo && typeof zo === 'object') {
    const v = n.zonas, l = (q, max) => (Array.isArray(q) ? q : []).filter(i => Number.isInteger(i) && i >= 0 && i < max); if (l(zo.estatuas, 4).length === 4) v.estatuas = l(zo.estatuas, 4); v.cofre = !!zo.cofre; v.vistas = [...new Set(Array.isArray(zo.vistas) ? zo.vistas : [])].filter(id => NIEBLA.some(q => q[0] === id)); v.mosaico = ent(zo.mosaico, 0, MOSAICO.teselas); v.cometa = Number.isInteger(zo.cometa) && zo.cometa >= 0 && zo.cometa < 4 ? zo.cometa : null;
    v.flota = { dia: dia(zo.flota?.dia), hechos: l(zo.flota?.hechos, 20) }; v.petanca = { jugadas: ent(zo.petanca?.jugadas, 0, 1e6), ganadas: ent(zo.petanca?.ganadas, 0, 1e6), premio: dia(zo.petanca?.premio) };
  }
  n.farol = !!d.farol; n.tutorial = d.version === 1 ? TUTORIAL.findIndex(t => t.id === 'labrar') : Math.floor(num(d.tutorial, 0, -1, TUTORIAL.length - 1));
  n.ajustes = { dia: Object.hasOwn(DURACION_DIA, d.ajustes?.dia) ? d.ajustes.dia : 'normal', zoom: num(d.ajustes?.zoom, 1, 0.6, 3), sonido: d.ajustes?.sonido !== false, graficos: ['alta', 'media', 'ligera'].includes(d.ajustes?.graficos) ? d.ajustes.graficos : 'auto' };
  return n;
}

/** Guarda ahora. Devuelve false si el navegador no lo permite. */
export function guardar() {
  if (!juego.partida || !sesion.jugando) return false;
  juego.partida.ultima = Date.now(); try { localStorage.setItem(CLAVE_PARTIDA, JSON.stringify(juego.partida)); avisar('guardado', true); return true; }
  catch { avisar('guardado', false); return false; }
}
export function leer() {
  try { const t = localStorage.getItem(CLAVE_PARTIDA); return t ? revisar(JSON.parse(t)) : null; } catch { return null; }
}
export const comoTexto = () => JSON.stringify(juego.partida);
export function desdeTexto(t) {
  let d; try { d = JSON.parse(t); } catch { throw new Error('No se puede leer: el texto está incompleto o no es una partida.'); }
  return revisar(d);
}
/** Descarga la partida como archivo. Devuelve false si no se puede desde esta página. */
export async function descargar() {
  const nombre = `${juego.partida.pueblo.normalize('NFD').replace(/[^\w ]/g, '').trim().replace(/ +/g, '-') || 'pueblo'}-dia-${juego.partida.dia}.json`;
  if (window.claude?.use) { // publicada en claude.ai: la descarga pasa por la página
    const d = await window.claude.use('downloads'); if (!d) return false;
    await d.save({ filename: nombre, data: comoTexto() }); return true;
  }
  const u = URL.createObjectURL(new Blob([comoTexto()], { type: 'application/json' }));
  const a = document.createElement('a'); a.href = u; a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2000);
  return true;
}
