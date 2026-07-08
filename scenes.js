// ═════════════════════════════════════════════════════════════
//  ONBOARDING SCENE
// ═════════════════════════════════════════════════════════════
function getOnboardLayout() {
  const btnW = min(width*0.15, 132);
  const btnH = 40;
  const textHalfW = min(width*0.30, 330);
  const sideGap   = min(width*0.035, 34);
  const btnY = height*0.72;
  let btnOffset = textHalfW + sideGap + btnW*0.5;
  btnOffset = min(btnOffset, width*0.5 - 12);
  const leftX  = width*0.5 - btnOffset;
  const rightX = width*0.5 + btnOffset;

  const lmW = min(width*0.16, 132), lmH = 30;
  let lmOffset = textHalfW - lmW*0.5 + 4;
  lmOffset = min(lmOffset, width*0.5 - lmW*0.5 - 12);
  const lmX = width*0.5 + lmOffset;
  const lmY = height*0.335;

  return { btnW, btnH, leftX, rightX, btnY, lmW, lmH, lmX, lmY };
}

function drawOnboard() {
  fearInput.hide(); placeFearBtn.hide();
  // bg — same deep navy gradient as the feeling/night page
  noStroke();
  for(let y=0;y<height;y+=4){
    const t=y/height;
    fill((232+t*10)%360, 55-t*10, 6+t*8, 100);
    rect(0,y,width,5);
  }
  drawBgStarField(72);

  // ── Shooting star — occasional, slow cycle ──────────────────
  const cyc = (GT * 0.08) % 1;
  if (cyc < 0.12) {
    const sp = cyc / 0.12;
    const ssx = width*0.15 + sp*width*0.5;
    const ssy = height*0.12 + sp*height*0.18;
    const fade = sin(sp*PI);
    stroke(232, 10, 100, fade*55); strokeWeight(1.4);
    line(ssx, ssy, ssx - 38, ssy - 16);
    noStroke(); fill(232, 5, 100, fade*80);
    ellipse(ssx, ssy, 2.6);
  }

  onboardAlpha = min(100, onboardAlpha + 3);
  const a = onboardAlpha;

  push();
  // ── Two monsters (Tentra + Cracko) — size alone shows current page ──
  const purpleScale = onboardSlide === 0 ? 1.45 : 0.36;
  const redScale     = onboardSlide === 1 ? 1.42 : 0.34;
  const monsterGapX  = min(width*0.075, 95);

  push(); translate(width*0.5 - monsterGapX, height*0.26); scale(purpleScale);
  // mini Tentra (purple)
  const mh = 270;
  for(let i=0;i<4;i++){const ba=(i/4)*TWO_PI+0.4;const wag=sin(GT*1.8+i)*0.35;push();rotate(ba);translate(0,38);noFill();stroke(mh,60,80,a*0.8);strokeWeight(7);beginShape();vertex(0,0);bezierVertex(cos(wag)*16,sin(wag)*20,0,36,cos(wag*0.5)*10,48);endShape();pop();}
  fill(mh,66,82,a); stroke(mh,58,66,30); strokeWeight(1.2); ellipse(0,0,68,68);
  noStroke(); fill(mh-10,25,93,a*0.5); ellipse(0,8,52,48);
  // eyes
  fill(0,0,98,a); ellipse(-14,-4,18,18); ellipse(14,-4,18,18);
  fill(mh,52,30,a); ellipse(-14,-4,11,11); ellipse(14,-4,11,11);
  fill(0,0,6,a); ellipse(-14,-4,7,7); ellipse(14,-4,7,7);
  // mouth
  noFill(); stroke(mh-4,33,36,a*0.7); strokeWeight(3);
  beginShape(); vertex(-8,22); vertex(0,26); vertex(8,22); endShape();
  pop();

  push(); translate(width*0.5 + monsterGapX, height*0.26); scale(redScale);
  // mini Cracko (red)
  const ch2 = 5;
  const shk = sin(GT*50)*1.2;
  push(); translate(shk,0);
  fill(ch2,76,82,a); stroke(ch2,68,66,30); strokeWeight(1.2); ellipse(0,0,72,75);
  noStroke(); fill(ch2+6,35,91,a*0.5); ellipse(3,8,54,49);
  // cracks
  stroke(ch2-14,22,26,a*0.6); strokeWeight(2.5); noFill();
  beginShape(); vertex(-6,-40); vertex(-3,-16); vertex(8,3); vertex(5,25); endShape();
  // eyes
  fill(0,0,98,a); ellipse(-14,-3,18,18); ellipse(14,-3,18,18);
  fill(ch2,52,30,a); ellipse(-14,-3,11,11); ellipse(14,-3,11,11);
  fill(0,0,6,a); ellipse(-14,-3,7,7); ellipse(14,-3,7,7);
  // mouth
  noFill(); stroke(ch2,33,36,a*0.7); strokeWeight(3);
  arc(0,20,18,10,PI+0.3,TWO_PI-0.3);
  pop(); pop();
  pop();

  // ── Slide text ───────────────────────────────────────────
  noStroke();
  fill(260, 14, 72, a * 0.65);
  textAlign(CENTER, CENTER); textSize(11); textStyle(NORMAL);
  const kicker = onboardSlide === 0
    ? 'E V E R Y O N E   I S   A F R A I D   O F   S O M E T H I N G'
    : 'Y O U   A R E   N O T   T H E   O N L Y   O N E';
  text(kicker, width*0.5, height*0.42);

  fill(0, 0, 98, a);
  textSize(min(width*0.048, 52));
  textStyle(NORMAL);
  const headline = onboardSlide === 0
    ? 'What if your fears had'
    : 'You are not alone in';
  text(headline, width*0.5, height*0.52);
  fill(270, 55, 88, a);
  textStyle(ITALIC);
  text(onboardSlide === 0 ? 'faces?' : 'the jar.', width*0.5, height*0.60);
  textStyle(NORMAL);

  const desc = onboardSlide === 0
    ? 'There is a fear you have never said out loud.\nIt has been waiting quietly, taking up more space than it should.\nSomewhere in this jar, it already has a shape —\ngiven to it by someone who felt it before you.'
    : 'You are about to walk among monsters that were once secrets.\nEach one grew a little braver every time someone admitted to it.\nLook closely, and you might recognize yourself —\nthen, when you are ready, let the whole jar go.';

  fill(0, 0, 88, a * 0.72);
  textSize(min(width*0.016, 17));
  text(desc, width*0.5, height*0.72);

  // ── Buttons — one on each side of the paragraph ────────────
  const L = getOnboardLayout();
  const leftOv  = mouseX>L.leftX-L.btnW*0.5 && mouseX<L.leftX+L.btnW*0.5 && mouseY>L.btnY-L.btnH*0.5 && mouseY<L.btnY+L.btnH*0.5;
  const rightOv = mouseX>L.rightX-L.btnW*0.5 && mouseX<L.rightX+L.btnW*0.5 && mouseY>L.btnY-L.btnH*0.5 && mouseY<L.btnY+L.btnH*0.5;

  textAlign(CENTER,CENTER); textSize(14);
  if (onboardSlide === 0) {
    // Left: Start — green, jumps straight into the experience
    fill(148, 55, leftOv?50:40, a*0.95); noStroke();
    rect(L.leftX-L.btnW*0.5, L.btnY-L.btnH*0.5, L.btnW, L.btnH, 22);
    fill(0, 0, 99, a);
    text('Start', L.leftX, L.btnY);

    // Right: Next
    fill(270, 52, rightOv?72:58, a*0.92); noStroke();
    rect(L.rightX-L.btnW*0.5, L.btnY-L.btnH*0.5, L.btnW, L.btnH, 22);
    fill(0, 0, 98, a);
    text('Next →', L.rightX, L.btnY);
  } else {
    // Left: Start Over (a gentler stand-in for "Back")
    fill(0, 0, leftOv?32:20, a*0.78); noStroke();
    rect(L.leftX-L.btnW*0.5, L.btnY-L.btnH*0.5, L.btnW, L.btnH, 22);
    fill(0, 0, 80, a);
    text('← Start Over', L.leftX, L.btnY);

    // Right: Bring it on
    fill(270, 52, rightOv?72:58, a*0.92); noStroke();
    rect(L.rightX-L.btnW*0.5, L.btnY-L.btnH*0.5, L.btnW, L.btnH, 22);
    fill(0, 0, 98, a);
    text('Bring it on →', L.rightX, L.btnY);
  }

  // fine print
  fill(0, 0, 60, a*0.45); textSize(11); textAlign(CENTER, CENTER);
  text('Free · Anonymous · No jar required', width*0.5, height*0.90);

  // ── Learn more — near the top-right of the headline text ────
  const lmOv = mouseX>L.lmX-L.lmW*0.5 && mouseX<L.lmX+L.lmW*0.5 && mouseY>L.lmY-L.lmH*0.5 && mouseY<L.lmY+L.lmH*0.5;
  fill(0, 0, lmOv?32:18, a*0.82); noStroke();
  rect(L.lmX-L.lmW*0.5, L.lmY-L.lmH*0.5, L.lmW, L.lmH, 15);
  fill(0, 0, 88, a);
  textAlign(CENTER, CENTER); textSize(12); textStyle(ITALIC);
  text('Learn more →', L.lmX, L.lmY + 1);
  textStyle(NORMAL);
  learnMoreX = L.lmX; learnMoreY = L.lmY;

  // ── Learn-more click transition — soft expanding flash ──────
  if (lmTransActive) {
    lmTransT = min(1, lmTransT + 0.055);
    const maxR = dist(0,0,width,height) * 0.65;
    const r = lmTransT * maxR;
    noStroke();
    fill(270, 20, 96, 55*(1-lmTransT));
    ellipse(L.lmX, L.lmY, r, r);
    fill(0, 0, 100, 70*(1-lmTransT)*(1-lmTransT));
    ellipse(L.lmX, L.lmY, r*0.45, r*0.45);
    if (lmTransT >= 1) { lmTransActive = false; lmTransT = 0; }
  }
}

