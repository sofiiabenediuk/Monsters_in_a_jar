// ═════════════════════════════════════════════════════════════
//  PROCEDURAL CREATURE GENERATOR
// ═════════════════════════════════════════════════════════════
function generateCreatureDef(fearText) {
  // Completely random — nothing borrowed from existing 8
  const seed = fearText.split('').reduce((a,c)=>a+c.charCodeAt(0),0);
  randomSeed(seed + frameCount % 999);

  const def = {
    bodyShape:   floor(random(5)),    // 0=circle,1=oval,2=blob,3=square-ish,4=pear
    eyeCount:    floor(random(4))+1,  // 1-4
    eyeStyle:    floor(random(3)),    // 0=normal,1=wide,2=sleepy
    hasHorns:    random()>0.4,
    hornCount:   floor(random(3))+1,
    hasSpikes:   random()>0.6,
    hasTentacles:random()>0.7,
    tentCount:   floor(random(4))+2,
    hasEars:     random()>0.5,
    hasAntenna:  random()>0.5,
    hasTail:     random()>0.4,
    hasWings:    random()>0.7,
    armStyle:    floor(random(3)),    // 0=small,1=long,2=none
    texture:     floor(random(4)),    // 0=smooth,1=bumpy,2=fuzzy,3=spiky
    bodyScale:   random(0.8,1.3),
    hue:         random(360),
    sat:         random(45,85),
    bri:         random(65,92),
  };
  randomSeed();
  return def;
}

// ═════════════════════════════════════════════════════════════
//  GEOMETRY
// ═════════════════════════════════════════════════════════════
function inJar(wx,wy) {
  const dx=(wx-JX)/(JW*0.44), dy=(wy-JY)/(JH*0.42);
  return dx*dx+dy*dy<1.0;
}

function inCard(mx,my) {
  return cardVisible && mx>CX && mx<CX+CW && my>CY && my<CY+CH;
}

function safeJarPos(margin) {
  let px,py,tries=0;
  do {
    const ang=random(TWO_PI), r2=sqrt(random())*(0.80-margin/JW);
    px=JX+cos(ang)*JW*0.42*r2; py=JY+sin(ang)*JH*0.40*r2; tries++;
  } while(!inJar(px,py)&&tries<200);
  return{x:px,y:py};
}

// ═════════════════════════════════════════════════════════════
//  INTERACTIONS
// ═════════════════════════════════════════════════════════════
function selectCreature(c) {
  if(activeC&&activeC!==c) activeC.deactivate();
  activeC=c; c.activate(); cardVisible=true;
  lastChosenCreature=c;
  creatures.forEach(oc=>{
    if(oc!==c&&dist(oc.x,oc.y,c.x,c.y)<JW*0.55){
      oc.lookTarget={x:c.x,y:c.y}; oc.lookTimer=110;
      oc.happy=min(1,oc.happy+0.05);
    }
  });
}

function dismissCard() {
  if(activeC) activeC.deactivate();
  activeC=null; cardVisible=false;
}

function feelThis() {
  if(!activeC) return;
  activeC.fear.count++;
  saveCounts();
  activeC.happy=min(1,activeC.happy+0.20);
  activeC.mood='happy'; activeC.moodTimer=220;

  // reveal creature if not yet visible
  if (!activeC.visible) {
    activeC.visible = true;
    activeC.scaleTarget = 1.0;
    activeC.scale = 0.05;
    // spawn it at a random jar position
    const pos = safeJarPos(0.12);
    activeC.x = pos.x; activeC.y = pos.y;
    activeC.vx = 0; activeC.vy = 0;
  }

  // flying bubble toward monster
  const startX = JX + random(-JW*0.15, JW*0.15);
  const startY = JY + JH*0.35;
  const endX   = activeC.x;
  const endY   = activeC.y;
  const ctrlX  = (startX + endX)*0.5 + random(-30, 30);
  const ctrlY  = min(startY, endY) - JH*0.20;

  feelBubbles.push({
    sx: startX, sy: startY,
    cx: ctrlX,  cy: ctrlY,
    tx: endX,   ty: endY,
    hue: activeC.hue,
    r: max(activeC.r * 0.26, 8),
    prog: 0,
    phase: random(TWO_PI),
    burst: false,
    burstT: 0,
    targetC: activeC
  });
}

