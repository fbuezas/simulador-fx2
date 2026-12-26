// Modo LINK: pasa programas y respaldos por archivos, en lugar del cable. Se incluye dentro de app.js.
//@incluir fichas.js
const DATO = () => CAS.MA('Data ERROR'), enlNombre = s => s.replace(/[^\wθ]/g, '').toUpperCase().slice(0, 8);
const enlRespaldo = 'fx2-simulador'; // marca de los respaldos en JSON
// Descarga un archivo de texto. En Android y en la aplicación de escritorio va a la carpeta Descargas
async function enlBaja(nombre, texto) {
  const b = new TextEncoder().encode(texto); if (window.Android) { if (!Android.guardar(nombre, btoa(Array.from(b, c => String.fromCharCode(c)).join('')))) throw CAS.MA('Save ERROR'); return; }
  if (escritorio) return void await escritorio('guardar', { nombre, datos: [...b] }); bajaBlob(nombre, new Blob([b], { type: 'application/octet-stream' }));
}
const bajaBlob = (nombre, b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
// El navegador sólo abre el selector de archivos después de un toque completo, y las teclas actúan al apoyar el dedo
const conToque = f => { const u = navigator.userActivation; if (u ? u.isActive : false) f(); else window.addEventListener('click', f, { once: true, capture: true }); };
function enlSube(cb) { const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.style.display = 'none'; document.body.appendChild(i); const fin = () => i.remove(); i.addEventListener('cancel', fin); i.addEventListener('change', async () => { const F = [...i.files]; fin(); await intentoA(async () => cb(await Promise.all(F.map(async f => [f.name, f.size > 4e6 ? null : new Uint8Array(await f.arrayBuffer())])))); redibujar(); }); conToque(() => i.click()); }
const intentoA = async f => { try { return await f(); } catch (e) { intento(() => { throw e; }); } };
// Un archivo → { P: [[nombre, programa], …] } o { R: respaldo }
function enlLee(nombre, b) {
  if (!b) throw CAS.MA('Memory ERROR'); let s; try { s = new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { s = new TextDecoder('windows-1252').decode(b); } if (/[\0-\x08\x0e-\x1f]/.test(s)) throw DATO(); s = s.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  if (/^\s*%Header Record$/m.test(s.slice(0, 200))) { const P = FICHA.deCat(s); if (!P.length) throw DATO(); return { P }; }
  if (s[0] === '{' && s.includes(enlRespaldo)) { let R; try { R = JSON.parse(s); } catch (e) { throw DATO(); } const b = DEF(), d = R.datos, T = x => Array.isArray(x) ? 'lista' : typeof x; if (R.tipo !== enlRespaldo || T(d) !== 'object' || !d || Object.keys(b).some(k => k !== 'ans' && b[k] !== null && k in d && T(d[k]) !== T(b[k])) || Object.values(d.prog || {}).some(p => typeof p !== 'string')) throw DATO(); return { R }; }
  return { P: [[nombre.replace(/\.[^.]*$/, ''), s.replace(/\n$/, '')]] };
}
// Guarda los programas recibidos; antes pregunta por cada uno que ya existe. Lo que no se acepta se saltea
function enlPone(P) {
  const N = {}; P.forEach(([n, s], i) => { N[enlNombre(n) || 'PROG' + (i + 1)] = s; }); const R = Object.keys(N).filter(n => n in D.prog && D.prog[n] !== N[n]);
  const fin = () => { const n = Object.keys(N); if (!n.length) return; const viejos = n.filter(q => q in D.prog); if (memProgs(N) - memProgs(Object.fromEntries(viejos.map(q => [q, D.prog[q]]))) > memLibre()) throw CAS.MA('Memory ERROR'); Object.assign(D.prog, N); memVivo(['prog']); guardar(); aviso = n.length === 1 ? n[0] + ' OK' : n.length + ' Programs'; };
  const paso = k => k < R.length ? memPregunta(['[' + R[k].padEnd(8) + ']', 'Already Exists', 'Overwrite OK?'], () => paso(k + 1), () => { delete N[R[k]]; paso(k + 1); }) : fin(); intento(() => paso(0));
}
function enlRecibe(F) {
  const L = F.map(([n, b]) => enlLee(n, b)), r = L.find(x => x.R); if (r) return memPregunta(['Overwrite OK?', ' All Current Data'], () => { const R = r.R; memRestaura(JSON.stringify(R.datos)); if (R.almacen && R.almacen.prog) memGraba({ prog: R.almacen.prog, back: R.almacen.back || null }); memListo(); });
  enlPone(L.flatMap(x => x.P));
}
const LINK = {
  nom: 'LINK', setup: memSetup, draw() { txt('Communication', 1, 0); ['Transmit programs', 'Receive files', 'Backup all data'].forEach((s, i) => txt('F' + (i + 1) + ':' + s, 1, 17 + i * 9)); barra(['!TRAN', '!RECV', '!BACK']); },
  key(c) {
    if (c === 'F1') { if (!Object.keys(D.prog).length) { aviso = 'No Programs'; return; } Object.assign(enlManda, { i: 0, sel: new Set() }); modo = enlManda; } if (c === 'F2') enlSube(enlRecibe);
    if (c === 'F3') intentoA(async () => { await enlBaja('fx2-respaldo.json', JSON.stringify({ tipo: enlRespaldo, version: 1, datos: D, almacen: memAlm })); memListo(); }).then(redibujar); if (c === 'EXIT') ir(MENU);
  }
};
// Lista para elegir qué programas mandar: uno solo sale como .txt; varios, juntos en un .cat
const enlManda = {
  nom: 'TRANSMIT', vuelve: LINK, i: 0, sel: new Set(), get L() { return Object.keys(D.prog).sort(); },
  draw() { txt('Transmit', 1, 0); memLista(this.L.map(n => [(this.sel.has(n) ? '▶' : ' ') + n, D.prog[n].length + 24]), this.i, memLibre()); barra(['!SEL', '!ALL', '', '', '', '!TRAN']); },
  key(c) {
    const L = this.L, n = L[this.i]; memMueve(this, c, L.length); if (c === 'EXIT') modo = this.vuelve; if (c === 'F1' && !this.sel.delete(n)) this.sel.add(n); if (c === 'F2') this.sel = new Set(this.sel.size === L.length ? [] : L);
    if (c === 'F6' || c === 'EXE') { const N = this.sel.size ? L.filter(q => this.sel.has(q)) : [n]; intentoA(async () => { await (N.length === 1 ? enlBaja(N[0] + '.txt', D.prog[N[0]]) : enlBaja('fx2-programas.cat', FICHA.aCat(N.map(q => [q, D.prog[q]])))); memListo(); }).then(redibujar); }
  }
};
