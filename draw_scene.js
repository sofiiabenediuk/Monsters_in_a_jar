// ═════════════════════════════════════════════════════════════
//  DRAW
// ═════════════════════════════════════════════════════════════
function draw() {
  GT = frameCount * 0.016;

  if (scene === 'ONBOARD') { drawOnboard(); return; }
  if (scene === 'FEELING') { drawFeeling(); return; }
  if (scene === 'NIGHT')   { drawNight();   return; }
  if (scene === 'INTRO')   { stepIntro(); }

  if (candleScene > 0 || (cardVisible && cardAlpha > 1)) { fearInput.hide(); placeFearBtn.hide(); }
  else if (scene === 'LIVING') { fearInput.show(); placeFearBtn.show(); }

  drawBG();
  drawDust();
  drawJarBack();
  drawJarBubbles();

  creatures.forEach(c => { if (c.visible && c.y >= JY) c.draw(); });
  if (incomingQueue.length > 0) drawIncoming();
  drawJarGlass();
  creatures.forEach(c => { if (c.visible && c.y < JY) c.draw(); });
  creatures.forEach(c => c.update());

  // empty jar hint
  const visibleCount = creatures.filter(c => c.visible).length;
  if (visibleCount === 0 && incomingQueue.length === 0) {
    push();
    noStroke();
    const pulse = 0.55 + 0.45*sin(GT*1.8);
    fill(265, 14, 88, pulse * 38);
    textAlign(CENTER, CENTER);
    textSize(min(JW*0.068, 13));
    textStyle(ITALIC);
    text('Choose a fear and press', JX, JY - JH*0.08);
    text('"I feel this too" to begin', JX, JY + JH*0.02);
    textStyle(NORMAL);
    pop();
  }

  drawRipples();
  drawFeelBubbles();

  if (scene !== 'INTRO') {
    drawFearCards();
    drawAddFear();
    drawInfoCard();
  }
  drawTitle();
  drawLidHint();
  drawThankMsg();

  if (scene === 'RELEASE') stepRelease();

  if (candleScene > 0) drawCandlePopup();
}

// ── Intro: jar starts empty ──────────────────────────────────
function stepIntro() {
  introTimer++;
  if (introTimer === 1) populate();
  if (introTimer > 8) { scene = 'LIVING'; fearInput.show(); placeFearBtn.show(); repositionUI(); }
}