function submitFear() {
  const raw=fearInput.value().trim();
  if(!raw||raw.length<2) return;
  const norm=raw.toLowerCase();

  let matched=FEARS.find(f=>norm.includes(f.emotion.toLowerCase())||f.emotion.toLowerCase().includes(norm)||norm.includes(f.id));
  if(!matched) matched=FEARS.find(f=>{const ws=norm.split(' ');return ws.some(w=>w.length>3&&f.emotion.toLowerCase().includes(w));});
  // also check custom
  if(!matched) matched=FEARS.find(f=>f.custom&&f.emotion.toLowerCase().includes(norm));

  if(matched){
    matched.count++;
    const ec=creatures.find(c2=>c2.fear&&c2.fear.id===matched.id);
    if(ec){
      // reveal if not visible yet
      if(!ec.visible){
        ec.visible=true; ec.scaleTarget=1.0; ec.scale=0.05;
        const pos=safeJarPos(0.12); ec.x=pos.x; ec.y=pos.y;
        ec.vx=0; ec.vy=0;
      }
      ec.r=min(ec.r*1.06,JW*0.155);
      ec.happy=min(1,ec.happy+0.25);
      ec.mood='happy'; ec.moodTimer=200;
      for(let i=0;i<4;i++) ripples.push({x:ec.x,y:ec.y,r:ec.r*0.4+i*13,hue:ec.hue,alpha:42-i*8});
      selectCreature(ec);
    }
    thankMsg='"Thank you for sharing this feeling."';
    thankTimer=130;
  } else {
    // Completely new — procedural creature
    const genDef=generateCreatureDef(raw);
    const newFear={
      id:'c_'+frameCount,
      name:raw.length>20?raw.slice(0,18)+'…':raw,
      emotion:raw,
      count:1,
      hue:genDef.hue,
      msg:'You are not alone in this. Every feeling has a place here.',
      phrases:["Welcome. You belong here too.","We know this feeling.","You are not alone here."],
      custom:true
    };
    FEARS.push(newFear);
    const startX=JX-140+random(-20,20), startY=height-96+random(-8,8);
    const destPos=safeJarPos(0.14);
    const newC=new Creature(newFear,0,{x:startX,y:startY});
    newC.happy=0.05;
    newC.genDef=genDef;
    newC.scale=0.4;
    incomingQueue.push({c:newC,phase:'travel',px:startX,py:startY,tx:destPos.x,ty:destPos.y,prog:0});
    thankMsg='"A new fear finds its home…"';
    thankTimer=140;
  }
  fearInput.value('');
}

// ═════════════════════════════════════════════════════════════
//  MOUSE & KEYS
// ═════════════════════════════════════════════════════════════
function mouseMoved() {
  if(scene!=='LIVING') return;
  const lx=JX-JW*0.44,ly=JY-JH*0.50;
  lidHover=!lidGone&&mouseX>lx&&mouseX<lx+JW*0.88&&mouseY>ly&&mouseY<ly+JH*0.11;
}

