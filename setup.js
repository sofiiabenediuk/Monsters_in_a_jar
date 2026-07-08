function setup() {
  createCanvas(windowWidth, windowHeight);
  colorMode(HSB, 360, 100, 100, 100);
  textFont('Georgia');
  recalc();
  loadSavedCounts();
  try { jarOpenCount = parseInt(localStorage.getItem(LS_OPENS)||'0'); } catch(e){}
  spawnDust();
  spawnBgStars();
  spawnJarBubbles();
  buildUI();

  // iOS Safari sometimes reports a stale window size right at load or
  // right after an orientation change (the address bar / viewport takes
  // a moment to settle). Re-sync a beat later so layout doesn't stay
  // stuck to the wrong dimensions.
  setTimeout(forceResync, 300);
  window.addEventListener('orientationchange', function(){
    setTimeout(forceResync, 350);
  });
}

function forceResync() {
  resizeCanvas(windowWidth, windowHeight);
  recalc();
  repositionUI();
  creatures.forEach(c => c.clamp());
  spawnJarBubbles();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  recalc();
  repositionUI();
  creatures.forEach(c => c.clamp());
  spawnJarBubbles(); // respawn with new dimensions
  // iOS fires resize events with a still-settling viewport during
  // rotation — double check shortly after to catch the final size.
  clearTimeout(window._resyncT);
  window._resyncT = setTimeout(forceResync, 350);
}

function recalc() {
  const isPortrait = height > width * 1.05; // tall/narrow screens (phones, iPad portrait)

  if (isPortrait) {
    // ── Stacked layout: jar on top, fear panel below ──────────
    JW = min(width * 0.42, min(height * 0.34, 300));
    JH = JW * 1.76;
    JX = width * 0.5;
    JY = height * 0.03 + JH * 0.49;

    CX = width * 0.06;
    CW = width * 0.88;
    CY = JY + JH * 0.49 + height * 0.075;
    CH = height - CY - height * 0.03;
  } else {
    // ── Side-by-side layout: jar left, fear panel right ───────
    // JH is capped relative to height so the lid + title always
    // have headroom above the jar, even on short/wide screens
    // like iPad landscape.
    JW = min(width * 0.36, min(height * 0.62 / 1.76, 320));
    JH = JW * 1.76;
    JX = width * 0.33;
    // table top at 78% height, jar bottom sits there
    JY = height * 0.73 - JH * 0.49;

    const rightStart = JX + JW * 0.54;
    const rightEnd   = width - 12;
    CW = min(rightEnd - rightStart, min(width * 0.34, 400));
    CX = rightStart + (rightEnd - rightStart - CW) * 0.5;
    CY = height * 0.06;
    CH = height * 0.88;
  }
}

// Shared layout math so the fear-card grid (scenes.js) and the
// DOM input/button (this file) always agree on where the grid ends.
function fearGridLabelY() {
  const gap = 10, cardH = 54, rows = 4;
  const startY = CY + 36;
  const gridBottom = startY + rows * cardH + (rows - 1) * gap;
  const tableY = JY + JH * 0.490;
  // sit the label above the table line (matches the jar side),
  // but never overlap the card grid if the table sits unusually high
  const aboveTable = tableY - 180;
  return max(gridBottom + 14, aboveTable);
}

function buildUI() {
  fearInput = createInput('');
  fearInput.attribute('placeholder', 'Name your fear…');
  fearInput.style('font-family','Georgia');
  fearInput.style('font-style','italic');
  fearInput.style('font-size','16px');
  fearInput.style('padding','13px 18px');
  fearInput.style('border','1px solid rgba(180,150,255,0.42)');
  fearInput.style('border-radius','10px');
  fearInput.style('background','rgba(20,12,45,0.28)');
  fearInput.style('backdrop-filter','blur(6px)');
  fearInput.style('-webkit-backdrop-filter','blur(6px)');
  fearInput.style('color','rgba(255,255,255,0.95)');
  fearInput.style('outline','none');
  fearInput.style('box-shadow','none');
  fearInput.style('letter-spacing','0.01em');

  placeFearBtn = createButton('Place Fear in the Jar');
  placeFearBtn.style('font-family','Georgia');
  placeFearBtn.style('font-style','italic');
  placeFearBtn.style('font-size','16px');
  placeFearBtn.style('padding','13px 18px');
  placeFearBtn.style('border','1px solid rgba(180,150,255,0.46)');
  placeFearBtn.style('border-radius','10px');
  placeFearBtn.style('background','rgba(25,14,55,0.92)');
  placeFearBtn.style('color','rgba(255,255,255,0.95)');
  placeFearBtn.style('cursor','pointer');
  placeFearBtn.style('box-shadow','none');
  placeFearBtn.style('letter-spacing','0.01em');
  placeFearBtn.style('text-align','center');
  placeFearBtn.mousePressed(() => submitFear());
  repositionUI();
}

