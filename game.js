// Simple 2D stick-fighter game
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
// Platform top: place fighters lower on the screen (closer to bottom)
const PLATFORM_TOP = Math.floor(H * 0.78);

// Page elements
const menuPage = document.getElementById('menuPage');
const gamePage = document.getElementById('gamePage');
const settingsPage = document.getElementById('settingsPage');

// Menu buttons
const menuStartBtn = document.getElementById('menuStartBtn');
const menuSettingsBtn = document.getElementById('menuSettingsBtn');

// Game HUD and overlay
const gameHud = document.getElementById('gameHud');
const gameOverOverlay = document.getElementById('gameOverOverlay');
const gameOverText = document.getElementById('gameOverText');
const gameOverMenuBtn = document.getElementById('gameOverMenuBtn');

// Settings page
const settingsSpeed = document.getElementById('settingsSpeed');
const settingsSpeedValue = document.getElementById('settingsSpeedValue');
const settingsBackBtn = document.getElementById('settingsBackBtn');
const bgSelector = document.getElementById('bgSelector');
const customBgInput = document.getElementById('customBgInput');

// Game state
let gameState = 'menu'; // 'menu' | 'playing' | 'over'
let gameOver = false;
let winner = null;
let currentBg = 'default';
let backgroundImages = {}; // {filename: Image}

function clamp(v,a,b){return Math.max(a,Math.min(b,v));}