// ── Background ─────────────────────────────────────────────────
function drawBG() {
  // ── Room interior — very dark, recedes into background ──
  noStroke();
  for (let y = 0; y < height; y += 4) {
    const t = y / height;
    fill(235, 22, 4 + t*3, 100);
    rect(0, y, width, 5);
  }

  // Window covers full screen width
  const WX  = width * 0.5;
  const WW  = width;
  const WH  = height * 0.80;
  const WL  = 0;
  const WT  = 0;
  const WR  = width;
  const WB  = WH;
  const WY  = WH * 0.5;

  // ── Night sky outside — soft and glowing ─────────────────
  for (let y = WT; y < WB; y += 3) {
    const t = (y - WT) / WH;
    fill((232 + t*10) % 360, 48 - t*8, 10 + t*8, 100);
    rect(WL, y, WW, 4);
  }

  // Stars — soft, varied brightness
  randomSeed(42);
  for (let i = 0; i < 200; i++) {
    const sx = WL + random(WW);
    const sy = WT + random(WH * 0.92);
    const sr = random(0.3, 2.0);
    const spd = random(0.018, 0.055);
    const sph = random(TWO_PI);
    const tw  = 0.4 + 0.6*sin(GT*spd*60 + sph);
    noStroke();
    if (sr > 1.5) {
      fill(245, 6, 100, tw * 16); ellipse(sx, sy, sr*6);
      fill(245, 4, 100, tw * 14); ellipse(sx, sy, sr*3);
    }
    fill(242, 8, 98, tw * 72);
    ellipse(sx, sy, sr*2);
  }
  randomSeed();

  // Soft nebula in sky — very subtle
  fill(250, 30, 22, 5); ellipse(WX - WW*0.15, WT + WH*0.3, WW*0.5, WH*0.25);
  fill(272, 28, 18, 4); ellipse(WX + WW*0.12, WT + WH*0.5, WW*0.4, WH*0.20);

  // ── Glass — barely visible tint ──────────────────────────
  fill(215, 15, 82, 5); rect(WL, WT, WW, WH);

  // ── Window frame — more visible ───────────────────────────
  const fw = max(JW * 0.038, 9);

  // frame shadow — inner edge darkens behind frame
  fill(230, 20, 2, 100); noStroke();
  rect(WL, WT, WW, fw + 2);           // top shadow
  rect(WL, WB - fw - 2, WW, fw + 2); // bottom shadow
  rect(WL, WT, fw + 2, WH);           // left shadow
  rect(WR - fw - 2, WT, fw + 2, WH); // right shadow

  // frame colour — very soft, receding
  fill(220, 10, 20, 100); noStroke();
  rect(WL, WT, WW, fw);               // top
  rect(WL, WB - fw, WW, fw);          // bottom
  rect(WL, WT, fw, WH);               // left
  rect(WR - fw, WT, fw, WH);          // right
  // cross bars — very thin and dark to avoid dominating
  fill(220, 10, 18, 100); noStroke();
  rect(WL, WY - fw*0.3, WW, fw*0.6);  // horizontal mid
  rect(WX - fw*0.3, WT, fw*0.6, WH);  // vertical mid

  // frame edge highlight — barely visible
  fill(220, 6, 32, 40); noStroke();
  rect(WL, WT, WW, 1.5);
  rect(WL, WT, 1.5, WH);
  rect(WL, WY - fw*0.3, WW, 1);
  rect(WX - fw*0.3, WT, 1, WH);

  // glass reflection — faint diagonal sheen
  fill(215, 10, 92, 5);
  beginShape();
  vertex(WL + fw + 8, WT + fw);
  vertex(WL + fw + WW*0.08, WT + fw);
  vertex(WL + fw + WW*0.05, WB - fw);
  vertex(WL + fw, WB - fw);
  endShape(CLOSE);

  // ── Curtains — soft, translucent, barely there ───────────
  const cW  = width * 0.12;
  const cTop = 0;
  const cBot = WB + fw;
  const cH   = cBot - cTop;

  // left curtain — fades from screen left edge inward
  for (let x = 0; x < cW; x += 2) {
    const t = 1 - x / cW;
    const wave = sin(x * 0.14 + GT * 0.28) * 2.5;
    fill(252, 22, 30, t * t * 52);
    rect(x, cTop + wave, 3, cH);
  }

  // right curtain — fades from screen right edge inward
  for (let x = 0; x < cW; x += 2) {
    const t = 1 - x / cW;
    const wave = sin(x * 0.14 + GT * 0.28 + PI) * 2.5;
    fill(252, 22, 30, t * t * 52);
    rect(width - x - 2, cTop + wave, 3, cH);
  }

  // ── Wooden table ─────────────────────────────────────────
  const tableY = JY + JH * 0.490;
  const tableH = height - tableY;
  const tableW = width;
  const tableX = 0;

  // base wood colour
  noStroke();
  fill(20, 45, 18, 100);
  rect(tableX, tableY, tableW, tableH);

  // wood grain — long horizontal streaks, seeded
  randomSeed(77);
  for (let i = 0; i < 32; i++) {
    const gy  = tableY + random(tableH * 0.92);
    const gw  = random(tableW * 0.25, tableW * 0.95);
    const gx  = random(tableW - gw);
    const gth = random(0.6, 2.2);
    const ga  = random(4, 14);
    const gcol = random(3);
    if (gcol < 1)      fill(18, 52, 24, ga);   // darker grain
    else if (gcol < 2) fill(22, 38, 12, ga);   // lighter grain
    else               fill(25, 42, 28, ga);   // mid grain
    rect(gx, gy, gw, gth);
  }

  // wood knots — 2-3 circular imperfections
  randomSeed(33);
  for (let k = 0; k < 3; k++) {
    const kx = random(tableW * 0.1, tableW * 0.9);
    const ky = tableY + random(tableH * 0.15, tableH * 0.70);
    const kr = random(8, 18);
    noFill();
    for (let ring = 0; ring < 3; ring++) {
      stroke(18, 55, 14, 8 - ring*2);
      strokeWeight(1.2 - ring*0.3);
      ellipse(kx, ky, (kr + ring*kr*0.5)*2, (kr*0.55 + ring*kr*0.25)*2);
    }
  }
  randomSeed();
  noStroke();

  // varnish sheen — soft diagonal highlight across table
  for (let x = 0; x < tableW; x += 3) {
    const t = x / tableW;
    const sh = sin(t * PI) * 0.5;
    fill(30, 20, 36, sh * 9);
    rect(x, tableY, 4, tableH * 0.6);
  }

  // table top edge highlight
  fill(22, 28, 34, 82);
  rect(tableX, tableY, tableW, 2.5);
  fill(22, 18, 48, 45);
  rect(tableX, tableY, tableW, 1.2);

  // table front face — darker, slightly warm
  fill(18, 52, 11, 100);
  rect(tableX, tableY + tableH * 0.12, tableW, tableH * 0.88);

  // subtle horizontal shadow line where top meets front
  fill(0, 0, 0, 28);
  rect(tableX, tableY + tableH * 0.10, tableW, 4);

  // shadow under jar on table
  fill(0, 0, 0, 28);
  ellipse(JX, tableY + 5, JW * 0.86, JH * 0.036);

  // ── Warm glow from jar onto table ────────────────────────
  for (let rr = JW * 1.8; rr > 0; rr -= 8) {
    const t = rr / (JW * 1.8);
    fill(272, 25, 38, (1-t)*(1-t) * 8);
    ellipse(JX, tableY + 4, rr * 2, rr * 0.38);
  }

  // ── Table objects ─────────────────────────────────────────
  const ty = tableY;  // table surface Y
  const sc = JW / 320; // scale factor based on jar size

  // --- Candle (left of jar) ---
  const cx1 = JX - JW * 0.72;
  drawCandle(cx1, ty, sc);

  // --- Flower pot (far left) ---
  const fx1 = JX - JW * 1.12;
  drawFlowerPot(fx1, ty, sc);

  // --- Tea cup (right of jar) ---
  const tx1 = JX + JW * 0.72;
  drawTeaCup(tx1, ty, sc);
}

