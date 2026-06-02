const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');

ipcMain.handle('show-save-dialog', async (event, filters) => {
  const result = await dialog.showSaveDialog(BrowserWindow.fromWebContents(event.sender), {
    filters: filters || [{ name: 'JSON', extensions: ['json'] }]
  });
  return result.filePath;
});

ipcMain.handle('show-open-dialog', async (event, filters) => {
  const result = await dialog.showOpenDialog(BrowserWindow.fromWebContents(event.sender), {
    properties: ['openFile'],
    filters: filters || [{ name: 'JSON', extensions: ['json'] }]
  });
  return result.filePaths[0];
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#1F1F1F',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  const isDev = !app.isPackaged;
  
  if (isDev) {
    // Load Vite dev server if running locally in development mode
    win.loadURL('http://localhost:3000');
    // Open the DevTools.
    win.webContents.openDevTools();
  } else {
    // Load the built preview index.html in production
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  // On macOS it is common for applications and their menu bar
  // to stay active until the user quits explicitly with Cmd + Q
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
