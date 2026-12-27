package ar.fx2.simulador;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Android avisa acá cuando se contesta si el simulador puede usar el adaptador USB. */
public class Permiso extends BroadcastReceiver {
  @Override public void onReceive(Context c, Intent i) { Serie.contestado(); }
}
