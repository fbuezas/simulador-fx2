package ar.fx2.simulador;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.OutputStream;

/** Muestra el simulador (assets/index.html) a pantalla completa. No usa internet ni pide permisos. */
public class Principal extends Activity {
  private WebView web;
  private ClipboardManager papelera;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    papelera = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
    web = new WebView(this);
    web.setBackgroundColor(0xff575465);
    web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setTextZoom(100); // que el tamaño de letra del sistema no desarme el teclado
    web.addJavascriptInterface(new Puente(), "Android");
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return true; } // nunca sale del simulador
    });
    setContentView(web, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    web.loadUrl("file:///android_asset/index.html");
  }

  /** Atrás = ESC; en el menú principal, sale. */
  @Override public void onBackPressed() {
    web.evaluateJavascript("fxAtras()", new ValueCallback<String>() {
      @Override public void onReceiveValue(String r) { if (!"false".equals(r)) moveTaskToBack(true); }
    });
  }

  @Override protected void onPause() { web.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }

  class Puente {
    /** OFF: cierra la aplicación. */
    @JavascriptInterface public void cerrar() {
      runOnUiThread(new Runnable() { @Override public void run() { finishAndRemoveTask(); } });
    }

    @JavascriptInterface public void copiar(String s) { papelera.setPrimaryClip(ClipData.newPlainText("FX 2.0", s)); }

    @JavascriptInterface public String pegar() {
      try {
        ClipData c = papelera.getPrimaryClip();
        return c == null || c.getItemCount() == 0 ? "" : c.getItemAt(0).coerceToText(Principal.this).toString();
      } catch (RuntimeException e) { return ""; }
    }

    /** Guarda la pantalla en Imágenes/FX2 (Android 10 o posterior, sin permisos). */
    @JavascriptInterface public boolean imagen(String png64) {
      if (Build.VERSION.SDK_INT < 29) return false;
      try {
        ContentValues v = new ContentValues();
        v.put("_display_name", "fx2-" + System.currentTimeMillis() + ".png");
        v.put("mime_type", "image/png");
        v.put("relative_path", "Pictures/FX2");
        Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
        OutputStream o = getContentResolver().openOutputStream(u);
        try { o.write(Base64.decode(png64, Base64.DEFAULT)); } finally { o.close(); }
        return true;
      } catch (Exception e) { return false; }
    }
  }
}
