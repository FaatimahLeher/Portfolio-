(() => {
  // Full-screen canvas that sits on top of the page but ignores clicks
  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '-1'
  });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  // Settings you can tweak
  const CELL = 18;      // grid spacing in px
  const SIZE = 10;      // square size in px
  const RADIUS = 2;     // how many grid cells around the cursor
  const DENSITY = 0.35; // chance each nearby cell lights up (0 to 1)
  const LIFE = 900;     // average fade-out time in ms
  const COLORS = ['#26c6da', '#4dd0e1', '#00acc1', '#00838f', '#006064'];

  const cells = new Map();

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  addEventListener('resize', resize);

  function spawn(x, y) {
    const cx = Math.floor(x / CELL);
    const cy = Math.floor(y / CELL);
    for (let dx = -RADIUS; dx <= RADIUS; dx++) {
      for (let dy = -RADIUS; dy <= RADIUS; dy++) {
        if (dx * dx + dy * dy > RADIUS * RADIUS) continue;
        if (Math.random() > DENSITY) continue;
        cells.set((cx + dx) + ',' + (cy + dy), {
          x: (cx + dx) * CELL,
          y: (cy + dy) * CELL,
          born: performance.now(),
          life: LIFE * (0.5 + Math.random()),
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          glow: Math.random() < 0.08 // a few squares glow like in your image
        });
      }
    }
  }

  addEventListener('mousemove', e => spawn(e.clientX, e.clientY));
  addEventListener('touchmove', e => {
    const t = e.touches[0];
    spawn(t.clientX, t.clientY);
  }, { passive: true });

  function draw(now) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const [key, c] of cells) {
      const age = now - c.born;
      if (age > c.life) { cells.delete(key); continue; }
      ctx.globalAlpha = 1 - age / c.life;
      ctx.fillStyle = c.color;
      ctx.shadowColor = c.color;
      ctx.shadowBlur = c.glow ? 15 : 0;
      ctx.fillRect(c.x, c.y, SIZE, SIZE);
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();