// ═════════════════════════════════════════════════════════════
//  FEELING SCALE SCENE
// ═════════════════════════════════════════════════════════════
const FEELINGS = [
  { label:'Still Worried', sub:'The storm still lingers',    hue:230, icon:'cloud'  },
  { label:'Thinking',      sub:'Questions in the quiet',     hue:270, icon:'moon'   },
  { label:'Better',        sub:'A warmth begins to rise',    hue:38,  icon:'star4'  },
  { label:'Lighter',       sub:'Skies are clearing',         hue:200, icon:'star4b' },
  { label:'Free',          sub:'You are the stars now',      hue:48,  icon:'sunstar'},
];

function drawFeelingIcon(fx, fy, type, hue, a, chosen) {
  const sc = chosen ? 1.18 : 1.0;
  const pulse = 0.7 + 0.3*sin(GT*1.6);
  push(); translate(fx, fy); scale(sc);

  if (type === 'cloud') {
    // rain cloud
    noStroke();
    fill(220, 22, 65, a*0.9);
    ellipse(0, -8, 40, 28); ellipse(-12, -2, 28, 22); ellipse(12, -2, 28, 22);
    ellipse(0, 2, 44, 24);
    // rain drops
    stroke(200, 30, 80, a*0.7); strokeWeight(2);
    for (let i = -1; i <= 1; i++) line(i*10, 12, i*10-3, 22);
    noStroke();
  } else if (type === 'moon') {
    // crescent moon
    fill(270, 35, 82, a*0.9); noStroke();
    ellipse(0, 0, 36, 36);
    fill(hue, 28, 14, a); ellipse(10, -4, 30, 30);
    // small stars
    fill(0, 0, 92, a*0.7);
    ellipse(18, -12, 5, 5); ellipse(24, 2, 3, 3);
  } else if (type === 'star4') {
    // 4-point golden star with glow
    if (chosen) { fill(hue, 60, 90, a*pulse*0.28); ellipse(0, 0, 70, 70); }
    fill(hue, 65, 88, a*pulse*0.5); ellipse(0, 0, 44, 44);
    fill(hue, 55, 96, a);
    starPoly(0, 0, 6, 22, 4);
    fill(0, 0, 100, a*0.8); ellipse(0, 0, 8, 8);
  } else if (type === 'star4b') {
    // blue-white 4-point star
    if (chosen) { fill(hue, 55, 88, a*pulse*0.28); ellipse(0, 0, 70, 70); }
    fill(hue, 45, 92, a*pulse*0.5); ellipse(0, 0, 44, 44);
    fill(hue, 25, 98, a);
    starPoly(0, 0, 5, 20, 4);
    // small companion stars
    fill(hue, 20, 96, a*0.7);
    ellipse(18, -10, 6, 6); ellipse(-14, 12, 4, 4);
    fill(0, 0, 100, a*0.9); ellipse(0, 0, 7, 7);
  } else if (type === 'sunstar') {
    // bright golden burst star
    if (chosen) { fill(hue, 70, 92, a*pulse*0.35); ellipse(0, 0, 80, 80); }
    fill(hue, 65, 95, a*pulse*0.6); ellipse(0, 0, 52, 52);
    fill(hue, 55, 98, a);
    starPoly(0, 0, 8, 26, 8);
    fill(0, 0, 100, a); ellipse(0, 0, 12, 12);
  }
  pop();
}