function mousePressed() {

  // ── Onboarding clicks ──────────────────────────────────────
  if (scene === 'ONBOARD') {
    const L = getOnboardLayout();

    // Learn more → soft flash transition, then open landing page in a new tab
    if (mouseX>L.lmX-L.lmW*0.5 && mouseX<L.lmX+L.lmW*0.5 && mouseY>L.lmY-L.lmH*0.5 && mouseY<L.lmY+L.lmH*0.5) {
      lmTransActive = true; lmTransT = 0;
      setTimeout(() => { window.open('monsters-in-a-jar.html', '_blank'); }, 380);
      return;
    }

    const leftHit  = mouseX>L.leftX-L.btnW*0.5 && mouseX<L.leftX+L.btnW*0.5 && mouseY>L.btnY-L.btnH*0.5 && mouseY<L.btnY+L.btnH*0.5;
    const rightHit = mouseX>L.rightX-L.btnW*0.5 && mouseX<L.rightX+L.btnW*0.5 && mouseY>L.btnY-L.btnH*0.5 && mouseY<L.btnY+L.btnH*0.5;

    if (onboardSlide === 0) {
      if (leftHit)  { scene='INTRO'; onboardAlpha=0; return; }   // Start
      if (rightHit) { onboardSlide=1; onboardAlpha=0; return; }  // Next
    } else {
      if (leftHit)  { onboardSlide=0; onboardAlpha=0; return; }  // Start Over
      if (rightHit) { scene='INTRO'; onboardAlpha=0; return; }   // Bring it on
    }
    return;
  }

  // ── Feeling scale clicks ───────────────────────────────────
  if (scene === 'FEELING') {
    const n    = FEELINGS.length;
    const cW   = min((width * 0.72) / n - 16, 170);
    const cH   = cW * 1.18;
    const gap  = min(18, (width * 0.72 - cW*n) / (n-1));
    const totW = cW*n + gap*(n-1);
    const startX = width*0.5 - totW*0.5;
    const cardY  = height*0.68;

    for (let i = 0; i < n; i++) {
      const cx = startX + i*(cW+gap) + cW*0.5;
      if (mouseX > cx-cW*0.5 && mouseX < cx+cW*0.5 &&
          mouseY > cardY-cH*0.5 && mouseY < cardY+cH*0.5) {
        feelingChosen = i; return;
      }
    }
    // Release into sky button
    if (feelingChosen >= 0) {
      const btnY = height * 0.89;
      const bW   = min(width*0.22, 240);
      if (mouseX>width*0.5-bW*0.5&&mouseX<width*0.5+bW*0.5&&mouseY>btnY-22&&mouseY<btnY+22) {
        scene='NIGHT'; finalStep=0; finalTimer=0; return;
      }
    }
    return;
  }

  if(scene==='NIGHT'){
    const bx=width*0.5-110, by=height*0.96;
    if(finalStep>=4&&dist(mouseX,mouseY,bx,by)<90){ saveConstellationImage(); return; }
    const rx=width*0.5+110, ry=height*0.96;
    if(finalStep>=4&&dist(mouseX,mouseY,rx,ry)<90){ restartExperience(); return; }
    return;
  }

  // ── CANDLE popup clicks — takes priority over everything else ──
  if (candleScene > 0) {
    const pw = min(width*0.5, 520);
    const ph = min(height*0.56, 420);
    const pX = width*0.5 - pw*0.5;
    const pY = height*0.5 - ph*0.5;

    const cx  = width * 0.5;
    const cy2 = pY + ph * 0.40;
    const csc = min(pw, ph) / 520;

    if (candleScene === 1) {
      // tap the candle → blow out
      if (dist(mouseX, mouseY, cx, cy2) < 60*csc) {
        candleScene = 2; candleBlowT = 0; return;
      }
    } else if (candleScene === 3) {
      const bY   = pY + ph*0.86;
      const bW   = pw*0.34;
      const noX  = width*0.5 - pw*0.20;
      const yX   = width*0.5 + pw*0.20;
      // Keep going
      if (mouseX>noX-bW*0.5&&mouseX<noX+bW*0.5&&mouseY>bY-22&&mouseY<bY+22) {
        candleScene = 0; candleBlowT = 0; candleTaps = 0; return;
      }
      // Save & restart
      if (mouseX>yX-bW*0.5&&mouseX<yX+bW*0.5&&mouseY>bY-22&&mouseY<bY+22) {
        saveCanvas('monsters-in-a-jar', 'png');
        candleScene = 0; candleBlowT = 0; candleTaps = 0;
        restartExperience(); return;
      }
    }
    return;
  }

  if (cardVisible && activeC) {
    const panelY4 = fearGridLabelY() - 4;
    const panelH4 = min(170, height - 110 - panelY4);
    const btnY4   = panelY4 + panelH4 - 20;
    // feel button check FIRST
    if (mouseX > CX+8 && mouseX < CX+CW-8 && mouseY > btnY4-17 && mouseY < btnY4+17) {
      feelThis(); return;
    }
    // then absorb other clicks in summary panel
    if (mouseX > CX && mouseX < CX+CW && mouseY > panelY4 && mouseY < panelY4+panelH4) {
      return;
    }
  }

  // Candle tap in LIVING → grows for 2 taps, then opens CANDLE popup on the 3rd
  if (scene === 'LIVING') {
    const csc2 = min(width, height) / 700;
    if (dist(mouseX, mouseY, candleX, candleY - 65*csc2) < 32*csc2) {
      const visCount3 = creatures.filter(c => c.visible).length;
      if (visCount3 > 0) {
        if (candleTaps < 2) {
          candleTaps++;
          return;
        } else {
          candleTaps = 0;
          candleScene = 1; candleBlowT = 0; return;
        }
      }
    }
  }

  // Lid
  if(scene==='LIVING'&&!lidGone){
    const lx=JX-JW*0.44,ly=JY-JH*0.50;
    if(mouseX>lx&&mouseX<lx+JW*0.88&&mouseY>ly&&mouseY<ly+JH*0.11){startRelease();return;}
  }
  if(scene!=='LIVING') return;

  // Snapshot button
  if (lidGone && scene==='LIVING') {
    const snapY = CY + 10;
    if (mouseX > CX && mouseX < CX+CW && mouseY > snapY-16 && mouseY < snapY+16) {
      saveCanvas('monsters-in-a-jar', 'png');
      return;
    }
  }

  // Fear cards — 2×4 grid (must match drawFearCards in scenes.js exactly)
  const cols3 = 2, gap3 = 10;
  const cardW3 = (CW - gap3) / 2;
  const cardH3 = 54;
  const startY3 = CY + 36;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < cols3; col++) {
      const i = row * cols3 + col;
      if (i >= FEARS.length) break;
      const f = FEARS[i];
      const rx3 = CX + col * (cardW3 + gap3);
      const ry3 = startY3 + row * (cardH3 + gap3);
      if (mouseX > rx3 && mouseX < rx3 + cardW3 &&
          mouseY > ry3 && mouseY < ry3 + cardH3) {
        const found = creatures.find(c2 => c2.fear && c2.fear.id === f.id);
        if (found) selectCreature(found);
        return;
      }
    }
  }

  // Creature click
  if(inJar(mouseX,mouseY)){
    let hit=null,best=Infinity;
    creatures.forEach(c2=>{
      const d=dist(mouseX,mouseY,c2.x,c2.y);
      if(d<c2.r*1.65&&d<best){best=d;hit=c2;}
    });
    if(hit){
      selectCreature(hit);
      // physics kick to nearby creatures
      creatures.forEach(oc=>{
        if(oc!==hit){
          const d=dist(hit.x,hit.y,oc.x,oc.y);
          if(d<JW*0.5&&d>1){
            const force=map(d,0,JW*0.5,0.9,0.1);
            const ang=atan2(oc.y-hit.y,oc.x-hit.x);
            oc.vx+=cos(ang)*force; oc.vy+=sin(ang)*force;
            oc.jellyV+=force*0.5;
          }
        }
      });
      return;
    }
  }

  if(!inCard(mouseX,mouseY)&&!inJar(mouseX,mouseY)) dismissCard();
}

