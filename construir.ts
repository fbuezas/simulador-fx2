// Arma casio-fx2.html y casio-fx3.html (un solo archivo cada uno, sin dependencias).
// Con --sitio arma además sitio/, la página que se instala como aplicación y anda sin internet (PWA).
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'vite';

const raiz = import.meta.dirname;
const fuentes = join(raiz, 'fuentes');

async function arma(v: 2 | 3) {
  const sale = mkdtempSync(join(tmpdir(), 'fx-armado-'));
  try {
    await build({
      configFile: join(raiz, 'vite.config.ts'),
      root: fuentes,
      mode: `fx${v}`,
      logLevel: 'warn',
      build: { outDir: sale },
    });
    const html = readFileSync(join(sale, 'index.html'), 'utf8');
    writeFileSync(join(raiz, `casio-fx${v}.html`), html);
    console.log(`casio-fx${v}.html`, Math.round(Buffer.byteLength(html) / 1024), 'KB');
    return html;
  } finally {
    rmSync(sale, { recursive: true });
  }
}

function armaSitio(html: string) {
  const sitio = join(raiz, 'sitio');
  mkdirSync(sitio, { recursive: true });
  const pagina = html
    .replace('</head>', () => '<link rel="manifest" href="manifest.webmanifest">\n</head>')
    .replace(
      /<\/body>(?![\s\S]*<\/body>)/,
      () => "<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');</script>\n</body>",
    );
  const manifiesto = {
    id: './',
    start_url: './',
    scope: './',
    display: 'standalone',
    lang: 'es',
    name: 'Simulador FX 2.0',
    short_name: 'FX 2.0',
    description: 'Simulador no oficial de la calculadora Algebra FX 2.0',
    theme_color: '#66696b',
    background_color: '#505356',
    icons: [
      { src: 'icono.png', sizes: '512x512', type: 'image/png' },
      { src: 'icono_180.png', sizes: '180x180', type: 'image/png' },
      { src: 'icono_cuadrado.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
    ],
  };
  writeFileSync(join(sitio, 'index.html'), pagina);
  writeFileSync(join(sitio, 'manifest.webmanifest'), JSON.stringify(manifiesto, null, 1));
  for (const n of ['icono.png', 'icono_180.png', 'icono_cuadrado.svg']) cpSync(join(fuentes, n), join(sitio, n));
  // La versión sale del contenido: si algo cambia, el navegador baja todo de nuevo
  const h = createHash('sha256');
  for (const n of readdirSync(sitio).sort()) if (n !== 'sw.js') h.update(readFileSync(join(sitio, n)));
  const huella = h.digest('hex').slice(0, 12);
  writeFileSync(join(sitio, 'sw.js'), readFileSync(join(fuentes, 'sw.js'), 'utf8').replace('@VERSION@', huella));
  console.log('sitio/', huella);
}

const html2 = await arma(2);
await arma(3);
if (process.argv.includes('--sitio')) armaSitio(html2);
