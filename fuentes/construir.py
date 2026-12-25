#!/usr/bin/env python3
"""Junta las fuentes en ../casio-fx2.html (un solo archivo, sin dependencias)."""
import base64, pathlib, re
d = pathlib.Path(__file__).resolve().parent
lee = lambda n: re.sub(r'^//@incluir (\S+)$', lambda m: lee(m[1]), (d / n).read_text(encoding='utf-8'), flags=re.M)
js = '\n'.join(f'<script>\n{lee(n).replace("</script", "<\\/script")}\n</script>' for n in ('cas.js', 'basic.js', 'teclado.js', 'app.js'))
ico = base64.b64encode((d / 'icono_180.png').read_bytes()).decode()
html = f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Simulador Algebra FX 2.0</title>
<meta name="claude:search" content="Simulador no oficial de una calculadora gráfica con álgebra simbólica, la Algebra FX 2.0. Tiene pantalla de 128 por 64 puntos y teclado completo: cálculo, gráficos y tablas, ecuaciones, programas en Basic y CAS. Anda en computadora y en celular.">
<meta name="theme-color" content="#6b687a">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="FX 2.0">
<link rel="icon" type="image/png" href="data:image/png;base64,{ico}">
<link rel="apple-touch-icon" href="data:image/png;base64,{ico}">
<style>
body{{margin:0;overscroll-behavior:none}}
@media (max-width:500px),(max-height:500px){{body{{background:#575465}}}}
{lee('teclado.css')}
</style></head>
<body><div id="calc"></div>
{js}
</body></html>
'''
(d.parent / 'casio-fx2.html').write_text(html, encoding='utf-8')
print('casio-fx2.html', len(html.encode()) // 1024, 'KB')