function drawFeeling() {
  fearInput.hide(); placeFearBtn.hide();

  // bg — deep dark blue like night
  noStroke();
  for(let y=0;y<height;y+=4){
    const t=y/height;
    fill((232+t*10)%360, 55-t*10, 6+t*8, 100);
    rect(0,y,width,5);
  }
  drawBgStarField(72);

  feelingTimer++;
  const a = min(100, feelingTimer * 2.5);

  push();

  // ── Header ───────────────────────────────────────────────
  noStroke();
  fill(0, 0, 72, a*0.55);
  textAlign(CENTER, CENTER); textSize(11);
  text('M O N S T E R S  I N  A  J A R', width*0.5, height*0.22);

  fill(0, 0, 98, a*0.96);
  textSize(min(width*0.052, 58)); textStyle(ITALIC);
  text('How do you feel now?', width*0.5, height*0.34);
  textStyle(NORMAL);

  fill(0, 0, 82, a*0.62);
  textSize(min(width*0.016, 17));
  text('Your fears are no longer trapped inside.', width*0.5, height*0.43);
  text('They have become part of the stars.', width*0.5, height*0.48);

  // ── Cards ────────────────────────────────────────────────
  const n    = FEELINGS.length;
  const cW   = min((width * 0.72) / n - 16, 170);
  const cH   = cW * 1.18;
  const gap  = min(18, (width * 0.72 - cW*n) / (n-1));
  const totW = cW*n + gap*(n-1);
  const startX = width*0.5 - totW*0.5;
  const cardY  = height*0.68;

  FEELINGS.forEach((f, i) => {
    const cx     = startX + i*(cW+gap) + cW*0.5;
    const chosen = feelingChosen === i;
    const hover  = mouseX > cx-cW*0.5 && mouseX < cx+cW*0.5
                && mouseY > cardY-cH*0.5 && mouseY < cardY+cH*0.5;

    // card glow behind if chosen
    if (chosen) {
      const pulse = 0.6+0.4*sin(GT*1.8);
      noStroke();
      fill(f.hue%360, 55, 65, pulse*30);
      rect(cx-cW*0.5-8, cardY-cH*0.5-8, cW+16, cH+16, 20);
    }

    // card bg — dark with slight hue tint
    noStroke();
    fill(f.hue%360,
         chosen ? 28 : hover ? 20 : 14,
         chosen ? 16 : hover ? 13 : 10,
         a*(chosen ? 96 : hover ? 88 : 80));
    rect(cx-cW*0.5, cardY-cH*0.5, cW, cH, 14);

    // card border
    noFill();
    stroke(f.hue%360,
           chosen ? 55 : hover ? 38 : 22,
           chosen ? 85 : hover ? 72 : 58,
           a*(chosen ? 100 : hover ? 75 : 45));
    strokeWeight(chosen ? 1.8 : 1);
    rect(cx-cW*0.5, cardY-cH*0.5, cW, cH, 14);

    // icon
    drawFeelingIcon(cx, cardY - cH*0.18, f.icon, f.hue, a, chosen);

    // label
    noStroke();
    fill(0, 0, chosen?100:hover?92:82, a);
    textAlign(CENTER, CENTER);
    textSize(min(cW*0.13, 16));
    textStyle(chosen ? BOLD : NORMAL);
    text(f.label, cx, cardY + cH*0.22);
    textStyle(NORMAL);

    // sublabel
    fill(0, 0, chosen?78:62, a*0.75);
    textSize(min(cW*0.095, 12));
    text(f.sub, cx, cardY + cH*0.35);
  });

  // ── Button — only after choosing ─────────────────────────
  if (feelingChosen >= 0) {
    const btnY = height * 0.89;
    const bW   = min(width*0.22, 240);
    const bov  = mouseX>width*0.5-bW*0.5&&mouseX<width*0.5+bW*0.5
               &&mouseY>btnY-22&&mouseY<btnY+22;
    // border only button like in Figma
    noFill();
    stroke(0, 0, bov?92:78, a*(bov?95:75)); strokeWeight(bov?1.8:1.2);
    rect(width*0.5-bW*0.5, btnY-22, bW, 44, 26);
    noStroke();
    fill(0, 0, bov?98:88, a);
    textAlign(CENTER, CENTER); textSize(13);
    text('R E L E A S E  I N T O  T H E  S K Y', width*0.5, btnY);
  }

  pop();
}

