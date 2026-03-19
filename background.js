const canvas = document.getElementById('bg');
const ctx = canvas.getContext('2d');

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

const ACCENT = '126, 184, 164';
function rand(a, b) { return a + Math.random() * (b - a); }

class Spline {
  constructor() {
    this.pts = Array.from({length: 4}, () => ({
      x: rand(0, canvas.width),
      y: rand(0, canvas.height),
      vx: rand(-1, 1) * rand(0.3, 1.1),
      vy: rand(-1, 1) * rand(0.3, 1.1),
    }));
    this.opacity = rand(0.10, 0.28);
    this.width = rand(1, 2.2);
  }

  update() {
    this.pts.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width)  { p.vx *= -1; p.x = Math.max(0, Math.min(canvas.width,  p.x)); }
      if (p.y < 0 || p.y > canvas.height) { p.vy *= -1; p.y = Math.max(0, Math.min(canvas.height, p.y)); }
    });
  }

  draw() {
    const [p0, p1, p2, p3] = this.pts;
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y);
    ctx.strokeStyle = `rgba(${ACCENT}, ${this.opacity * 0.3})`; ctx.lineWidth = 0.7;
    ctx.setLineDash([3, 7]); ctx.stroke(); ctx.setLineDash([]);
    this.pts.forEach((p, i) => {
      ctx.beginPath(); ctx.arc(p.x, p.y, i === 0 || i === 3 ? 2.5 : 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${ACCENT}, ${this.opacity * 0.85})`; ctx.fill();
    });
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y);
    ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
    ctx.strokeStyle = `rgba(${ACCENT}, ${this.opacity})`; ctx.lineWidth = this.width; ctx.stroke();
  }
}

const splines = Array.from({length: 9}, () => new Spline());

function frame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  splines.forEach(s => { s.update(); s.draw(); });
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