let candleX = 0, candleY = 0, candleSc = 1; // store for click detection

function drawCandle(x, tableY, sc) {
  candleX = x; candleY = tableY; candleSc = sc;
  // bigger base size, plus a little extra for every tap taken so far
  sc = sc * (1.18 + candleTaps * 0.13);
  const cw = 14 * sc, ch = 38 * sc;
  const cy = tableY - ch;
  noStroke();

  // interactive indicator — always visible subtle pulse ring
  const visCount2 = creatures.filter(c => c.visible).length;
  if (visCount2 > 0 && scene === 'LIVING') {
    const cDist = dist(mouseX, mouseY, x, tableY - ch*0.5);
    const hov   = cDist < 35*sc;
    const pulse2 = 0.5 + 0.5*sin(GT*2.0);

    // outer pulse ring
    noFill();
    stroke(28, 55, 88, hov ? 80 : pulse2*38);
    strokeWeight(hov ? 2 : 1.2);
    ellipse(x, tableY - ch*0.5, (cw + 18*sc), (ch + 18*sc), 12);

    // hover tooltip
    if (hov) {
      push();
      noStroke(); fill(240, 22, 8, 90);
      rect(x - 50, tableY - ch - 26*sc, 100, 20, 10);
      fill(28, 35, 90, 90);
      textAlign(CENTER, CENTER); textSize(10); textStyle(ITALIC);
      text('tap to end session', x, tableY - ch - 16*sc);
      textStyle(NORMAL);
      pop();
    }
  }

  // candle glow on table
  for (let rr = 55*sc; rr > 0; rr -= 6) {
    const t = rr/(55*sc);
    fill(28, 72, 88, (1-t)*(1-t)*18);
    ellipse(x, tableY + 2, rr*2, rr*0.5);
  }

  // flame glow in air
  const flicker = sin(GT*7.2)*1.5 + sin(GT*13.4)*0.8;
  for (let rr = 30*sc; rr > 0; rr -= 4) {
    const t = rr/(30*sc);
    fill(28, 65, 95, (1-t)*(1-t)*22);
    ellipse(x + flicker*0.5, cy - 8*sc, rr*2, rr*2.2);
  }

  // candle body
  fill(35, 12, 92, 100);
  rect(x - cw*0.5, cy, cw, ch, 2*sc);
  // candle highlight
  fill(35, 8, 100, 35);
  rect(x - cw*0.4, cy + ch*0.05, cw*0.25, ch*0.88, 1*sc);
  // wax drip
  fill(35, 10, 88, 80);
  ellipse(x - cw*0.18, cy + ch*0.08, cw*0.32, ch*0.12);

  // wick
  stroke(30, 40, 20, 90); strokeWeight(1.2*sc);
  line(x, cy, x + flicker*0.3, cy - 7*sc);
  noStroke();

  // outer flame
  fill(28, 75, 98, 85);
  beginShape();
  vertex(x + flicker*0.4, cy - 7*sc);
  bezierVertex(x + 5*sc + flicker*0.3, cy - 12*sc, x + 4*sc, cy - 20*sc, x + flicker*0.4, cy - 22*sc);
  bezierVertex(x - 4*sc + flicker*0.3, cy - 20*sc, x - 5*sc + flicker*0.4, cy - 12*sc, x + flicker*0.4, cy - 7*sc);
  endShape(CLOSE);
  // inner flame
  fill(38, 55, 100, 92);
  beginShape();
  vertex(x + flicker*0.3, cy - 9*sc);
  bezierVertex(x + 3*sc + flicker*0.2, cy - 13*sc, x + 2*sc, cy - 18*sc, x + flicker*0.3, cy - 19*sc);
  bezierVertex(x - 2*sc + flicker*0.3, cy - 18*sc, x - 3*sc + flicker*0.3, cy - 13*sc, x + flicker*0.3, cy - 9*sc);
  endShape(CLOSE);
  fill(40, 20, 100, 90);
  ellipse(x + flicker*0.25, cy - 17*sc, 4*sc, 5*sc);

  // shadow under candle
  fill(0,0,0,18);
  ellipse(x, tableY+3, cw*1.8, 5*sc);

  // ── Tap-countdown message, shown while building up to the popup ──
  if (candleTaps > 0 && candleTaps < 3 && candleScene === 0) {
    const remaining = 2 - (candleTaps - 1); // taps=1→remaining 2, taps=2→remaining 1
    const msg = remaining === 2
      ? '✦ Two more taps, and it\u2019s ready to let go ✦'
      : '✦ One more tap — you\u2019re almost there ✦';
    push();
    noStroke(); fill(28, 40, 92, 92);
    textAlign(CENTER, CENTER); textStyle(ITALIC); textSize(11 * min(sc, 1.3));
    text(msg, x, tableY + 22 * min(sc, 2.2));
    textStyle(NORMAL);
    pop();
  }
}

