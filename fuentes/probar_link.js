// node probar_link.js — ida y vuelta de programas por los códigos de la calculadora y por archivos .cat
const F = require('./fichas.js'), B = require('./basic.js'); let bien = 0, mal = 0;
const t = (n, g, w) => { if (g === w) bien++; else { mal++; console.log('MAL', n, '\n  dio ', JSON.stringify(g), '\n  esp.', JSON.stringify(w)); } };
const hex = s => [...F.aBytes(s)].map(b => b.toString(16).padStart(2, '0')).join(' ');
t('códigos', hex('ClrText\n"X=A-1"?→X'), 'f7 18 0d 22 58 3d 41 99 31 22 3f 0e 58');
t('menos', hex('-5-A×-2'), '87 35 99 41 a9 87 32');
t('Int -5', hex('Int -5'), 'a6 87 35');
t('For', hex('For 1→I To 9'), 'f7 04 31 0e 49 f7 05 39');
t('And', hex('If A>1 And B<2'), 'f7 00 41 3e 31 7f b0 42 3c 32');
t('Y₁', hex('Y₁₂+1'), '7f f0 31 32 89 31');
t('r₁ Xt₂', hex('r₁+Xt₂'), '7f f1 31 89 7f f2 32'); t('File', hex('File 3'), 'f7 ba'); t('P(', hex('Ρ(1)'), 'fb 31 29'); t('regresión', hex('aX+b'), 'c8 58 89 c9'); t('e²', hex('e²'), 'a5 31 8b');
for (const [s, e] of [['ClrMat A', 'Sin código: ClrMat'], ['SinReg List 1,List 2', 'Sin código: SinReg'], ['1→c₀', 'Sin código: ₀']]) { let m = 'pasó'; try { hex(s); } catch (x) { m = x.message; } t('no existe ' + s, m, e); }
// Las palabras que entiende el Basic y tienen código vuelven iguales
for (const w of new Set(Object.values(B.PALABRAS).flat())) { let b; try { b = F.aBytes(w); } catch (e) { continue; } const v = F.deBytes(b).trim(); if (w !== 'e' && !/→/.test(w)) t('palabra ' + w, v, w); }
t('palabra entre comillas', hex('"If To"'), '22 49 66 20 54 6f 22');
t('sin(', F.deBytes([0x81, 0x28, 0x58, 0x29, 0x0d, 0x81, 0x58]), 'sin(X)\nsin X');
t('corta en FF', F.deBytes([0x41, 0xff, 0x42]), 'A');
const lib = '%Header Record\r\nFormat:TXT\r\nCommunication SW:0\r\nData Type:PG\r\nCapacity:20\r\nFile Name:HOLA\r\nGroup Name:\r\nPassword:\r\nOption1:NL\r\n%Data Record\r\n\\ClrText\r\n\\Locate 1,1,"HOLA"\r\n\\If A\\>=1 \\And B\r\n\\Then \\sin X\\Disp\r\n\\IfEnd\r\n%End\r\n%Header Record\r\nData Type:PG\r\nFile Name:DOS\r\n%Data Record\r\n1\\->A\r\n%End\r\n';
t('.cat ajeno', JSON.stringify(F.deCat(lib)), JSON.stringify([['HOLA', 'ClrText\nLocate 1,1,"HOLA"\nIf A≥1 And B\nThen sin X◢\nIfEnd'], ['DOS', '1→A']]));
// Los ejemplos vuelven de un .cat haciendo exactamente lo mismo, y las líneas en blanco del final no importan
const limpio = s => JSON.stringify(B.compilar(s).codigo.map(i => ({ ...i, f: i.f && String(i.f), a: 0, b: 0, h: 0 })));
for (const [n, s] of Object.entries(B.EJEMPLOS)) { const [[m, r]] = F.deCat(F.aCat([[n, s]])); t(n + ' nombre', m, n); t(n + ' .cat', r.replace(/ /g, ''), s.replace(/ /g, '').replace(/\n$/, '') + (r.endsWith('\n') ? '\n' : '')); t(n + ' compila igual', limpio(r), limpio(s)); }
for (const f of F.FICHAS) if (f.k > 0x7f) { const b = f.k > 255 ? [f.k >> 8, f.k & 255] : [f.k]; t('ficha ' + f.k.toString(16), F.deBytes(b), f.t); }
console.log(bien + ' bien, ' + mal + ' mal'); process.exit(mal ? 1 : 0);