// ── Right panel: fear cards OR info card ─────────────────────────
function drawFearCards() {
  const px = CX, py = CY, pw = CW;

  push();

  // Section title
  noStroke();
  fill(0, 0, 92, 75);
  textAlign(CENTER, TOP); textSize(13); textStyle(ITALIC);
  text('choose a fear to meet its creature', px + pw * 0.5, py + 6);
  textStyle(NORMAL);

  // 2x4 grid
  const cols = 2, rows = 4;
  const gap  = 10;
  const cardW = (pw - gap) / 2;
  const cardH = 54;
  const startY = py + 36;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const i = row * cols + col;
      if (i >= FEARS.length) break;
      const f = FEARS[i];
      const rx = px + col * (cardW + gap);
      const ry = startY + row * (cardH + gap);
      const active = activeC && activeC.fear && activeC.fear.id === f.id;
      const over   = mouseX > rx && mouseX < rx + cardW
                  && mouseY > ry && mouseY < ry + cardH;

      const pulse = 0.7 + 0.3*sin(GT*1.4 + i*0.8);

      // glow behind active — pulsing
      if (active) {
        noStroke();
        fill(f.hue % 360, 62, 52, pulse*38);
        rect(rx - 5, ry - 5, cardW + 10, cardH + 10, cardH * 0.6);
        fill(f.hue % 360, 50, 65, pulse*18);
        rect(rx - 10, ry - 10, cardW + 20, cardH + 20, cardH * 0.7);
      } else if (over) {
        noStroke();
        fill(f.hue % 360, 45, 45, 20);
        rect(rx - 3, ry - 3, cardW + 6, cardH + 6, cardH * 0.55);
      }

      // card bg — richer colours
      noStroke();
      fill(f.hue % 360, active ? 28 : over ? 20 : 12,
           active ? 22 : over ? 16 : 10,
           active ? 96 : over ? 88 : 78);
      rect(rx, ry, cardW, cardH, cardH * 0.5);

      // border — glowing
      noFill();
      stroke(f.hue % 360,
             active ? 72 : over ? 52 : 32,
             active ? 90 : over ? 78 : 62,
             active ? pulse*100 : over ? 85 : 52);
      strokeWeight(active ? 2.2 : over ? 1.4 : 1.0);
      rect(rx, ry, cardW, cardH, cardH * 0.5);

      // colour dot — larger, glowing
      noStroke();
      fill(f.hue % 360, active ? 75 : 55, active ? 92 : 75,
           active ? pulse*100 : over ? 88 : 70);
      ellipse(rx + 20, ry + cardH * 0.5, active ? 13 : 10, active ? 13 : 10);
      if (active) {
        fill(f.hue % 360, 60, 88, pulse*40);
        ellipse(rx + 20, ry + cardH * 0.5, 22, 22);
      }

      // label — white for visibility
      fill(0, 0, 100, active ? 100 : over ? 97 : 90);
      textAlign(CENTER, CENTER); textSize(active ? 15 : 14);
      textStyle(active ? BOLD : NORMAL);
      text(f.emotion, rx + cardW * 0.5 + 8, ry + cardH * 0.5);
      textStyle(NORMAL);
    }
  }

  // Snapshot button — appears after lid is opened
  if (lidGone) {
    const snapY = CY + 10;
    const snapOv = mouseX > px && mouseX < px+pw && mouseY > snapY-16 && mouseY < snapY+16;
    noStroke();
    fill(270, snapOv?48:36, snapOv?28:20, 90);
    rect(px, snapY-16, pw, 32, 18);
    noFill(); stroke(270, snapOv?62:44, 78, snapOv?90:65); strokeWeight(1);
    rect(px, snapY-16, pw, 32, 18);
    noStroke();
    fill(0, 0, 100, 92);
    textAlign(CENTER, CENTER); textSize(12);
    text('📸  Save jar snapshot', px + pw*0.5, snapY);
  }

  // Divider + cant find label — below the actual grid bottom
  const labelY = fearGridLabelY();
  stroke(260, 16, 52, 24); strokeWeight(0.6);
  line(px + 8, labelY, px + pw - 8, labelY);
  noStroke();
  fill(0, 0, 88, 62);
  textAlign(CENTER, TOP); textSize(12); textStyle(ITALIC);
  text("Can't find your fear? Create your own.", px + pw * 0.5, labelY + 10);
  textStyle(NORMAL);

  pop();
}

function drawAddFear() {
  // now handled inside drawFearCards right panel
}

// ── Thank message ────────────────────────────────────────────────
function drawThankMsg() {
  if (thankTimer<=0) return;
  thankTimer--;
  const a=min(100,thankTimer*4.5);
  push(); noStroke();
  fill(280,18,95,a); textAlign(CENTER,CENTER);
  textSize(13); textStyle(ITALIC);
  // keep inside jar top
  text(thankMsg, JX, JY - JH*0.48);
  textStyle(NORMAL);
  pop();
}

