#!/usr/bin/env python3
"""Junta las fuentes en ../casio-fx2.html (un solo archivo, sin dependencias).
También arma ../casio-fx3.html, la FX 3.0: lo mismo con la pantalla en color y alta resolución (color.js).
Con --sitio arma además ../sitio/, la página que se instala como aplicación y anda sin internet (PWA)."""
import base64, hashlib, json, pathlib, re, shutil, sys
d = pathlib.Path(__file__).resolve().parent
v3 = False
def lee(n):
    s = re.sub(r'^//@solo3 (\S+)\n', lambda m: lee(m[1]) if v3 else '', (d / n).read_text(encoding='utf-8'), flags=re.M)
    return re.sub(r'^//@incluir (\S+)$', lambda m: lee(m[1]), s, flags=re.M)
junta = lambda: '\n'.join(f'<script>\n{lee(n).replace("</script", "<\\/script")}\n</script>' for n in ('cas.js', 'basic.js', 'teclado.js', 'app.js'))
js = junta()
ico = base64.b64encode((d / 'icono_180.png').read_bytes()).decode()
html = f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Simulador Algebra FX 2.0</title>
<meta name="claude:search" content="Simulador no oficial de una calculadora gráfica con álgebra simbólica, la Algebra FX 2.0. Tiene pantalla de 128 por 64 puntos y teclado completo: cálculo, gráficos y tablas, ecuaciones, programas en Basic y CAS. Anda en computadora y en celular.">
<meta name="theme-color" content="#66696b">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="FX 2.0">
<link rel="icon" type="image/png" href="data:image/png;base64,{ico}">
<link rel="apple-touch-icon" href="data:image/png;base64,{ico}">
<style>
/* El alto sale de la ventana (100%) y no de 100dvh: en la aplicación instalada en Android, al recargar,
   Chrome calcula vh y dvh con el alto de una barra que no tiene, y la calculadora no entra */
html,body,#calc{{height:100%}}
#calc{{--fx-alto:100%}}
body{{margin:0;overscroll-behavior:none}}
@media (max-width:500px),(max-height:500px){{body{{background:#505356}}}}
{lee('teclado.css')}
</style></head>
<body><div id="calc"></div>
{js}
</body></html>
'''
(d.parent / 'casio-fx2.html').write_text(html, encoding='utf-8')
print('casio-fx2.html', len(html.encode()) // 1024, 'KB')

v3 = True
html3 = html.replace(js, junta())
for a, b in (('<title>Simulador Algebra FX 2.0', '<title>Simulador FX 3.0'), ('con álgebra simbólica, la Algebra FX 2.0. Tiene pantalla de 128 por 64 puntos', 'con álgebra simbólica, con pantalla en color de 1024 por 512 puntos'), ('content="FX 2.0"', 'content="FX 3.0"')):
    assert html3.count(a) == 1, a
    html3 = html3.replace(a, b)
v3 = False
(d.parent / 'casio-fx3.html').write_text(html3, encoding='utf-8')
print('casio-fx3.html', len(html3.encode()) // 1024, 'KB')

if '--sitio' in sys.argv:
    sitio = d.parent / 'sitio'
    sitio.mkdir(exist_ok=True)
    pagina = html.replace('</head>', '<link rel="manifest" href="manifest.webmanifest">\n</head>').replace(
        '</body>', "<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');</script>\n</body>")
    manifiesto = json.dumps({
        'id': './', 'start_url': './', 'scope': './', 'display': 'standalone', 'lang': 'es',
        'name': 'Simulador FX 2.0', 'short_name': 'FX 2.0',
        'description': 'Simulador no oficial de la calculadora Algebra FX 2.0',
        'theme_color': '#66696b', 'background_color': '#505356',
        'icons': [{'src': 'icono.png', 'sizes': '512x512', 'type': 'image/png'},
                  {'src': 'icono_180.png', 'sizes': '180x180', 'type': 'image/png'},
                  {'src': 'icono_cuadrado.svg', 'sizes': 'any', 'type': 'image/svg+xml', 'purpose': 'maskable'}],
    }, ensure_ascii=False, indent=1)
    (sitio / 'index.html').write_text(pagina, encoding='utf-8')
    (sitio / 'manifest.webmanifest').write_text(manifiesto, encoding='utf-8')
    for n in ('icono.png', 'icono_180.png', 'icono_cuadrado.svg'):
        shutil.copy(d / n, sitio / n)
    # La versión sale del contenido: si algo cambia, el navegador baja todo de nuevo
    huella = hashlib.sha256(b''.join(f.read_bytes() for f in sorted(sitio.iterdir()) if f.name != 'sw.js')).hexdigest()[:12]
    (sitio / 'sw.js').write_text(lee('sw.js').replace('@VERSION@', huella), encoding='utf-8')
    print('sitio/', huella)
