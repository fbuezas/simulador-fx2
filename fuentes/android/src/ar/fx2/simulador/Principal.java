package ar.fx2.simulador;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.OutputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

/** Muestra el simulador (assets/index.html) a pantalla completa. No usa internet. Sólo pide permiso para usar un adaptador USB. */
public class Principal extends Activity {
  private WebView web;
  private ClipboardManager papelera;
  private Serie serie;
  private final ExecutorService hilos = Executors.newCachedThreadPool();
  private ValueCallback<Uri[]> elegidos; // a quién avisarle qué archivos se eligieron

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    papelera = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
    serie = new Serie(getApplicationContext());
    web = new WebView(this);
    web.setBackgroundColor(0xff505356);
    web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setTextZoom(100); // que el tamaño de letra del sistema no desarme el teclado
    web.addJavascriptInterface(new Puente(), "Android");
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return true; } // nunca sale del simulador
    });
    web.setWebChromeClient(new WebChromeClient() { // LINK: elegir archivos para recibir
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (elegidos != null) elegidos.onReceiveValue(null);
        elegidos = cb;
        Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        try { startActivityForResult(Intent.createChooser(i, null), 1); } catch (RuntimeException e) { elegidos = null; return false; }
        return true;
      }
    });
    setContentView(web, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    web.loadUrl("file:///android_asset/index.html");
  }

  @Override protected void onActivityResult(int pedido, int r, Intent d) {
    super.onActivityResult(pedido, r, d);
    if (elegidos == null) return;
    Uri[] u = null;
    if (r == RESULT_OK && d != null) {
      ClipData c = d.getClipData();
      if (c != null) { u = new Uri[c.getItemCount()]; for (int k = 0; k < u.length; k++) u[k] = c.getItemAt(k).getUri(); }
      else if (d.getData() != null) u = new Uri[] { d.getData() };
    }
    elegidos.onReceiveValue(u);
    elegidos = null;
  }

  /** Atrás = ESC; en el menú principal, sale. */
  @Override public void onBackPressed() {
    web.evaluateJavascript("fxAtras()", new ValueCallback<String>() {
      @Override public void onReceiveValue(String r) { if (!"false".equals(r)) moveTaskToBack(true); }
    });
  }

  @Override protected void onDestroy() {
    hilos.execute(new Runnable() { @Override public void run() { serie.cierra(); } });
    hilos.shutdown();
    super.onDestroy();
  }

  @Override protected void onPause() { web.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }

  class Puente {
    /** La FX 3.0 es este mismo código con otro nombre de paquete; guarda lo suyo en otra carpeta. */
    private final String CARPETA = getPackageName().contains("fx3") ? "FX3" : "FX2";
    /** OFF: cierra la aplicación. */
    @JavascriptInterface public void cerrar() {
      runOnUiThread(new Runnable() { @Override public void run() { finishAndRemoveTask(); } });
    }

    /** Puerto serie por USB: ejecuta la orden en otro hilo y contesta con fxPuerto(n, error, valor), en puerto.js. */
    @JavascriptInterface public void puerto(final int n, final String que, final String datos) {
      hilos.execute(new Runnable() { @Override public void run() {
        String r;
        try { r = "null," + serie.orden(que, new JSONObject(datos)); } catch (Exception e) { r = JSONObject.quote(String.valueOf(e.getMessage())) + ",null"; }
        final String js = "fxPuerto(" + n + "," + r + ")";
        runOnUiThread(new Runnable() { @Override public void run() { if (!isDestroyed()) web.evaluateJavascript(js, null); } });
      } });
    }

    @JavascriptInterface public void copiar(String s) { papelera.setPrimaryClip(ClipData.newPlainText(CARPETA, s)); }

    @JavascriptInterface public String pegar() {
      try {
        ClipData c = papelera.getPrimaryClip();
        return c == null || c.getItemCount() == 0 ? "" : c.getItemAt(0).coerceToText(Principal.this).toString();
      } catch (RuntimeException e) { return ""; }
    }

    /** Guarda la pantalla en Imágenes/FX2 (Android 10 o posterior, sin permisos). */
    @JavascriptInterface public boolean imagen(String png64) {
      return escribir(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, CARPETA.toLowerCase() + "-" + System.currentTimeMillis() + ".png", "image/png", "Pictures/" + CARPETA, png64);
    }

    /** LINK: guarda un archivo en Descargas/FX2. */
    @JavascriptInterface public boolean guardar(String nombre, String datos64) {
      return escribir(Uri.parse("content://media/external/downloads"), nombre, "application/octet-stream", "Download/" + CARPETA, datos64);
    }

    private boolean escribir(Uri donde, String nombre, String tipo, String carpeta, String datos64) {
      if (Build.VERSION.SDK_INT < 29) return false;
      try {
        ContentValues v = new ContentValues();
        v.put("_display_name", nombre);
        v.put("mime_type", tipo);
        v.put("relative_path", carpeta);
        Uri u = getContentResolver().insert(donde, v);
        OutputStream o = getContentResolver().openOutputStream(u);
        try { o.write(Base64.decode(datos64, Base64.DEFAULT)); } finally { o.close(); }
        return true;
      } catch (Exception e) { return false; }
    }
  }
}
