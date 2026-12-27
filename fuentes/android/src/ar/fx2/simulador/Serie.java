package ar.fx2.simulador;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.hardware.usb.UsbDevice;
import android.hardware.usb.UsbDeviceConnection;
import android.hardware.usb.UsbManager;
import com.hoho.android.usbserial.driver.UsbSerialDriver;
import com.hoho.android.usbserial.driver.UsbSerialPort;
import com.hoho.android.usbserial.driver.UsbSerialProber;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Puerto serie por USB, para el cable a una calculadora real. Lo usa puerto.js; hay un solo puerto abierto por vez. */
class Serie {
  private static final Object aviso = new Object(); // avisa que se contestó el pedido de permiso
  private static int contestados;
  static void contestado() { synchronized (aviso) { contestados++; aviso.notifyAll(); } }

  private final Context ctx;
  private final UsbManager usb;
  private volatile Abierto abierto;

  Serie(Context c) { ctx = c; usb = (UsbManager) c.getSystemService(Context.USB_SERVICE); }

  /** Ejecuta una orden de puerto.js. Puede tardar: no llamar desde el hilo de la pantalla. */
  Object orden(String que, JSONObject d) throws Exception {
    if (que.equals("lista")) return lista();
    if (que.equals("abre")) { abre(d.getString("id"), d.getInt("bps")); return JSONObject.NULL; }
    if (que.equals("cierra")) { cierra(); return JSONObject.NULL; }
    Abierto a = abierto;
    if (a == null) throw new IOException("puerto cerrado");
    if (que.equals("lee")) return a.lee();
    if (que.equals("senales")) { a.puerto.setDTR(d.getBoolean("dtr")); a.puerto.setRTS(d.getBoolean("rts")); return JSONObject.NULL; }
    if (que.equals("escribe")) {
      JSONArray j = d.getJSONArray("datos");
      byte[] b = new byte[j.length()];
      for (int i = 0; i < b.length; i++) b[i] = (byte) j.getInt(i);
      a.puerto.write(b, 60000);
      return JSONObject.NULL;
    }
    throw new IllegalArgumentException(que);
  }

  private static String id(UsbSerialPort p) { return p.getDevice().getDeviceName() + "#" + p.getPortNumber(); }

  private JSONArray lista() throws JSONException {
    JSONArray r = new JSONArray();
    if (usb == null) return r;
    for (UsbSerialDriver q : UsbSerialProber.getDefaultProber().findAllDrivers(usb)) for (UsbSerialPort p : q.getPorts()) {
      String n = q.getDevice().getProductName();
      if (n == null || n.isEmpty()) n = q.getClass().getSimpleName().replace("SerialDriver", "");
      r.put(new JSONObject().put("id", id(p)).put("nombre", q.getPorts().size() > 1 ? n + " " + (p.getPortNumber() + 1) : n));
    }
    return r;
  }

  private synchronized void abre(String id, int bps) throws Exception {
    cierra();
    for (UsbSerialDriver q : UsbSerialProber.getDefaultProber().findAllDrivers(usb)) for (UsbSerialPort p : q.getPorts()) {
      if (!id(p).equals(id)) continue;
      permiso(q.getDevice());
      UsbDeviceConnection c = usb.openDevice(q.getDevice());
      if (c == null) throw new IOException("no se pudo abrir");
      try {
        p.open(c);
        p.setParameters(bps, 8, UsbSerialPort.STOPBITS_2, UsbSerialPort.PARITY_NONE);
      } catch (Exception e) {
        try { p.close(); } catch (Exception x) { c.close(); }
        throw e;
      }
      abierto = new Abierto(p);
      abierto.start();
      return;
    }
    throw new IOException("no está más");
  }

  private void permiso(UsbDevice d) throws Exception {
    if (usb.hasPermission(d)) return;
    synchronized (aviso) {
      int antes = contestados;
      usb.requestPermission(d, PendingIntent.getBroadcast(ctx, 0, new Intent(ctx, Permiso.class), PendingIntent.FLAG_IMMUTABLE));
      long fin = System.currentTimeMillis() + 60000;
      for (long falta; contestados == antes && (falta = fin - System.currentTimeMillis()) > 0; ) aviso.wait(falta);
    }
    if (!usb.hasPermission(d)) throw new IOException("sin permiso");
  }

  synchronized void cierra() {
    Abierto a = abierto;
    abierto = null;
    if (a != null) try { a.puerto.close(); } catch (Exception e) { } // corta también la lectura
  }

  /** Lee todo el tiempo, porque cortar una lectura USB por tiempo puede perder bytes. lee() entrega lo que se juntó. */
  private static class Abierto extends Thread {
    final UsbSerialPort puerto;
    private final ByteArrayOutputStream cola = new ByteArrayOutputStream();
    private boolean roto;

    Abierto(UsbSerialPort p) { puerto = p; }

    @Override public void run() {
      byte[] b = new byte[Math.max(64, puerto.getReadEndpoint().getMaxPacketSize())];
      try {
        for (;;) {
          int n = puerto.read(b, 0);
          if (n > 0) synchronized (this) { cola.write(b, 0, n); notifyAll(); }
        }
      } catch (Exception e) { synchronized (this) { roto = true; notifyAll(); } } // se cerró o se desenchufó
    }

    /** Espera hasta 100 ms; vacío si no llegó nada. */
    synchronized JSONArray lee() throws Exception {
      if (cola.size() == 0 && !roto) wait(100);
      if (cola.size() == 0 && roto) throw new IOException("puerto cerrado");
      JSONArray r = new JSONArray();
      for (byte x : cola.toByteArray()) r.put(x & 255);
      cola.reset();
      return r;
    }
  }
}
