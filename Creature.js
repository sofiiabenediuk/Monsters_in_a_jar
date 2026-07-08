// ═════════════════════════════════════════════════════════════
//  CREATURE CLASS
// ═════════════════════════════════════════════════════════════
class Creature {
  constructor(fear,sizeT,pos){
    this.fear=fear; this.type=fear.id; this.hue=fear.hue;
    this.baseR=JW*0.086;
    this.r=this.baseR*(0.70+sizeT*0.60);
    this.x=pos.x; this.y=pos.y;
    this.vx=0; this.vy=0; // start still, let physics settle naturally
    this.phase=random(TWO_PI);
    this.floatAmp=random(2.5,6.0); this.floatSpd=random(0.009,0.021);
    this.breathPh=random(TWO_PI);
    this.blinkT=floor(random(120,280)); this.eyeOpen=true; this.blinkDur=0;
    this.tentPh=Array.from({length:8},()=>random(TWO_PI));
    this.chamH=fear.hue;
    this.holdBear=fear.id==='bloby';
    this.eyeOff=Array.from({length:6},()=>({ang:random(TWO_PI),d:random(0.28,0.52)}));
    this.lookTarget=null; this.lookTimer=0;
    this.waveT=floor(random(180,520)); this.idleT=floor(random(60,180));
    this.happy=0; this.mood='idle'; this.moodTimer=0; this.excited=false;
    this.active=false; this.activeT=0;
    this.bubble=null; this.bubAlpha=0; this.bubFade=false;
    this.haloA=0;
    this.scale=1; this.scaleTarget=1;
    this.visible = fear.custom ? true : false; // custom fears visible immediately
    // soft physics (jelly bouncing)
    this.jelly     = 0;    // squish amount
    this.jellyV    = 0;    // velocity
    this.jumpT     = floor(random(180, 600)); // timer till next random jump
    // idle special actions
    this.idleActionT=floor(random(200,500));
    this.idleAction=null; this.idleActionDur=0;
    // release
    this.releasing=false; this.releaseDelay=0;
    this.ry=0; this.rAlpha=100; this.rvx=0; this.rvy=0;
    this.soulPlanted=false;
    // procedural def for custom creatures
    this.genDef=null;
  }

  activate(){
    this.active=true; this.activeT=0;
    this.happy=min(1,this.happy+0.18);
    this.bubble=random(this.fear.phrases||["You are not alone."]);
    this.bubAlpha=0; this.bubFade=false;
  }
  deactivate(){ this.active=false; this.bubFade=true; }

  clamp(){
    if(!inJar(this.x,this.y)){
      const ang=atan2(this.y-JY,this.x-JX);
      this.x=JX+cos(ang)*JW*0.28; this.y=JY+sin(ang)*JH*0.28;
    }
  }

  update(){
    // scale lerp (intro animation)
    this.scale=lerp(this.scale,this.scaleTarget,0.06);

    if(this.type==='chameleon'||this.fear.custom) this.chamH=(this.chamH+0.18)%360;

    // blink
    this.blinkT--;
    if(this.blinkT<=0){this.eyeOpen=false;this.blinkDur=7;this.blinkT=floor(random(140,320));}
    if(this.blinkDur>0){this.blinkDur--;if(!this.blinkDur)this.eyeOpen=true;}

    if(this.active){this.activeT++;this.bubAlpha=min(100,this.bubAlpha+4);if(this.activeT>260)this.bubFade=true;}
    if(this.bubFade)this.bubAlpha=max(0,this.bubAlpha-2.5);
    this.haloA=lerp(this.haloA,this.active?100:0,0.06);
    if(this.moodTimer>0)this.moodTimer--;else this.mood='idle';
    this.waveT--;if(this.waveT<=0)this.waveT=floor(random(200,560));
    if(this.lookTimer>0)this.lookTimer--;else this.lookTarget=null;

    // Idle special actions (waving, funny face)
    this.idleActionT--;
    if(this.idleActionT<=0){
      this.idleActionT=floor(random(200,500));
      const r=random();
      if(r<0.3) this.idleAction='wave';
      else if(r<0.5) this.idleAction='funnyFace';
      else if(r<0.65) this.idleAction='lookAround';
      else this.idleAction=null;
      this.idleActionDur=floor(random(40,80));
    }
    if(this.idleActionDur>0)this.idleActionDur--;
    else this.idleAction=null;

    this.idleT--;
    if(this.idleT<=0){
      this.vx+=random(-0.18,0.18);this.vy+=random(-0.13,0.13);
      this.idleT=floor(random(65,180));
      if(random()<0.22&&creatures.length>1){
        const oth=creatures.filter(c2=>c2!==this);
        const tgt=oth[floor(random(oth.length))];
        this.lookTarget={x:tgt.x,y:tgt.y};this.lookTimer=floor(random(55,130));
      }
      // occasionally look up toward the lid
      if(random()<0.15){
        this.lookTarget={x:JX,y:JY-JH*0.38};
        this.lookTimer=floor(random(40,90));
      }
    }

    const b0=this.floatAmp*sin((GT-0.016)*this.floatSpd*60+this.phase);
    const b1=this.floatAmp*sin(GT*this.floatSpd*60+this.phase);
    let nx=this.x+this.vx,ny=this.y+this.vy+(b1-b0);
    if(this.active) ny-=0.16;
    if(this.lookTarget){nx+=(this.lookTarget.x-this.x)*0.003;ny+=(this.lookTarget.y-this.y)*0.003;}
    creatures.forEach(oc=>{
      if(oc===this)return;
      const d=dist(this.x,this.y,oc.x,oc.y);
      const minSep=(this.r+oc.r)*1.05; // hard minimum separation
      if(d<minSep&&d>0.5){
        const push=(minSep-d)/minSep;
        const strength = d < minSep*0.5 ? 1.8 : 0.75; // stronger when very close
        nx+=(this.x-oc.x)/d*push*strength;
        ny+=(this.y-oc.y)/d*push*strength;
      }
    });
    if(inJar(nx,ny)){this.x=nx;this.y=ny;}
    else{const ang=atan2(ny-JY,nx-JX);this.vx=cos(ang+PI)*0.13+random(-0.04,0.04);this.vy=sin(ang+PI)*0.13+random(-0.03,0.03);}
    this.vx=constrain(this.vx*0.97,-0.55,0.55);
    this.vy=constrain(this.vy*0.97,-0.45,0.45);

    // ── Soft jelly physics ──────────────────────────────────────
    // spring: jelly returns to 0
    this.jellyV += (0 - this.jelly) * 0.08;
    this.jellyV *= 0.60;
    this.jelly  += this.jellyV;
    // stop micro-trembling
    if(abs(this.jelly) < 0.002) { this.jelly = 0; this.jellyV = 0; }

    // random spontaneous bounce
    this.jumpT--;
    if(this.jumpT <= 0){
      this.jumpT = floor(random(300,800));
      this.jellyV += random(0.04, 0.10);
      this.vy -= random(0.2, 0.5);
      this.vx += random(-0.2, 0.2);
    }
  }

