// Modo RECUR: sucesiones por término general o por recurrencia de dos y tres términos; tabla, gráficos y telaraña. Se incluye dentro de app.js.
// En las fórmulas los símbolos se escriben n, aₙ, bₙ, cₙ, aₙ₊₁…; acá se agregan sus dibujos a las dos tipografías (en la chica ᵃᵇᶜₙ son minúsculas).
Object.assign(F57, { 'ₙ': [0, 56, 8, 48, 0], '₊': [0, 16, 56, 16, 0] }); Object.assign(F35, { 'ₙ': [0, 6, 5, 5, 5], 'ᵃ': [0, 3, 5, 5, 3], 'ᵇ': [4, 4, 6, 5, 6], 'ᶜ': [0, 3, 4, 4, 3] });
const rcSt = () => { const d = D.recur || (D.recur = {}); if (!d.F) Object.assign(d, { t: 1, F: [0, 1, 2].map(() => [0, 1, 2].map(() => ({ s: '', on: true }))), ini: 1, fin: 5, b: 0, v: {}, str: [0, 0, 0], sigma: 'Off' }); return d; };
const RC = 'abc', rcSuf = ['ₙ', 'ₙ₊₁', 'ₙ₊₂'], rcNom = (k, t = rcSt().t) => RC[k] + rcSuf[t], rcCab = (k, t) => (k < 0 ? 'ₙ' : 'ᵃᵇᶜ'[k] + 'ₙ') + (t ? '+' + t : '');
const rcTrozos = s => s.split(/([abc]ₙ(?:₊₁)?)/).flatMap((q, i) => i % 2 ? [q] : trozos(q)), rcEd = s => new Ed(rcTrozos(s));
// Símbolos que admite cada tipo, en el orden del menú n.aₙ··
const rcSim = t => ['n', ...[...RC].flatMap(c => t === 2 ? [c + 'ₙ', c + 'ₙ₊₁'] : [c + 'ₙ'])];
// El analizador no conoce estos símbolos: van como (@+k) y después se cambian en el árbol por variables con su nombre
function rcLee(s, t) {
  const S = rcSim(t), u = new Set(), { e, to } = CAS.parse(expan(rcTrozos(s).map(w => { if (w === '@') throw CAS.MA('Syn ERROR'); const k = S.indexOf(w); if (k < 0 && /^[abc]ₙ/.test(w)) throw CAS.MA('Syn ERROR'); return k < 0 ? w : '(@+' + k + ')'; }).join('')), true);
  const r = x => { if (Array.isArray(x)) return x.map(r); if (!x || typeof x !== 'object') return x; if (x.t === '+' && x.a[0].t === 's' && x.a[0].s === '@') { const n = S[x.a[1].v]; u.add(n); return CAS.S(n); } const o = { ...x }; for (const k of ['a', 'b', 'e', 'l', 'r']) if (o[k] && typeof o[k] === 'object') o[k] = r(o[k]); return o; };
  if (to || !['n', 'f', 's', '+', '*', '^', 'fn'].includes(e.t)) throw CAS.MA('Syn ERROR'); return { e: r(e), u };
}
const rcEval = (e, E, k = K()) => { const v = CAS.tryN(e, E, k); return Number.isFinite(v) ? v : NaN; };
// Términos desde el primero hasta End: {act: sucesiones elegidas, N: valores de n, T: [términos de cada una]}
function rcCalc() {
  const d = rcSt(), { t, ini, fin } = d, F = d.F[t], act = [0, 1, 2].filter(k => F[k].s && F[k].on); if (!act.length) throw CAS.MA('No Function');
  const i0 = t ? d.b : ini; if (ini < i0 || fin < ini || fin - ini > 500 || fin > 5000) throw CAS.MA('Rng ERROR');
  const P = [], ord = [], ve = (k, cam) => { if (t ? P[k] : ord.includes(k)) return; if (!F[k].s) throw CAS.MA('Var ERROR'); if (cam.includes(k)) throw CAS.MA(); P[k] = P[k] || rcLee(F[k].s, t); for (const w of P[k].u) if (w !== 'n' && (!t || w[0] !== RC[k])) ve(RC.indexOf(w[0]), [...cam, k]); ord.push(k); };
  act.forEach(k => ve(k, [])); const E = entorno(), an = K(), A = [[], [], []];
  for (let q = i0; q <= fin; q++) {
    E.n = q - t; if (t) for (const k of ord) for (let j = 0; j < t; j++) E[RC[k] + rcSuf[j]] = A[k][q - i0 - t + j];
    for (const k of ord) { const v = t && q - i0 < t ? +(d.v[RC[k] + q] || 0) : rcEval(P[k].e, E, an); A[k].push(v); if (!t) E[RC[k] + 'ₙ'] = v; }
  }
  const N = Array.from({ length: fin - ini + 1 }, (_, i) => ini + i); return { t, act, N, T: A.map(L => L.slice(ini - i0)), F: F.map(f => f.s) };
}
const rcSuma = L => { let s = 0; return L.map(v => s += v); };

