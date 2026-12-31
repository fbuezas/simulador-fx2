// `bun run dev` abre la FX 2.0 con recarga al guardar; `bun run dev:3`, la FX 3.0. El armado está en construir.ts.
import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const reemplaza = (s: string, a: string, b: string) => {
  if (s.split(a).length !== 2) throw new Error('index.html: tiene que figurar una sola vez: ' + a);
  return s.replace(a, () => b);
};

/** Pone el ícono adentro de la página y, para la FX 3.0, su nombre y su entrada. */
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
        html = reemplaza(html, '<title>Simulador Algebra FX 2.0', '<title>Simulador FX 3.0');
        html = reemplaza(
          html,
          'con álgebra simbólica, la Algebra FX 2.0. Tiene pantalla de 128 por 64 puntos',
          'con álgebra simbólica, con pantalla en color de 1024 por 512 puntos',
        );
        html = reemplaza(html, 'content="FX 2.0"', 'content="FX 3.0"');
        html = reemplaza(html, '/principal.ts', '/principal3.ts');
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
    // Sin minificar: el html que se baja se puede leer, y las pruebas llaman a las funciones por su nombre
    build: { target: 'esnext', minify: false, cssMinify: false, modulePreload: false, emptyOutDir: true },
  };
});