  draw(){
    push(); translate(this.x,this.y);
    scale(this.scale);
    const breath=1+sin(GT*50*0.016+this.breathPh)*0.022;
    const selSc=this.active?1.10:1.0;
    const jellyScY = 1 + this.jelly * 0.35;
    const jellyScX = 1 - this.jelly * 0.18;
    scale(breath * selSc * jellyScX, breath * selSc * jellyScY);

    // Local halo only
    if(this.haloA>1){
      noStroke();
      const mR=this.r*1.40;
      for(let i=3;i>=0;i--){fill(this.hue%360,42,82,this.haloA*(4-i)*0.025);ellipse(0,0,mR*(0.55+i*0.14)*2,mR*(0.55+i*0.14)*2);}
      for(let i=0;i<8;i++){const ang=GT*0.65+i*TWO_PI/8;fill(this.hue%360,38,90,this.haloA*0.28);ellipse(cos(ang)*this.r*1.12,sin(ang)*this.r*1.12,3.0,3.0);}
    }

    const blink=!this.eyeOpen;
    const waving=(this.waveT<32)||this.active||(this.idleAction==='wave');
    const funny=this.idleAction==='funnyFace';
    const happy=this.happy;
    // 3D: when near side/back, show simplified silhouette
    if(this.genDef) this.dGenProcedural(blink,waving,funny,happy);
    else if(this.type==='bloby')     this.dBloby(blink,waving,funny,happy);
    else if(this.type==='spike')     this.dSpike(blink,funny,happy);
    else if(this.type==='cracko')    this.dCracko(blink,funny,happy);
    else if(this.type==='tentra')    this.dTentra(blink,funny,happy);
    else if(this.type==='watcher')   this.dWatcher(blink,funny,happy);
    else if(this.type==='ghosty')    this.dGhosty(blink,funny,happy);
    else if(this.type==='chameleon') this.dChameleon(blink,waving,funny,happy);
    else if(this.type==='tiny')      this.dTiny(blink,funny,happy);

    // ── Body highlight (simulates top-left light source) ──────
    if(this.type !== 'ghosty') {
      noStroke();
      // main highlight
      fill(0, 0, 100, 28);
      ellipse(-this.r*0.20, -this.r*0.28, this.r*0.55, this.r*0.38);
      // softer secondary
      fill(0, 0, 100, 10);
      ellipse(-this.r*0.10, -this.r*0.18, this.r*0.85, this.r*0.55);
    }

    if(this.bubAlpha>2&&this.bubble) this.dBubble(this.bubble,this.bubAlpha);
    pop();
  }

  drawReleasing(){
    if(!this.releasing){this.draw();return;}
    if(this.rAlpha<=0&&!this.soulPlanted){
      this.soulPlanted=true;
      const shapePts=CONSTELLATIONS[this.type]||[[0,0],[30,20],[-25,25]];
      // randomise constellation positions slightly
      const jitteredPts=shapePts.map((pt,i)=>i===0?[...pt]:[pt[0]+random(-8,8),pt[1]+random(-8,8)]);
      const idx = soulStars.length;
      const n = max(1, releaseTotal, idx+1);
      const cols = min(n, 4);
      const rows = Math.ceil(n / cols);
      const col = idx % cols, row = Math.floor(idx / cols);
      // horizontal spread grows with column count, but stays centered and
      // clear of the moon in the top-right corner
      const usedFrac = cols <= 1 ? 0 : min(0.50, 0.16*(cols-1));
      const leftFrac  = 0.5 - usedFrac*0.5;
      const rightFrac = 0.5 + usedFrac*0.5;
      const sx = (cols === 1)
        ? width*0.5 + random(-15,15)
        : map(col, 0, cols-1, width*leftFrac, width*rightFrac) + random(-20,20);
      const vCenter = 0.38; // vertical center of the empty sky above the caption
      const rowGapFrac = 0.24; // fixed gap between row centers — enough room for a constellation
      let topFrac = vCenter - rowGapFrac*(rows-1)*0.5;
      let botFrac = vCenter + rowGapFrac*(rows-1)*0.5;
      topFrac = max(topFrac, 0.12);
      botFrac = min(botFrac, 0.62);
      const sy = map(row, 0, max(rows-1,1), height*topFrac, height*botFrac) + random(-10,10);
      soulStars.push({
        x:sx, y:sy,
        r:this.r*0.22,
        tw:random(TWO_PI), spd:random(0.02,0.055),
        hue:this.hue, name:this.fear.name,
        pts:jitteredPts
      });
    }
    if(this.rAlpha<=0) return;
    push(); translate(this.x,this.y+this.ry); rotate(GT*0.25);
    const t=1-constrain(this.rAlpha/100,0,1);
    scale(lerp(1.0,0.35,t)); noStroke();
    if(t>0.55){
      fill(this.hue%360,40+t*28,92,this.rAlpha);
      const sr=this.r*(0.6+t*0.5);
      starPoly(0,0,sr*0.4,sr,5);
      for(let i=1;i<=3;i++){fill(this.hue%360,35,88,this.rAlpha*(1-i*0.26));starPoly(0,i*sr*0.48,sr*0.22,sr*(0.52-i*0.10),5);}
    } else {
      const b=false,w=true,h=1.0;
      if(this.genDef) this.dGenProcedural(b,w,false,h);
      else if(this.type==='bloby')     this.dBloby(b,w,false,h);
      else if(this.type==='spike')     this.dSpike(b,false,h);
      else if(this.type==='cracko')    this.dCracko(b,false,h);
      else if(this.type==='tentra')    this.dTentra(b,false,h);
      else if(this.type==='watcher')   this.dWatcher(b,false,h);
      else if(this.type==='ghosty')    this.dGhosty(b,false,h);
      else if(this.type==='chameleon') this.dChameleon(b,w,false,h);
      else if(this.type==='tiny')      this.dTiny(b,false,h);
    }
    pop();
  }

