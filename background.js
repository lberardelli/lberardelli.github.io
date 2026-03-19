const canvas = document.getElementById('bg');
const ctx = canvas.getContext('2d');

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

const ACCENT = '126, 184, 164';
const easeInExpo = t => t === 0 ? 0 : Math.pow(2, 10 * t - 10);
function rand(a, b) { return a + Math.random() * (b - a); }

function ln(x1,y1,x2,y2) {
  return [[x1,y1],[x1+(x2-x1)/3,y1+(y2-y1)/3],[x1+2*(x2-x1)/3,y1+2*(y2-y1)/3],[x2,y2]];
}

// ---------- Arcball ----------


// ---------- Letter data ----------

const WORD_STROKES = [
  [0, ln(-0.45,-1.0,-0.45, 1.0)],
  [0, [[-0.45,-1.0],[0.50,-1.0],[0.50,0.0],[-0.45,0.0]]],
  [1, [[-0.50,0.0],[-0.50,-1.2],[0.50,-1.2],[0.50,0.0]]],
  [1, [[0.50,0.0],[0.50,1.2],[-0.50,1.2],[-0.50,0.0]]],
  [2, [[-0.45,-1.0],[-0.45,1.0],[-0.45,1.0],[0.50,1.0]]],
  [3, [[-0.45,-1.0],[-0.45,1.0],[-0.45,1.0],[0.50,1.0]]],
  [4, [[-0.50,-1.0],[-0.50,1.3],[0.50,1.3],[0.50,-1.0]]],
  [5, ln(-0.52,-1.0, 0.52, 1.0)],
  [5, ln( 0.52,-1.0,-0.52, 1.0)],
];

const GLYPHS54 = {
  'P': [
    ln(-0.50,-1.0,-0.50, 1.0), ln(-0.44,-1.0,-0.44, 0.2), ln(-0.56,-0.8,-0.56, 0.8),
    [[-0.50,-1.0],[0.50,-1.0],[0.50, 0.0],[-0.50, 0.0]],
    [[-0.50,-0.9],[0.35,-0.9],[0.35,-0.1],[-0.50,-0.1]],
    [[-0.50,-0.8],[0.20,-0.8],[0.20,-0.2],[-0.50,-0.2]],
    ln(-0.50,-1.0, 0.30,-1.0), ln(-0.50,0.0, 0.30,0.0), ln(-0.65,1.0,-0.35,1.0),
  ],
  'O': [
    [[-0.50,0.0],[-0.50,-1.2],[0.50,-1.2],[0.50,0.0]],
    [[0.50,0.0],[0.50,1.2],[-0.50,1.2],[-0.50,0.0]],
    [[-0.40,0.0],[-0.40,-1.0],[0.40,-1.0],[0.40,0.0]],
    [[0.40,0.0],[0.40,1.0],[-0.40,1.0],[-0.40,0.0]],
    [[-0.50,0.0],[-0.50,-1.3],[0.50,-1.3],[0.50,0.0]],
    [[0.50,0.0],[0.50,1.3],[-0.50,1.3],[-0.50,0.0]],
    ln(-0.30,-1.05,0.30,-1.05), ln(-0.30,1.05,0.30,1.05),
    [[0.0,0.0],[0.70,0.0],[0.70,-0.5],[0.0,-0.7]],
  ],
  'L': [
    ln(-0.50,-1.0,-0.50,1.0), ln(-0.44,-1.0,-0.44,0.9), ln(-0.56,-0.8,-0.56,1.0),
    ln(-0.50,1.0,0.50,1.0),   ln(-0.40,0.9,0.50,0.9),   ln(-0.40,1.1,0.40,1.1),
    ln(-0.65,-1.0,-0.35,-1.0), ln(-0.65,-0.8,-0.35,-0.8),
    [[-0.50,-0.5],[-0.3,-0.4],[-0.1,-0.5],[0.1,-0.4]],
  ],
  'U': [
    ln(-0.50,-1.0,-0.50,0.5), ln(-0.44,-1.0,-0.44,0.4), ln(-0.56,-0.8,-0.56,0.5),
    ln(0.50,-1.0,0.50,0.5),   ln(0.44,-1.0,0.44,0.4),   ln(0.56,-0.8,0.56,0.5),
    [[-0.50,0.5],[-0.50,1.3],[0.50,1.3],[0.50,0.5]],
    [[-0.44,0.5],[-0.44,1.1],[0.44,1.1],[0.44,0.5]],
    [[-0.56,0.5],[-0.56,1.4],[0.56,1.4],[0.56,0.5]],
  ],
  'X': [
    ln(-0.55,-1.0,0.55,1.0), ln(-0.48,-1.0,0.48,0.9), ln(-0.62,-0.9,0.62,1.0),
    ln(0.55,-1.0,-0.55,1.0), ln(0.48,-1.0,-0.48,0.9), ln(0.62,-0.9,-0.62,1.0),
    ln(-0.55,-1.0,-0.30,-1.0), ln(0.30,-1.0,0.55,-1.0), ln(-0.30,1.0,0.30,1.0),
  ],
};

