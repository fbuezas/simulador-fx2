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

## Tocar la pantalla

- Un toque o un clic pone el cursor en ese lugar de la cuenta. Arrastrando, el cursor sigue al dedo.
- Con el renglón vacío, tocar una cuenta anterior la trae para corregirla.
- Mantener apretado, o el botón derecho, abre *Copiar* y *Pegar* con el portapapeles del teléfono o la computadora.
- También se pueden tocar los íconos del menú, las etiquetas de F1 a F6 y las opciones de los menús.

## Pasar programas y datos (LINK)

- **F1 TRAN** descarga programas: uno solo como `.txt`, varios juntos en un `.cat`.
- **F2 RECV** recibe archivos `.txt` y `.cat`, el formato de texto de los programas de Casio para PC. Antes de pisar un programa, pregunta.
- **F3 BACK** descarga un respaldo de todo en `.json`. Se recupera con F2, también en otro equipo.

### Con una calculadora real, por cable

**Todavía no está probado con una calculadora de verdad.** Hace falta un cable que el sistema muestre como puerto serie:

- el cable DB9 para Casio (SB-87 o similar) con un adaptador de USB a RS-232, o
- un adaptador de USB a serie TTL de 5 V con una ficha estéreo de 2,5 mm: la punta (TX de la calculadora) va a RX, el anillo (RX de la calculadora) a TX y la base a GND. La alimentación del adaptador no se conecta.

El cable USB oficial, SB-88, tiene un chip propio y probablemente no sirva.

| Dónde | Puerto serie |
|---|---|
| Página en la computadora | Chrome, Edge, o Firefox 151 o posterior |
| Página en Android | Chrome 148 o posterior |
| Aplicaciones de Windows, macOS y Linux | Sí. En Linux, el usuario tiene que poder usar el puerto (en Ubuntu y Debian, estar en el grupo `dialout`) |
| APK de Android | Sí, con adaptadores FTDI, CP210x, CH34x, PL2303 o CDC. La primera vez pide permiso |
| iPhone, iPad y Safari | No |

En el teléfono, el adaptador se conecta con un cable o adaptador USB OTG.

1. En el simulador, *LINK → F4 CABL → F2 RECV*, y elegir el puerto.
2. En la calculadora, *LINK → Transmit* y mandar un programa.
3. Para el otro lado, primero dejar la calculadora esperando en *Receive* y después usar *F1 TRAN*.

Conviene empezar recibiendo: la documentación del protocolo está incompleta y el simulador copia de ahí los datos que le faltan para transmitir. Si algo falla, *F6 LOG* guarda todo lo que pasó por el cable. De LINK sólo pasa programas. Antes de la primera prueba, conviene tener un respaldo de lo que haya en la calculadora.