  dBubble(msg,a){
    push();
    const bw=min(textWidth(msg)+30,215), bh=34;
    // keep bubble inside jar — clamp Y
    const rawBy=-this.r*1.58-bh;
    const worldY=this.y+rawBy;
    const clampedWorldY=max(JY-JH*0.42,worldY);
    const by=clampedWorldY-this.y;
    noStroke();fill(0,0,0,a*0.12);rect(-bw/2+3,by+3,bw,bh,10);
    fill(265,12,97,a*0.93);stroke(265,18,70,a*0.24);strokeWeight(1);
    rect(-bw/2,by,bw,bh,10);
    noStroke();fill(265,12,97,a*0.93);triangle(-6,by+bh-1,6,by+bh-1,0,by+bh+10);
    fill(265,25,26,a*0.92);textAlign(CENTER,CENTER);textSize(11);
    textStyle(ITALIC);text(msg,0,by+bh*0.5);textStyle(NORMAL);
    pop();
  }

  // ── Helpers ───────────────────────────────────────────────────
  horn(x,y,w,h2,lean){push();translate(x,y);rotate(lean);fill((this.hue-32+360)%360,52,62);noStroke();beginShape();vertex(-w,0);vertex(w,0);vertex(0,-h2);endShape(CLOSE);fill((this.hue-18+360)%360,28,78,30);beginShape();vertex(-w*0.3,0);vertex(0,-h2);vertex(-w*0.6,-h2*0.4);endShape(CLOSE);pop();}
  crackLine(pts,r){beginShape();pts.forEach(p=>vertex(p[0]*r,p[1]*r));endShape();}

  eyeS(ex,ey,er,blink,hue,happy,funny){
    push();translate(ex,ey);
    fill(0,0,98);stroke(hue%360,16,36,24);strokeWeight(0.8);ellipse(0,0,er,er);
    if(funny){
      // spiral eye
      noFill();stroke(hue%360,60,40,90);strokeWeight(er*0.12);
      for(let i=0;i<3;i++){arc(0,0,er*(0.6-i*0.18),er*(0.6-i*0.18),i*PI*0.8,(i+0.8)*PI*0.8);}
    } else if(!blink){
      fill(hue%360,52,30,93);ellipse(0,er*0.06,er*0.62,er*0.62);
      if(happy){noFill();stroke(hue%360,28,26,88);strokeWeight(er*0.13);arc(0,er*0.06,er*0.54,er*0.54,PI+0.15,TWO_PI-0.15);}
      else{fill(0,0,6);ellipse(0,er*0.06,er*0.36,er*0.36);fill(0,0,98,84);ellipse(-er*0.13,-er*0.06,er*0.14,er*0.14);ellipse(er*0.09,er*0.11,er*0.08,er*0.08);}
    }else{noFill();stroke(hue%360,16,26,84);strokeWeight(er*0.14);line(-er*0.34,0,er*0.34,0);}
    pop();
  }

  trackEye(ex,ey,er,blink,hue,funny){
    push();translate(ex,ey);
    fill(0,0,98);stroke(hue%360,16,36,24);strokeWeight(0.8);ellipse(0,0,er,er);
    if(funny){
      noFill();stroke(hue%360,60,40,90);strokeWeight(er*0.12);
      arc(0,0,er*0.6,er*0.6,0,PI*1.6);
    } else if(!blink){
      const mx2=mouseX-this.x,my2=mouseY-this.y;
      const a2=atan2(my2-ey,mx2-ex);
      const d=min(er*0.15,dist(0,0,mx2-ex,my2-ey)*0.10);
      const px=cos(a2)*d,py=sin(a2)*d;
      fill(hue%360,58,30,93);ellipse(px,py+er*0.04,er*0.62,er*0.62);
      fill(0,0,6);ellipse(px,py+er*0.04,er*0.36,er*0.36);
      fill(0,0,98,84);ellipse(px-er*0.13,py-er*0.06,er*0.13,er*0.13);
    }else{noFill();stroke(hue%360,16,26,84);strokeWeight(er*0.14);line(-er*0.34,0,er*0.34,0);}
    pop();
  }