function buildTargets() {
  const scale = Math.min(canvas.width / 9, canvas.height * 0.38);
  const cy = canvas.height * 0.5;
  const step = canvas.width / 6;
  return WORD_STROKES.map(([li, seg]) => {
    const cx = step * li + step * 0.5;
    return seg.map(([nx, ny]) => ({ x: cx + nx * scale, y: cy + ny * scale }));
  });
}

function buildStaticSplines() {
  const scale = Math.min(canvas.width / 9, canvas.height * 0.38);
  const cy = canvas.height * 0.5;
  const step = canvas.width / 6;
  const result = [];
  for (let i = 0; i < 6; i++) {
    const cx = step * i + step * 0.5;
    GLYPHS54['POLLUX'[i]].forEach(seg => {
      const s = new Spline();
      s.pts = seg.map(([nx, ny]) => ({ x: cx + nx * scale, y: cy + ny * scale, vx:0, vy:0 }));
      result.push(s);
    });
  }
  return result;
}

// ---------- Spline ----------

class Spline {
  constructor() {
    this.pts = Array.from({length:4}, () => ({
      x: rand(0, canvas.width), y: rand(0, canvas.height),
      vx: rand(-1,1)*rand(0.4,1.3), vy: rand(-1,1)*rand(0.4,1.3),
    }));
    this.from   = null;
    this.target = null;
    this.opacity = rand(0.12, 0.30);
    this.width   = rand(1.2, 2.2);
  }

  drift() {
    this.pts.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width)  { p.vx *= -1; p.x = Math.max(0, Math.min(canvas.width,  p.x)); }
      if (p.y < 0 || p.y > canvas.height) { p.vy *= -1; p.y = Math.max(0, Math.min(canvas.height, p.y)); }
    });
  }

  saveFrom() { this.from = this.pts.map(p => ({...p})); }

  lerp(t) {
    const e = easeInExpo(Math.min(t, 1));
    for (let i = 0; i < 4; i++) {
      this.pts[i].x = this.from[i].x + (this.target[i].x - this.from[i].x) * e;
      this.pts[i].y = this.from[i].y + (this.target[i].y - this.from[i].y) * e;
    }
  }

  draw(alpha) {
    const [p0,p1,p2,p3] = this.pts;
    ctx.beginPath(); ctx.moveTo(p0.x,p0.y);
    ctx.lineTo(p1.x,p1.y); ctx.lineTo(p2.x,p2.y); ctx.lineTo(p3.x,p3.y);
    ctx.strokeStyle=`rgba(${ACCENT},${this.opacity*0.3*alpha})`; ctx.lineWidth=0.7;
    ctx.setLineDash([3,7]); ctx.stroke(); ctx.setLineDash([]);
    this.pts.forEach((p,i) => {
      ctx.beginPath(); ctx.arc(p.x,p.y,i===0||i===3?2.5:2,0,Math.PI*2);
      ctx.fillStyle=`rgba(${ACCENT},${this.opacity*0.85*alpha})`; ctx.fill();
    });
    ctx.beginPath(); ctx.moveTo(p0.x,p0.y);
    ctx.bezierCurveTo(p1.x,p1.y,p2.x,p2.y,p3.x,p3.y);
    ctx.strokeStyle=`rgba(${ACCENT},${this.opacity*alpha})`; ctx.lineWidth=this.width; ctx.stroke();
  }
}

// ---------- State machine ----------

let splines = Array.from({length:9}, () => new Spline());
let staticSplines = null;
let polluxTargets = null;

const STATE = { DRIFT:0, CONVERGE:1, HOLD:2 };
let state = STATE.DRIFT;
let stateStart = performance.now();

const CONVERGE_DURATION = 1200;
let nextTrigger = rand(5000, 9000);

function transitionTo(s) { state = s; stateStart = performance.now(); }

function frame(now) {
  const elapsed = now - stateStart;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (state === STATE.DRIFT) {
    splines.forEach(s => { s.drift(); s.draw(1); });
    if (elapsed > nextTrigger) {
      polluxTargets = buildTargets();
      splines.forEach((s, i) => { s.saveFrom(); s.target = polluxTargets[i]; });
      transitionTo(STATE.CONVERGE);
    }

  } else if (state === STATE.CONVERGE) {
    const t = elapsed / CONVERGE_DURATION;
    splines.forEach(s => { s.lerp(t); s.draw(1); });
    if (elapsed >= CONVERGE_DURATION) {
      staticSplines = buildStaticSplines();
      splines = Array.from({length:9}, () => new Spline());
      transitionTo(STATE.HOLD);
    }

  } else if (state === STATE.HOLD) {
    staticSplines.forEach(s => s.draw(1));
  }

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
