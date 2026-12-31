import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const MAC = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const CHROME = process.env.CHROME || (fs.existsSync(MAC) ? MAC : 'google-chrome');
const V = process.env.FXV || 'v';
// Al terminar, por donde sea (fin, falla, process.exit o el corte de timeout), cierra cada Chrome y borra su perfil
const abiertos = [];
process.on('exit', () => {
  for (const [ch, perfil] of abiertos) {
    ch.kill('SIGKILL');
    try {
      fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 });
    } catch (e) {
      console.error('no se pudo borrar', perfil, e.code);
    }
  }
});
for (const [s, n] of [
  ['SIGHUP', 1],
  ['SIGINT', 2],
  ['SIGTERM', 15],
])
  process.on(s, () => process.exit(128 + n));
export const abrir = async () => {
  const perfil = fs.mkdtempSync(os.tmpdir() + '/fx-');
  const ch = spawn(
    CHROME,
    [
      '--headless=new',
      '--disable-gpu',
      '--disable-features=BackForwardCache',
      '--user-data-dir=' + perfil,
      '--remote-debugging-port=0',
      '--window-size=1280,900',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );
  abiertos.push([ch, perfil]);
  const esp = ms => new Promise(r => setTimeout(r, ms));
  let p;
  for (let i = 0; i < 300; i++) {
    await esp(200);
    try {
      p = fs.readFileSync(perfil + '/DevToolsActivePort', 'utf8').split('\n')[0];
      break;
    } catch {}
  }
  const l = await (await fetch(`http://127.0.0.1:${p}/json`)).json();
  const ws = new WebSocket(l.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => (ws.onopen = r));
  let n = 0,
    cargada = () => {};
  const pend = {},
    errs = [];
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id) pend[d.id]?.(d.result || d);
    else if (d.method === 'Page.loadEventFired') cargada();
    else if (d.method === 'Runtime.exceptionThrown')
      errs.push((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text);
    else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error')
      errs.push(d.params.args.map(a => a.description || a.value).join(' '));
  };
  const c = (method, params = {}) =>
    new Promise((r, falla) => {
      const id = ++n,
        t = setTimeout(() => falla(Error('Chrome no contestó ' + method)), 240_000); // hay cuentas de más de un minuto en una máquina lenta
      pend[id] = x => {
        clearTimeout(t);
        delete pend[id];
        r(x);
      };
      ws.send(JSON.stringify({ id, method, params }));
    });
  const ev = async e => {
    const r = await c('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw Error(JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };
  // Abre una página y espera a que termine de cargar: hablarle a Chrome en el medio puede quedar sin respuesta
  const va = async (url: string) => {
    const carga = new Promise<void>((r, falla) => {
      const t = setTimeout(() => falla(Error('no terminó de cargar ' + url + ': ' + errs.join())), 60_000);
      cargada = () => {
        clearTimeout(t);
        r();
      };
    });
    await c('Page.navigate', { url });
    await carga;
  };
  const url = 'file://' + (process.env.FXHTML || path.resolve(import.meta.dirname, '../../casio-fx2.html'));
  await c('Page.enable');
  await c('Runtime.enable');
  await va(url);
  const ayudas = `window.T=(s)=>{for(const k of s.trim().split(/\\s+/)){const o=k.startsWith("'")?FX.texto(k.slice(1)):k.startsWith('"')?k.slice(1).split('~').join(' ').split('').forEach(q=>FX.texto(q)):FX.tecla(/^\\d$/.test(k)?'N'+k:k)}};window.F=()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,128);x.fillStyle='#000';FX.lcd.forEach((v,i)=>v&&x.fillRect(i%128*2,(i>>7)*2,2,2));return c.toDataURL().split(',')[1]};0`;
  await ev(ayudas);
  // Sin esperar la respuesta de Chrome: al cerrarse, a veces no llega
  const cierra = async () => {
    const salio = new Promise(r => ch.once('exit', r));
    c('Browser.close').catch(() => {});
    await Promise.race([salio, esp(3000)]);
    ch.kill('SIGKILL');
    ws.close();
    for (const id in pend) pend[id]({}); // si no, su límite de tiempo deja vivo el proceso
  };
  const fotos = [];
  return {
    c,
    ev,
    esp,
    errs,
    // Cierra la calculadora y la abre de nuevo con lo que guardó al cerrar, o con `guardado`.
    // Se lo pone la prueba, porque al reabrir tan rápido Chrome a veces da lo que había guardado la página anterior
    recargar: async (guardado?: Record<string, string>) => {
      const queda =
        guardado ?? JSON.parse(await ev("dispatchEvent(new Event('pagehide'));JSON.stringify(localStorage)"));
      const { identifier } = await c('Page.addScriptToEvaluateOnNewDocument', {
        source: `if(location.protocol==='file:'){localStorage.clear();Object.entries(${JSON.stringify(queda)}).forEach(([k,v])=>localStorage.setItem(k,v))}`,
      });
      await va('about:blank');
      await va(url);
      await c('Page.removeScriptToEvaluateOnNewDocument', { identifier });
      await ev(ayudas);
    },
    T: s => ev(`T(${JSON.stringify(s)})`),
    foto: async t => {
      const f = V + `/${String(fotos.length).padStart(3, '0')}.png`;
      fs.writeFileSync(f, Buffer.from(await ev('F()'), 'base64'));
      fotos.push([f, t]);
    },
    est: () => ev('FX.estado()'),
    D: e => ev('FX.D().' + e),
    fin: async s => {
      fs.writeFileSync(V + '/' + s + '.json', JSON.stringify(fotos));
      await cierra();
    },
    cierra,
  };
};