  miniEye(ex,ey,er,blink){
    const mx2=mouseX-this.x,my2=mouseY-this.y;
    push();translate(ex,ey);
    fill(0,0,97,84);noStroke();ellipse(0,0,er*2,er*2);
    if(!blink){const a2=atan2(my2-ey,mx2-ex),d=er*0.26;fill(this.hue%360,65,28,86);ellipse(cos(a2)*d,sin(a2)*d,er,er);fill(0,0,6,86);ellipse(cos(a2)*d,sin(a2)*d,er*0.6,er*0.6);fill(0,0,97,84);ellipse(cos(a2)*d-er*0.19,sin(a2)*d-er*0.17,er*0.28,er*0.28);}
    else{noFill();stroke(this.hue%360,20,26,78);strokeWeight(er*0.24);line(-er*0.58,0,er*0.58,0);}
    pop();
  }

  armR(tx,ty,ang,hasHand){
    push();translate(tx,ty);rotate(ang);
    fill(this.hue%360,50,88);noStroke();
    ellipse(0,0,this.r*0.28,this.r*0.20);
    if(hasHand)ellipse(0,this.r*0.22,this.r*0.22,this.r*0.17);
    pop();
  }

  mouth(r,happy,funny){
    noFill(); strokeWeight(r*0.053);
    if(funny){
      // tongue out
      stroke((this.hue-10+360)%360,48,40,75);
      arc(0,r*0.28,r*0.30,r*0.18,0.1,PI-0.1);
      fill(350,70,85); noStroke();
      ellipse(0,r*0.38,r*0.18,r*0.14);
    } else if(happy>0.5){
      stroke((this.hue-8+360)%360,48,40,75);
      arc(0,r*0.28,r*0.30,r*0.18,0.1,PI-0.1);
    } else {
      stroke((this.hue-8+360)%360,48,40,75);
      arc(0,r*0.28,r*0.22,r*0.12,PI+0.3,TWO_PI-0.3);
    }
  }

  // ── BLOBY ────────────────────────────────────────────────────
  dBloby(blink,waving,funny,happy){
    const r=this.r,h=this.hue%360;
    noStroke();fill(h,36,16,13);ellipse(0,r*0.88,r*1.55,r*0.29);
    fill(h,50,93);stroke(h,52,76,28);strokeWeight(1.2);ellipse(0,0,r*1.88,r*1.85);
    // blush cheeks
    noStroke();fill((h-20+360)%360,55,88,funny?45:26);
    ellipse(-r*0.42,r*0.08,r*0.38,r*0.22);ellipse(r*0.42,r*0.08,r*0.38,r*0.22);
    fill((h-6+360)%360,25,98,48);ellipse(0,r*0.14,r*0.94,r*0.87);
    fill(h,58,74,26);ellipse(r*0.52,r*0.18,r*0.13,r*0.11);ellipse(-r*0.47,r*0.36,r*0.09,r*0.08);
    fill((h-32+360)%360,60,65);noStroke();
    this.horn(-r*0.32,-r*0.80,r*0.10,r*0.22,-0.22);
    this.horn(r*0.32,-r*0.80,r*0.10,r*0.22,0.22);
    if(waving){
      push();translate(r*0.85,r*0.06);rotate(sin(GT*8)*0.55-0.88);fill(h,50,88);noStroke();ellipse(0,-r*0.12,r*0.26,r*0.19);ellipse(0,-r*0.29,r*0.21,r*0.17);pop();
      this.armR(-r*0.85,r*0.10,0.10,true);
    }else{this.armR(-r*0.85,r*0.10,0.10,true);this.armR(r*0.85,r*0.10,-0.10,true);}
    noFill();strokeWeight(r*0.062);stroke((h-18+360)%360,52,40,86);
    if(funny){line(-r*0.35,-r*0.30,r*0.35,-r*0.15);}
    else if(happy>0.5){arc(-r*0.27,-r*0.24,r*0.28,r*0.15,PI,TWO_PI);arc(r*0.27,-r*0.24,r*0.28,r*0.15,PI,TWO_PI);}
    else{arc(-r*0.27,-r*0.24,r*0.28,r*0.15,PI+0.3,TWO_PI-0.3);arc(r*0.27,-r*0.24,r*0.28,r*0.15,PI+0.3,TWO_PI-0.3);}
    this.eyeS(-r*0.27,-r*0.04,r*0.27,blink,h,happy>0.6,funny);
    this.eyeS(r*0.27,-r*0.04,r*0.27,blink,h,happy>0.6,funny);
    this.mouth(r,happy,funny);
    fill(0,0,97);noStroke();triangle(-r*0.04,r*0.29,r*0.04,r*0.29,0,r*0.37);
    if(this.holdBear){push();translate(r*0.42,r*0.38);rotate(0.30);fill(22,48,64);noStroke();ellipse(0,0,r*0.30,r*0.34);ellipse(-r*0.10,-r*0.15,r*0.14,r*0.14);ellipse(r*0.10,-r*0.15,r*0.14,r*0.14);fill(22,44,52);ellipse(0,r*0.04,r*0.17,r*0.14);fill(0,0,10);ellipse(-r*0.04,-r*0.04,r*0.07,r*0.05);pop();}
  }

