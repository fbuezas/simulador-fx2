[usb-serial-for-android](https://github.com/mik3y/usb-serial-for-android), commit 18be507 (24/11/2026), con licencia MIT (`LICENSE.txt`).

Son los drivers de los adaptadores de USB a serie (FTDI, CP210x, CH34x, PL2303 y CDC). Cambios para compilarlos con las herramientas de `armar_apk.sh` (Java 7 y android-23), sin tocar cómo funcionan:

- clases anónimas en lugar de referencias a métodos (`CdcAcmSerialDriver`, `ProlificSerialDriver`, `CommonUsbSerialPort`);
- `UsbSerialProber` crea los drivers sin reflexión;
- sin `BuildConfig`, sin la anotación `IntDef` y `28` en lugar de `VERSION_CODES.P`;
- sin `SerialInputOutputManager`, que no se usa.
