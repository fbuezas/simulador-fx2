# Simulador FX 2.0

Simulador no oficial de la calculadora gráfica Algebra FX 2.0: pantalla de 128 × 64 puntos, teclado completo, álgebra simbólica (CAS), gráficos, tablas, ecuaciones, estadística, recurrencias, cónicas, ecuaciones diferenciales y programas en Basic. Anda sin internet.

No tiene relación con Casio. Los nombres y marcas son de sus dueños. No incluye código ni manuales de la calculadora original.

**Usalo en el navegador, sin instalar nada:** https://fbuezas.github.io/simulador-fx2/

## Instalar

Lo más liviano (medio MB) es instalar la página, que después abre en su propia ventana y anda sin internet:

- **Chrome y Edge:** el ícono de instalar, en la barra de direcciones.
- **Safari en Mac:** *Archivo → Agregar al Dock*.
- **iPhone y iPad:** *Compartir → Agregar a inicio*.

También hay instaladores en [Releases](../../releases/latest):

| Sistema | Archivo |
|---|---|
| Android 7 o posterior | `.apk` |
| Ubuntu 22.04, Debian 12 o posteriores | `.deb` |
| Fedora y otros con RPM | `.rpm` |
| Windows 10 y 11 | `.exe` |
| macOS (Apple Silicon e Intel) | `.dmg` |

Las aplicaciones de escritorio usan el navegador que ya trae el sistema (con [Tauri](https://tauri.app)), por eso pesan pocos MB. En Windows, si falta WebView2, el instalador lo baja.

Los programas de Windows y macOS no tienen un certificado pago, así que el sistema muestra un aviso la primera vez.

## Armar

```bash
python3 fuentes/construir.py
```

Junta las fuentes en `casio-fx2.html`, que se abre con cualquier navegador. Con `--sitio` arma también la página instalable, en `sitio/`. El armado del APK está en `fuentes/android/armar_apk.sh` y el de escritorio, en `fuentes/escritorio/`. Los pasos completos están en `.github/workflows/compilar.yml`.

Pruebas del motor: `node fuentes/probar_cas.js` y `node fuentes/probar_basic.js`. Las de `fuentes/pruebas/` usan Google Chrome.

## Versiones

- Cada PR a `main` se compila, sin publicar nada.
- Cada PR que se mergea a `main` publica una release. Sube el último número (1.3.0 → 1.3.1), salvo que el PR tenga la etiqueta `minor` (1.4.0) o `major` (2.0.0).
- Si falla una versión de escritorio (por ejemplo, GitHub no tiene runners de macOS libres), la release sale igual sin ese archivo. Para agregarlo después, en Actions: *Re-run failed jobs*.
- Cada cambio en `main` publica la página en GitHub Pages (`.github/workflows/pagina.yml`).