  // ── SPIKE ─────────────────────────────────────────────────────
  dSpike(blink,funny,happy){
    const r=this.r,h=this.hue%360;
    const exp=this.active?1.15:happy<0.3?1.07:0.88;
    for(let i=0;i<22;i++){const ang=(i/22)*TWO_PI;const len=r*(0.25+sin(i*2.2+GT*1.4)*0.055)*exp;push();rotate(ang);translate(0,r*0.80);fill(h,76,88);noStroke();triangle(-r*0.060,0,r*0.060,0,0,-len);fill(h,62,96,42);ellipse(0,-len+r*0.025,r*0.058,r*0.058);pop();}
    fill(h,82,97);stroke(h,78,80,32);strokeWeight(1.2);ellipse(0,0,r*1.72,r*1.72);
    noStroke();fill((h-4+360)%360,52,99,42);ellipse(0,r*0.12,r*0.87,r*0.78);
    fill((h-28+360)%360,52,70);noStroke();
    this.horn(-r*0.22,-r*0.80,r*0.09,r*0.23,-0.15);
    this.horn(r*0.22,-r*0.80,r*0.09,r*0.23,0.15);
    if(happy>0.5){this.armR(-r*0.82,r*0.08,-0.30,true);this.armR(r*0.82,r*0.08,0.30,true);}
    else{noStroke();fill(h,80,90);ellipse(-r*0.25,r*0.25,r*0.52,r*0.21);ellipse(r*0.15,r*0.22,r*0.52,r*0.21);fill(h,78,88);ellipse(-r*0.10,r*0.19,r*0.20,r*0.17);ellipse(r*0.35,r*0.27,r*0.20,r*0.17);}
    noFill();stroke((h-18+360)%360,48,36,86);strokeWeight(r*0.068);
    if(funny){arc(-r*0.27,-r*0.22,r*0.28,r*0.15,PI,TWO_PI);arc(r*0.27,-r*0.22,r*0.28,r*0.15,PI,TWO_PI);}
    else if(happy>0.5){arc(-r*0.27,-r*0.22,r*0.28,r*0.15,PI,TWO_PI);arc(r*0.27,-r*0.22,r*0.28,r*0.15,PI,TWO_PI);}
    else{line(-r*0.37,-r*0.23,-r*0.15,-r*0.10);line(r*0.37,-r*0.23,r*0.15,-r*0.10);}
    this.eyeS(-r*0.24,-r*0.04,r*0.26,blink,h,happy>0.5,funny);
    this.eyeS(r*0.24,-r*0.04,r*0.26,blink,h,happy>0.5,funny);
    this.mouth(r,happy,funny);
  }

  // ── CRACKO ────────────────────────────────────────────────────
  dCracko(blink,funny,happy){
    const r=this.r,h=this.hue%360;
    const shk=funny?sin(GT*80)*3.5:happy<0.5?sin(GT*50)*1.6+sin(GT*32)*0.7:sin(GT*28)*0.4;
    push();translate(shk,0);
    noStroke();fill(h,36,17,12);ellipse(0,r*0.86,r*1.55,r*0.28);
    fill(h,76,82);stroke(h,68,66,32);strokeWeight(1.2);ellipse(0,0,r*1.80,r*1.87);
    noStroke();fill((h+6+360)%360,35,91,46);ellipse(r*0.03,r*0.11,r*0.85,r*0.77);
    const ca=map(happy,0,1,75,18);
    stroke((h-14+360)%360,22,26,ca);strokeWeight(r*0.038);noFill();this.crackLine([[-0.08,-0.54],[-0.04,-0.20],[0.11,0.04],[0.07,0.33]],r);
    stroke((h-13+360)%360,20,26,ca*0.7);strokeWeight(r*0.026);this.crackLine([[0.34,-0.27],[0.17,-0.05],[0.27,0.17]],r);
    stroke((h-11+360)%360,16,26,ca*0.5);strokeWeight(r*0.020);line(-r*0.41,r*0.07,-r*0.22,r*0.21);
    noStroke();fill(h,72,80);
    this.armR(-r*0.72,r*0.05,-0.20,true);
    if(happy<0.5){push();translate(r*0.05,r*0.12);fill(h,72,80);noStroke();ellipse(0,0,r*0.29,r*0.23);pop();}
    else this.armR(r*0.72,r*0.05,0.20,true);
    fill((h-23+360)%360,35,50);noStroke();
    this.horn(-r*0.28,-r*0.82,r*0.10,r*0.27,-0.20);
    this.horn(r*0.28,-r*0.82,r*0.10,r*0.27,0.20);
    noFill();stroke((h-16+360)%360,33,33,85);strokeWeight(r*0.063);
    arc(-r*0.26,-r*0.18,r*0.29,r*0.15,PI+0.3,TWO_PI-0.3);arc(r*0.26,-r*0.18,r*0.29,r*0.15,PI+0.3,TWO_PI-0.3);
    this.eyeS(-r*0.26,-r*0.03,r*0.27,blink,h,happy>0.5,funny);
    this.eyeS(r*0.26,-r*0.03,r*0.27,blink,h,happy>0.5,funny);
    this.mouth(r,happy,funny);
    pop();
  }