function drawFlowerPot(x, tableY, sc) {
  noStroke();
  const py = tableY;

  // pot shadow
  fill(0,0,0,16);
  ellipse(x, py+3, 30*sc, 6*sc);

  // terracotta pot
  fill(15, 58, 52, 100);
  beginShape();
  vertex(x - 10*sc, py);
  vertex(x + 10*sc, py);
  bezierVertex(x + 12*sc, py - 8*sc, x + 11*sc, py - 18*sc, x + 8*sc, py - 22*sc);
  vertex(x - 8*sc, py - 22*sc);
  bezierVertex(x - 11*sc, py - 18*sc, x - 12*sc, py - 8*sc, x - 10*sc, py);
  endShape(CLOSE);
  // pot rim
  fill(15, 52, 62, 100);
  rect(x - 9*sc, py - 24*sc, 18*sc, 4*sc, 1*sc);
  // pot highlight
  fill(15, 35, 72, 30);
  rect(x - 7*sc, py - 22*sc, 5*sc, 18*sc, 1*sc);

  // soil
  fill(22, 55, 18, 100);
  ellipse(x, py - 22*sc, 16*sc, 5*sc);

  // stem
  stroke(112, 52, 45, 100); strokeWeight(1.8*sc);
  const sway = sin(GT * 0.8) * 2;
  line(x, py - 24*sc, x + sway, py - 46*sc);
  line(x + sway, py - 38*sc, x + sway + 8*sc, py - 44*sc);
  noStroke();

  // leaves
  fill(115, 55, 48, 90);
  // main leaf
  push(); translate(x + sway, py - 46*sc); rotate(-0.3 + sin(GT*0.8)*0.04);
  beginShape();
  vertex(0,0); bezierVertex(8*sc,-5*sc,10*sc,-14*sc,4*sc,-18*sc);
  bezierVertex(-2*sc,-14*sc,-4*sc,-5*sc,0,0);
  endShape(CLOSE);
  // leaf vein
  stroke(115,40,35,50); strokeWeight(0.6*sc);
  line(0,0,3*sc,-14*sc);
  noStroke(); pop();

  // side leaf
  fill(115, 48, 42, 80);
  push(); translate(x + sway + 8*sc, py - 44*sc); rotate(0.5 + sin(GT*0.9)*0.04);
  beginShape();
  vertex(0,0); bezierVertex(6*sc,-3*sc,7*sc,-10*sc,3*sc,-13*sc);
  bezierVertex(-1*sc,-10*sc,-3*sc,-3*sc,0,0);
  endShape(CLOSE);
  pop();
}