function repositionUI() {
  if (scene === 'ONBOARD' || scene === 'FEELING' || scene === 'NIGHT' || scene === 'RELEASE') {
    fearInput.hide(); placeFearBtn.hide(); return;
  }
  fearInput.show(); placeFearBtn.show();

  const inputW = min(CW - 4, 340);
  const btnW   = min(CW - 4, 340);
  const panelCX = CX + CW * 0.5;
  const labelY  = fearGridLabelY();
  fearInput.position(panelCX - inputW * 0.5, labelY + 64);
  placeFearBtn.position(panelCX - btnW * 0.5, labelY + 114);
  fearInput.style('width', inputW + 'px');
  placeFearBtn.style('width', btnW + 'px');
  placeFearBtn.style('text-align', 'center');
}

// ── localStorage ───────────────────────────────────────────────
function loadSavedCounts() {
  try {
    const saved = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
    FEARS.forEach(f => { if (saved[f.id]) f.count = max(f.count, saved[f.id]); });
  } catch(e) {}
}

function saveCounts() {
  try {
    const obj = {};
    FEARS.forEach(f => { obj[f.id] = f.count; });
    localStorage.setItem(LS_KEY, JSON.stringify(obj));
  } catch(e) {}
}

// ── Restart experience ──────────────────────────────────────────
function restartExperience() {
  saveCounts();
  scene = 'INTRO';
  introTimer = 0; introSpawnIdx = 0;
  lidAngle = 0; lidX = 0; lidY = 0; lidVelX = 0; lidVelY = 0;
  lidGone = false; lidHover = false; releaseTimer = 0;
  candleDialog = false; candleScene = 0; candleBlowT = 0; candleTaps = 0;
  nightAlpha = 0; soulStars = []; finalStep = 0; finalTimer = 0; releaseTotal = 0;
  activeC = null; releasingCreature = null; lastChosenCreature = null; cardVisible = false; cardAlpha = 0;
  incomingQueue = []; ripples = []; feelBubbles = [];
  feelingStep = 0; feelingChosen = -1; feelingTimer = 0;
  fearInput.show(); placeFearBtn.show();
  creatures = [];
}

// ── Populate (called after intro) ──────────────────────────────
function populate() {
  creatures = [];
  const counts = FEARS.map(f => f.count);
  const minC = min(counts), maxC = max(counts);
  const pos = spreadPositions(FEARS.length);
  FEARS.forEach((f, i) => {
    const t = (f.count - minC) / (maxC - minC);
    const c = new Creature(f, t, pos[i]);
    c.scale = 0;
    c.scaleTarget = 0;  // hidden until I feel this too
    c.visible = false;
    creatures.push(c);
  });
}

function spreadPositions(n) {
  // Fixed 4×2 grid across jar interior — guaranteed no overlap at start
  const pts = [];
  const cols = 4, rows = 2;
  const padX = JW * 0.30, padY = JH * 0.28;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (pts.length >= n) break;
      const px = map(col, 0, cols-1, -padX, padX);
      const py = map(row, 0, rows-1, -padY, padY);
      // small jitter but NOT enough to cause overlap
      pts.push({
        x: JX + px + random(-JW*0.04, JW*0.04),
        y: JY + py + random(-JH*0.03, JH*0.03)
      });
    }
  }
  // shuffle so fears don't always appear in same grid slot
  for (let i = pts.length-1; i > 0; i--) {
    const j = floor(random(i+1));
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  return pts;
}

function spawnDust() {
  dust = [];
  for (let i = 0; i < 40; i++) {
    dust.push({ x:random(width), y:random(height),
      vx:random(-0.06,0.06), vy:random(-0.22,-0.06),
      r:random(1,2.8), alpha:random(5,20), hue:random(220,300) });
  }
}

function spawnBgStars() {
  bgStars = [];
  for (let i = 0; i < 200; i++) {
    bgStars.push({ x:random(width), y:random(height),
      r:random(0.6,2.4), tw:random(TWO_PI), spd:random(0.018,0.055), a:random(35,88) });
  }
}