  // ── TENTRA ────────────────────────────────────────────────────
  dTentra(blink,funny,happy){
    const r=this.r,h=this.hue%360;
    for(let i=0;i<6;i++){const ba=(i/6)*TWO_PI+0.4;const ph=this.tentPh[i];const spd=happy>0.5||funny?3.5:1.8;const wag=sin(GT*spd+ph)*0.44;push();rotate(ba);translate(0,r*0.52);noFill();stroke(h,60,80,86);strokeWeight(r*0.125);beginShape();vertex(0,0);bezierVertex(cos(wag)*r*0.22,sin(wag)*r*0.30,cos(-wag+0.5)*r*0.27,r*0.56+sin(wag)*r*0.17,cos(wag*0.6)*r*0.14,r*0.78);endShape();stroke(h,52,88,50);strokeWeight(r*0.048);arc(cos(wag*0.6)*r*0.14,r*0.78,r*0.11,r*0.11,-PI*0.5,PI*0.9);pop();}
    fill(h,66,82);stroke(h,58,66,32);strokeWeight(1.2);ellipse(0,0,r*1.70,r*1.70);
    noStroke();fill((h-10+360)%360,25,93,50);ellipse(0,r*0.10,r*0.83,r*0.76);
    fill(h,70,70,30);for(let i=0;i<10;i++){const a2=(i/10)*TWO_PI;ellipse(cos(a2)*r*0.46,sin(a2)*r*0.46,r*0.09,r*0.09);}
    noStroke();fill(h,62,78);this.armR(-r*0.65,r*0.12,-0.50,true);this.armR(r*0.65,r*0.12,0.50,true);
    noFill();stroke((h-16+360)%360,48,33,85);strokeWeight(r*0.063);
    arc(-r*0.25,-r*0.18,r*0.28,r*0.14,PI+0.35,TWO_PI-0.35);arc(r*0.25,-r*0.18,r*0.28,r*0.14,PI+0.35,TWO_PI-0.35);
    this.eyeS(-r*0.25,-r*0.04,r*0.27,blink,h,happy>0.5,funny);
    this.eyeS(r*0.25,-r*0.04,r*0.27,blink,h,happy>0.5,funny);
    this.mouth(r,happy,funny);
  }

  // ── WATCHER ───────────────────────────────────────────────────
  dWatcher(blink,funny,happy){
    const r=this.r,h=this.hue%360;
    fill((h+4)%360,60,78,40);noStroke();for(let i=0;i<18;i++){const a2=(i/18)*TWO_PI;ellipse(cos(a2)*r*0.64,sin(a2)*r*0.64,r*0.11,r*0.09);}
    fill(h,70,86);stroke(h,62,70,30);strokeWeight(1.2);ellipse(0,0,r*1.78,r*1.82);
    noStroke();fill((h-4+360)%360,35,94,43);ellipse(0,r*0.10,r*0.88,r*0.79);
    this.eyeOff.slice(0,5).forEach((ep,idx)=>{const ex=cos(ep.ang)*r*ep.d,ey=sin(ep.ang)*r*ep.d;this.miniEye(ex,ey,r*0.128,blink&&idx%3===0);});
    this.trackEye(-r*0.24,-r*0.05,r*0.28,blink,h,funny);
    this.trackEye(r*0.24,-r*0.05,r*0.28,blink,h,funny);
    noFill();stroke(h,58,70,36);strokeWeight(r*0.062);arc(0,-r*0.08,r*1.72,r*1.72,PI*1.13,TWO_PI*0.93);
    fill(h,62,82);noStroke();
    if(happy>0.5){this.armR(-r*0.82,r*0.10,-0.40,true);this.armR(r*0.82,r*0.10,0.40,true);}
    else{ellipse(-r*0.22,r*0.34,r*0.29,r*0.21);ellipse(r*0.22,r*0.34,r*0.29,r*0.21);noFill();stroke(h,48,70,36);strokeWeight(r*0.028);arc(-r*0.22,r*0.34,r*0.19,r*0.09,0.1,PI-0.1);arc(r*0.22,r*0.34,r*0.19,r*0.09,0.1,PI-0.1);}
    this.mouth(r,happy,funny);
  }

  // ── GHOSTY ────────────────────────────────────────────────────
  dGhosty(blink,funny,happy){
    const r=this.r,h=this.hue%360;
    const pulse=66+sin(GT*1.2+this.phase)*16;
    noStroke();for(let i=3;i>=0;i--){fill(h,13,93,4+i*2.4);ellipse(0,-r*0.10,r*(1.8+i*0.17),r*(2.0+i*0.17));}
    fill(h,10,95,pulse);beginShape();vertex(0,-r*0.90);bezierVertex(r*0.05,-r*0.97,r*0.59,-r*0.67,r*0.57,r*0.02);bezierVertex(r*0.55,r*0.27,r*0.57,r*0.41,r*0.54,r*0.45);vertex(-r*0.54,r*0.45);bezierVertex(-r*0.57,r*0.41,-r*0.55,r*0.27,-r*0.57,r*0.02);bezierVertex(-r*0.59,-r*0.67,-r*0.05,-r*0.97,0,-r*0.90);endShape(CLOSE);
    for(let i=0;i<=5;i++){const wx=map(i,0,5,-r*0.54,r*0.54);const wy=r*0.45+(i%2===0?r*0.19:r*0.07)+sin(GT*1.8+i*1.4)*r*0.065;fill(h,10,95,pulse);ellipse(wx,wy+r*0.04,r*0.21,r*0.19);}
    fill(h,4,100,pulse*0.28);beginShape();vertex(-r*0.13,-r*0.79);bezierVertex(-r*0.19,-r*0.47,-r*0.35,-r*0.21,-r*0.33,r*0.07);vertex(-r*0.21,r*0.07);bezierVertex(-r*0.23,-r*0.19,-r*0.09,-r*0.46,-r*0.05,-r*0.73);endShape(CLOSE);
    fill(h,8,96,pulse*0.84);noStroke();
    push();translate(-r*0.60,r*0.05);rotate(sin(GT*0.8+this.phase)*(funny?0.8:0.25));ellipse(0,0,r*0.19,r*0.14);ellipse(-r*0.12,r*0.08,r*0.15,r*0.11);pop();
    push();translate(r*0.60,r*0.05);rotate(-sin(GT*0.8+this.phase)*0.25);if(happy>0.5)rotate(-0.6);ellipse(0,0,r*0.19,r*0.14);ellipse(r*0.12,r*0.08,r*0.15,r*0.11);pop();
    noFill();stroke((h+24)%360,44,42,82);strokeWeight(r*0.060);
    arc(-r*0.21,-r*0.19,r*0.24,r*0.13,PI+0.35,TWO_PI-0.35);arc(r*0.21,-r*0.19,r*0.24,r*0.13,PI+0.35,TWO_PI-0.35);
    this.eyeS(-r*0.21,-r*0.05,r*0.24,blink,(h+24)%360,happy>0.5,funny);
    this.eyeS(r*0.21,-r*0.05,r*0.24,blink,(h+24)%360,happy>0.5,funny);
    this.mouth(r,happy,funny);
    noFill();stroke(h,10,88,36);strokeWeight(r*0.068);arc(0,-r*0.92,r*0.20,r*0.26,-PI*0.9,PI*0.22);
  }