**`Send(` y `Receive(`** pasan variables (A a Z, r y θ) a 9600 bps, según [esta descripción](https://www.grindheim.net/electronics/casio-comm.pdf). Listas y matrices todavía no.

- *F3 REM* en la pantalla Cable: la calculadora real ejecuta `Send(A)` o `Receive(A)` y el simulador guarda o contesta su variable.
- En un programa del simulador: primero se elige el puerto con *F5 PORT*, y del otro lado tiene que haber un aparato que conteste, por ejemplo un Arduino con [esta librería](https://github.com/nsg21/Arduino-Casio-Serial-library).

## Pantalla HD

El botón *HD*, arriba a la derecha, cambia entre la pantalla de la calculadora real y una inventada, en color y de 1024 × 512 puntos. Queda apretado mientras está en HD. Es la misma calculadora, con los mismos datos, teclas, menús y programas, y se puede cambiar en cualquier momento sin perder dónde se estaba. Al abrir queda la última elegida; la primera vez es la original.

En HD cada función va de un color, las desigualdades y las integrales se rellenan, y en los programas `Orange`, `Green` y `Blue` pintan, como en la CFX-9850. Lo dibujado a mano sobre un gráfico (SKTCH) o por un programa se conserva, pero con los puntos de la pantalla en que se hizo.

`casio-fx3.html` es lo mismo, pero arranca en HD y guarda sus datos aparte; la primera vez copia los de la otra.

## Armar

Hace falta [bun](https://bun.sh).

```bash
bun install
bun run build
```

Junta las fuentes, en TypeScript, en `casio-fx2.html` y `casio-fx3.html`, que se abren con cualquier navegador. Salen minificados: las pruebas llegan a lo de adentro por `window.FX` (está en `fuentes/principal.ts`). Con `--sitio` arma también la página instalable, en `sitio/`. El armado del APK está en `fuentes/android/armar_apk.sh` y el de escritorio, en `fuentes/escritorio/`. Los pasos completos están en `.github/workflows/compilar.yml`.

| | |
|---|---|
| `bun run dev` | Abre la FX 2.0 y la recarga al guardar un archivo (`bun run dev:3` arranca en HD) |
| `bun run revisar` | Tipos, lint y formato (`bun run formato` lo corrige) |
| `bun run probar` | Pruebas del motor: CAS, Basic y LINK |
| `bun run probar:pantalla` | Pruebas de pantalla en Google Chrome, con el html que arma `build`. Se puede elegir la versión y filtrar: `bun run probar:pantalla 2 stat` |
| `bun run probar:lento` | Las mismas, en los cores lentos de la Mac: encuentra las que dependen de tiempos, que si no fallan recién en el CI |

### Cómo está organizado

De abajo hacia arriba; cada capa usa las anteriores.

- **Motores**, sin pantalla: `cas.ts` (álgebra), `basic.ts` (Casio Basic), `fichas.ts`, `serie.ts` y `puerto.ts` (archivos y cable).
- **Memoria**: `datos.ts` tiene `D`, lo que la calculadora guarda.
- **Dibujo**: `resolucion.ts`, `lcd.ts`, `cajas.ts` (fórmulas) y `barra.ts` (F1 a F6). `color.ts` y `letras.ts` son lo propio de la pantalla HD, y `dibujo.ts` cambia de una a la otra.
- **Interfaz**: `interfaz.ts` (menús, avisos y el modo actual), `editor.ts`, `consola.ts`, `formularios.ts`, `pantalla.ts` (tocar) y `sesion.ts` (`E`, lo que se retoma al abrir). La lista de qué se guarda de cada modo está en `retoma.ts`.
- **Modos**: `run.ts`, `stat.ts`, `graficos.ts`, `dyna.ts`, `recur.ts`, `conics.ts`, `equa.ts`, `prgm.ts`, `algebra.ts`, `enlace.ts`, `memory.ts`, `sistema.ts` y `difeq.ts`.
- **Arranque**: `modos.ts` registra los modos y conecta `acciones.ts`, lo que los modos le piden a la aplicación; `entrada.ts` atiende las teclas y `principal.ts` arranca.

Una variable de otro módulo se cambia con su función, por ejemplo `ponModo(STAT)`.

Los drivers de los adaptadores USB en el APK son los de [usb-serial-for-android](https://github.com/mik3y/usb-serial-for-android), con licencia MIT (ver `fuentes/android/src/com/hoho/android/usbserial/`).

## Versiones

- Cada PR a `main` se compila, sin publicar nada.
- Cada PR que se mergea a `main` publica una release. Sube el último número (1.3.0 → 1.3.1), salvo que el PR tenga la etiqueta `minor` (1.4.0) o `major` (2.0.0).
- La versión de Mac tarda más y la release no la espera: se agrega sola unos minutos después. En un PR se arma solo si tiene la etiqueta `mac`.
- Si falla una versión de escritorio, la release sale igual sin ese archivo. Para agregarlo después, en Actions: *Re-run failed jobs*.
- Cada cambio en `main` publica la página en GitHub Pages (`.github/workflows/pagina.yml`).
