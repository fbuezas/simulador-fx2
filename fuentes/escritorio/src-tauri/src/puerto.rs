//! Puerto serie, para el cable a una calculadora real. Son las órdenes de fuentes/puerto.js; hay un solo puerto abierto por vez.

use serialport::{SerialPort, SerialPortType, StopBits};
use std::{
    io::{Read, Write},
    sync::Mutex,
    thread::sleep,
    time::{Duration, Instant},
};
use tauri::State;

type Puerto = Box<dyn SerialPort>;

#[derive(Default)]
pub struct Abierto(Mutex<Option<Puerto>>);

impl Abierto {
    fn con<T>(&self, f: impl FnOnce(&mut Puerto) -> Result<T, String>) -> Result<T, String> {
        f(self.0.lock().map_err(texto)?.as_mut().ok_or("puerto cerrado")?)
    }
}

fn texto(e: impl ToString) -> String {
    e.to_string()
}

#[derive(serde::Serialize)]
pub struct Encontrado {
    id: String,
    nombre: String,
}

/// Los puertos de la computadora, primero los USB.
#[tauri::command(async)]
pub fn puerto_lista() -> Result<Vec<Encontrado>, String> {
    let mut l = serialport::available_ports().map_err(texto)?;
    l.retain(|p| !p.port_name.starts_with("/dev/tty.")); // en macOS cada puerto está dos veces: tty.x y cu.x
    l.sort_by_key(|p| !matches!(p.port_type, SerialPortType::UsbPort(_)));
    let mut r: Vec<Encontrado> = l
        .into_iter()
        .map(|p| Encontrado { nombre: p.port_name.trim_start_matches("/dev/").trim_start_matches("cu.").into(), id: p.port_name })
        .collect();
    // Solo para el CI: el puerto simulado de probar.sh
    if let Ok(id) = std::env::var("FX2_PUERTO") {
        r = vec![Encontrado { nombre: "prueba".into(), id }];
    }
    Ok(r)
}

#[tauri::command(async)]
pub fn puerto_abre(abierto: State<Abierto>, id: String, bps: u32) -> Result<(), String> {
    let mut a = abierto.0.lock().map_err(texto)?;
    *a = None; // cierra el anterior
    // 8 bits y sin paridad es lo que usa si no se le dice otra cosa. La espera es para escribir: un programa largo tarda varios segundos
    *a = Some(serialport::new(id, bps).stop_bits(StopBits::Two).timeout(Duration::from_secs(60)).open().map_err(texto)?);
    Ok(())
}

#[tauri::command(async)]
pub fn puerto_senales(abierto: State<Abierto>, dtr: bool, rts: bool) -> Result<(), String> {
    abierto.con(|p| {
        p.write_data_terminal_ready(dtr).map_err(texto)?;
        p.write_request_to_send(rts).map_err(texto)
    })
}

/// Espera hasta 100 ms. Mira cuánto llegó antes de leer, así nunca se queda con el puerto tomado y se puede escribir mientras tanto.
#[tauri::command(async)]
pub fn puerto_lee(abierto: State<Abierto>) -> Result<Vec<u8>, String> {
    let fin = Instant::now() + Duration::from_millis(100);
    loop {
        let b = abierto.con(|p| {
            let mut b = vec![0; p.bytes_to_read().map_err(texto)? as usize];
            p.read_exact(&mut b).map_err(texto)?;
            Ok(b)
        })?;
        if !b.is_empty() || Instant::now() >= fin {
            return Ok(b);
        }
        sleep(Duration::from_millis(3));
    }
}

#[tauri::command(async)]
pub fn puerto_escribe(abierto: State<Abierto>, datos: Vec<u8>) -> Result<(), String> {
    abierto.con(|p| p.write_all(&datos).map_err(texto))
}

#[tauri::command(async)]
pub fn puerto_cierra(abierto: State<Abierto>) -> Result<(), String> {
    *abierto.0.lock().map_err(texto)? = None;
    Ok(())
}
