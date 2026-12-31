// t143 — v0.460: barra nueva de nivel 3 (Clase, Plan, Competición), guardado en la cuenta y arranque sin botones viejos.
const fs = require('fs');
const { APP } = require('./_rutas');
const S = fs.readFileSync(process.env.APP || APP, 'utf8');
const JS = S.slice(S.indexOf('<script>') + 8, S.lastIndexOf('</script>'));
let n = 0;
const ok = (c, m) => { if (!c) { console.error('❌ t143: ' + m); process.exit(1); } n++; };
function grab(name) { const i = JS.indexOf('function ' + name + '('); ok(i >= 0, 'falta ' + name); let d = 0;
  for (let k = JS.indexOf('{', i); k < JS.length; k++) { if (JS[k] === '{') d++; else if (JS[k] === '}') { d--; if (!d) return JS.slice(i, k + 1); } } }
// La barra, por rol, con el código real
const barra = (vid, tec) => new Function('nivelPermitido', '_vidPermitido', "var NAV_ORDEN_DEFECTO = ['asistencia','sesiones','inicio','videos','tecnica'];" + grab('_navOrden') + ';return _navOrden();')(() => tec, () => vid).join();
ok(barra(true, true) === 'asistencia,clase,inicio,miplan,competicion', 'nivel 3: Asistencia · Clase · Inicio · Plan · Competición');
ok(barra(false, false) === 'asistencia,sesiones,inicio', 'nivel 2 conserva su barra');
// Arranque: sin botones escritos a mano
ok(/<nav id="appnav" class="appnav oculto"><\/nav>/.test(S), 'la barra arranca vacía y escondida');
ok(/localStorage\.removeItem\('padel-barra'\)/.test(grab('updateBottomNav')), 'la barra guardada se olvida al salir');
// Juntar dos dispositivos, con el código real
const W = new Function("var CL_NUBE = { clG:'~grupos', clS:'~semanas' };" + ['_clHay', '_clJuntaG', '_clJuntaS', '_clBajar', '_clSubir'].map(grab).join(';') + ';return { baja:_clBajar, sube:_clSubir };')();
const p = { notasDia: { 'avanzado|2026-10-05': 'n' }, clG: { 7: { prep: null, pu: 5, hist: [{ id: 1, u: 1, fecha: '2026-10-01', rep: [] }] } }, clS: { avanzado: { '2026-10-05': { c: [], t: '', u: 9 } } } };
const nube = { 'avanzado|2026-10-05': 'n', '~grupos': { 7: { prep: { sid: 3 }, pu: 4, hist: [{ id: 2, u: 2, fecha: '2026-10-02' }, { id: 1, u: 0, fecha: '2026-10-01', rep: [8] }] } }, '~semanas': { avanzado: { '2026-10-05': { c: ['fondo'], t: '', u: 8 }, '2026-10-12': { c: ['volea'], t: '', u: 1 } } } };
ok(W.baja(p, nube) === true, 'avisa de que aquí hay algo que falta en la cuenta');
ok(Object.keys(nube).join() === 'avanzado|2026-10-05', 'los grupos no se mezclan con las notas de clase');
ok(p.clG[7].hist.map(h => h.id).join() === '1,2' && p.clG[7].hist[0].rep.length === 0 && p.clG[7].prep === null, 'las clases se suman y manda lo más nuevo');
ok(p.clS.avanzado['2026-10-05'].c.length === 0 && p.clS.avanzado['2026-10-12'].c[0] === 'volea', 'una semana quitada no resucita');
const sube = W.sube(p);
ok(sube['avanzado|2026-10-05'] === 'n' && sube['~grupos'][7].hist.length === 2, 'sube notas y grupos juntos');
ok(W.baja(p, JSON.parse(JSON.stringify(sube))) === false, 'si está todo, no vuelve a subir');
ok(W.sube({ notasDia: p.notasDia }) === p.notasDia, 'quien no usa Clase sube lo mismo que antes');
ok(/if \(!_clHay\(p\)\) \{ sigue\(p\); return; \}/.test(grab('_clAntesDeSubir')), 'sin grupos guardados, sigue tal cual');
ok(/escribirPlan\(p, true\); _bgUpsertCompDias\(p\)/.test(grab('_clEscribir')), 'guardar un grupo no toca el plan del club');
// Festivos
ok(/_clCerrado\(g, f\)/.test(grab('_clProx')) && /_dscEsSinClase/.test(grab('_clCerrado')), 'la próxima clase salta festivos y clases anuladas');
console.log('t143 OK — ' + n + ' comprobaciones');