function drawTeaCup(x, tableY, sc) {
  noStroke();
  const cy2 = tableY;

  // saucer shadow
  fill(0,0,0,16);
  ellipse(x, cy2+3, 38*sc, 6*sc);

  // saucer
  fill(220, 8, 82, 100);
  ellipse(x, cy2, 34*sc, 9*sc);
  fill(220, 6, 92, 50);
  ellipse(x, cy2 - 1*sc, 28*sc, 6*sc);

  // cup body
  fill(220, 8, 85, 100);
  beginShape();
  vertex(x - 10*sc, cy2 - 2*sc);
  vertex(x + 10*sc, cy2 - 2*sc);
  bezierVertex(x + 11*sc, cy2 - 10*sc, x + 10*sc, cy2 - 20*sc, x + 9*sc, cy2 - 24*sc);
  vertex(x - 9*sc, cy2 - 24*sc);
  bezierVertex(x - 10*sc, cy2 - 20*sc, x - 11*sc, cy2 - 10*sc, x - 10*sc, cy2 - 2*sc);
  endShape(CLOSE);
  // cup highlight
  fill(220, 5, 100, 28);
  rect(x - 7*sc, cy2 - 22*sc, 4*sc, 18*sc, 1*sc);

  // handle
  noFill(); stroke(220, 8, 72, 100); strokeWeight(2*sc);
  arc(x + 11*sc, cy2 - 14*sc, 10*sc, 12*sc, -PI*0.4, PI*0.4);
  noStroke();

  // tea surface — dark warm liquid
  fill(22, 58, 28, 92);
  ellipse(x, cy2 - 24*sc, 18*sc, 5*sc);
  fill(22, 45, 38, 55);
  ellipse(x - 2*sc, cy2 - 25*sc, 8*sc, 2.5*sc);

  // steam wisps — animated
  for (let i = 0; i < 3; i++) {
    const sph  = i * TWO_PI/3;
    const swx  = x + sin(GT*1.2 + sph) * 3*sc;
    const rise = (GT * 0.8 + sph) % (TWO_PI);
    const sy   = cy2 - 26*sc - (rise/(TWO_PI)) * 22*sc;
    const sa   = sin(rise * 0.5) * 28;
    fill(210, 8, 96, max(0, sa));
    ellipse(swx, sy, 3.5*sc, 5*sc);
    ellipse(swx + sin(GT + sph)*2*sc, sy - 6*sc, 2.5*sc, 3.5*sc);
    ellipse(swx + sin(GT*1.5 + sph)*2.5*sc, sy - 11*sc, 1.8*sc, 2.5*sc);
  }
}

function drawDust() {
  dust.forEach(p => {
    p.x += p.vx; p.y += p.vy;
    if (p.y < -6) { p.y = height + 4; p.x = random(width); }
    noStroke(); fill(p.hue, 36, 82, p.alpha);
    ellipse(p.x, p.y, p.r * 2);
  });
}

