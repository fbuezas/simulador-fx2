#!/bin/bash
# Arma ../../simulador-fx2.apk.  Uso: armar_apk.sh <raíz de las herramientas> <versión x.y.z> <código entero> [3]
# Con 3 al final arma simulador-fx3.apk, la FX 3.0: otra aplicación (ar.fx3.simulador), que se instala al lado de la 2.0.
# La raíz es / si se instalaron con apt, o la carpeta donde se descomprimieron con dpkg -x.
# Paquetes: aapt zipalign apksigner dalvik-exchange libandroid-23-java ecj imagemagick.
# Si están firma.p12 y firma.clave en esta carpeta, lo firma. Si no, deja ../../simulador-fx2-sin-firmar.apk (lo firma el CI).
set -e
K=$(realpath "$1"); K=${K%/}; V=$2; N=$3; X=${4:-2}; A=$(cd "$(dirname "$0")" && pwd); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
export LD_LIBRARY_PATH=$K/usr/lib/x86_64-linux-gnu/android:$K/usr/lib/x86_64-linux-gnu
J=$K/usr/lib/android-sdk/platforms/android-23/android.jar
cp -r "$A/res" "$T/res"; mkdir -p "$T/assets" "$T/cls"; sed "s/FX 2.0/FX $X.0/" "$A/AndroidManifest.xml" > "$T/AndroidManifest.xml"; ICO=$A/../icono.png; TONO=100; [ "$X" = 3 ] && { ICO=$A/../icono3.png; TONO=100,140,60; }; cp "$A/../../casio-fx$X.html" "$T/assets/index.html"
for q in mdpi:48:108 hdpi:72:162 xhdpi:96:216 xxhdpi:144:324 xxxhdpi:192:432; do IFS=: read d n m <<< "$q"; mkdir -p "$T/res/mipmap-$d"
  convert "$ICO" -resize ${n}x$n "$T/res/mipmap-$d/ic_launcher.png"
  convert "$A/icono_frente.png" -modulate $TONO -resize $((m*62/100))x -gravity center -background none -extent ${m}x$m "$T/res/mipmap-$d/ic_frente.png"; done
java -cp "$K/usr/lib/eclipse/plugins/org.eclipse.jdt.core_3.32.0.jar" org.eclipse.jdt.internal.compiler.batch.Main -proc:none -source 1.7 -target 1.7 -bootclasspath "$J" -d "$T/cls" "$A/src"
java -cp "$K/usr/lib/android-sdk/build-tools/debian/lib/dx.jar" com.android.dx.command.Main --dex --output="$T/classes.dex" "$T/cls"
"$K/usr/lib/android-sdk/build-tools/debian/aapt" package -f -M "$T/AndroidManifest.xml" --rename-manifest-package "ar.fx$X.simulador" -S "$T/res" -A "$T/assets" -I "$J" --min-sdk-version 24 --target-sdk-version 34 --version-code "$N" --version-name "$V" -F "$T/a.apk"
(cd "$T" && "$K/usr/lib/android-sdk/build-tools/debian/aapt" add a.apk classes.dex >/dev/null)
"$K/usr/lib/android-sdk/build-tools/debian/zipalign" -f 4 "$T/a.apk" "$T/b.apk"
if [ ! -f "$A/firma.p12" ]; then cp "$T/b.apk" "$A/../../simulador-fx$X-sin-firmar.apk"; echo "Sin firma.p12: queda sin firmar"; exit 0; fi
java -jar "$K/usr/share/java/apksigner.jar" sign --ks "$A/firma.p12" --ks-type PKCS12 --ks-pass "file:$A/firma.clave" --out "$A/../../simulador-fx$X.apk" "$T/b.apk"
rm -f "$A/../../simulador-fx$X.apk.idsig"; java -jar "$K/usr/share/java/apksigner.jar" verify --verbose "$A/../../simulador-fx$X.apk" | head -6
"$K/usr/lib/android-sdk/build-tools/debian/aapt" dump badging "$A/../../simulador-fx$X.apk"
