/* Riverside Note: cielo stellato (trama fissa per i fogli + cielo vivo nei canvas .cielo). Uguale alla pagina del logo. */
// Trama stellata fissa per la carta stampata (seme fisso: sempre uguale)
(() => {
  const c = document.createElement('canvas'); c.width = 600; c.height = 800;
  const x = c.getContext('2d'); let s = 99;
  const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  x.fillStyle = '#0b0a12'; x.fillRect(0, 0, 600, 800);
  for (let i = 0; i < 560; i++) {
    const px = Math.round(r() * 600), py = Math.round(r() * 800), k = r();
    const a = k < .88 ? .18 + r() * .42 : .75 + r() * .25, d = k < .88 ? (r() < .3 ? 2 : 1) : 2;
    x.fillStyle = `rgba(255,246,232,${a})`; x.fillRect(px, py, d, d);
    if (k >= .88) { x.fillStyle = `rgba(255,246,232,${a * .35})`; x.fillRect(px - 1, py, 1, 2); x.fillRect(px + 2, py, 1, 2); x.fillRect(px, py - 1, 2, 1); x.fillRect(px, py + 2, 2, 1); }
  }
  document.documentElement.style.setProperty('--cielo', `url("${c.toDataURL('image/png')}")`);
})();
// Cielo stellato tipo "starlight": tanti punti di luce fissi, pochi più luminosi con alone,
// scintillio leggero legato al tempo. Seme fisso: il cielo è sempre lo stesso.
(() => {
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rng(seed){ let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
  const cieli = [...document.querySelectorAll('canvas.cielo')].map(cv => ({
    cv, ctx: cv.getContext('2d'), seme: +cv.dataset.seme || 1, cometa: cv.hasAttribute('data-cometa'), quiete: cv.hasAttribute('data-quiete'),
    stelle: [], W: 0, H: 0, dpr: 1, lw: 0, lh: 0, vis: false, prossima: 6 + Math.random() * 6, c: null }));
  function crea(o){
    const r = o.cv.getBoundingClientRect();
    if (Math.abs(r.width - o.lw) < 1 && Math.abs(r.height - o.lh) < 220 && o.stelle.length) return;
    o.lw = r.width; o.lh = r.height;
    o.dpr = Math.min(devicePixelRatio || 1, 2);
    o.W = o.cv.width = Math.round(r.width * o.dpr); o.H = o.cv.height = Math.round(r.height * o.dpr);
    const rand = rng(o.seme), n = Math.round(r.width * r.height / 950);
    o.stelle = Array.from({length: n}, () => {
      const k = rand(), x = rand() * o.W, y = rand() * o.H;
      let tipo = k < .86 ? 0 : k < .985 ? 1 : 2, smorza = 1;
      if (o.quiete) {
        // intorno al logo il cielo si fa più scuro, così la scritta resta pulita
        const ex = (x / o.W - .5) / .4, ey = (y / o.H - .5) / .17, d = ex * ex + ey * ey;
        if (d < 1) { tipo = 0; smorza = .12 + .5 * d; }
      }
      const u = o.dpr >= 1.5 ? 2 : 1;
      return { x: Math.round(x), y: Math.round(y), smorza,
        d: tipo === 0 ? (rand() < .35 ? u : 1) : u,
        a: (tipo === 0 ? .25 + rand() * .45 : tipo === 1 ? .6 + rand() * .3 : .95) * smorza,
        tipo, f: .4 + rand() * 1.6, p: rand() * 6.3, tw: rand() < .3,
        col: rand() < .18 ? '220,230,255' : '255,246,232' };
    });
    disegna(o, 0);
  }
  function disegna(o, t){
    const { ctx, W, H } = o;
    ctx.clearRect(0, 0, W, H);
    for (const s of o.stelle) {
      const a = s.a * (quiet || !s.tw ? 1 : .55 + .45 * Math.sin(t * s.f + s.p));
      const { x, y, d } = s;
      if (s.tipo === 2) {
        // alone morbido, poi il punto netto sopra
        const R = d * 6;
        const g = ctx.createRadialGradient(x + d / 2, y + d / 2, 0, x + d / 2, y + d / 2, R);
        g.addColorStop(0, `rgba(${s.col},${.22 * a})`); g.addColorStop(1, `rgba(${s.col},0)`);
        ctx.fillStyle = g; ctx.fillRect(x + d / 2 - R, y + d / 2 - R, R * 2, R * 2);
      }
      ctx.fillStyle = `rgba(${s.col},${a})`;
      ctx.fillRect(x, y, d, d);
      if (s.tipo > 0) {
        // quattro pixel di bordo più tenui: il punto diventa tondo ma resta nitido
        ctx.fillStyle = `rgba(${s.col},${a * (s.tipo === 2 ? .6 : .35)})`;
        ctx.fillRect(x - 1, y, 1, d); ctx.fillRect(x + d, y, 1, d);
        ctx.fillRect(x, y - 1, d, 1); ctx.fillRect(x, y + d, d, 1);
      }
    }
    if (o.c) {
      const c = o.c, k = Math.min(c.t / c.dur, 1), x = c.x + c.dx * k, y = c.y + c.dy * k;
      const alpha = Math.sin(Math.PI * k) * .8, coda = 90 * o.dpr;
      const g = ctx.createLinearGradient(x, y, x - c.ux * coda, y - c.uy * coda);
      g.addColorStop(0, `rgba(255,246,232,${alpha})`); g.addColorStop(1, 'rgba(255,246,232,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.1 * o.dpr; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - c.ux * coda, y - c.uy * coda); ctx.stroke();
    }
  }
  let ultimo = 0;
  function giro(now){
    const t = now / 1000, dt = Math.min(t - (ultimo || t), .05); ultimo = t;
    for (const o of cieli) {
      if (!o.vis) continue;
      if (o.cometa) {
        if (o.c) { o.c.t += dt; if (o.c.t >= o.c.dur) o.c = null; }
        else if ((o.prossima -= dt) <= 0) {
          const ang = .35 + Math.random() * .3, len = (180 + Math.random() * 160) * o.dpr;
          o.c = { x: Math.random() * o.W * .7, y: Math.random() * o.H * .35, ux: Math.cos(ang), uy: Math.sin(ang),
                  dx: Math.cos(ang) * len, dy: Math.sin(ang) * len, t: 0, dur: .9 };
          o.prossima = 9 + Math.random() * 9;
        }
      }
      disegna(o, t);
    }
    requestAnimationFrame(giro);
  }
  const io = new IntersectionObserver(es => es.forEach(e => { const o = cieli.find(c => c.cv === e.target); if (o) o.vis = e.isIntersecting; }));
  cieli.forEach(o => { crea(o); io.observe(o.cv); });
  addEventListener('resize', () => cieli.forEach(crea));
  if (!quiet) requestAnimationFrame(giro);
  const ap = document.getElementById('apertura'); if (ap) setTimeout(() => ap.classList.add('pronto'), 60);
})();
