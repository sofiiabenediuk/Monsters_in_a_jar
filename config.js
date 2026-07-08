// ═══════════════════════════════════════════════════════════════
//  MONSTERS IN A JAR  ·  Emotional Installation  v6
//  paste into editor.p5js.org  ·  press Play
// ═══════════════════════════════════════════════════════════════

let scene = 'ONBOARD';  // ONBOARD → INTRO → LIVING → RELEASE → FEELING → NIGHT
// ── localStorage key for persistent counts ───────────────────
const LS_KEY      = 'monsters_in_a_jar_counts';
const LS_OPENS    = 'monsters_in_a_jar_opens';
let creatures = [];
let activeC = null;
let releasingCreature = null;
let lastChosenCreature = null;
let cardAlpha = 0;
let cardVisible = false;
let GT = 0;

// Jar
let JX, JY, JW, JH;
// Card
let CX, CY, CW, CH;

let dust = [];
let ripples = [];
let feelBubbles = [];  // flying bubbles from "I feel this too"

// Intro
let introTimer = 0;
let introSpawnIdx = 0;

// Lid
let lidAngle = 0;
let lidX = 0, lidY = 0, lidVelX = 0, lidVelY = 0;
let lidGone = false;
let candleDialog  = false;  // legacy - now using scene
let candleScene   = 0;      // 0=idle, 1=ready screen, 2=blowing out, 3=dialog
let candleBlowT   = 0;      // blow-out animation progress 0..1
let candleTaps    = 0;      // 0-2 taps building up before popup opens on 3rd
let lidHover = false;
let releaseTimer = 0;

// Onboarding — learn more transition + stored click layout
let lmTransActive = false;
let lmTransT = 0;
let learnMoreX = 0, learnMoreY = 0;

// Release — how many creatures are being released this round,
// used to lay out their constellations so they don't look lopsided
let releaseTotal = 0;

// Night
let nightAlpha = 0;
let bgStars = [];
let soulStars = [];
let finalStep = 0, finalTimer = 0;
let downloadBtn = null;

// Onboarding
let onboardSlide = 0;
let onboardAlpha = 0;
let infoOpen = false;

// Feeling scale
let feelingStep   = 0;   // 0=hidden 1=question 2=answered
let feelingChosen = -1;  // 0..4
let feelingTimer  = 0;

// Jar open counter
let jarOpenCount  = 0;

// Thank message
let thankMsg = '', thankTimer = 0;

// Incoming
let incomingQueue = [];  // queue of incoming creatures

// DOM
let fearInput, placeFearBtn;

// ── Fear catalogue ──────────────────────────────────────────────
const FEARS = [
  { id:'bloby',    name:'Bloby',    emotion:'Loneliness',
    count:247, hue:330,
    msg:'You are not the only one sitting quietly. Every soul here has felt this.',
    phrases:["See? I'm not so scary. Let's be friends.","Would you like to be my friend?","You are not alone here."] },
  { id:'spike',    name:'Spike',    emotion:'Rejection',
    count:312, hue:45,
    msg:'Being turned away does not make you unworthy. You belong somewhere.',
    phrases:["We all put up walls sometimes.","Thank you for visiting me.","You are not alone here."] },
  { id:'cracko',   name:'Cracko',   emotion:'Fear of Failure',
    count:489, hue:5,
    msg:'Every crack is proof you tried. Imperfection is not the end.',
    phrases:["Every crack is proof I tried.","Breaking is not the same as broken.","You are not alone here."] },
  { id:'tentra',   name:'Tentra',   emotion:'Fear of the Future',
    count:576, hue:270,
    msg:'Reaching in all directions is okay. The future holds possibilities too.',
    phrases:["The unknown can hold good things.","I reach because I hope.","You are not alone here."] },
  { id:'watcher',  name:'Watcher',  emotion:'Fear of Judgment',
    count:418, hue:215,
    msg:'Most eyes are too busy watching themselves. You are seen more kindly than you think.',
    phrases:["Most people are thinking about themselves.","I notice kindness first.","You are not alone here."] },
  { id:'ghosty',   name:'Ghosty',   emotion:'Loss',
    count:203, hue:248,
    msg:'Grief is love with nowhere to go — for now. What you carry was real.',
    phrases:["Missing someone means they mattered.","I carry them with me always.","You are not alone here."] },
  { id:'chameleon',name:'Chameleon',emotion:'Fear of Change',
    count:334, hue:130,
    msg:'Every version of you was necessary. Change is not erasure — it is growth.',
    phrases:["Every color is still me.","I'm still me, in every color.","You are not alone here."] },
  { id:'tiny',     name:'Tiny',     emotion:'Self-Doubt',
    count:621, hue:200,
    msg:'The smallest voice still deserves to speak. You are bigger than your doubt.',
    phrases:["You were brave enough to click me.","I'm bigger than I look.","You are not alone here."] },
];

// Constellation shapes (relative offsets from center star)
const CONSTELLATIONS = {
  bloby:     [[0,0],[40,20],[-35,25],[15,-40],[-20,40],[30,-25]],
  spike:     [[0,0],[50,0],[-50,0],[0,-55],[35,40],[-35,40]],
  cracko:    [[0,0],[20,-40],[-15,-25],[35,10],[-30,20],[10,45]],
  tentra:    [[0,0],[45,15],[-45,15],[25,-40],[-25,-40],[0,50],[40,-20],[-40,-20]],
  watcher:   [[0,0],[40,0],[-40,0],[20,30],[-20,30],[0,-45]],
  ghosty:    [[0,0],[10,-45],[5,45],[-8,-20],[12,20],[-5,-70]],
  chameleon: [[0,0],[30,20],[50,-10],[40,-40],[15,-55],[-10,-45]],
  tiny:      [[0,0],[22,15],[-18,18]],
};

// ═════════════════════════════════════════════════════════════