function drawJarBack() {
  push(); translate(JX, JY);
  noStroke();

  // base fill
  fill(228, 22, 7, 18); jarShape(0, 0, JW, JH);

  // rich inner glow — warm purple centre
  for (let rr = JW*0.75; rr > 0; rr -= 8) {
    const t = rr/(JW*0.75);
    fill(272, 28, 45, (1-t)*(1-t)*9);
    ellipse(0, JH*0.08, rr*2, rr*1.8);
  }

  // lava lamp blobs — slow drifting light patches
  const blobs = [
    { ox:0.12, oy:-0.08, ph:0.0, spd:0.38, bh:280, r:0.28 },
    { ox:-0.15, oy: 0.14, ph:1.6, spd:0.28, bh:240, r:0.22 },
    { ox: 0.08, oy: 0.28, ph:3.1, spd:0.45, bh:300, r:0.18 },
    { ox:-0.06, oy:-0.22, ph:4.7, spd:0.32, bh:260, r:0.16 },
  ];
  blobs.forEach(b => {
    const bx = sin(GT*b.spd + b.ph) * JW*0.22 + b.ox*JW;
    const by = cos(GT*b.spd*0.7 + b.ph) * JH*0.18 + b.oy*JH;
    const br  = JW * b.r;
    const pulse = 0.72 + 0.28*sin(GT*b.spd*1.4 + b.ph);
    for (let i = 3; i >= 0; i--) {
      fill(b.bh%360, 45, 55, pulse * (4-i) * 3.2);
      ellipse(bx, by, br*(1+i*0.55)*2, br*(1+i*0.55)*2);
    }
  });

  // dense fog layers at bottom
  for (let i = 0; i < 5; i++) {
    const fy = JH*0.30 + i*JH*0.04;
    fill(240 + i*8, 22, 48 + i*4, 10 - i*1.5);
    ellipse(sin(GT*0.3+i)*JW*0.08, fy, JW*(0.88-i*0.06), JH*0.10);
  }
  pop();
}

// Jar bubbles (spawned in spawnDust, drawn here)
let jarBubbles = [];
let condensation = [];

function spawnJarBubbles() {
  jarBubbles = [];
  for (let i = 0; i < 22; i++) {
    jarBubbles.push({
      x: random(-JW*0.34, JW*0.34),
      y: random(-JH*0.08, JH*0.40),
      vy: random(-0.30, -0.06),
      r: random(1.2, 5.0),
      alpha: random(10, 28),
      phase: random(TWO_PI),
      wob: random(0.18, 0.45)
    });
  }
  // condensation drops on glass inner wall
  condensation = [];
  for (let i = 0; i < 28; i++) {
    const side = random() > 0.5 ? 1 : -1;
    const yf   = random(-0.35, 0.38);
    condensation.push({
      xf: side * (0.38 + random(0.06)),
      yf: yf,
      r:  random(1.0, 3.2),
      alpha: random(8, 22),
      vy: random(0.004, 0.018),
      phase: random(TWO_PI)
    });
  }
}

function drawJarBubbles() {
  // rising bubbles
  jarBubbles.forEach(b => {
    b.y += b.vy;
    b.x += sin(GT*b.wob + b.phase) * 0.35;
    if (b.y < -JH*0.44) {
      b.y = JH*0.42;
      b.x = random(-JW*0.32, JW*0.32);
    }
    if (inJar(JX + b.x, JY + b.y)) {
      noFill();
      stroke(215, 18, 94, b.alpha); strokeWeight(0.9);
      ellipse(JX + b.x, JY + b.y, b.r*2);
      stroke(215, 5, 100, b.alpha*0.55); strokeWeight(0.5);
      point(JX + b.x - b.r*0.32, JY + b.y - b.r*0.32);
    }
  });

  // condensation drops on inner glass wall
  condensation.forEach(d => {
    d.yf += d.vy * 0.001;
    if (d.yf > 0.44) d.yf = -0.35;
    const wx = JX + d.xf * JW;
    const wy = JY + d.yf * JH;
    noFill();
    stroke(210, 10, 96, d.alpha); strokeWeight(0.6);
    ellipse(wx, wy, d.r*2, d.r*2.4);
    // trail
    stroke(210, 8, 96, d.alpha*0.35); strokeWeight(0.4);
    line(wx, wy + d.r, wx + sin(d.phase)*0.5, wy + d.r + random(2,5));
  });
}