class Character{
  constructor(x, facing){
    this.x = x;
    this.y = PLATFORM_TOP;
    this.facing = facing; // 1 = right, -1 = left
    this.speed = 3;
    this.vx = 0;
    this.health = 100;
    this.maxHealth = 100;
    this.width = 28; // for hitbox
    this.attack = null; // {type, time, duration}
    this.cooldown = 0;
    this.color = '#000';
    this.walkPhase = 0;
  }
  bbox(){return {x:this.x-14,y:this.y-80,w:28,h:80}};
  update(dt){
    // scale movement to be frame-rate independent but keep speeds intuitive
    this.x += this.vx * (dt/16);
    this.x = clamp(this.x, 40, W-40);
    if(this.cooldown>0) this.cooldown -= dt;
    if(this.attack){
      this.attack.time += dt;
      if(this.attack.time >= this.attack.duration){
        this.attack = null;
      }
    }
    // walk animation phase (used to sway arms/legs)
    this.walkPhase += Math.abs(this.vx) * (dt/16) * 0.18;
  }
  startAttack(type){
    if(this.attack || this.cooldown>0) return false;
    if(type==='punch'){
      this.attack = {type:'punch',time:0,duration:200,damage:8,range:44,_applied:false};
      this.cooldown = 300;
    } else if(type==='kick'){
      this.attack = {type:'kick',time:0,duration:300,damage:14,range:58,_applied:false};
      this.cooldown = 500;
    }
    return true;
  }
  draw(ctx){
    // Calculate body offset during attack (lean back slightly)
    let bodyOffsetX = 0;
    if(this.attack){
      const p = Math.min(1, this.attack.time / this.attack.duration);
      // Lean back during attack
      bodyOffsetX = -this.facing * easeOutCubic(p) * 8;
    }
    // head
    const headX = this.x + bodyOffsetX;
    const headY = this.y-60;
    this.lastHeadX = headX; // Store for hitbox calc
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 3;
    // body
    ctx.beginPath();
    ctx.arc(headX, headY, 10, 0, Math.PI*2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(headX, headY+10);
    ctx.lineTo(headX, this.y-20);
    ctx.stroke();
    // arms
    const armY = headY+20;
    // idle/back arm
    ctx.beginPath();
    ctx.moveTo(headX, armY);
    ctx.lineTo(headX - 12, armY + 12 + Math.sin(this.walkPhase)*4);
    ctx.stroke();
    // front arm (can extend for attacks)
    let armReach = 20;
    if(this.attack && this.attack.type === 'punch'){
      const p = Math.min(1, this.attack.time / this.attack.duration);
      const ext = easeOutCubic(p) * this.attack.range;
      armReach = 20 + ext;
    } else {
      armReach += Math.sin(this.walkPhase) * 6;
    }
    ctx.beginPath();
    ctx.moveTo(headX, armY);
    ctx.lineTo(headX + this.facing * armReach, armY + (this.attack && this.attack.type==='kick' ? 4 : 0));
    ctx.stroke();
    // legs
    const legSpread = 12;
    const step = Math.sin(this.walkPhase) * 6;
    // back leg
    ctx.beginPath();
    ctx.moveTo(headX, this.y-20);
    ctx.lineTo(headX - legSpread, this.y - step);
    ctx.stroke();
    // front leg (can extend for kicks)
    let frontLegX = headX + legSpread;
    let frontLegY = this.y + step;
    if(this.attack && this.attack.type === 'kick'){
      const p = Math.min(1, this.attack.time / this.attack.duration);
      const ext = easeOutCubic(p) * (this.attack.range * 0.6);
      const legUp = easeOutCubic(p) * 20; // leg raises up during kick
      frontLegX = headX + this.facing * (legSpread + ext);
      frontLegY = this.y - 20 - legUp;
    }
    ctx.beginPath();
    ctx.moveTo(headX, this.y-20);
    ctx.lineTo(frontLegX, frontLegY);
    ctx.stroke();
    // health bar is drawn in game loop
  }
}

const player = new Character(150, 1);
player.color = '#1E90FF';
const enemy = new Character(W-150, -1);
enemy.color = '#E34A4A';

// controls
const keys = {};
window.addEventListener('keydown', e=>{
  keys[e.key.toLowerCase()] = true;
  // z = punch, x = kick
  if(e.key.toLowerCase()==='z') player.startAttack('punch');
  if(e.key.toLowerCase()==='x') player.startAttack('kick');
  if(e.key==='Enter' && gameOver) resetGame();
});
window.addEventListener('keyup', e=>{keys[e.key.toLowerCase()] = false});

let last = performance.now();

function update(dt){
  if(gameState !== 'playing') return;
  if(gameOver) {
    gameState = 'over';
    gameOverText.textContent = (player.health <= 0 ? 'Enemy' : 'Player') + ' wins!';
    gameOverOverlay.classList.remove('hidden');
    return;
  }
  // player movement: left/right arrows or a/d
  player.vx = 0;
  if(keys['arrowleft'] || keys['a']){ player.vx = -player.speed; player.facing = -1 }
  if(keys['arrowright'] || keys['d']){ player.vx = player.speed; player.facing = 1 }
  // enemy simple AI: approach player and occasionally attack
  const dist = player.x - enemy.x;
  if(Math.abs(dist) > 80){
    enemy.vx = Math.sign(dist) * 0.9;
    enemy.facing = Math.sign(dist);
  } else {
    enemy.vx = 0;
    // try attack
    if(Math.random() < 0.01) enemy.startAttack('punch');
    if(Math.random() < 0.006) enemy.startAttack('kick');
  }
  player.update(dt);
  enemy.update(dt);
  // handle attack hits
  handleHits(player, enemy);
  handleHits(enemy, player);
  if(player.health<=0 || enemy.health<=0){
    gameOver = true;
    winner = (player.health>enemy.health)?'Player':'Enemy';
  }
}

function handleHits(attacker, target){
  if(!attacker.attack) return;
  // only apply damage once at a specific time window
  const t = attacker.attack.time;
  if(attacker.attack._applied) return;
  // apply when arm/leg reaches target (middle of animation)
  if(t > attacker.attack.duration * 0.35){
    const headX = attacker.lastHeadX || attacker.x;
    const armY = attacker.y-40;
    const p = Math.min(1, attacker.attack.time / attacker.attack.duration);
    const ext = easeOutCubic(p) * attacker.attack.range;
    let fx = headX + attacker.facing * (20 + ext);
    let fy = armY;
    if(attacker.attack.type === 'kick'){
      fx = headX + attacker.facing * (6 + ext * 0.6);
      fy = attacker.y - 6;
    }
    const tb = target.bbox();
    if(pointInRect(fx, fy, tb)){
      target.health -= attacker.attack.damage;
      target.health = Math.max(0, target.health);
    }
    attacker.attack._applied = true;
  }
}
function pointInRect(px, py, r){ return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h }
function rectIntersect(a,b){
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function draw(){
  // clear
  ctx.clearRect(0,0,W,H);
  
  // Draw background
  if(currentBg === 'default' || !backgroundImages[currentBg]){
    // Default blue sky gradient
    ctx.fillStyle = '#87ceeb';
    ctx.fillRect(0, 0, W, H);
    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, '#87ceeb');
    gradient.addColorStop(1, '#50a0ff');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);
  } else {
    // Draw custom background image
    const img = backgroundImages[currentBg];
    if(img && img.complete){
      ctx.drawImage(img, 0, 0, W, H);
    } else {
      // Fallback to default if image not loaded
      const gradient = ctx.createLinearGradient(0, 0, 0, H);
      gradient.addColorStop(0, '#87ceeb');
      gradient.addColorStop(1, '#50a0ff');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, W, H);
    }
  }
  
  // Draw fight platform (solid black, in front of background, filling below fighters)
  ctx.fillStyle = '#000';
  ctx.fillRect(0, PLATFORM_TOP, W, H - PLATFORM_TOP);
  
  // draw characters
  player.draw(ctx);
  enemy.draw(ctx);
  // health bars
  drawHealthBar(player, 60, 16);
  drawHealthBar(enemy, W-260, 16);
  // HUD
  ctx.fillStyle = '#fff';
  ctx.font = '14px Arial';
  ctx.fillText('Move: Arrow keys or A/D — Punch: Z — Kick: X', 14, H-14);
}

