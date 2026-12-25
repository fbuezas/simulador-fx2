// La aplicación corre esto si existe la variable FX2_PRUEBA. Hay que abrirla dos veces: la primera calcula 2+3,
// guarda una captura y apaga con OFF; la segunda comprueba que el resultado quedó guardado y apaga.
// Si algo falla no se cierra, y el CI corta por tiempo.
addEventListener('load', () => setTimeout(async () => {
  try {
    if (FX.D().ans !== 5) {
      if (localStorage.fx2Prueba) throw 'no quedó guardado: ans = ' + FX.D().ans;
      localStorage.fx2Prueba = 1;
      ['N1', 'N2', 'ADD', 'N3', 'EXE'].forEach(FX.tecla); // MENU 1 es RUN
      if (FX.D().ans !== 5) throw '2+3 dio ' + FX.D().ans;
      FX.tecla('CTRL'); FX.tecla('F6'); // H-COPY
    }
    setTimeout(() => { FX.tecla('SHIFT'); FX.tecla('AC'); }, 6000); // el CI saca una foto de la ventana en el medio
  } catch (e) { document.title = 'FALLA'; document.body.textContent = 'FALLA: ' + e; }
}, 1500));
