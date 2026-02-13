# Build Instructions

## Quick Start - Easy Launch

### Windows Batch Script (Easiest)
1. Double-click `run.bat` in the game folder
2. The script will automatically:
   - Check for Node.js
   - Install dependencies (if needed)
   - Launch the game

### Windows PowerShell Script
1. Right-click the game folder and select "Open PowerShell window here" (or "Open in Terminal")
2. Run: `.\run.ps1`
3. The script will automatically install and run the game

## Building Standalone Executables

### Option 1: Using electron-builder (Recommended)

To create professional installers and portable executables:

```bash
npm run build
```

This will create:
- **Stick Fighter Setup.exe** — Windows installer
- **Stick Fighter.exe** — Portable executable (no installation needed)

Output files are in the `dist/` folder.

#### Prerequisites for Building:
- Node.js installed
- Dependencies installed (`npm install`)

### Option 2: Creating a Simplified Launcher EXE

You can use third-party tools to convert the batch script to an EXE:

**Using Batch to EXE converter (online or desktop tool):**
1. Use a tool like "Batch to EXE Converter" or "Advanced BAT to EXE Converter"
2. Convert `run.bat` to `run.exe`
3. Users can then double-click `run.exe` to launch the game

### Option 3: Using pkg (Static Binary)

To create a completely portable executable that doesn't require Node.js:

```bash
npm install -g pkg
pkg . --targets win-x64 --output StickFighter.exe
```

This creates a single `StickFighter.exe` that includes everything needed.

## Development

### Prerequisites
- [Node.js](https://nodejs.org/) v14 or higher

### Setup
```bash
npm install
```

### Run in Development
```bash
npm start
```

### Rebuild Manifest and Launch
```bash
.\run.ps1
# or
run.bat
```

## File Structure

```
game-dev-test/
├── run.bat                 # Windows batch launcher
├── run.ps1                 # PowerShell launcher
├── main.js                 # Electron main process
├── preload.js              # Electron security bridge
├── index.html              # Game UI
├── style.css               # Game styling
├── game.js                 # Game logic
├── package.json            # Dependencies
├── backgrounds/            # Custom backgrounds folder
│   ├── manifest.json       # Auto-generated manifest
│   └── README.md           # Background instructions
└── README.md               # Main documentation
```

## Troubleshooting

### "Node.js is not installed"
- Install from https://nodejs.org/
- Make sure to check "Add to PATH" during installation
- Restart your terminal/command prompt

### "npm install fails"
- Delete the `node_modules` folder
- Run `npm install` again
- Check your internet connection

### Game won't start
- Make sure Node.js is installed correctly
- Try deleting `node_modules` and reinstalling
- Check the terminal for error messages
