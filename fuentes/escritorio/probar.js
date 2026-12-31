// La aplicación corre esto si existe la variable FX2_PRUEBA. Hay que abrirla dos veces: la primera calcula 2+3,
// guarda una captura y apaga con OFF; la segunda comprueba que el resultado quedó guardado y apaga.
// La primera vez busca los puertos serie y, si está el simulado de probar.sh, un programa le manda y le pide una variable.
// Si algo falla no se cierra, y el CI corta por tiempo.
addEventListener('load', () =>
  setTimeout(async () => {
    try {
      if (FX.D().ans !== 5) {
        if (localStorage.fx2Prueba) throw 'no quedó guardado: ans = ' + FX.D().ans;
        localStorage.fx2Prueba = 1;
        ['N1', 'N2', 'ADD', 'N3', 'EXE'].forEach(FX.tecla); // MENU 1 es RUN
        if (FX.D().ans !== 5) throw '2+3 dio ' + FX.D().ans;
        FX.tecla('CTRL');
        FX.tecla('F6'); // H-COPY
        const puertos = await __TAURI_INTERNALS__.invoke('puerto_lista'),
          espera = ms => new Promise(r => setTimeout(r, ms));
        if (puertos.some(p => p.nombre === 'prueba')) {
          FX.tecla('MENU');
          FX.texto('C');
          FX.tecla('F4');
          FX.tecla('F5');
          dispatchEvent(new MouseEvent('click'));
          await espera(500); // LINK, CABL, PORT
          if (FX.estado().aviso !== 'Complete!') throw 'PORT: ' + JSON.stringify(FX.estado());
          FX.D().prog = { P: '7→A:Send(A):Receive(T)' };
          ['AC', 'MENU', 'N8', 'F1'].forEach(FX.tecla);
          await espera(3000);
          if (FX.D().vars.T !== 21.5) throw 'Receive: ' + JSON.stringify(FX.estado());
        }
      }
      setTimeout(() => {
        FX.tecla('SHIFT');
        FX.tecla('AC');
      }, 6000); // el CI saca una foto de la ventana en el medio
    } catch (e) {
      document.title = 'FALLA';
      document.body.textContent = 'FALLA: ' + e;
    }
  }, 1500),
);
