// BAD PARENT GAMING community games: the game list, sounds, avatar drawing and the runner that plays one game on a phone.
import { scene, tileScene, spr, panel, bar, txt, ball, block, rope, flame, puffs, glow, frame as pframe, preload, has as artOK, cached, mprop } from "./cg-paint.js";
import { SPR } from "./cg-avatars.js";
import { sparkles, sparkReady } from "./cg-sparkles.js";
var CUR = { opts: {} };
var W = 360;
var H = 560;
var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
var mkRng = (s) => {
  s = s >>> 0 || 1;
  return () => {
    s = Math.imul(s, 1664525) + 1013904223 >>> 0;
    return s / 4294967296;
  };
};
var fmt = (s) => {
  s = Math.max(0, s);
  return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
};
var esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var AC = null;
var unlock = () => {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === "suspended") AC.resume();
  } catch (e) {
    AC = null;
  }
};
var tone = (f, d = 0.08, type = "square", vol = 0.05, slide = 1, delay = 0) => {
  if (!AC) return;
  try {
    const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (slide !== 1) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(1e-4, t + d);
    o.connect(g).connect(AC.destination);
    o.start(t);
    o.stop(t + d + 0.02);
  } catch (e) {
  }
};
var SFX = { tap: () => tone(620, 0.05), drop: () => tone(240, 0.12, "triangle", 0.07, 0.6), land: () => tone(150, 0.1, "triangle", 0.08), good: () => tone(880, 0.1, "triangle", 0.06, 1.3), bad: () => tone(160, 0.3, "sawtooth", 0.05, 0.45), win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, "triangle", 0.06, 1, i * 0.11)), tick: () => tone(980, 0.04, "square", 0.03) };
var cv = null;
var ctxFor = () => {
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  const g = cv.getContext("2d");
  g.setTransform(w / W, 0, 0, h / H, 0, 0);
  return g;
};
var local = (e) => {
  const r = cv.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H];
};
var rrect = (g, x, y, w, h, r) => {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
};
var sky = (g, top, bot) => {
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, top);
  gr.addColorStop(1, bot);
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
};
var POSES = null;
var PIM = {};
var PLEFT = { recoil: 1, axdown: 1, hamswing: 1, knocked: 1 };
import("./cg-poses.js").then((m) => {
  POSES = Object.assign({}, m.POSES, POSES);
}).catch(() => {
});
import("./cg-avatars2.js").then((m) => {
  Object.values(m.POSES2).forEach((x) => {
    x.R = 1;
  });
  POSES = Object.assign({}, POSES, m.POSES2);
}).catch(() => {
});
var poseSet = () => {
  const a = CUR.av, P = a && a.k && POSES && POSES[a.k];
  if (!P) return null;
  let i = PIM[a.k];
  if (!i) {
    i = PIM[a.k] = new Image();
    i.src = P.src;
  }
  return i.complete && i.naturalWidth ? { P, img: i } : null;
};
var LEFTY = { axup: ["jeans", "king", "monster", "mushroom", "overalls", "racer", "tuxedo", "vamp"], crouch: ["overalls", "monster"] };
var drawAv = (g, x, y, h, o = {}) => {
  const a = CUR.av;
  if (!a) return false;
  const ps = poseSet();
  if (ps && o.walk != null && !o.pose && a.img && a.img.complete && a.img.naturalWidth && Math.round(a.img.naturalWidth / a.w) >= 9) {
    const NF = Math.round(a.img.naturalWidth / a.w) - 1;
    const P = ps.P, k = h / P.ref / 0.8, n = 1 + (Math.floor(o.walk * 1.35 * NF / 8) % NF + NF) % NF, mir = o.pf != null ? o.pf : !o.flip;
    if (o.shadow !== false) {
      const nw = P.f.neutral[2] * h / P.ref;
      g.fillStyle = "rgba(0,0,0,.25)";
      g.beginPath();
      g.ellipse(x, y, nw * 0.42, Math.max(2, h * 0.04), 0, 0, 7);
      g.fill();
    }
    g.save();
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    g.translate(x, y);
    if (mir) g.scale(-1, 1);
    if (o.rot) g.rotate(o.rot);
    g.drawImage(a.img, n * a.w, 0, a.w, a.h, -a.w * k / 2, -(a.h - 2) * k, a.w * k, a.h * k);
    g.restore();
    return "pose";
  }
  if (ps) {
    const { P, img } = ps, nm = o.pose || (o.walk != null ? P.f.run3 ? ["run1", "run2", "run3", "run2"][Math.floor(o.walk / 1.1) % 4] : Math.floor(o.walk / 1.5) % 2 ? "run2" : "run1" : o.frame === 2 ? "jump" : "neutral"), f = P.f[nm] || P.f.neutral, s = h / P.ref, pf = (o.pf != null ? o.pf : !o.flip) !== (LEFTY[nm] ? LEFTY[nm].indexOf(a.k) >= 0 : P.L ? P.L.indexOf(nm) >= 0 : !!PLEFT[nm] && !P.R);
    if (o.shadow !== false) {
      const nw = P.f.neutral[2] * s;
      g.fillStyle = "rgba(0,0,0,.25)";
      g.beginPath();
      g.ellipse(x, y, nw * 0.42, Math.max(2, h * 0.04), 0, 0, 7);
      g.fill();
    }
    g.save();
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    g.translate(x, y);
    if (pf) g.scale(-1, 1);
    if (o.rot) g.rotate(o.rot);
    g.drawImage(img, f[0], f[1], f[2], f[3], -f[4] * s, -f[5] * s, f[2] * s, f[3] * s);
    g.restore();
    return "pose";
  }
  if (!a.img || !a.img.complete || !a.img.naturalWidth) return false;
  const w = h * a.w / a.h, fr = a.glide ? 0 : o.walk != null ? 1 + Math.floor(o.walk * 1.35 * (Math.round(a.img.naturalWidth / a.w) - 1) / 8) % Math.max(1, Math.round(a.img.naturalWidth / a.w) - 1) : o.frame || 0;
  if (o.shadow !== false) {
    g.fillStyle = "rgba(0,0,0,.25)";
    g.beginPath();
    g.ellipse(x, y, w * 0.34, Math.max(2, h * 0.04), 0, 0, 7);
    g.fill();
  }
  g.save();
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  g.translate(x, y);
  if (o.flip) g.scale(-1, 1);
  if (o.rot) g.rotate(o.rot);
  g.drawImage(a.img, fr * a.w, 0, a.w, a.h, -w / 2, -h, w, h);
  g.restore();
  return true;
};
try {
  if (document.fonts) ["400", "600", "700"].forEach((w) => document.fonts.load(w + " 16px Fredoka"));
  if (document.fonts) document.fonts.load('20px "Lilita One"');
} catch (e) {
}
var LIVE = {};
var botLive = (b) => LIVE[b.n] || { p: 0 };
var PLK = { board(g, o) {
  const { PX0, PX1, TOP, SLOTY, BOTY, NS, SW, PR, pegs, slots } = o;
  scene(g, "temple", 0, "#22403a");
  cached(g, "plk" + [PX0, PX1, TOP, SLOTY, BOTY, pegs.length].join("_"), W, H, 0, 0, 0, (g2) => {
    const x = PX0, y = TOP - 10, w = PX1 - PX0, h = BOTY - TOP + 14;
    g2.save();
    g2.shadowColor = "rgba(0,0,0,.6)";
    g2.shadowBlur = 30;
    g2.shadowOffsetY = 12;
    g2.fillStyle = "#2a1a10";
    rrect(g2, x - 9, y - 4, w + 18, h + 34, 8);
    g2.fill();
    g2.restore();
    g2.fillStyle = lin(g2, 0, y, 0, y + h, "#2b2450", "#43264f", "#5c2d3e");
    g2.fillRect(x, y, w, h);
    const r = mkRng(41);
    for (let i = 0; i < 240; i++) {
      g2.fillStyle = `rgba(255,225,190,${0.03 + r() * 0.05})`;
      g2.fillRect(x + r() * w, y + r() * h, 1 + r() * 26, 0.7);
    }
    const rg = g2.createRadialGradient(180, y + h * 0.35, 10, 180, y + h * 0.35, 210);
    rg.addColorStop(0, "rgba(255,190,110,.26)");
    rg.addColorStop(1, "rgba(255,190,110,0)");
    g2.fillStyle = rg;
    g2.fillRect(x, y, w, h);
    pegs.forEach(([a, b]) => {
      g2.fillStyle = "rgba(0,0,0,.4)";
      g2.beginPath();
      g2.ellipse(a + 2.6, b + 4.4, PR + 1, PR, 0, 0, 7);
      g2.fill();
    });
    const post = (px, py, pw, ph, v) => {
      g2.fillStyle = v ? lin(g2, px, 0, px + pw, 0, "#d39a5c", "#5e3717") : lin(g2, 0, py, 0, py + ph, "#d39a5c", "#5e3717");
      rrect(g2, px, py, pw, ph, 4);
      g2.fill();
      g2.strokeStyle = "#22180f";
      g2.lineWidth = 1.8;
      g2.stroke();
    };
    post(x - 11, y - 6, 11, h + 36, 1);
    post(x + w, y - 6, 11, h + 36, 1);
    post(x - 14, BOTY + 2, w + 28, 28, 0);
  });
  pegs.forEach(([a, b]) => ball(g, a, b, PR + 0.6, "#ffcf5a"));
  for (let k = 0; k < NS; k++) {
    const x = PX0 + k * SW, v = slots[k], c = v >= 200 ? ["#ffd98a", "#ff8a2a", "#a83f0a"] : v >= 80 ? ["#f0a0c0", "#c04a7c", "#6a1f42"] : ["#a9a0e0", "#5a4a9a", "#2c2258"];
    g.fillStyle = lin(g, 0, SLOTY, 0, BOTY + 2, c[0] + "22", c[1], c[2]);
    g.fillRect(x + 1, SLOTY, SW - 2, BOTY - SLOTY + 2);
    txt(g, v, x + SW / 2, BOTY + 16, v >= 200 ? 17 : 15, v >= 200 ? "#ffe08a" : "#fff");
  }
  for (let k = 0; k <= NS; k++) {
    const x = PX0 + k * SW;
    g.fillStyle = "#22180f";
    rrect(g, x - 3, SLOTY - 8, 6, BOTY - SLOTY + 10, 3);
    g.fill();
    g.fillStyle = lin(g, x - 2, 0, x + 2, 0, "#fff0cc", "#a87a3c");
    rrect(g, x - 1.8, SLOTY - 6.6, 3.6, BOTY - SLOTY + 8, 1.8);
    g.fill();
  }
} };
var lin = (g, x0, y0, x1, y1, c0, c1) => {
  const q = g.createLinearGradient(x0, y0, x1, y1);
  q.addColorStop(0, c0);
  q.addColorStop(1, c1);
  return q;
};
var hud = (g, left, right) => {
  panel(g, 10, 10, W - 20, 40, 10);
  g.fillStyle = "#f6ead0";
  g.font = '700 16px "Fredoka",sans-serif';
  g.textBaseline = "middle";
  g.textAlign = "left";
  g.fillText(left, 22, 30);
  if (right) {
    g.textAlign = "right";
    g.fillText(right, W - 22, 30);
  }
};
var banner = (g, txt2, col = "#ffd34a", y = H / 2, size = 40) => {
  g.save();
  g.fillStyle = col;
  g.strokeStyle = "rgba(0,0,0,.75)";
  g.lineWidth = 6;
  g.font = size + 'px "Lilita One",sans-serif';
  g.textAlign = "center";
  g.textBaseline = "middle";
  String(txt2).split("\n").forEach((ln, i) => {
    g.strokeText(ln, W / 2, y + i * size * 1.1);
    g.fillText(ln, W / 2, y + i * size * 1.1);
  });
  g.restore();
};
var DGM = 120;
var DG_D = { easy: { tol: 10, near: 9, fast: 380, wob: 2.2 }, normal: { tol: 7, near: 7, fast: 260, wob: 3.6 }, hard: { tol: 5, near: 5.5, fast: 190, wob: 4.8 } };
var dgShape = (kind) => {
  const pts = [], cx = 150, cy = 150;
  const poly = (v) => {
    const sg = v.map((a, i) => [a, v[(i + 1) % v.length]]), ln = sg.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1])), tot = ln.reduce((a, b) => a + b, 0);
    for (let k = 0; k < DGM; k++) {
      let d = k / DGM * tot, i = 0;
      while (d > ln[i]) {
        d -= ln[i];
        i++;
      }
      const [a, b] = sg[i], u = d / ln[i];
      pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
    }
  };
  if (kind === "circle") for (let k = 0; k < DGM; k++) {
    const a = k / DGM * Math.PI * 2;
    pts.push([cx + Math.cos(a) * 95, cy + Math.sin(a) * 95]);
  }
  else if (kind === "triangle") poly([[150, 45], [255, 235], [45, 235]]);
  else if (kind === "star") {
    const v = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 48 : 112;
      v.push([cx + Math.cos(a) * rr, cy + 8 + Math.sin(a) * rr]);
    }
    poly(v);
  } else if (kind === "palm tree") {
    poly([[140, 250], [146, 150], [100, 170], [70, 150], [112, 128], [80, 96], [130, 104], [150, 62], [170, 104], [220, 96], [188, 128], [230, 150], [200, 170], [156, 150], [162, 250]]);
  } else {
    const v = [];
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI + i / 16 * Math.PI;
      v.push([150 + Math.cos(a) * 110, 150 + Math.sin(a) * 95]);
    }
    v.push([160, 150], [160, 230], [140, 250], [118, 236], [126, 228], [140, 238], [148, 228], [148, 150]);
    poly(v);
  }
  return pts;
};
var DG_SHAPES = ["circle", "triangle", "star", "umbrella", "palm tree"];
var DALGONA = {
  id: "dalgona",
  name: "Dalgona",
  rules: "A shape is pressed into your honey cookie. Press and drag to trace it with the needle. Stay right on the line and take it slow: wander off it or rush, and the cookie starts to crack. If it breaks, you are done with what you traced so far. First to trace the whole shape wins; otherwise the most traced wins.",
  settings: [
    { id: "time", label: "Time limit (seconds)", type: "number", def: 120, min: 30, max: 600 },
    { id: "shape", label: "Shape", type: "select", def: "random", opts: ["random"].concat(DG_SHAPES) },
    { id: "diff", label: "Difficulty", type: "select", def: "normal", opts: ["easy", "normal", "hard"] },
    { id: "adv", label: "Advantage: a wider line that is easier to follow", type: "check", def: false }
  ],
  makeBot: (n, r) => ({ n, T: 35 + r() * 60, crack: r() < 0.35 ? 8 + r() * 45 : 1e9 }),
  bot: (b, t) => {
    const tt = Math.min(t, b.crack), p = Math.min(1, tt / b.T);
    if (p >= 1) return { p: 1, done: true, at: b.T };
    if (t >= b.crack) return { p: p * 0.99, cracked: true, ended: 1 };
    return { p: p * 0.99 };
  },
  label: (p, s) => s.done ? "Traced it all" : (s.cracked ? "Cracked at " : "") + Math.round(p * 100) + "% traced",
  endText: (y) => y.done ? "Perfect!" : y.cracked ? "It cracked!" : Math.round((y.p || 0) * 100) + "% traced",
  mount(api) {
    const o = api.opts, shape = o.shape === "random" || !DG_SHAPES.includes(o.shape) ? DG_SHAPES[api.seed % DG_SHAPES.length] : o.shape;
    const pts = dgShape(shape), D = Object.assign({}, DG_D[o.diff] || DG_D.normal);
    if (o.adv) {
      D.tol += 3;
      D.near += 3;
      D.fast *= 1.25;
    }
    const S = 1.12, OX = 180 - 150 * S, OY = 300 - 150 * S, toC = (p) => [(p[0] - OX) / S, (p[1] - OY) / S];
    const cov = new Array(DGM).fill(false);
    let meter = 0, cracked = false, drawing = false, last = null, lastT = 0, spd = 0, fastT = 0, trail = [];
    const pct = () => {
      const n = cov.filter(Boolean).length / DGM;
      return n >= 0.98 ? 1 : n;
    };
    const report = () => {
      const p = pct();
      api.report({ p: p >= 1 ? 1 : p * 0.99, done: p >= 1, cracked });
    };
    report();
    const wob = (tt) => [Math.sin(tt / 137) * D.wob + Math.sin(tt / 53) * D.wob * 0.4, Math.cos(tt / 151) * D.wob + Math.sin(tt / 61) * D.wob * 0.4];
    const visit = (p, len, rush) => {
      let best = 1e9;
      for (let i = 0; i < DGM; i++) {
        const d = Math.hypot(pts[i][0] - p[0], pts[i][1] - p[1]);
        if (d < best) best = d;
        if (!rush && d < D.near) cov[i] = true;
      }
      if (best > D.tol) meter += len * (0.45 + Math.min(1.5, (best - D.tol) * 0.04));
      if (rush) meter += len * 0.18;
    };
    const stroke = (e) => {
      if (!drawing || !api.live() || cracked) return;
      const tt = e.timeStamp || performance.now(), w = wob(tt), raw = toC(local(e)), p = [raw[0] + w[0], raw[1] + w[1]];
      trail.push(p);
      if (trail.length > 40) trail.shift();
      if (!last) {
        visit(p, 1, false);
        last = p;
        lastT = tt;
        spd = 0;
        report();
        return;
      }
      const dist = Math.hypot(p[0] - last[0], p[1] - last[1]);
      if (dist > 45) {
        last = p;
        lastT = tt;
        return;
      }
      const dts = (tt - lastT) / 1e3;
      if (dts > 0) spd = spd * 0.6 + dist / Math.max(dts, 2e-3) * 0.4;
      const rush = spd > D.fast;
      if (rush) fastT = 0.7;
      const n = Math.max(1, Math.ceil(dist / 2));
      for (let k = 1; k <= n; k++) visit([last[0] + (p[0] - last[0]) * k / n, last[1] + (p[1] - last[1]) * k / n], dist / n, rush);
      last = p;
      lastT = tt;
      if (meter >= 100) {
        meter = 100;
        cracked = true;
        drawing = false;
        SFX.bad();
        report();
        api.finish();
        return;
      }
      if (pct() >= 1) {
        SFX.win();
        report();
        api.finish();
        return;
      }
      report();
    };
    api.on("pointerdown", (e) => {
      if (!api.live() || cracked) return;
      drawing = true;
      last = null;
      trail = [];
      stroke(e);
    });
    api.on("pointermove", (e) => {
      if (!drawing) return;
      const l = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      if (l.length) l.forEach(stroke);
      else stroke(e);
    });
    api.on("pointerup", () => {
      drawing = false;
      last = null;
      trail = [];
    });
    api.on("pointercancel", () => {
      drawing = false;
      last = null;
      trail = [];
    });
    api.ctrl(`<div style="opacity:.8;font-size:14px;text-align:center">Shape: <b>${esc(shape)}</b>. Drag slowly along the line.</div>`);
    return {
      frame(t, dt) {
        const g = api.g;
        fastT = Math.max(0, fastT - dt);
        scene(g, "table", 0, "#5b3820");
        const X = (x) => OX + x * S, Y = (y) => OY + y * S;
        spr(g, "tin", 180, 300, 0.955);
        g.lineCap = g.lineJoin = "round";
        const SH = (o2, c, w) => {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          pts.forEach((p, i) => i ? g.lineTo(X(p[0]) + o2, Y(p[1]) + o2 * 1.6) : g.moveTo(X(p[0]) + o2, Y(p[1]) + o2 * 1.6));
          g.closePath();
          g.stroke();
        };
        SH(1, "rgba(255,240,190,.7)", 8);
        SH(0, "#6e3a06", 7.4);
        SH(-0.4, "#93540f", 4.6);
        for (const [c, w] of [["#0a5a78", 8], ["#2fd6ff", 5], ["#d8f8ff", 1.8]]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          for (let i = 0; i < DGM; i++) if (cov[i]) {
            const a = pts[i], b = pts[(i + 1) % DGM];
            g.moveTo(X(a[0]), Y(a[1]));
            g.lineTo(X(b[0]), Y(b[1]));
          }
          g.stroke();
        }
        if (cracked) {
          g.fillStyle = "rgba(60,24,0,.35)";
          g.beginPath();
          g.arc(180, 300, 158, 0, 7);
          g.fill();
        }
        if (trail.length) {
          g.strokeStyle = "rgba(255,255,255,.65)";
          g.lineWidth = 2;
          g.beginPath();
          trail.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])));
          g.stroke();
        }
        if (meter > 33 || cracked) {
          const n = cracked ? 7 : meter > 66 ? 4 : 2, CR = () => {
            g.beginPath();
            for (let k = 0; k < n; k++) {
              const a = k * (cracked ? 0.9 : 2.1) + 0.4;
              g.moveTo(180 + Math.cos(a) * 157, 300 + Math.sin(a) * 157);
              g.lineTo(180 + Math.cos(a + 0.16) * 130, 300 + Math.sin(a + 0.16) * 130);
              g.lineTo(180 + Math.cos(a + 0.05) * 104, 300 + Math.sin(a + 0.05) * 104);
              g.lineTo(180 + Math.cos(a + 0.2) * 78, 300 + Math.sin(a + 0.2) * 78);
              if (cracked) {
                g.lineTo(180 + Math.cos(a - 0.1) * 40, 300 + Math.sin(a - 0.1) * 40);
                g.lineTo(184, 304);
              }
              g.moveTo(180 + Math.cos(a + 0.16) * 130, 300 + Math.sin(a + 0.16) * 130);
              g.lineTo(180 + Math.cos(a + 0.34) * 116, 300 + Math.sin(a + 0.34) * 116);
            }
          };
          g.lineJoin = "miter";
          g.save();
          g.translate(1, 1.6);
          CR();
          g.strokeStyle = "rgba(255,236,180,.65)";
          g.lineWidth = 3;
          g.stroke();
          g.restore();
          CR();
          g.strokeStyle = "#3b1c02";
          g.lineWidth = cracked ? 4.4 : 3;
          g.stroke();
        }
        panel(g, 18, 488, W - 36, 54, 12);
        bar(g, 32, 498, W - 64, 16, meter / 100, meter > 66 ? ["#ff9a8a", "#ff4b3c", "#a01a12"] : meter > 33 ? ["#fff0a0", "#ffc93a", "#b5790c"] : ["#c4f5b8", "#5fcf64", "#2b8438"]);
        g.fillStyle = "#f6ead0";
        g.font = '700 13px "Fredoka",sans-serif';
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("crack meter", 180, 528);
        hud(g, Math.round(pct() * 100) + "% traced", cracked ? "BROKEN" : fastT > 0 ? "Too fast!" : meter > 66 ? "Cracking!" : meter > 33 ? "Careful" : "");
        if (cracked) banner(g, "IT CRACKED!", "#ff6b5b", 300);
        else if (pct() >= 1) banner(g, "PERFECT!", "#ffd34a", 300);
      }
    };
  }
};
var sharedMeta = (id, name, rules, settings, limitFor) => ({ id, name, rules, settings, noTime: true, limitFor, score: (s) => s.sc || 0, label: (p, s) => s.lab || (s.pts || 0) + " pts", endText: (y) => y.lab || "Done", makeBot: (n) => ({ n }), bot: botLive, mount() {
  return { frame() {
  } };
} });
var BOWLS = sharedMeta("bowling", "Bad Parent Bowling", "Everyone bowls their own lane at the same time, with real bowling scoring. Slide the ball left or right to line up, then swipe up the lane toward the pins. Curve your swipe to hook the ball. Strikes and spares add the pins from your next throws. Highest score wins.", [{ id: "frames", label: "Frames", type: "number", def: 5, min: 1, max: 10 }], (o) => clamp(Math.round(Number(o.frames)) || 5, 1, 10) * 24 + 25);
var DERBY = sharedMeta("home-run-derby", "Home Run Derby", "Duke is pitching and everyone gets the same pitches. Tap right on the ball just as it reaches the plate. The closer your timing and your aim, the farther it flies. Swing early and it pulls left, late and it goes right, and too far off is a foul. Clear the wall for a home run. Most home runs wins, and the longest one breaks a tie.", [{ id: "pitches", label: "Number of pitches", type: "number", def: 12, min: 3, max: 30 }], (o) => clamp(Math.round(Number(o.pitches)) || 12, 3, 30) * 6.6 + 15);
var HOOPS = sharedMeta("free-throws", "Free Throw Frenzy", "Make as many shots as you can before time runs out. Hold SHOOT to fill the meter and let go inside the green. Every shot is from a new spot: close shots are worth 1, middle shots 2 and long shots 3, and the green gets smaller the farther out you are. Make three in a row and you are on fire: every shot counts double until you miss. In the last 15 seconds the hoop starts moving. Most points wins.", [{ id: "time", label: "Time limit (seconds)", type: "number", def: 60, min: 20, max: 240 }]);
var FGOAL = sharedMeta("field-goal", "Field Goal Frenzy", "Everyone gets the same kicks, and each one is farther out than the last. Read the wind, then tap to stop the arrow and set your aim, and tap again to stop the power bar. A kick inside 40 yards is worth 3 points, 40 to 49 is worth 4, and 50 or more is worth 5. Most points wins, and the longest kick breaks a tie.", [{ id: "kicks", label: "Number of kicks", type: "number", def: 8, min: 3, max: 12 }], (o) => clamp(Math.round(Number(o.kicks)) || 8, 3, 12) * 9.5 + 15);
var TRACKM = sharedMeta("track-meet", "Track Meet", "Three events, everyone side by side. In the 100 meter dash, tap LEFT and RIGHT back and forth as fast as you can (the same foot twice slows you down). Watch out for Sparkles the unicorn: she wanders onto the track, so tap JUMP to clear her. The hurdles are the same, but tap JUMP to clear each one. In the long jump, build up speed, then hold JUMP at the white board and let go at a good angle. You get two jumps and the best one counts. The top finishers in each event score the most points, and the most points overall wins.", [], () => 104);
var GUESSW = sharedMeta("guess-who", "Guess Who", "Everyone gets a secret avatar, and only you can see yours. Take turns: when it is your turn, type a yes or no question or ask it out loud. Everybody else taps YES or NO for their own secret avatar, and all the answers show up at once. Then tap the faces that are a YES and every board flips to match. Think you know who someone is? Use your turn to guess. Get it right and they are out. Get it wrong and you lose your turn. Last one still hidden wins.", [{ id: "secs", label: "Seconds to ask a question", type: "number", def: 45, min: 10, max: 180 }, { id: "look", label: "Seconds to flip faces after each question", type: "number", def: 20, min: 5, max: 60 }, { id: "mins", label: "Most minutes before the game is called", type: "number", def: 20, min: 3, max: 60 }], (o) => clamp(Number(o.mins) || 20, 3, 60) * 60);
GUESSW.max = 14;
var CORNER = sharedMeta("cornered", "Cornered", "Four players to a board, and each one starts in their own corner. Your first piece has to cover your corner square. After that, every piece has to touch one of your own pieces corner to corner, and never side to side. Everyone at the board places at the same time, so if someone takes your spot first, pick another. Block people in and leave yourself room. The game ends when nobody can move. Whoever covers the most squares wins, and using all 21 pieces is worth 15 extra. Bigger groups are split into boards of four, and the computer fills any empty seat.", [{ id: "turns", label: "Most turns", type: "number", def: 21, min: 3, max: 21 }, { id: "secs", label: "Seconds per turn", type: "number", def: 25, min: 8, max: 90 }], (o) => clamp(Math.round(Number(o.turns)) || 21, 3, 21) * (clamp(Number(o.secs) || 25, 8, 90) + 1) + 12);
CORNER.max = 16;
var CLUEG = sharedMeta("bpg-clue", "BPG Clue", "Someone stole the Golden Kumquat. Who did it, with what, and in which room? The suspects are all of you. First, everyone votes for 5 weapons, and the top 7 are used. One card of each kind is hidden and the rest are dealt out. On your turn, roll the dice and walk through Bad Parent Manor. Make it into a room and you can ask a question, but only about the room you are standing in. The next player who holds one of those cards has to show it to you, and only you get to see it. Corner rooms have secret tunnels. When you are sure, press ACCUSE. Get it right and you win. Get it wrong and you are out.", [{ id: "turns", label: "Turns", type: "select", def: "one at a time", opts: ["one at a time", "everyone at once"] }, { id: "secs", label: "Seconds for each turn", type: "number", def: 60, min: 20, max: 180 }, { id: "rounds", label: "Most laps around the table before the case is closed", type: "number", def: 15, min: 3, max: 40 }], () => 14400);
CLUEG.noClock = 1;
CLUEG.max = 16;
var LANDS = 42;
var RISKG = sharedMeta("bpg-risk", "BPG Risk", "Take over the Bad Parent world. First, everyone takes turns claiming lands until they are all gone, then secretly places their starting troops. Every round after that you get new troops: put them on your own lands. Then give your orders: tap one of your lands and a land next to it to attack, or move troops to another land of yours. Everyone gives orders in secret at the same time, and then the battles are fought one by one with real dice. All but one of your troops go into each attack, so watch your back. Own a whole region and you get extra troops every round. Lose every land and you are out. Most lands at the end wins.", [{ id: "rounds", label: "Rounds", type: "number", def: 6, min: 2, max: 15 }, { id: "start", label: "How lands are given out", type: "select", def: "players pick", opts: ["players pick", "dealt out at random"] }, { id: "pick", label: "Seconds to claim each land", type: "number", def: 10, min: 4, max: 60 }, { id: "secs", label: "Seconds to give orders each round", type: "number", def: 45, min: 15, max: 120 }], (o) => clamp(Math.round(Number(o.rounds)) || 6, 2, 15) * (clamp(Number(o.secs) || 45, 15, 120) + 75) + 20 + (o.start === "dealt out at random" ? 0 : LANDS * clamp(Number(o.pick) || 10, 4, 60) + 75));
RISKG.max = 16;
var SPARKC = sharedMeta("corrupt-sparkles", "Corrupt Sparkles", "Everyone gets a secret team, picked at random. PROTECTORS want Sparkles the unicorn clean and happy. CORRUPTERS want her muddy and mean, and only they know who is with them. Give her carrots, wash her in the tub or the pond, or drop her in the mud. Anyone can pick her up, but after about 5 seconds she bucks you off. Whistle and she comes to you. Corrupters can also feed her rotten carrots and spook her, and nobody is told who did it. Think you know who it is? Press ACCUSE. Enough accusations and they get PENALIZED: 15 seconds in the penalty box. When time runs out, the side the bar is on wins.", [{ id: "time", label: "Time limit (seconds)", type: "number", def: 180, min: 60, max: 600 }, { id: "bad", label: "How many Corrupters", type: "select", def: "half", opts: ["half", "about a third"] }], (o) => clamp(Number(o.time) || 180, 60, 600) + 10);
SPARKC.max = 16;
SPARKC.tail = 12.5;
var GAMES = [BOWLS, DERBY, HOOPS, FGOAL, TRACKM, GUESSW, CORNER, CLUEG, RISKG, SPARKC];
var gameById = (id) => GAMES.find((g) => g.id === id);
var defaults = (gm) => {
  const o = {};
  gm.settings.forEach((s) => o[s.id] = s.def);
  return o;
};
var limitOf = (gm, o) => gm.limitFor ? gm.limitFor(o) : clamp(Number(o.time) || 120, 20, 900);
var isSurvival = (gm, o) => {
  CUR.opts = o;
  return !!gm.survival;
};
var rankKey = (gm, o, s, limit) => {
  if (!s) return -1e9;
  CUR.opts = o;
  if (s.fail) return -1e3 + (s.at || 0) / (limit || 1);
  if (gm.score) return gm.score(s);
  if (gm.survival) return s.done ? 2 : s.p || 0;
  return s.done ? 2 - (s.at || 0) / (limit || 1) : s.p || 0;
};
var labelOf = (gm, o, s) => {
  CUR.opts = o;
  try {
    return gm.label(s && s.p || 0, Object.assign({ len: String(o.word || "").length, total: 9 }, s || {}));
  } catch (e) {
    return "";
  }
};
var drawAvFor = (av, g, x, y, h, o) => {
  if (!av) return false;
  const s = CUR.av;
  CUR.av = av;
  try {
    return drawAv(g, x, y, h, o);
  } finally {
    CUR.av = s;
  }
};
function runChallenge({ canvas, ctrlEl, msgEl, statEl, clockEl, gameId, opts, seed, t0, adv, head = 0, fog = false, onReport, onEnd, mount, extra, avatar }) {
  const gm = gameById(gameId);
  const o = Object.assign(defaults(gm), opts || {}, { adv: !!adv });
  CUR.opts = o;
  CUR.av = avatar || null;
  cv = canvas;
  const limit = limitOf(gm, o) + head;
  t0 -= head * 1e3;
  let handlers = {}, keyFn = null, keyUpFn = null, ended = false, stopped = false, lastCount = null, statusMsg = "", statusT = 0;
  const you = { p: 0, done: false, fail: false, at: null };
  ctrlEl.innerHTML = "";
  if (msgEl) msgEl.innerHTML = "";
  const tNow = () => (performance.now() - t0) / 1e3;
  let repT = 0;
  const send = (force) => {
    const n = performance.now();
    if (!force && n - repT < 350) return;
    repT = n;
    onReport && onReport(Object.assign({}, you));
  };
  const endMsg = () => {
    if (msgEl) msgEl.innerHTML = `${gm.endText ? esc(gm.endText(you)) : you.fail && gm.survival ? "Out!" : you.fail ? "Out!" : you.done && !gm.survival ? "Done!" : gm.survival ? "Survived!" : "Time!"}<small>Waiting for everyone else</small>`;
    send(true);
    onEnd && onEnd(Object.assign({}, you));
  };
  const api = {
    opts: o,
    seed,
    limit,
    g: null,
    ctrl: (h) => {
      ctrlEl.innerHTML = h;
    },
    on: (ev, f) => {
      (handlers[ev] = handlers[ev] || []).push(f);
    },
    key: (f) => {
      keyFn = f;
    },
    keyUp: (f) => {
      keyUpFn = f;
    },
    t: () => tNow(),
    live: () => tNow() >= 0 && !ended,
    over: () => ended,
    report: (x) => {
      Object.assign(you, x);
      if (x.done && you.at == null) you.at = tNow() - head;
      send(false);
    },
    finish: () => {
      if (ended) return;
      ended = true;
      if (you.done && you.at == null) you.at = tNow() - head;
      if (gm.survival && !you.fail) {
        you.done = true;
        you.at = limit - head;
      }
      endMsg();
    },
    fail: () => {
      if (ended) return;
      you.fail = true;
      you.at = tNow() - head;
      ended = true;
      endMsg();
    },
    status: (m) => {
      statusMsg = m;
      statusT = 1.6;
    }
  };
  const evs = ["pointerdown", "pointermove", "pointerup", "pointercancel"];
  const pe = (ev) => (e) => {
    if (ev === "pointerdown") {
      e.preventDefault();
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (_) {
      }
    }
    (handlers[ev] || []).forEach((f) => f(e));
  };
  const peH = evs.map((ev) => [ev, pe(ev)]);
  peH.forEach(([ev, f]) => canvas.addEventListener(ev, f));
  const cm = (e) => e.preventDefault();
  canvas.addEventListener("contextmenu", cm);
  const kd = (e) => {
    if (e.target.closest && e.target.closest("input,select,textarea")) return;
    if (!keyFn) return;
    if (e.key === " " || e.key === "Enter" || e.key.startsWith("Arrow")) {
      if (document.activeElement && document.activeElement.tagName === "BUTTON" && e.key === "Enter") return;
      e.preventDefault();
    }
    keyFn(e.key);
  };
  const ku = (e) => {
    if (keyUpFn) keyUpFn(e.key);
  };
  addEventListener("keydown", kd);
  addEventListener("keyup", ku);
  if (extra) Object.assign(api, extra);
  const engine = (mount || gm.mount)(api);
  let last = performance.now();
  const loop = (now) => {
    if (stopped) return;
    const dt = Math.min(0.05, (now - last) / 1e3);
    last = now;
    const t = tNow();
    api.g = ctxFor();
    if (!ended && t >= limit) api.finish();
    try {
      engine.frame(t, dt);
    } catch (e) {
      console.error("game", gameId, e);
    }
    if (t < 0) {
      const c = Math.ceil(-t);
      if (c !== lastCount && c <= 5) {
        lastCount = c;
        if (msgEl) msgEl.innerHTML = c;
        SFX.tick();
      }
    } else if (lastCount !== 0 && !ended) {
      lastCount = 0;
      if (msgEl) msgEl.innerHTML = "";
    }
    if (fog) {
      const f = t >= 0 && t < 10;
      const want = f ? "blur(" + (t < 7 ? 5 : 5 * (10 - t) / 3).toFixed(1) + "px) brightness(.55)" : "";
      if (canvas.style.filter !== want) canvas.style.filter = want;
    }
    if (clockEl) clockEl.textContent = fmt(limit - Math.max(0, Math.min(limit, t)));
    if (statEl) {
      if (statusT > 0) {
        statusT -= dt;
        statEl.textContent = statusMsg;
      } else if (t >= 0) {
        const rk = api.cs && (api.cs().rank || []).find((r) => r.u === api.me);
        statEl.textContent = rk ? rk.lab : mount ? gm.name : labelOf(gm, o, you);
      } else statEl.textContent = "Get ready";
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  return { you, limit, gm, stop() {
    stopped = true;
    ended = true;
    canvas.style.filter = "";
    peH.forEach(([ev, f]) => canvas.removeEventListener(ev, f));
    canvas.removeEventListener("contextmenu", cm);
    removeEventListener("keydown", kd);
    removeEventListener("keyup", ku);
    ctrlEl.innerHTML = "";
  }, endNow() {
    api.finish();
  } };
}
export {
  GAMES,
  H,
  PLK,
  SFX,
  W,
  clamp,
  defaults,
  drawAv,
  drawAvFor,
  esc,
  fmt,
  gameById,
  isSurvival,
  labelOf,
  limitOf,
  local,
  mkRng,
  rankKey,
  rrect,
  runChallenge,
  sky,
  tone,
  unlock
};
