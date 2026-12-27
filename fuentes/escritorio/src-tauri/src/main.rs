// Aplicación de escritorio: una ventana del tamaño de la calculadora con el simulador adentro. No usa internet.
// Usa el navegador del sistema (WebView2, WebKit o WebKitGTK), por eso pesa tan poco.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod puerto;

use std::{fs::OpenOptions, io::Write};
use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindowBuilder};

/// OFF cierra la aplicación.
#[tauri::command]
fn cerrar(app: AppHandle) {
    app.exit(0);
}

/// Guarda un archivo (H-COPY, programas, respaldo) en Descargas o, si no hay, en la carpeta personal, sin pisar los anteriores.
#[tauri::command]
fn guardar(app: AppHandle, nombre: String, datos: Vec<u8>) -> Result<(), String> {
    let carpeta = app.path().download_dir().or_else(|_| app.path().home_dir()).map_err(|e| e.to_string())?;
    let (base, ext) = nombre.rsplit_once('.').ok_or("sin extensión")?;
    if !nombre.chars().all(|c| c.is_alphanumeric() || "-_.".contains(c)) {
        return Err("nombre inválido".into());
    }
    for n in 1..1000 {
        let nombre = if n == 1 { nombre.clone() } else { format!("{base}-{n}.{ext}") };
        match OpenOptions::new().write(true).create_new(true).open(carpeta.join(nombre)) {
            Ok(mut f) => return f.write_all(&datos).map_err(|e| e.to_string()),
            Err(e) if e.kind() == std::io::ErrorKind::AlreadyExists => continue,
            Err(e) => return Err(e.to_string()),
        }
    }
    Err("demasiados archivos".into())
}

fn main() {
    tauri::Builder::default()
        .manage(puerto::Abierto::default())
        .invoke_handler(tauri::generate_handler![
            cerrar,
            guardar,
            puerto::puerto_lista,
            puerto::puerto_abre,
            puerto::puerto_senales,
            puerto::puerto_lee,
            puerto::puerto_escribe,
            puerto::puerto_cierra
        ])
        .setup(|app| {
            let libre = app.primary_monitor()?.map_or(900.0, |m| m.work_area().size.height as f64 / m.scale_factor());
            let alto = (libre - 80.0).min(860.0); // lugar para el título y la barra de tareas
            let ancho = (alto * 0.6).clamp(320.0, 440.0).round();
            let mut ventana = WebviewWindowBuilder::new(app, "main", WebviewUrl::default())
                .title("Simulador FX 2.0")
                .inner_size(ancho, alto)
                .center()
                .enable_clipboard_access()
                .on_navigation(|u| u.scheme() == "tauri" || u.host_str() == Some("tauri.localhost"));
            // Color de la calculadora hasta que carga la página. En macOS no, porque borra el título de la ventana
            #[cfg(not(target_os = "macos"))]
            {
                ventana = ventana.background_color(tauri::window::Color(0x57, 0x54, 0x65, 0xff));
            }
            // Solo para el CI: probar.js calcula, comprueba y apaga
            if std::env::var_os("FX2_PRUEBA").is_some() {
                ventana = ventana.initialization_script(include_str!("../../probar.js"));
            }
            ventana.build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("no se pudo abrir el simulador");
}
