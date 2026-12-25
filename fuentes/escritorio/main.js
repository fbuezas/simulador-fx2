// Aplicación de escritorio: una ventana del tamaño de la calculadora con el simulador adentro. No usa internet.
const { app, BrowserWindow, Menu, screen } = require('electron');
const path = require('path');
app.whenReady().then(() => {
  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }]) : null);
  const alto = Math.min(860, screen.getPrimaryDisplay().workAreaSize.height - 40);
  const v = new BrowserWindow({ width: Math.round(Math.max(320, Math.min(440, alto * .6))), height: alto, useContentSize: true,
    backgroundColor: '#575465', title: 'Simulador FX 2.0', icon: path.join(__dirname, 'icon.png') });
  v.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  v.webContents.on('will-navigate', e => e.preventDefault());
  v.loadFile(path.join(__dirname, 'index.html'));
});
app.on('window-all-closed', () => app.quit());