function drawHealthBar(ch, x, y){
  const w = 200, h = 18;
  ctx.fillStyle = '#444'; ctx.fillRect(x,y,w,h);
  const pct = ch.health / ch.maxHealth;
  ctx.fillStyle = pct>0.5? '#4caf50' : (pct>0.2? '#ff9800':'#e53935');
  ctx.fillRect(x,y,Math.max(0,w*pct),h);
  ctx.strokeStyle = '#000'; ctx.strokeRect(x,y,w,h);
  ctx.fillStyle = '#fff'; ctx.font = '14px Arial'; ctx.fillText((ch===player?'Player':'Enemy'), x+6, y+14);
}

// small helpers
function easeOutCubic(t){ return 1 - Math.pow(1-t, 3); }
function hexToRgba(hex, a){
  const h = hex.replace('#','');
  const bigint = parseInt(h, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r},${g},${b},${a})`;
}

function loop(now){
  const dt = Math.min(40, now-last);
  update(dt);
  draw();
  last = now;
  requestAnimationFrame(loop);
}

function loadCustomBackground(filename) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  
  const onLoadSuccess = () => {
    backgroundImages[filename] = img;
    currentBg = filename;
    customBgInput.placeholder = `Loaded: ${filename}`;
    customBgInput.style.borderColor = '#4caf50';
    localStorage.setItem('selectedBg', filename);
    localStorage.setItem('customBgFilename', filename);
  };
  
  const onLoadError = () => {
    customBgInput.style.borderColor = '#e53935';
    customBgInput.placeholder = `Error: Could not load ${filename}`;
  };
  
  if(window.electronAPI) {
    // In Electron, load via IPC
    window.electronAPI.loadBackgroundImage(filename).then(result => {
      if(result.success) {
        img.onload = onLoadSuccess;
        img.src = `data:image/png;base64,${result.data}`;
      } else {
        onLoadError();
      }
    });
  } else {
    // In browser, load from file path
    img.onload = onLoadSuccess;
    img.onerror = onLoadError;
    img.src = `backgrounds/${filename}`;
  }
}

function resetGame(){
  player.x = 150; player.y = PLATFORM_TOP; player.health = 100; player.vx = 0; player.attack = null; player.cooldown=0; player.facing=1;
  enemy.x = W-150; enemy.y = PLATFORM_TOP; enemy.health = 100; enemy.vx=0; enemy.attack=null; enemy.cooldown=0; enemy.facing=-1;
  gameOver = false; winner = null; gameState = 'playing'; last = performance.now();
}

// Page navigation
function showPage(page) {
  menuPage.classList.add('hidden');
  gamePage.classList.add('hidden');
  settingsPage.classList.add('hidden');
  page.classList.remove('hidden');
}

// Menu button handlers
menuStartBtn.addEventListener('click', () => {
  const sp = parseFloat(settingsSpeed.value);
  player.speed = sp;
  enemy.speed = Math.max(0.6, sp * 0.6);
  resetGame();
  gameOverOverlay.classList.add('hidden');
  showPage(gamePage);
});

menuSettingsBtn.addEventListener('click', () => {
  showPage(settingsPage);
});

// Settings button handlers
settingsBackBtn.addEventListener('click', () => {
  showPage(menuPage);
});

settingsSpeed.addEventListener('input', e => {
  const v = parseFloat(e.target.value);
  settingsSpeedValue.textContent = v.toFixed(1);
});

bgSelector.addEventListener('change', e => {
  currentBg = e.target.value;
  const stored = localStorage.getItem('selectedBg');
  if(stored !== e.target.value){
    localStorage.setItem('selectedBg', e.target.value);
  }
  customBgInput.value = ''; // Clear custom input when selecting from dropdown
});

customBgInput.addEventListener('change', e => {
  const filename = e.target.value.trim();
  if(filename){
    loadCustomBackground(filename);
  }
});

// Game over button handler
gameOverMenuBtn.addEventListener('click', () => {
  showPage(menuPage);
});

// In-game speed control removed; speed is adjusted via Settings page only

// Initialize lastHeadX for both characters
player.lastHeadX = player.x;
enemy.lastHeadX = enemy.x;

// Load backgrounds from manifest.json (with Electron support)
async function loadBackgrounds() {
  try {
    let manifest;
    
    // Use Electron API if available, otherwise fall back to fetch
    if(window.electronAPI) {
      manifest = await window.electronAPI.getBackgroundsManifest();
    } else {
      const response = await fetch('backgrounds/manifest.json');
      if(!response.ok) {
        console.warn('Could not load manifest.json - backgrounds will only show default');
        return;
      }
      manifest = await response.json();
    }
    
    if(!Array.isArray(manifest.backgrounds)) return;
    
    for(const bg of manifest.backgrounds) {
      if(!bg.filename || !bg.label) continue;
      
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      // Load image based on environment
      if(window.electronAPI) {
        // In Electron, load via IPC as base64
        window.electronAPI.loadBackgroundImage(bg.filename).then(result => {
          if(result.success) {
            img.onload = () => {
              backgroundImages[bg.filename] = img;
              const opt = document.createElement('option');
              opt.value = bg.filename;
              opt.textContent = bg.label;
              bgSelector.appendChild(opt);
            };
            img.src = `data:image/png;base64,${result.data}`;
          } else {
            console.warn(`Could not load background: ${bg.filename}`);
          }
        });
      } else {
        // In browser, load from file path
        img.onload = () => {
          backgroundImages[bg.filename] = img;
          const opt = document.createElement('option');
          opt.value = bg.filename;
          opt.textContent = bg.label;
          bgSelector.appendChild(opt);
        };
        img.onerror = () => {
          console.warn(`Could not load background: ${bg.filename}`);
        };
        img.src = `backgrounds/${bg.filename}`;
      }
    }
    
    // Load saved background selection
    const saved = localStorage.getItem('selectedBg');
    const customFilename = localStorage.getItem('customBgFilename');
    
    // Try to restore custom background if it was saved
    if(customFilename){
      loadCustomBackground(customFilename);
    }
    // Otherwise load dropdown selection
    else if(saved){
      if(bgSelector.querySelector(`option[value="${saved}"]`)){
        bgSelector.value = saved;
        currentBg = saved;
      }
    }
  } catch(err) {
    console.error('Error loading backgrounds:', err);
  }
}

// Start with menu page visible
last = performance.now();
loadBackgrounds();
requestAnimationFrame(loop);