const RECUR = {
  nom: 'RECUR', i: 0, ed: null, get F() { const d = rcSt(); return d.F[d.t]; },
  setup: () => [{ n: 'Σ Display', v: () => rcSt().sigma, ops: ONOFF.map(([r, v]) => ['!' + r, () => { rcSt().sigma = v; }]) }, F_GRAF[0], F_ANG(['Deg', 'Rad', 'Gra']), ...F_EJES, F_DISP],
  ins(s) { this.ed = this.ed || new Ed(); if (s === 'X') s = 'n'; this.ed.ins(s); }, GT() { if (this.fija()) intento(() => RCTAB.abrir()); }, salir() { this.ed = null; },
  draw() {
    const { t } = rcSt(); rect(0, 0, W, 8, 1); chico('RECURSION', 3, 1, 0); chico(rcCab(0, t) + '=', 106, 1, 0);
    this.F.forEach((f, k) => { const y = 9 + k * 16, n = rcNom(k), x = n.length * 6, m = Math.floor((W - x - 7) / 6), s = k === this.i; txt(n, 0, y); if (f.s && f.on) { rect(x, y - 1, 6, 8, 1); txt('=', x, y, 0); } else txt(f.s ? '=' : ':', x, y); if (s && this.ed) pintaEd(this.ed, x + 7, y, 2, Math.max(0, this.ed.lineas(m).cu[0] - 1)); else { txt(f.s.slice(0, m), x + 7, y); txt(f.s.slice(m, 2 * m), x + 7, y + 8, 1, 56); if (s) for (let a = 0; a < x; a++) for (let b = 0; b < 8; b++) px(a, y + b - 1, -1); } });
    barra(this.ed ? ['!ₙ', '!ᵃₙ', '!ᵇₙ', 'ₙ.ᵃₙ·', '!RANG', '!TABL'] : ['!SEL', '!DEL', 'TYPE', 'ₙ.ᵃₙ·', '!RANG', '!TABL']);
  },
  fija() { if (!this.ed) return true; return intento(() => { const s = this.ed.s.trim(), f = this.F[this.i]; if (s) rcLee(s, rcSt().t); f.s = s; f.on = true; this.ed = null; guardar(); return true; }); },
  rango() {
    const d = rcSt(), t = d.t, nom = () => t === 2 ? [...RC].flatMap(c => [c + d.b, c + (d.b + 1)]) : t ? [...RC].map(c => c + d.b) : [], ver = n => n[0] + SUB[+n[1]], N = nom().length;
    const C = [['Start', d.ini], ['End', d.fin], ...nom().map(n => [ver(n), d.v[n] || 0]), ...(t === 1 ? [...RC].map((c, k) => [c + 'ₙStr', d.str[k]]) : [])], toma = () => nom().forEach((n, i) => { d.v[n] = C[2 + i][1]; });
    const pone = b => (_, i, f) => { if (!f.fija()) return; toma(); d.b = b; nom().forEach((n, k) => { C[2 + k][0] = ver(n); C[2 + k][1] = d.v[n] || 0; }); };
    formulario('TABLE RANGE ' + rcCab(-1, t), C, L => { toma(); if (t === 1) d.str = L.slice(2 + N); if (L[0] % 1 || L[1] % 1 || L[1] < L[0]) throw CAS.MA('Rng ERROR'); d.ini = L[0]; d.fin = L[1]; }, { sale: true, barra: t ? ['!ᵃ0', '!ᵃ1', '', '', '', ''] : ['', '', '', '', '', ''], ...(t ? { F1: pone(0), F2: pone(1) } : {}) });
  },
  key(c) {
    const e = this.ed, d = rcSt(), sim = () => abrirF(3, rcSim(d.t));
    if (e) { if (c === 'DEL') return e.del(); if (c === 'LEFT') return e.mover(-1); if (c === 'RIGHT') return e.mover(1); if (c === 'EXIT') { this.ed = null; return; } if (c === 'AC') return void e.set(''); if (c === 'INS') { e.pisar = !e.pisar; return; } if (/^F[123]$/.test(c)) return this.ins(['n', 'aₙ', 'bₙ'][+c[1] - 1]); }
    if (c === 'F4') return sim(); if (c === 'OPTN') return opciones([[['CALC', L_CALC.slice(0, 4)], ['NUM', L_NUM], ['HYP', L_HYP], ['PROB', L_PROB], ['ANGL', L_ANGL.slice(0, 3)]]]); if (c === 'VARS') return oVARS();
    if (!this.fija()) return; const f = this.F[this.i], borra = () => { d.F[d.t][this.i] = { s: '', on: true }; guardar(); };
    if (c === 'UP') this.i = (this.i + 2) % 3; if (c === 'DOWN' || c === 'EXE' && e) this.i = (this.i + 1) % 3; else if (c === 'EXE' || c === 'F6') return void intento(() => RCTAB.abrir());
    if (c === 'RIGHT') this.ed = Object.assign(rcEd(f.s), { c: 0 }); if (c === 'LEFT') this.ed = rcEd(f.s); if (c === 'DEL') borra(); if (c === 'EXIT') return ir(MENU);
    if (c === 'F1' && f.s) { f.on = !f.on; guardar(); } if (c === 'F2' && f.s) abrir('DELETE ' + rcCab(this.i, d.t) + '?', [['Si', borra], ['No', () => {}]]);
    if (c === 'F3') abrirF(2, [0, 1, 2].map(t => [rcNom(0, t) + '=', () => { d.t = t; this.i = 0; guardar(); }])); if (c === 'F5') this.rango();
  }
};