  // ── CHAMELEON ─────────────────────────────────────────────────
  dChameleon(blink,waving,funny,happy){
    const r=this.r,ch=this.chamH%360,s=70,b=78;
    noFill();for(let i=0;i<3;i++){stroke((ch+i*32)%360,72,85,7);strokeWeight(1.8);ellipse(0,0,r*(1.82+i*0.13),r*(1.80+i*0.13));}
    fill(ch,s,b);stroke(ch,s,b-16,34);strokeWeight(1.2);ellipse(0,0,r*1.78,r*1.75);
    randomSeed(99);noStroke();for(let i=0;i<20;i++){const a2=(i/20)*TWO_PI,dr=0.30+random(0.0,0.26);fill((ch+i*9)%360,s+4,b-3,30);ellipse(cos(a2)*dr*r,sin(a2)*dr*r,r*0.10,r*0.09);}randomSeed();
    fill((ch+16)%360,s-20,b+9,44);ellipse(0,r*0.12,r*0.86,r*0.78);
    fill((ch+20)%360,s,b-10);noStroke();
    push();translate(-r*0.80,r*0.08);if(happy>0.5)rotate(-0.4);ellipse(0,0,r*0.28,r*0.19);ellipse(0,r*0.18,r*0.22,r*0.16);pop();
    push();translate(r*0.80,r*0.08);if(waving)rotate(sin(GT*8)*0.55-0.9);else if(happy>0.5)rotate(0.4);ellipse(0,0,r*0.28,r*0.19);ellipse(0,r*0.18,r*0.22,r*0.16);pop();
    fill((ch+33)%360,s+5,b-20);noStroke();
    this.horn(-r*0.26,-r*0.80,r*0.09,r*0.21,-0.18);this.horn(r*0.26,-r*0.80,r*0.09,r*0.21,0.18);
    this.eyeS(-r*0.26,-r*0.05,r*0.27,blink,(ch+40)%360,happy>0.5,funny);
    this.eyeS(r*0.27,-r*0.05,r*0.27,blink,(ch+40)%360,happy>0.5,funny);
    this.mouth(r,happy,funny);
  }

  // ── TINY ──────────────────────────────────────────────────────
  dTiny(blink,funny,happy){
    const r=this.r*0.57,h=this.hue%360;
    const shk=funny?sin(GT*60)*4:happy>0.5?sin(GT*18)*0.8:sin(GT*35)*2.7+sin(GT*57)*1.0;
    push();translate(shk,0);
    noStroke();fill(h,36,18,12);ellipse(0,r*0.84,r*1.38,r*0.25);
    fill(h,50,78);beginShape();vertex(-r*0.70,-r*0.47);bezierVertex(-r*0.74,r*0.17,-r*0.66,r*0.66,-r*0.47,r*0.78);vertex(r*0.47,r*0.78);bezierVertex(r*0.66,r*0.66,r*0.74,r*0.17,r*0.70,-r*0.47);endShape(CLOSE);
    fill(h,46,86);stroke(h,46,70,30);strokeWeight(1);ellipse(0,0,r*1.37,r*1.40);
    noStroke();fill(h,25,95,48);ellipse(0,r*0.10,r*0.70,r*0.64);
    fill(h,48,73,78);arc(0,-r*0.51,r*1.30,r*0.85,PI+0.22,TWO_PI-0.22,OPEN);
    fill(h,50,80);noStroke();
    if(happy>0.5||funny){push();translate(-r*0.72,0);rotate(funny?-1.4:-1.0);ellipse(0,0,r*0.22,r*0.16);ellipse(0,r*0.16,r*0.18,r*0.14);pop();push();translate(r*0.72,0);rotate(funny?1.4:1.0);ellipse(0,0,r*0.22,r*0.16);ellipse(0,r*0.16,r*0.18,r*0.14);pop();}
    else{ellipse(-r*0.18,r*0.29,r*0.22,r*0.14);ellipse(r*0.18,r*0.29,r*0.22,r*0.14);}
    fill(h,52,66);noStroke();this.horn(-r*0.18,-r*0.64,r*0.07,r*0.13,-0.12);this.horn(r*0.18,-r*0.64,r*0.07,r*0.13,0.12);
    noFill();stroke(h,52,33,85);strokeWeight(r*0.088);arc(-r*0.19,-r*0.14,r*0.23,r*0.13,PI+0.3,TWO_PI-0.3);arc(r*0.19,-r*0.14,r*0.23,r*0.13,PI+0.3,TWO_PI-0.3);
    this.eyeS(-r*0.19,r*0.02,r*0.21,blink,h,happy>0.5,funny);this.eyeS(r*0.19,r*0.02,r*0.21,blink,h,happy>0.5,funny);
    this.mouth(r,happy,funny);
    pop();
  }

