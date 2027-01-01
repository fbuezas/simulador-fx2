// `bun run dev` abre la FX 2.0 con recarga al guardar; `bun run dev:3` arranca en HD. El armado está en construir.ts.
import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const reemplaza = (s: string, a: string, b: string) => {
  if (s.split(a).length !== 2) throw new Error('index.html: tiene que figurar una sola vez: ' + a);
  return s.replace(a, () => b);
};

/** Pone el ícono adentro de la página y, para casio-fx3.html, su nombre. */
const pagina = (v: 2 | 3): Plugin => ({
  name: 'pagina',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      const ico = readFileSync(new URL('fuentes/icono_180.png', import.meta.url)).toString('base64');
      html = reemplaza(
        html,
        '<!--icono-->',
        `<link rel="icon" type="image/png" href="data:image/png;base64,${ico}">\n<link rel="apple-touch-icon" href="data:image/png;base64,${ico}">`,
      );
      if (v === 3) {
        html = reemplaza(html, '<title>Simulador Algebra FX 2.0', '<title>Simulador Algebra FX 2.0 HD');
        html = reemplaza(
          html,
          'con álgebra simbólica, la Algebra FX 2.0. Tiene pantalla de 128 por 64 puntos',
          'con álgebra simbólica, con pantalla en color de 1024 por 512 puntos',
        );
        html = reemplaza(html, 'content="FX 2.0"', 'content="FX 2.0 HD"');
      }
      return html;
    },
  },
});

export default defineConfig(({ mode }) => {
  const v = mode === 'fx3' ? 3 : 2;
  return {
    root: 'fuentes',
    define: { __FXV__: String(v) },
    plugins: [pagina(v), viteSingleFile()],
    // Minificado, los nombres internos cambian: lo que necesitan las pruebas está en window.FX (principal.ts).
    // es2020 y no esnext: si no, el minificador usa sintaxis más nueva que la de las fuentes y deja afuera navegadores viejos
    build: { target: 'es2020', modulePreload: false, emptyOutDir: true },
  };
});
