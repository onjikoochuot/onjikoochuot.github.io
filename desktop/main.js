// Viko desktop: opens the Viko web app in its own window, independent of any browser.
const { app, BrowserWindow, shell, Menu } = require('electron');
const START = 'https://onjikoochuot.github.io/';
const HOST = 'onjikoochuot.github.io';

if (!app.requestSingleInstanceLock()) app.quit();

function isViko(url) {
  try { return new URL(url).host === HOST; } catch { return false; }
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 860, minWidth: 360, minHeight: 500,
    title: 'Viko', autoHideMenuBar: true, backgroundColor: '#0b0f14',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.loadURL(START);
  // Links to other sites open in the default browser, not inside Viko.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isViko(url)) return { action: 'allow' };
    shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!isViko(url)) { e.preventDefault(); shell.openExternal(url); }
  });
  win.webContents.on('did-fail-load', (_e, code) => {
    if (code === -3) return; // aborted navigation
    win.loadURL('data:text/html,' + encodeURIComponent(
      '<body style="font-family:sans-serif;background:#0b0f14;color:#ddd;padding:40px">' +
      '<h2>Viko can\'t connect</h2><p>Check your internet connection, then press Ctrl+R to try again.</p></body>'));
  });
  return win;
}

app.on('second-instance', () => {
  const w = BrowserWindow.getAllWindows()[0];
  if (w) { if (w.isMinimized()) w.restore(); w.focus(); }
});

app.whenReady().then(() => {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'View', submenu: [{ role: 'reload' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { role: 'resetZoom' }, { role: 'togglefullscreen' }] },
  ]));
  createWindow();
});
app.on('window-all-closed', () => app.quit());