// ── Info card ───────────────────────────────────────────────────
function drawInfoCard() {
  // fade
  if (cardVisible && cardAlpha < 100) cardAlpha = min(100, cardAlpha + 7);
  if (!cardVisible && cardAlpha > 0)  cardAlpha = max(0,   cardAlpha - 7);

  if (cardAlpha <= 1 || !activeC) return;

  const f  = activeC.fear;
  const a  = cardAlpha;
  const h  = f.hue % 360;
  const px = CX, pw = CW;

  // compact fixed-height summary panel — sits right where the
  // fear-card grid ends (same anchor the "create your own" UI uses)
  const panelY = fearGridLabelY() - 4;
  const panelH = min(170, height - 110 - panelY);
  if (panelH < 90) return; // no space

  push();

  // panel bg
  noStroke();
  fill(h, 35, 10, a * 0.92);
  rect(px, panelY, pw, panelH, 10);

  // top colour accent strip
  fill(h, 50, 30, a * 0.28);
  rect(px, panelY, pw, 34, 10);

  // monster name top left
  fill(h, 12, 98, a);
  textAlign(LEFT, TOP);
  textSize(min(pw * 0.125, 23));
  textStyle(ITALIC);
  text(f.name, px + 12, panelY + 7);
  textStyle(NORMAL);

  // count + "people" — bigger, on the same line, right-aligned
  const numSize = min(pw * 0.125, 24);
  const peopleSize = min(pw * 0.082, 15);
  const countStr = String(f.count);
  textStyle(BOLD); textSize(numSize);
  const countW = textWidth(countStr);
  textStyle(NORMAL); textSize(peopleSize);
  const peopleStr = ' people';
  const peopleW = textWidth(peopleStr);
  const rightEdge = px + pw - 12;
  const startX = rightEdge - countW - peopleW;
  const baseY = panelY + 8 + numSize * 0.8;
  textAlign(LEFT, BASELINE);
  fill(h, 10, 98, a);
  textStyle(BOLD); textSize(numSize);
  text(countStr, startX, baseY);
  fill(h, 22, 78, a * 0.82);
  textStyle(NORMAL); textSize(peopleSize);
  text(peopleStr, startX + countW, baseY);

  // emotion tag
  textSize(11.5);
  const tagW = textWidth(f.emotion) + 18;
  fill(h, 40, 20, a * 0.90); noStroke();
  rect(px + 12, panelY + 38, tagW, 20, 10);
  fill(h, 14, 88, a * 0.92);
  textAlign(LEFT, CENTER);
  text(f.emotion, px + 21, panelY + 48);

  // divider
  stroke(h, 20, 58, a * 0.18); strokeWeight(0.5);
  line(px + 8, panelY + 64, px + pw - 8, panelY + 64);
  noStroke();

  // comfort text (max 2 lines)
  fill(h, 14, 84, a * 0.78);
  textSize(12); textAlign(LEFT, TOP);
  const W = pw - 24;
  let row3 = '', lx3 = px + 12, ly3 = panelY + 72;
  let lineCount = 0;
  f.msg.split(' ').forEach(w => {
    if (textWidth(row3 + w + ' ') > W) {
      if (lineCount < 2) { text(row3, lx3, ly3); ly3 += 17; lineCount++; }
      row3 = '';
    }
    row3 += w + ' ';
  });
  if (row3.trim() && lineCount < 2) text(row3, lx3, ly3);

  // feel button pinned to bottom of panel
  const btnY = panelY + panelH - 20;
  const bov  = mouseX > px + 8 && mouseX < px + pw - 8
             && mouseY > btnY - 17 && mouseY < btnY + 17;
  fill(h, bov ? 62 : 50, bov ? 78 : 60, a * 0.96);
  noStroke(); rect(px + 8, btnY - 17, pw - 16, 34, 18);
  fill(h, 5, 100, a);
  textAlign(CENTER, CENTER); textSize(13);
  text(activeC.visible ? '✦  Add me more  ✦' : '✦  I feel this too  ✦', px + pw * 0.5, btnY);

  pop();
}

// ═════════════════════════════════════════════════════════════
//  INCOMING CREATURE
// ═════════════════════════════════════════════════════════════
function drawIncoming() {
  if (incomingQueue.length === 0) return;
  const ic = incomingQueue[0];  // process first in queue
  const c = ic.c;
  if (ic.phase === 'travel') {
    ic.px = lerp(ic.px, ic.tx, 0.025);
    ic.py = lerp(ic.py, ic.ty, 0.025);
    ic.prog = min(1, ic.prog + 0.005);
    c.x = ic.px; c.y = ic.py;
    c.draw();
    if (ic.prog > 0.94) {
      ic.phase = 'welcome'; ic.welcomeTimer = 120;
      creatures.forEach(oc => {
        if (dist(oc.x,oc.y,c.x,c.y) < JW*0.65) {
          oc.lookTarget={x:c.x,y:c.y}; oc.lookTimer=130;
          oc.happy=min(1,oc.happy+0.06);
        }
      });
      if (creatures.length > 0) {
        const near = creatures.reduce((a,b)=>dist(b.x,b.y,c.x,c.y)<dist(a.x,a.y,c.x,c.y)?b:a);
        near.bubble = random(["Welcome!","You belong here too.","We know this feeling."]);
        near.bubAlpha = 0; near.bubFade = false;
      }
    }
  } else {
    c.draw();
    ic.welcomeTimer--;
    if (ic.welcomeTimer <= 0) {
      creatures.push(c);
      incomingQueue.shift();  // remove from queue, next one starts
    }
  }
}

// ═════════════════════════════════════════════════════════════
//  RELEASE
// ═════════════════════════════════════════════════════════════
function startRelease() {
  scene='RELEASE'; releaseTimer=0;
  lidX=0; lidY=0; lidVelX=0; lidVelY=0;
  cardVisible=false; activeC=null;
  fearInput.hide(); placeFearBtn.hide();
  // increment jar open counter
  jarOpenCount++;
  try { localStorage.setItem(LS_OPENS, jarOpenCount); } catch(e){}
  let idx=0;
  releaseTotal = creatures.filter(c => c.visible).length;
  creatures.forEach(c=>{
    c.releasing=false; c.rAlpha=100; c.ry=0;
    if(c.visible){
      c.releaseDelay=100+idx*28;
      c.rvx=random(-0.8,0.8); c.rvy=0;
      idx++;
    }
  });
}

function stepRelease() {
  releaseTimer++;
  // Lid flies off diagonally
  if(!lidGone){
    lidVelX=lerp(lidVelX,14,0.08);
    lidVelY=lerp(lidVelY,-12,0.08);
    lidX+=lidVelX; lidY+=lidVelY;
    lidAngle+=0.07;
    if(abs(lidX)>width) lidGone=true;
  }
  if(releaseTimer>60&&releaseTimer<120) creatures.forEach(c=>{if(c.releasing){c.excited=true;c.happy=1;}});
  creatures.forEach(c=>{
    if(c.visible && releaseTimer>c.releaseDelay && !c.releasing) c.releasing=true;
    if(c.releasing){
      c.rvy=lerp(c.rvy,-5.5-random(1.5),0.12);
      c.rvx*=0.98; c.ry+=c.rvy; c.x+=c.rvx;
      c.rAlpha=max(0,c.rAlpha-0.52);
    }
  });
  nightAlpha=min(100,nightAlpha+0.30);
  if(nightAlpha>1){noStroke();fill(245,58,6,nightAlpha);rect(0,0,width,height);}
  if(nightAlpha>20) drawBgStarField(nightAlpha*0.38);
  creatures.forEach(c=>c.drawReleasing());
  drawJarGlass();
  if(creatures.every(c=>!c.releasing||c.rAlpha<=0)&&releaseTimer>130&&nightAlpha>85){
    scene='FEELING'; feelingStep=1; feelingChosen=-1; feelingTimer=0;
  }
}