function drawJarGlass() {
  push(); translate(JX, JY);
  const jw=JW, jh=JH;

  // ── Lid ─────────────────────────────────────────────────────
  if (!lidGone) {
    push();

    // lid shake — subtle bounce to invite clicking
    const shake = sin(GT * 3.2) * 1.8 + sin(GT * 7.1) * 0.8;
    const liftPulse = sin(GT * 2.0) * 2.5;  // gentle up-down

    translate(lidX + shake, lidY - jh*0.445 + liftPulse);
    rotate(lidAngle + sin(GT*3.2)*0.008);
    noStroke();
    fill(200,10,66,90); rect(-jw*0.50,-jh*0.024,jw,jh*0.060,5);
    fill(200, 7,82,50); rect(-jw*0.42,-jh*0.022,jw*0.84,jh*0.025,3);
    fill(200,11,54,70); rect(-jw*0.50, jh*0.034,jw,jh*0.014);
    fill(200, 9,70,86); rect(-jw*0.44,-jh*0.096,jw*0.88,jh*0.074,8);
    fill(200, 7,86,36); rect(-jw*0.36,-jh*0.093,jw*0.72,jh*0.025,3);

    // hover highlight
    if (lidHover && scene==='LIVING') {
      noFill(); stroke(52,55,90,55); strokeWeight(1.4);
      rect(-jw*0.46,-jh*0.100,jw*0.92,jh*0.138,10);
    }
    pop();

    // ── Call to action above lid ─────────────────────────────
    if (scene === 'LIVING') {
      const cta_y = -jh*0.52 + liftPulse;
      const pulse  = 0.65 + 0.35 * sin(GT * 2.0);

      // soft glow behind text
      noStroke();
      fill(270, 45, 55, 14 * pulse);
      ellipse(0, cta_y - 8, 220, 36);

      // arrow pointing down to lid
      fill(260, 25, 88, 55 * pulse);
      textAlign(CENTER, CENTER); textSize(14);
      text('↓', 0, cta_y + 22);

      // main message
      fill(265, 18, 94, 80 * pulse);
      textSize(12); textStyle(ITALIC);
      text('Ready to let go?', 0, cta_y);
      textStyle(NORMAL);

      // sub hint
      fill(260, 20, 72, 52 * pulse);
      textSize(9.5);
      text('click the lid to release your fears', 0, cta_y + 14);
    }
  }

  // thick glass outer edge
  noFill(); stroke(210,12,100,8); strokeWeight(12); jarShape(0,0,jw,jh);
  stroke(210,8,100,18); strokeWeight(3); jarShape(0,0,jw,jh);
  stroke(210,14,100,8); strokeWeight(7); jarShape(0,0,jw*1.008,jh*1.005);

  // inner glass tint — subtle blue-green
  noFill(); stroke(195,18,82,10); strokeWeight(2); jarShape(0,0,jw*0.97,jh*0.97);

  // rim glow at top opening
  noFill(); stroke(220,20,96,22); strokeWeight(3);
  arc(0,-jh*0.40,jw*0.74,jh*0.06,PI+0.3,TWO_PI-0.3);
  stroke(220,12,100,12); strokeWeight(6);
  arc(0,-jh*0.40,jw*0.74,jh*0.06,PI+0.5,TWO_PI-0.5);

  // clip reflections inside jar shape
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.ellipse(0, 0, jw*0.50, jh*0.47, 0, 0, Math.PI*2);
  drawingContext.clip();

  // main left reflection
  stroke(0,0,100,32); strokeWeight(4);
  beginShape(); vertex(-jw*0.43,-jh*0.36); bezierVertex(-jw*0.47,-jh*0.10,-jw*0.46,jh*0.13,-jw*0.44,jh*0.35); endShape();
  // secondary left
  stroke(0,0,100,14); strokeWeight(2);
  beginShape(); vertex(-jw*0.33,-jh*0.27); bezierVertex(-jw*0.35,-jh*0.06,-jw*0.35,jh*0.07,-jw*0.33,jh*0.22); endShape();
  // right shimmer
  stroke(0,0,100,10); strokeWeight(2);
  beginShape(); vertex(jw*0.40,-jh*0.16); bezierVertex(jw*0.43,jh*0.04,jw*0.42,jh*0.16,jw*0.41,jh*0.31); endShape();
  // top highlight arc
  stroke(0,0,100,22); strokeWeight(3);
  arc(0,-jh*0.28,jw*0.62,jh*0.09,PI+0.4,TWO_PI-0.4);

  drawingContext.restore();

  noStroke();
  // bottom shadow inside
  fill(230,35,2,28); ellipse(0,jh*0.42,jw*0.74,jh*0.06);
  fill(228,30,2,32); ellipse(0,jh*0.50,jw*0.86,jh*0.048);
  // subtle bottom rim highlight
  stroke(210,15,70,16); strokeWeight(1.5); noFill();
  arc(0,jh*0.46,jw*0.84,jh*0.05,-0.1,PI+0.1);
  pop();
}