  // ── GENERIC PROCEDURAL ────────────────────────────────────────
  dGenProcedural(blink,waving,funny,happy){
    const d=this.genDef; if(!d) return;
    const r=this.r*d.bodyScale, h=d.hue%360, s=d.sat, b=d.bri;

    noStroke(); fill(h,36,16,12);
    ellipse(0,r*0.88,r*1.5,r*0.26);

    // Body shape
    fill(h,s,b); stroke(h,s,b-18,32); strokeWeight(1.2);
    if(d.bodyShape===0) ellipse(0,0,r*1.75,r*1.75);
    else if(d.bodyShape===1) ellipse(0,0,r*1.5,r*2.0);
    else if(d.bodyShape===2){beginShape();for(let i=0;i<12;i++){const a=(i/12)*TWO_PI;const rr=r*(0.82+sin(i*2.3+d.hue)*0.18);vertex(cos(a)*rr,sin(a)*rr);}endShape(CLOSE);}
    else if(d.bodyShape===3){rect(-r*0.82,-r*0.82,r*1.64,r*1.64,r*0.4);}
    else{ellipse(0,-r*0.1,r*1.5,r*1.0);ellipse(0,r*0.55,r*1.0,r*0.9);}

    // Texture
    noStroke();
    if(d.texture===1){for(let i=0;i<12;i++){const a=(i/12)*TWO_PI,dr=random(0.2,0.6)*r;fill(h,s+5,b-5,28);ellipse(cos(a)*dr,sin(a)*dr,r*0.10,r*0.09);}}
    else if(d.texture===2){fill(h,s-10,b+8,30);for(let i=0;i<20;i++){const a=(i/20)*TWO_PI,dr=r*(0.4+random(0.2));ellipse(cos(a)*dr,sin(a)*dr,r*0.08,r*0.07);}}
    else if(d.texture===3){for(let i=0;i<8;i++){const a=(i/8)*TWO_PI,len=r*0.22;push();rotate(a);translate(0,r*0.72);fill(h,s,b-10);noStroke();triangle(-r*0.05,0,r*0.05,0,0,-len);pop();}}

    // Tentacles
    if(d.hasTentacles){for(let i=0;i<d.tentCount;i++){const ba=(i/d.tentCount)*TWO_PI;const wag=sin(GT*1.8+this.tentPh[i])*0.4;push();rotate(ba);translate(0,r*0.5);noFill();stroke(h,s,b-15,80);strokeWeight(r*0.10);beginShape();vertex(0,0);bezierVertex(cos(wag)*r*0.2,sin(wag)*r*0.25,0,r*0.5,cos(wag*0.5)*r*0.12,r*0.7);endShape();pop();}}

    // Horns
    if(d.hasHorns){for(let i=0;i<min(d.hornCount,3);i++){const ox=(i-floor(d.hornCount/2))*r*0.3;this.horn(ox,-r*0.75,r*0.09,r*0.22+(i%2)*r*0.1,ox*0.05);}}

    // Ears
    if(d.hasEars){noStroke();fill(h,s-10,b);ellipse(-r*0.72,-r*0.5,r*0.28,r*0.38);ellipse(r*0.72,-r*0.5,r*0.28,r*0.38);}

    // Antenna
    if(d.hasAntenna){stroke(h,s,b-20,80);strokeWeight(r*0.06);noFill();line(0,-r*0.85,r*0.15,-r*1.2);fill(h,s+10,b-10);noStroke();ellipse(r*0.15,-r*1.2,r*0.12,r*0.12);}

    // Wings
    if(d.hasWings){noFill();stroke(h,s-20,b,30);strokeWeight(1);beginShape();vertex(-r*0.3,-r*0.1);bezierVertex(-r*1.1,-r*0.8,-r*1.2,r*0.3,-r*0.5,r*0.2);endShape();beginShape();vertex(r*0.3,-r*0.1);bezierVertex(r*1.1,-r*0.8,r*1.2,r*0.3,r*0.5,r*0.2);endShape();}

    // Tail
    if(d.hasTail){stroke(h,s,b-15,70);strokeWeight(r*0.10);noFill();beginShape();vertex(0,r*0.82);bezierVertex(r*0.4,r*1.1,r*0.5,r*0.8,r*0.3,r*0.6);endShape();}

    // Arms
    if(d.armStyle!==2){
      if(waving){push();translate(r*0.78,r*0.08);rotate(sin(GT*8)*0.55-0.9);fill(h,s,b);noStroke();ellipse(0,0,r*0.26,r*0.19);ellipse(0,r*0.19,r*0.21,r*0.16);pop();this.armR(-r*0.78,r*0.08,0.12,true);}
      else{this.armR(-r*0.78,r*0.08,happy>0.5?-0.38:0.12,true);this.armR(r*0.78,r*0.08,happy>0.5?0.38:-0.12,true);}
    }

    // Eyes (variable count)
    if(d.eyeCount===1){this.eyeS(0,-r*0.05,r*0.38,blink,h,happy>0.5,funny);}
    else if(d.eyeCount===2){this.eyeS(-r*0.28,-r*0.05,r*0.28,blink,h,happy>0.5,funny);this.eyeS(r*0.28,-r*0.05,r*0.28,blink,h,happy>0.5,funny);}
    else if(d.eyeCount===3){this.eyeS(-r*0.32,-r*0.05,r*0.23,blink,h,happy>0.5,funny);this.eyeS(0,-r*0.10,r*0.22,blink,h,happy>0.5,funny);this.eyeS(r*0.32,-r*0.05,r*0.23,blink,h,happy>0.5,funny);}
    else{for(let i=0;i<4;i++){const a2=(i/4)*TWO_PI;this.eyeS(cos(a2)*r*0.35,sin(a2)*r*0.35,r*0.18,blink,h,happy>0.5,funny);}}

    this.mouth(r,happy,funny);
  }
}