// ═════════════════════════════════════════════════════════════
//  NIGHT SCENE
// ═════════════════════════════════════════════════════════════
// ═════════════════════════════════════════════════════════════
//  CANDLE POPUP — overlays the jar instead of replacing the page
// ═════════════════════════════════════════════════════════════
function drawCandlePopup() {
  push();

  // darken the jar scene behind the popup
  noStroke();
  fill(235, 30, 3, 70);
  rect(0, 0, width, height);

  const pw = min(width*0.5, 520);
  const ph = min(height*0.56, 420);
  const pX = width*0.5 - pw*0.5;
  const pY = height*0.5 - ph*0.5;

  // popup panel bg + glow
  noFill();
  stroke(38, 60, 50, 30); strokeWeight(18);
  rect(pX-4, pY-4, pw+8, ph+8, 24);
  noStroke();
  fill(240, 30, 7, 97);
  rect(pX, pY, pw, ph, 20);
  noFill();
  stroke(260, 25, 45, 35); strokeWeight(1.2);
  rect(pX, pY, pw, ph, 20);

  // candle sits inside the popup, upper area
  const cx  = width * 0.5;
  const cy  = pY + ph * 0.40;
  const csc = min(pw, ph) / 520;

  if (candleScene === 1) {
    drawBigCandle(cx, cy, csc, 1.0);

    noStroke();
    fill(0, 0, 92, 90);
    textAlign(CENTER, CENTER); textSize(min(pw*0.058, 26)); textStyle(ITALIC);
    text('Ready to let go?', width*0.5, pY + ph*0.70);
    textStyle(NORMAL);
    fill(0, 0, 70, 65);
    textSize(min(pw*0.030, 14));
    text('Tap the candle to end your reflection', width*0.5, pY + ph*0.78);
  }

  else if (candleScene === 2) {
    candleBlowT = min(1, candleBlowT + 0.018);

    drawBigCandle(cx, cy, csc, 1.0 - candleBlowT);

    noStroke();
    fill(0, 0, 92, 90 * (1-candleBlowT));
    textAlign(CENTER, CENTER); textSize(min(pw*0.058, 26)); textStyle(ITALIC);
    text('Ready to let go?', width*0.5, pY + ph*0.70);
    textStyle(NORMAL);

    if (candleBlowT > 0.3) {
      noStroke();
      for (let i = 0; i < 5; i++) {
        const sph  = i * TWO_PI / 5;
        const rise = ((GT*0.8 + sph) % TWO_PI);
        const sy   = cy - 90*csc - (rise/TWO_PI)*55*csc;
        const sa   = max(0, sin(rise*0.5)*35*(candleBlowT-0.3)/0.7);
        fill(0, 0, 75, sa);
        ellipse(cx + sin(GT*1.2+sph)*6*csc, sy, 6*csc, 9*csc);
      }
    }

    if (candleBlowT >= 1) candleScene = 3;
  }

  else if (candleScene === 3) {
    drawBigCandle(cx, pY + ph*0.30, csc*0.6, 0);

    noStroke();
    fill(38, 65, 90, 95);
    textAlign(CENTER, CENTER); textSize(min(pw*0.052, 22)); textStyle(ITALIC);
    text('🕯  End this session?', width*0.5, pY + ph*0.56);
    textStyle(NORMAL);

    fill(0, 0, 82, 72); textSize(min(pw*0.032, 15));
    text('Save a snapshot of the jar and start fresh', width*0.5, pY + ph*0.66);
    fill(0, 0, 62, 55); textSize(min(pw*0.026, 13));
    text('Fear counts will be remembered', width*0.5, pY + ph*0.73);

    const bY   = pY + ph*0.86;
    const bW   = pw*0.34;
    const noX  = width*0.5 - pw*0.20;
    const yesX = width*0.5 + pw*0.20;

    const noOv = mouseX>noX-bW*0.5&&mouseX<noX+bW*0.5&&mouseY>bY-22&&mouseY<bY+22;
    fill(0, 0, noOv?28:18, 96); noStroke();
    rect(noX-bW*0.5, bY-22, bW, 44, 24);
    noFill(); stroke(0,0,noOv?55:38,65); strokeWeight(1);
    rect(noX-bW*0.5, bY-22, bW, 44, 24);
    noStroke(); fill(0,0,noOv?96:82,92);
    textAlign(CENTER,CENTER); textSize(14);
    text('Keep going', noX, bY);

    const yOv = mouseX>yesX-bW*0.5&&mouseX<yesX+bW*0.5&&mouseY>bY-22&&mouseY<bY+22;
    fill(38, yOv?58:48, yOv?65:52, 96); noStroke();
    rect(yesX-bW*0.5, bY-22, bW, 44, 24);
    fill(38, 55, 96, 95);
    textSize(14);
    text('Save & restart', yesX, bY);
  }

  pop();
}

function drawBigCandle(x, y, sc, flameAlpha) {
  const cw = 52*sc, ch = 130*sc;
  const cy2 = y - ch*0.5;

  // base plate
  noStroke();
  fill(0, 0, 18, 90);
  ellipse(x, y + ch*0.52, cw*1.4, ch*0.10);

  // wax body — white/cream
  fill(0, 0, 88, 96);
  rect(x - cw*0.5, cy2, cw, ch, 8*sc);
  // highlight left
  fill(0, 0, 100, 22);
  rect(x - cw*0.38, cy2 + ch*0.05, cw*0.18, ch*0.85, 4*sc);
  // shadow right
  fill(0, 0, 0, 14);
  rect(x + cw*0.22, cy2, cw*0.28, ch, 0, 8*sc, 8*sc, 0);

  // wax drip
  fill(0, 0, 85, 80);
  ellipse(x - cw*0.15, cy2 + ch*0.08, cw*0.25, ch*0.10);

  if (flameAlpha > 0) {
    const a    = flameAlpha * 100;
    const flk  = sin(GT*7.2)*2.2 + sin(GT*13.5)*1.0;

    // wick
    stroke(30, 30, 25, a*0.9); strokeWeight(2*sc);
    line(x, cy2, x + flk*0.2, cy2 - 12*sc);
    noStroke();

    // outer warm glow
    for (let r = 110*sc; r > 0; r -= 12) {
      const t = r/(110*sc);
      fill(30, 80, 92, (1-t)*(1-t)*a*0.28);
      ellipse(x + flk*0.3, cy2 - 20*sc, r*2, r*2.2);
    }

    // flame outer (orange)
    fill(28, 82, 96, a*0.9);
    beginShape();
    vertex(x + flk*0.5, cy2 - 8*sc);
    bezierVertex(x+16*sc+flk*0.4, cy2-22*sc, x+14*sc, cy2-52*sc, x+flk*0.5, cy2-58*sc);
    bezierVertex(x-14*sc+flk*0.4, cy2-52*sc, x-16*sc+flk*0.5, cy2-22*sc, x+flk*0.5, cy2-8*sc);
    endShape(CLOSE);

    // flame inner (yellow)
    fill(42, 72, 100, a*0.92);
    beginShape();
    vertex(x + flk*0.35, cy2 - 12*sc);
    bezierVertex(x+9*sc+flk*0.3, cy2-22*sc, x+8*sc, cy2-42*sc, x+flk*0.35, cy2-46*sc);
    bezierVertex(x-8*sc+flk*0.3, cy2-42*sc, x-9*sc+flk*0.35, cy2-22*sc, x+flk*0.35, cy2-12*sc);
    endShape(CLOSE);

    // white core
    fill(0, 0, 100, a*0.88);
    ellipse(x + flk*0.25, cy2 - 26*sc, 10*sc, 18*sc);
  }
}

