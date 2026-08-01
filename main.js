const { app, BrowserWindow, ipcMain, Notification } = require('electron');
const path = require('path');

let mainWindow;
let alarmTimeout = null;
let currentEndTime = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 260,
    height: 380,
    frame: false,
    transparent: true,
    resizable: false,
    hasShadow: false,
    backgroundColor: '#00000000',
    icon: path.join(__dirname, 'icon.ico'),
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      backgroundThrottling: false // renderer keeps painting even when not focused
    }
  });
  mainWindow.loadFile('index.html');
  ipcMain.on('close-app', () => mainWindow.close());
}

// ---- Timer authority lives here, immune to renderer/tab throttling ----

ipcMain.on('start-timer', (event, { durationMs }) => {
    clearTimeout(alarmTimeout);
    currentEndTime = Date.now() + durationMs;

    alarmTimeout = setTimeout(() => {
        currentEndTime = null;
        if (Notification.isSupported()) {
            new Notification({
                title: 'Sakura Dojo 🌸',
                body: 'Session complete!',
                silent: false
            }).show();
        }
        if (!event.sender.isDestroyed()) event.sender.send('timer-complete');
    }, durationMs);

    event.sender.send('timer-started', { endTime: currentEndTime });
});

ipcMain.on('pause-timer', (event) => {
    clearTimeout(alarmTimeout);
    alarmTimeout = null;
    if (currentEndTime) {
        event.sender.send('timer-paused', { remainingMs: Math.max(0, currentEndTime - Date.now()) });
    }
    currentEndTime = null;
});

ipcMain.on('cancel-timer', () => {
    clearTimeout(alarmTimeout);
    alarmTimeout = null;
    currentEndTime = null;
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});