function keyPressed() {
  if(keyCode===ESCAPE) dismissCard();
}

// ── Save constellation ──────────────────────────────────────────
function saveConstellationImage() {
  // Draw on a separate graphics buffer
  const pg = createGraphics(800, 800);
  pg.colorMode(HSB,360,100,100,100);
  pg.background(245,58,6);

  // Stars background
  for(let i=0;i<120;i++){
    const x=random(800),y=random(800),r=random(0.6,2.2);
    pg.noStroke(); pg.fill(240,10,96,random(30,80));
    pg.ellipse(x,y,r*2);
  }

  // Draw all soul constellations centered
  if(soulStars.length>0){
    const cx=400,cy=360;
    const scale=min(240/max(...soulStars.map(s=>abs(s.x-width/2))),1);
    soulStars.forEach(s=>{
      const ox=(s.x-width/2)*scale+cx;
      const oy=(s.y-height/2)*scale+cy;
      const pts=s.pts;
      // lines
      pg.stroke(s.hue%360,30,80,40); pg.strokeWeight(0.8);
      for(let i=0;i<pts.length-1;i++){
        pg.line(ox+pts[i][0],oy+pts[i][1],ox+pts[i+1][0],oy+pts[i+1][1]);
      }
      // stars
      pts.forEach((pt,idx)=>{
        const sr=idx===0?s.r*1.8:s.r*0.9;
        pg.noStroke(); pg.fill(s.hue%360,35,98,90);
        pgStarPoly(pg,ox+pt[0],oy+pt[1],sr*0.4,sr,5);
        pg.fill(s.hue%360,15,94,65);
        pg.textAlign(CENTER,CENTER); pg.textSize(11);
        if(idx===0) pg.text(s.name,ox+pt[0],oy+pt[1]+sr*2.5);
      });
    });
  }

  // Full moon — tucked into the corner, fills the empty space
  const mx = 715, my = 110, mr = 66;
  for (let rr = mr*2.6; rr > mr; rr -= mr*0.08) {
    const t = (rr - mr) / (mr*1.6);
    pg.noStroke(); pg.fill(46, 28, 92, (1-t)*(1-t)*10);
    pg.ellipse(mx, my, rr*2, rr*2);
  }
  pg.noStroke(); pg.fill(46, 12, 97, 92);
  pg.ellipse(mx, my, mr*2, mr*2);
  pg.fill(230, 22, 30, 14);
  pg.ellipse(mx + mr*0.32, my + mr*0.1, mr*1.7, mr*1.7);
  pg.fill(42, 18, 88, 30);
  pg.ellipse(mx - mr*0.26, my - mr*0.24, mr*0.34, mr*0.34);
  pg.fill(42, 18, 88, 22);
  pg.ellipse(mx + mr*0.30, my + mr*0.10, mr*0.22, mr*0.22);
  pg.fill(42, 18, 88, 25);
  pg.ellipse(mx + mr*0.02, my + mr*0.36, mr*0.16, mr*0.16);

  // Message — moved up toward the center of the empty space below the stars
  pg.noStroke();
  pg.fill(262,10,92,85); pg.textAlign(CENTER,CENTER);
  pg.textSize(20); pg.textStyle(ITALIC);
  pg.text('Some fears are not meant to disappear.',400,560);
  pg.textStyle(NORMAL);
  pg.textSize(16); pg.fill(255,14,82,68);
  pg.text('They are meant to transform.',400,588);
  pg.textSize(12); pg.fill(250,10,72,50);
  pg.text('Monsters in a Jar  ·  A sanctuary of shared fears',400,614);

  pg.save('my-constellation.png');
}

function pgStarPoly(pg,cx,cy,r1,r2,pts){
  pg.beginShape();
  for(let i=0;i<pts*2;i++){
    const ang=(i/pts)*PI-PI/2;
    pg.vertex(cx+cos(ang)*(i%2===0?r2:r1),cy+sin(ang)*(i%2===0?r2:r1));
  }
  pg.endShape(CLOSE);
}