// ── Lid hint (left of jar) ─────────────────────────────────────
function drawLidHint() {
  const visCount = creatures.filter(c => c.visible).length;
  if (lidGone || visCount === 0 || scene !== 'LIVING') return;

  // Float above the lid, centred on jar
  const hy  = JY - JH * 0.56;
  const pulse = 0.5 + 0.5 * sin(GT * 1.8);

  push();
  noStroke();
  fill(52, 45, 92, pulse * 62);
  textAlign(CENTER, CENTER);
  textSize(11); textStyle(ITALIC);
  text('↑  tap the lid to release  ↑', JX, hy);
  textStyle(NORMAL);
  pop();
}

function drawNight() {
  noStroke();
  for(let y=0;y<height;y+=5){const t=y/height;fill((238+t*14)%360,52,6+t*5,100);rect(0,y,width,6);}

  // milky way band — diagonal soft glow
  for (let i = 0; i < 5; i++) {
    const mw = 0.6 + 0.4*sin(GT*0.12 + i*1.1);
    fill(248, 28, 35, mw * (4-i) * 1.8);
    push();
    translate(width*0.5, height*0.5);
    rotate(-0.35);
    ellipse(0, 0, width*0.18, height*(1.1+i*0.18));
    pop();
  }

  drawBgStarField(100);

  // Draw each fear as its own galaxy
  soulStars.forEach((s,i) => drawGalaxy(s, i));

  // Connection lines between galaxies (the universe)
  if(soulStars.length > 1){
    for(let i=0;i<soulStars.length;i++){
      for(let j=i+1;j<soulStars.length;j++){
        const a=soulStars[i], b=soulStars[j];
        const d=dist(a.x,a.y,b.x,b.y);
        if(d < 320){
          const alpha=map(d,0,320,18,0);
          stroke(lerp(a.hue,b.hue,0.5)%360,25,70,alpha*0.6);
          strokeWeight(0.4);
          line(a.x,a.y,b.x,b.y);
        }
      }
    }
  }

  // ── Full moon — fills the empty corner ──────────────────────
  drawNightMoon(width*0.87, height*0.13, min(width, height)*0.075);

  // Final message
  finalTimer++;
  if(finalTimer>60  &&finalStep<1) finalStep=1;
  if(finalTimer>160 &&finalStep<2) finalStep=2;
  if(finalTimer>260 &&finalStep<3) finalStep=3;
  if(finalTimer>360 &&finalStep<4) finalStep=4;

  if(finalStep>=1){const a=min(100,(finalTimer-60)*2.2);noStroke();fill(262,10,92,a*0.86);textAlign(CENTER,CENTER);textSize(min(width*0.028,26));textStyle(ITALIC);text('Some fears are not meant to disappear.',width*0.5,height*0.66);textStyle(NORMAL);}
  if(finalStep>=2){const a=min(100,(finalTimer-160)*2.2);noStroke();fill(255,14,82,a*0.70);textAlign(CENTER,CENTER);textSize(min(width*0.020,19));text('They are meant to transform.',width*0.5,height*0.73);}
  if(finalStep>=3){const a=min(100,(finalTimer-260)*2.2);noStroke();fill(250,11,76,a*0.54);textAlign(CENTER,CENTER);textSize(min(width*0.013,13));text('Thank you for being here.',width*0.5,height*0.79);}

  if(finalStep>=4){
    // Save button
    const bx=width*0.5-110, by=height*0.96;
    const bover=dist(mouseX,mouseY,bx,by)<90;
    noStroke(); fill(260,40,bover?55:38,85);
    rect(bx-88,by-16,176,32,18);
    fill(260,10,96,90); textAlign(CENTER,CENTER); textSize(12); textStyle(ITALIC);
    text('✦ Save my universe ✦',bx,by); textStyle(NORMAL);

    // Begin again button
    const rx=width*0.5+110, ry=height*0.96;
    const rover=dist(mouseX,mouseY,rx,ry)<90;
    noStroke(); fill(130,40,rover?55:38,85);
    rect(rx-88,ry-16,176,32,18);
    fill(130,10,96,90); textAlign(CENTER,CENTER); textSize(12); textStyle(ITALIC);
    text('↺ Begin again',rx,ry); textStyle(NORMAL);
  }
}

// ── Full moon, glowing in a corner of the night sky ────────────
function drawNightMoon(mx, my, mr) {
  push();
  noStroke();
  // soft outer glow
  for (let rr = mr*2.6; rr > mr; rr -= mr*0.08) {
    const t = (rr - mr) / (mr*1.6);
    fill(46, 28, 92, (1-t)*(1-t)*10);
    ellipse(mx, my, rr*2, rr*2);
  }
  // moon disc
  fill(46, 12, 97, 92);
  ellipse(mx, my, mr*2, mr*2);
  // subtle shading toward one edge
  fill(230, 22, 30, 14);
  ellipse(mx + mr*0.32, my + mr*0.1, mr*1.7, mr*1.7);
  // craters
  fill(42, 18, 88, 30);
  ellipse(mx - mr*0.26, my - mr*0.24, mr*0.34, mr*0.34);
  fill(42, 18, 88, 22);
  ellipse(mx + mr*0.30, my + mr*0.10, mr*0.22, mr*0.22);
  fill(42, 18, 88, 25);
  ellipse(mx + mr*0.02, my + mr*0.36, mr*0.16, mr*0.16);
  pop();
}