function jarShape(x,y,jw,jh) {
  beginShape();
  vertex(x-jw*0.36,y-jh*0.40);
  bezierVertex(x-jw*0.50,y-jh*0.20,x-jw*0.50,y+jh*0.10,x-jw*0.48,y+jh*0.37);
  bezierVertex(x-jw*0.47,y+jh*0.47,x+jw*0.47,y+jh*0.47,x+jw*0.48,y+jh*0.37);
  bezierVertex(x+jw*0.50,y+jh*0.10,x+jw*0.50,y-jh*0.20,x+jw*0.36,y-jh*0.40);
  endShape(CLOSE);
}

// ── Ripples ─────────────────────────────────────────────────────
function drawRipples() {
  for (let i=ripples.length-1;i>=0;i--) {
    const rp=ripples[i]; rp.r+=1.4; rp.alpha-=1.2;
    noFill(); stroke(rp.hue%360,38,84,rp.alpha); strokeWeight(1);
    ellipse(rp.x,rp.y,rp.r*2);
    if(rp.alpha<=0) ripples.splice(i,1);
  }
}

function drawFeelBubbles() {
  for (let i = feelBubbles.length-1; i >= 0; i--) {
    const b = feelBubbles[i];

    if (b.burst) {
      b.burstT += 0.07;
      noFill();
      for (let j = 0; j < 3; j++) {
        const rr = b.r * (1.0 + j*0.7 + b.burstT*2.8);
        const aa = max(0, 75 - b.burstT*85 - j*18);
        stroke(b.hue%360, 55, 92, aa);
        strokeWeight(1.4 - j*0.35);
        ellipse(b.tx, b.ty, rr*2);
      }
      noStroke();
      for (let j = 0; j < 7; j++) {
        const ang  = (j/7)*TWO_PI + b.phase;
        const dd   = b.r * (1.2 + b.burstT*3.5);
        const aa   = max(0, 72 - b.burstT*90);
        fill(b.hue%360, 48, 96, aa);
        ellipse(b.tx + cos(ang)*dd, b.ty + sin(ang)*dd, 3.5, 3.5);
      }
      if (b.burstT > 1.0) feelBubbles.splice(i, 1);
      continue;
    }

    // advance along fixed quadratic bezier path
    b.prog = min(1, b.prog + 0.018);
    const t  = b.prog;
    const et = t*t*(3-2*t);  // smooth step easing

    // quadratic bezier: P = (1-t)²·S + 2(1-t)t·C + t²·T
    const u   = 1 - et;
    const bx2 = u*u*b.sx + 2*u*et*b.cx + et*et*b.tx;
    const by2 = u*u*b.sy + 2*u*et*b.cy + et*et*b.ty;

    // gentle side wobble
    const wx = sin(GT*5.0 + b.phase) * b.r * 0.15;

    // draw bubble
    const pulse = 0.93 + sin(GT*7+b.phase)*0.07;
    const pr    = b.r * pulse;
    noStroke();
    fill(b.hue%360, 45, 88, 78);
    ellipse(bx2+wx, by2, pr*2, pr*2);
    // inner lighter centre
    fill(b.hue%360, 25, 96, 45);
    ellipse(bx2+wx, by2, pr*1.0, pr*1.0);
    // top-left highlight
    fill(0, 0, 100, 42);
    ellipse(bx2+wx - pr*0.28, by2 - pr*0.28, pr*0.52, pr*0.40);
    // rim
    noFill(); stroke(b.hue%360, 30, 100, 48); strokeWeight(0.9);
    ellipse(bx2+wx, by2, pr*2, pr*2);

    // arrival
    if (b.prog >= 0.98) {
      b.burst = true; b.burstT = 0;
      b.tx = b.targetC.x; b.ty = b.targetC.y;
      b.targetC.r = min(b.targetC.r * 1.055, JW*0.16);
      for(let j=0;j<3;j++) {
        ripples.push({
          x:b.targetC.x, y:b.targetC.y,
          r:b.targetC.r*0.3+j*10,
          hue:b.hue, alpha:36-j*8
        });
      }
    }
  }
}

// ── Title ───────────────────────────────────────────────────────
function drawTitle() {
  const titleY = max(height * 0.042, JY - JH * 0.62);
  push();
  noStroke();
  fill(240, 30, 4, 72);
  rect(JX - 200, titleY - 20, 400, 40, 8);
  fill(280, 18, 96, 94);
  textAlign(CENTER, CENTER);
  textSize(min(width * 0.026, 28));
  textStyle(ITALIC);
  text('Monsters in a Jar', JX, titleY);
  textStyle(NORMAL);
  pop();
}

