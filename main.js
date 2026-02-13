const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

// Create the browser window
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 500,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      enableRemoteModule: false
    }
  });

  mainWindow.loadFile('index.html');
  // mainWindow.webContents.openDevTools(); // Uncomment for debugging
}

// App event listeners
app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// Scan backgrounds folder and update manifest
function scanBackgroundsFolder() {
  const bgDir = path.join(__dirname, 'backgrounds');
  const manifestPath = path.join(bgDir, 'manifest.json');
  
  // Ensure backgrounds folder exists
  if (!fs.existsSync(bgDir)) {
    fs.mkdirSync(bgDir, { recursive: true });
  }
  
  // Read current manifest
  let manifest = { backgrounds: [] };
  if (fs.existsSync(manifestPath)) {
    try {
      manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    } catch (err) {
      console.error('Error reading manifest.json:', err);
      manifest = { backgrounds: [] };
    }
  }
  
  // Get all image files in backgrounds folder
  const validExtensions = ['.jpg', '.jpeg', '.png'];
  let files = [];
  try {
    files = fs.readdirSync(bgDir).filter(file => {
      const ext = path.extname(file).toLowerCase();
      return validExtensions.includes(ext) && !file.startsWith('.');
    });
  } catch (err) {
    console.error('Error reading backgrounds folder:', err);
    return manifest;
  }
  
  // Add new files to manifest
  files.forEach(filename => {
    const exists = manifest.backgrounds.some(bg => bg.filename === filename);
    if (!exists) {
      const label = path.basename(filename, path.extname(filename));
      manifest.backgrounds.push({
        filename: filename,
        label: label
      });
    }
  });
  
  // Write updated manifest
  try {
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing manifest.json:', err);
  }
  
  return manifest;
}

// IPC handler: get backgrounds manifest
ipcMain.handle('get-backgrounds-manifest', async () => {
  return scanBackgroundsFolder();
});

// IPC handler: get background image data (base64)
ipcMain.handle('load-background-image', async (event, filename) => {
  try {
    const bgPath = path.join(__dirname, 'backgrounds', filename);
    const data = fs.readFileSync(bgPath);
    return {
      success: true,
      data: Buffer.from(data).toString('base64')
    };
  } catch (err) {
    console.error('Error loading background image:', err);
    return {
      success: false,
      error: err.message
    };
  }
});

// Scan backgrounds on startup
scanBackgroundsFolder();