// ── Galaxy: each fear = nebula + constellation inside ──────────
function drawGalaxy(s, idx) {
  const tw    = 0.7 + 0.3*sin(GT*s.spd*40 + s.tw);
  const h     = s.hue%360;
  const pts   = s.pts;

  // 4-layer nebula
  noStroke();
  fill(h, 62, 42, tw*10);  ellipse(s.x, s.y, s.r*13, s.r*10);
  fill(h, 58, 55, tw*14);  ellipse(s.x, s.y, s.r*9,  s.r*7.5);
  fill(h, 50, 68, tw*16);  ellipse(s.x, s.y, s.r*6,  s.r*5);
  fill(h, 42, 82, tw*14);  ellipse(s.x, s.y, s.r*3.5,s.r*3);

  // rotating dust ring
  push(); translate(s.x, s.y); rotate(GT*s.spd*0.25 + s.tw*0.5);
  noFill();
  stroke(h, 35, 70, tw*12); strokeWeight(2.5);
  ellipse(0, 0, s.r*8, s.r*3.5);
  stroke(h, 28, 82, tw*7); strokeWeight(1.2);
  ellipse(0, 0, s.r*11, s.r*4.5);
  pop();

  // constellation lines
  stroke(h, 22, 92, tw*45); strokeWeight(0.8);
  for(let i=0;i<pts.length-1;i++){
    line(s.x+pts[i][0]*0.6, s.y+pts[i][1]*0.6,
         s.x+pts[i+1][0]*0.6, s.y+pts[i+1][1]*0.6);
  }
  if(pts.length>3){
    stroke(h,16,82,tw*24); strokeWeight(0.4);
    line(s.x+pts[pts.length-1][0]*0.6,s.y+pts[pts.length-1][1]*0.6,
         s.x+pts[0][0]*0.6,s.y+pts[0][1]*0.6);
  }

  // star points with glow
  pts.forEach((pt, pidx) => {
    const sr = pidx===0 ? s.r*1.6 : s.r*0.7;
    const px = s.x + pt[0]*0.6, py = s.y + pt[1]*0.6;
    noStroke();
    fill(h, 45, 88, tw*(pidx===0?22:12)); ellipse(px, py, sr*4.5, sr*4.5);
    fill(h, 30, 95, tw*(pidx===0?32:18)); ellipse(px, py, sr*2.2, sr*2.2);
    fill(h, 18, 100, tw*95); starPoly(px, py, sr*0.35, sr, 5);
    fill(0, 0, 100, tw*(pidx===0?88:65)); ellipse(px, py, sr*0.4, sr*0.4);
  });

  // name label with dark backdrop
  noStroke();
  const lx = s.x + pts[0][0]*0.6;
  const ly = s.y + pts[0][1]*0.6 + s.r*4.2;
  fill(h, 35, 8, tw*72); rect(lx-34, ly-8, 68, 16, 8);
  fill(h, 14, 94, tw*68);
  textAlign(CENTER, CENTER); textSize(10);
  text(s.name, lx, ly);
}


function drawBgStarField(a) {
  bgStars.forEach(s => {
    const tw = 0.5 + 0.5*sin(GT*s.spd*60+s.tw);
    noStroke();
    if (s.r > 2.0) {
      // bright star with soft glow
      fill(240, 8, 100, a*tw*0.008*s.a);
      ellipse(s.x, s.y, s.r*5.5);
      fill(240, 5, 100, a*tw*0.009*s.a);
      ellipse(s.x, s.y, s.r*3.0);
    }
    fill(240, 10, 96, a*tw*0.010*s.a);
    ellipse(s.x, s.y, s.r*2);
  });
}

function starPoly(cx,cy,r1,r2,pts) {
  beginShape();
  for(let i=0;i<pts*2;i++){
    const ang=(i/pts)*PI-PI/2;
    vertex(cx+cos(ang)*(i%2===0?r2:r1),cy+sin(ang)*(i%2===0?r2:r1));
  }
  endShape(CLOSE);
}

// 4-point sparkle glint — long thin diamond rays + a small cross bonus,
// with a bright core. `rayLen` controls overall size, `a` is 0-100 alpha.
function sparkleStar(cx, cy, rayLen, a) {
  if (a <= 0.5) return;
  push();
  noStroke();
  fill(0, 0, 100, a);
  // main 4-point diamond (long rays, thin waist)
  beginShape();
  vertex(cx, cy - rayLen);
  vertex(cx + rayLen*0.11, cy - rayLen*0.11);
  vertex(cx + rayLen, cy);
  vertex(cx + rayLen*0.11, cy + rayLen*0.11);
  vertex(cx, cy + rayLen);
  vertex(cx - rayLen*0.11, cy + rayLen*0.11);
  vertex(cx - rayLen, cy);
  vertex(cx - rayLen*0.11, cy - rayLen*0.11);
  endShape(CLOSE);
  // small diagonal cross for extra glint (rotated 45°)
  fill(0, 0, 100, a * 0.5);
  const d = rayLen * 0.55;
  const k = d * 0.7071; // 45° offset
  beginShape();
  vertex(cx + k, cy - k);
  vertex(cx + k*0.16, cy);
  vertex(cx + k, cy + k);
  vertex(cx, cy + k*0.16);
  vertex(cx - k, cy + k);
  vertex(cx - k*0.16, cy);
  vertex(cx - k, cy - k);
  vertex(cx, cy - k*0.16);
  endShape(CLOSE);
  // bright pinpoint core
  fill(0, 0, 100, min(100, a * 1.3));
  ellipse(cx, cy, rayLen * 0.16);
  pop();
}

