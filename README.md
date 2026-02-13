# Stick Fighter

Simple 2D stick-figure fighting game built with Electron (desktop) and web technologies.

## Installation & Running

### Prerequisites
- [Node.js](https://nodejs.org/) (v14 or higher)

### Quick Start (Easiest Way)

**Windows:** Simply double-click `run.bat` to automatically install dependencies and launch the game.

**Alternative:** Right-click in the folder, select "Open PowerShell" and run `.\run.ps1`

### Manual Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Run the game:**
```bash
npm start
```

The game will launch as a desktop application.

## Controls

- **Move:** `ArrowLeft` / `ArrowRight` or `A` / `D`
- **Punch:** `Z`
- **Kick:** `X`
- **Restart after game over:** Press the "Back to Menu" button

## Features

- **Dynamic background support** — Add custom backgrounds automatically:
  1. Copy JPG or PNG images to the `backgrounds/` folder
  2. Restart the game
  3. Go to Settings → Background to select your custom image
  
  The manifest is auto-generated and the image label is the filename without extension.

- **Speed adjustment** — Control character movement speed from Settings
- **Realistic animations** — Body lean on attacks, leg extension on kicks, walking animation

## Building for Distribution

To create standalone Windows executables (installer + portable):

```bash
npm run build
```

See [BUILD_INSTRUCTIONS.md](BUILD_INSTRUCTIONS.md) for detailed build options including alternative methods.

## Project Structure

- `run.bat` — Windows batch launcher (easiest way to run)
- `run.ps1` — PowerShell launcher alternative
- `main.js` — Electron main process with file system access
- `preload.js` — Secure bridge between renderer and main process
- `index.html` — Game UI
- `style.css` — Styling
- `game.js` — Game logic and rendering
- `backgrounds/` — Custom background images and manifest
- `package.json` — Project configuration and dependencies
- `BUILD_INSTRUCTIONS.md` — Detailed build and distribution guide
