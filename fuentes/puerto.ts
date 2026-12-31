// puerto.ts — puerto serie para las aplicaciones, que no tienen navigator.serial, con la misma forma.
// nativo(orden, datos) → promesa. Lo atienden main.rs en las computadoras y Serie.java en Android, con un puerto abierto por vez:
//   lista → [{id, nombre}], abre {id, bps} (8 bits, sin paridad, 2 de parada), senales {dtr, rts}, escribe {datos},
//   lee → bytes (espera hasta 100 ms; vacío si no llegó nada, falla si se desenchufó) y cierra.
// elige(lista) → promesa con el puerto que se eligió, cuando hay más de uno.
export const puertoNativo = (nativo, elige) => ({
  async requestPort() {
    const L = await nativo('lista');
    if (!L.length) throw Object.assign(new Error('No Serial Port'), { casio: true });
    const { id } = L.length === 1 ? L[0] : await elige(L);
    let abierto = false,
      leyendo = null;
    const S = {
      readable: null,
      writable: null,
      async open({ baudRate }) {
        await nativo('abre', { id, bps: baudRate });
        abierto = true;
        S.readable = new ReadableStream(
          {
            pull: k =>
              (leyendo = (async () => {
                while (abierto) {
                  const b = await nativo('lee');
                  if (b.length) {
                    if (abierto) k.enqueue(Uint8Array.from(b));
                    return;
                  }
                }
              })()),
            cancel() {
              abierto = false;
            },
          },
          { highWaterMark: 0 },
        );
        S.writable = new WritableStream({ write: b => nativo('escribe', { datos: [...b] }) });
      },
      setSignals: s => nativo('senales', { dtr: s.dataTerminalReady, rts: s.requestToSend }),
      async close() {
        abierto = false;
        try {
          await leyendo;
        } catch (e) {}
        await nativo('cierra');
      }, // primero termina la lectura pendiente
    };
    return S;
  },
});