const RCTAB = {
  nom: 'RECUR TABLE', r: 0, c: 0, abrir() { this.calc(); this.r = this.c = 0; this.vuelve = RECUR; capa = null; modo = this; }, firma: () => rcSt().sigma + D.ang,
  calc() { const q = this.q = rcCalc(), S = rcSt().sigma === 'On'; this.k = this.firma(); this.col = [{ n: rcCab(-1, q.t), v: q.N }, ...q.act.flatMap(k => [{ n: rcCab(k, q.t), v: q.T[k] }, ...(S ? [{ n: 'Σ' + rcCab(k, q.t), v: rcSuma(q.T[k]) }] : [])])]; this.c = Math.min(this.c || 0, this.col.length - 1); },
  draw() {
    if (this.k !== this.firma()) this.calc(); const n = this.q.N.length, m = Math.min(4, this.col.length), c0 = Math.max(0, Math.min(this.c - 2, this.col.length - m)), r0 = Math.max(0, Math.min(this.r - 2, n - 4)), x1 = 13 + m * 27;
    for (let k = 0; k < m; k++) { const C = this.col[k + c0], x = 13 + k * 27; chico(C.n, x + 13 - C.n.length * 2, 2); rect(x + 1, 8, 25, 1, 1); for (let i = 0; i < 4 && i + r0 < n; i++) { const s = corto(C.v[i + r0], 6).replace('ᴇ', 'E'), y = 12 + i * 8, sel = k + c0 === this.c && i + r0 === this.r; if (sel) rect(x + 1, y - 1, 25, 7, 1); chico(s, x + 26 - s.length * 4, y, sel ? 0 : 1); } }
    const a = r0 ? 10 : 11, b = r0 + 4 < n ? 43 : 42; rect(11, a, 1, b - a, 1); rect(x1, a, 1, b - a, 1); if (!r0) { rect(11, 11, 3, 1, 1); rect(x1 - 1, 11, 2, 1, 1); } if (r0 + 4 >= n) { rect(11, 42, 3, 1, 1); rect(x1 - 1, 42, 2, 1, 1); }
    const v = this.col[this.c].v[this.r], s = Number.isFinite(v) ? fmt(v) : 'ERROR', g = rcSt().sigma === 'On' ? '' : '!'; txt(s, W - s.length * 6, 47); barra(['!Re-T', '!DEL·A', '', this.q.t === 1 ? '!WEB' : '', g + 'G·CON', g + 'G·PLT']);
  },
  GT() { intento(() => RCGRAF.abrir('con')); },
  // guarda en una lista la columna del cursor
  lista() { pedir('List No.(1-20)?', s => { const k = evalNum(s), L = this.col[this.c].v; if (k % 1 || k < 1 || k > 20) throw CAS.MA('Arg ERROR'); if (!L.every(Number.isFinite)) throw CAS.MA(); D.listas[k] = L.slice(); guardar(); avisar('LIST' + k); }); },
  key(c) {
    const n = this.q.N.length, m = this.col.length; if (c === 'UP') this.r = (this.r + n - 1) % n; if (c === 'DOWN' || c === 'EXE') this.r = (this.r + 1) % n; if (c === 'LEFT') this.c = (this.c + m - 1) % m; if (c === 'RIGHT') this.c = (this.c + 1) % m;
    if (c === 'EXIT' || c === 'AC') modo = this.vuelve; if (c === 'OPTN') opciones([[['LMEM', () => { capa = null; this.lista(); }]]]);
    if (c === 'F1') intento(() => this.abrir()); if (c === 'F2') abrir('DELETE TABLE?', [['Si', () => { modo = this.vuelve; }], ['No', () => {}]]); if (c === 'F4' && this.q.t === 1) intento(() => RCGRAF.abrir('web'));
    if (c === 'F5' || c === 'F6') { const f = +c[1] - 1, g = s => () => intento(() => RCGRAF.abrir(f === 4 ? 'con' : 'plt', s)); if (rcSt().sigma === 'On') abrirF(f, [['aₙ', g(false)], ['Σaₙ', g(true)]]); else g(false)(); }
  }
};

