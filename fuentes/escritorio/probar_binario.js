// node probar_binario.js <ejecutable> — abre la aplicación ya empaquetada, calcula 2+3 y comprueba que OFF la cierre.
const { spawn } = require('child_process'), P = 9377, esp = ms => new Promise(r => setTimeout(r, ms));
const h = spawn(process.argv[2], ['--remote-debugging-port=' + P], { stdio: 'inherit' });
let salio = false; h.on('exit', () => salio = true); h.on('error', e => fin(String(e)));
function fin(mal) { console.log(mal ? 'FALLA: ' + mal : 'Bien: abre, calcula y se cierra con OFF'); if (!salio) h.kill(); process.exit(mal ? 1 : 0); }
(async () => {
  let pag; for (let i = 0; i < 120 && !pag && !salio; i++) { await esp(500); try { pag = (await (await fetch(`http://127.0.0.1:${P}/json`)).json()).find(t => t.type === 'page'); } catch {} }
  if (!pag) return fin('no abrió la ventana');
  const ws = new WebSocket(pag.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); await esp(1500);
  const ev = expression => new Promise(r => { ws.onmessage = m => r(JSON.parse(m.data).result); ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression, returnByValue: true } })); });
  const r = await ev(`['N1','N2','ADD','N3','EXE'].forEach(k=>FX.tecla(k)); JSON.stringify([innerWidth, innerHeight, typeof FX.estado(), FX.lcd.some(v => v)])`);
  console.log(JSON.stringify(r)); if (r.exceptionDetails || !r.result.value.endsWith('"object",true]')) return fin('el simulador no responde');
  ev(`FX.tecla('SHIFT'); FX.tecla('AC')`);
  for (let i = 0; i < 40 && !salio; i++) await esp(250);
  fin(salio ? '' : 'OFF no cerró la aplicación');
})();