// Pantalla de gráficos: hereda de GRAF el zoom, los dibujos y el puntero. Tipos: con (líneas), plt (puntos) y web (telaraña)
const RCGRAF = {
  __proto__: GRAF, nom: 'RECUR GRAPH', buf: new Uint8Array(W * H), limpio() { GRAF.limpio.call(this); this.tz = null; }, firma: () => JSON.stringify([D.vw, D.cfg, D.ang]),
  series(q, g, sig) { // lo que se dibuja: puntos de cada sucesión o la función de la telaraña
    let L;
    if (g === 'web') L = q.act.map(k => { const { e, u } = rcLee(q.F[k], 1), v = RC[k] + 'ₙ'; if ([...u].some(w => w !== v)) throw CAS.MA('Arg ERROR'); const E = entorno(), an = K(); return { k, n: rcNom(k, 1), ty: 'Y=', s: q.F[k], f: x => { E[v] = x; return rcEval(e, E, an); } }; });
    else L = q.act.map(k => { const T = sig ? rcSuma(q.T[k]) : q.T[k]; return { k, n: (sig ? 'Σ' : '') + rcNom(k, q.t), ty: 'Y=', s: sig ? '' : q.F[k], p: q.N.map((x, i) => [x, T[i]]).filter(p => Number.isFinite(p[1])) }; });
    return L;
  },
  abrir(g, sig = false) {
    const L = this.series(RCTAB.q, g, sig); this.g = g; this.sig = sig; this.L = L; this.plano = null; this.vuelve = RCTAB; this.pg = 0; this.orig = { ...D.vw }; this.prev = null; this.limpio(); capa = null; modo = this; this.pinta(); },
  pinta() { // la tela se borra al volver a dibujar
    if (this.k && this.ka !== D.ang) { this.k = null; RCTAB.calc(); return this.abrir(this.g, this.sig); } const s = LCD.slice(); this.k = this.firma(); this.ka = D.ang; this.L.forEach(l => { l.w = { x: rcSt().str[l.k], y: 0, p: 0 }; }); cls(); try { ejes(); this.dibuja(); } finally { this.buf.set(LCD); LCD.set(s); }
  },
  dibuja() { if (this.g === 'web') { curva(x => x); this.L.forEach(l => curva(l.f)); return; } for (const l of this.L) { let a = null; for (const [x, y] of l.p) { const p = [lim(pxX(x)), lim(pxY(y))]; if (this.g === 'con' && a) linea(a[0], a[1], p[0], p[1]); else px(Math.round(p[0]), Math.round(p[1])); a = p; } } },
  marca() { const l = this.L[this.tz.k], y = { n: l.n, ty: l.ty, s: l.s }; if (!l.s) y.ty = 'Y '; this.pts = l.w && this.g === 'web' ? (l.w.p ? { t: '', L: [[l.w.x, l.w.y]], i: 0, y } : null) : l.p.length ? { t: '', L: l.p, i: this.tz.i = Math.min(this.tz.i, l.p.length - 1), y } : null; },
  // un tramo por EXE: vertical hasta la curva y horizontal hasta y = x
  teje() { const l = this.L[this.tz.k], w = l.w; if (!w.p) { w.p = 1; return this.marca(); } const v = w.p % 2, x = v ? w.x : w.y, y = v ? l.f(w.x) : w.y; if (!Number.isFinite(y) || Math.abs(y) >= 1e100) { aviso = 'Ma ERROR'; return; } this.sobre(() => linea(lim(pxX(w.x)), lim(pxY(w.y)), lim(pxX(x)), lim(pxY(y)))); Object.assign(w, { x, y, p: w.p + 1 }); this.marca(); },
  draw() {
    if (this.k !== this.firma()) { this.limpio(); this.pinta(); } GRAF.draw.call(this); if (this.pts || this.mar || this.pun || this.msg) return;
    if (this.tz) { const l = this.L[this.tz.k], s = (l.n + '=' + l.s).slice(0, 21); rect(0, 56, W, 8, 0); rect(0, 0, s.length * 6 + 1, 8, 0); txt(s, 0, 0); } else if (!this.pg) barra(['!TRACE', 'ZOOM', 'SKTCH', '!Re-G', '!TABL', '!▷']);
  },
  mZoom() { GRAF.mZoom.call(this); if (this.g === 'web') return; const it = menu.items.find(i => i[0] === 'Auto'); it[1] = () => { const P = this.L.flatMap(l => l.p); if (!P.length) return; const m = (f, k) => P.reduce((s, p) => f(s, p[k]), P[0][k]), ab = k => { let a = m(Math.min, k), b = m(Math.max, k); if (a === b) { a--; b++; } return [a - (b - a) * .05, b + (b - a) * .05]; }, [xmin, xmax] = ab(0), [ymin, ymax] = ab(1); this.ventana({ xmin, xmax, ymin, ymax }); }; },
  GT() { modo = RCTAB; },
  key(c) {
    const fn = /^F\d/.test(c), n = this.L.length;
    if (this.tz && !fn && c !== 'EXIT' && c !== 'AC') { const t = this.tz, dx = { LEFT: -1, RIGHT: 1 }[c] || 0, dy = { UP: -1, DOWN: 1 }[c] || 0; if (this.g === 'web') { if (c === 'EXE') return this.teje(); } else t.i = Math.max(0, t.i + dx); if (dy) t.k = (t.k + n + dy) % n; return this.marca(); }
    if (this.tz && (c === 'EXIT' || c === 'AC')) return this.limpio(); if (this.pun || this.mar) { if (!fn) return GRAF.key.call(this, c); }
    if (fn && !this.pg) { if (c === 'F1') { const era = this.tz; this.limpio(); if (!era && this.L.some(l => this.g === 'web' || l.p.length)) { this.tz = { k: this.L.findIndex(l => this.g === 'web' || l.p.length), i: 0 }; this.marca(); } return; } if (c === 'F4') { this.limpio(); return this.pinta(); } if (c === 'F5') { modo = RCTAB; return; } }
    GRAF.key.call(this, c);
  }
};
