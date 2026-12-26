// BAD PARENT GAMING community games: the game list, sounds, avatar drawing and the runner that plays one game on a phone.
import { scene, tileScene, spr, panel, bar, txt, ball, block, rope, flame, puffs, glow, frame as pframe, preload, has as artOK, cached, mprop } from "./cg-paint.js";
import { SPR } from "./cg-avatars.js";
import { sparkles, sparkReady } from "./cg-sparkles.js";
import { beachBG, basket, snack as snackArt, cookie as cookieArt, cookieTable, COOKIE_KINDS } from "./cg-art.js";
var CUR = { opts: {} };
var W = 360;
var H = 560;
var $ = (id) => document.getElementById(id);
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
var poseOf = (k) => {
  const P = POSES && POSES[k];
  if (!P) return null;
  let i = PIM[k];
  if (!i) {
    i = PIM[k] = new Image();
    i.src = P.src;
  }
  return i.complete && i.naturalWidth ? { P, img: i } : null;
};
var LEFTY = { axup: ["jeans", "king", "monster", "mushroom", "overalls", "racer", "tuxedo", "vamp"], crouch: ["overalls", "monster"] };
var drawFace = (g, key, nm, cx, cy, h, flip) => {
  const ps = poseOf(key);
  if (!ps) return false;
  const f = ps.P.f[nm];
  if (!f) return false;
  const sc = h / f[3];
  g.save();
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  g.translate(cx, cy);
  if (flip) g.scale(-1, 1);
  g.drawImage(ps.img, f[0], f[1], f[2], f[3], -f[2] * sc / 2, -h / 2, f[2] * sc, h);
  g.restore();
  return true;
};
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
var ozPct = (f) => (Math.floor(Math.min(1, f || 0) * 1e3 + 1e-3) / 10).toFixed(1);
var OUNCE = {
  id: "five-ounces",
  name: "Shad's 5 Ounces",
  rules: "Your cup on the left is partly full. Hold Pour to fill the cup on the right, and let go to stop. No measuring marks: just your eyes. When it looks right, press Pour it in to tip it into your first cup. Get it as close to the top as you can. Spill over and you lose. Closest to full without going over wins, measured to a tenth of a percent.",
  settings: [
    { id: "time", label: "Time limit (seconds)", type: "number", def: 60, min: 20, max: 300 },
    { id: "shape", label: "Cup shapes", type: "select", def: "different", opts: ["same", "different"] },
    { id: "speed", label: "Pour speed", type: "select", def: "normal", opts: ["slow", "normal", "fast"] },
    { id: "adv", label: "Advantage: slower pour, easier to stop on time", type: "check", def: false }
  ],
  noTime: true,
  score: (s) => s.fail ? -1 - (s.over || 0) : s.done ? 1 + (s.frac || 0) : 0,
  label: (p, s) => s.fail ? "Overflowed!" : s.done ? ozPct(s.frac) + "% full" : "Pouring…",
  endText: (y) => y.fail ? "Overflow!" : (y.frac >= 0.9985 ? "Perfect! " : "") + ozPct(y.frac) + "%",
  makeBot: (n, r) => ({ n, T: 9 + r() * 22, frac: r() < 0.28 ? 1 + r() * 0.12 : 0.8 + r() * 0.19 }),
  bot: (b, t) => t < b.T ? { p: 0 } : b.frac > 1 ? { fail: true, over: b.frac - 1, at: b.T } : { done: true, frac: b.frac, at: b.T, p: b.frac },
  mount(api) {
    const o = api.opts, r = mkRng(api.seed);
    const BOT = 470;
    const A = { x: 104, h: 170, rb: 30, rt: 54 }, B = o.shape === "same" ? { x: 262, h: 170, rb: 30, rt: 54 } : { x: 262, h: 236, rb: 38, rt: 38 };
    const prof = (c) => {
      const N = 240, v = new Float64Array(N + 1);
      for (let i = 1; i <= N; i++) {
        const y = (i - 0.5) / N * c.h, rr = c.rb + (c.rt - c.rb) * y / c.h;
        v[i] = v[i - 1] + Math.PI * rr * rr * c.h / N;
      }
      c.V = v;
      c.cap = v[N];
      c.N = N;
      c.level = (vol) => {
        if (vol <= 0) return 0;
        if (vol >= c.cap) return c.h;
        let lo = 0, hi = N;
        while (hi - lo > 1) {
          const m = lo + hi >> 1;
          if (v[m] < vol) lo = m;
          else hi = m;
        }
        return (lo + (vol - v[lo]) / (v[hi] - v[lo])) / N * c.h;
      };
    };
    prof(A);
    prof(B);
    const startFrac = 0.3 + r() * 0.4, need = A.cap * (1 - startFrac);
    const rate = need / 4.6 * ({ slow: 0.7, normal: 1, fast: 1.4 }[o.speed] || 1) * (o.adv ? 0.6 : 1);
    const st = { va: A.cap * startFrac, vb: 0, phase: "fill", pouring: false, tr: 0, drops: [], spill: 0, res: null, warn: false };
    api.ctrl(`<button class="big" id="ozPour">Hold to pour</button><button id="ozIn">Pour it in</button>`);
    const pb = $("ozPour"), ib = $("ozIn");
    const flow = () => {
      if (st.pouring) {
        const n = performance.now();
        st.vb = Math.min(B.cap, st.vb + rate * Math.min(0.25, (n - st.pt) / 1e3));
        st.pt = n;
      }
    };
    const open = () => {
      if (!st.pouring) {
        st.pouring = true;
        st.pt = performance.now();
      }
    };
    const down = (e) => {
      e.preventDefault();
      if (api.live() && st.phase === "fill") {
        open();
        try {
          pb.setPointerCapture(e.pointerId);
        } catch (_) {
        }
      }
    };
    const up = () => {
      flow();
      st.pouring = false;
    };
    pb.addEventListener("pointerdown", down);
    ["pointerup", "pointercancel", "lostpointercapture", "pointerleave"].forEach((t) => pb.addEventListener(t, up));
    pb.addEventListener("contextmenu", (e) => e.preventDefault());
    api.on("pointerdown", (e) => {
      if (api.live() && st.phase === "fill") open();
    });
    api.on("pointerup", up);
    api.on("pointercancel", up);
    const pourIn = () => {
      if (!api.live() || st.phase !== "fill" || st.vb <= 0) return;
      up();
      st.phase = "transfer";
      st.tr = 0;
      st.vb0 = st.vb;
      SFX.drop();
    };
    ib.onclick = (e) => {
      e.currentTarget.blur();
      pourIn();
    };
    api.key((k) => {
      if (k === " " && api.live() && st.phase === "fill") open();
      if (k === "Enter") pourIn();
    });
    api.keyUp((k) => {
      if (k === " ") up();
    });
    api.report({ p: 0 });
    const cupPath = (g, c, ox, oy) => {
      g.beginPath();
      g.moveTo(ox - c.rt, oy - c.h);
      g.lineTo(ox - c.rb, oy);
      g.lineTo(ox + c.rb, oy);
      g.lineTo(ox + c.rt, oy - c.h);
    };
    const drawCup = (g, c, ox, oy, vol, glass) => {
      g.save();
      cupPath(g, c, ox, oy);
      g.closePath();
      g.fillStyle = "rgba(220,240,255,.16)";
      g.fill();
      g.clip();
      const lv = c.level(Math.min(vol, c.cap));
      if (lv > 0) {
        const y = oy - lv;
        g.fillStyle = "#efe6cf";
        g.fillRect(ox - c.rt - 4, y, c.rt * 2 + 8, lv + 2);
        g.fillStyle = "#fffaf0";
        g.fillRect(ox - c.rt - 4, y, c.rt * 2 + 8, 3);
        g.fillStyle = "rgba(200,185,150,.35)";
        g.fillRect(ox + c.rb * 0.4, y + 4, c.rt * 0.5, lv);
      }
      g.restore();
      g.lineJoin = g.lineCap = "round";
      g.lineWidth = 7.4;
      g.strokeStyle = "rgba(24,44,58,.75)";
      cupPath(g, c, ox, oy);
      g.stroke();
      g.lineWidth = 4.4;
      g.strokeStyle = glass || "#e4f6ff";
      cupPath(g, c, ox, oy);
      g.stroke();
      g.strokeStyle = "rgba(255,255,255,.35)";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(ox - c.rt + 10, oy - c.h + 12);
      g.lineTo(ox - c.rb + 8, oy - 10);
      g.stroke();
      g.fillStyle = "rgba(255,255,255,.5)";
      g.beginPath();
      g.ellipse(ox, oy - c.h, c.rt, 3.4, 0, 0, 7);
      g.fill();
      g.fillStyle = lin(g, 0, oy - 3, 0, oy + 5, "#ffffff", "#9cc4d8");
      rrect(g, ox - c.rb - 3, oy - 3, c.rb * 2 + 6, 7, 3);
      g.fill();
      g.strokeStyle = "rgba(24,44,58,.75)";
      g.lineWidth = 1.4;
      g.stroke();
    };
    const finish = () => {
      const frac = st.va / A.cap;
      if (frac > 1.0005) {
        st.res = "over";
        api.report({ fail: true, over: frac - 1 });
        SFX.bad();
        setTimeout(() => api.fail(), 500);
      } else {
        st.res = "ok";
        api.report({ done: true, frac, p: frac });
        SFX.win();
        setTimeout(() => api.finish(), 500);
      }
    };
    return {
      frame(t, dt) {
        const g = api.g;
        if (api.live()) {
          if (st.phase === "fill") {
            if (st.pouring) {
              flow();
              if (Math.random() < 0.6) st.drops.push({ x: B.x + (Math.random() - 0.5) * 6, y: 130, vy: 200 });
            }
            if (t >= api.limit - 3.2 && !st.warn) {
              st.warn = true;
              if (st.vb > 0) {
                pourIn();
                api.status("Time! Pouring it in");
              }
            }
          } else if (st.phase === "transfer") {
            st.tr += dt / 2.6;
            const k = Math.min(1, st.tr), u = clamp((k - 0.42) / 0.4, 0, 1), moved = st.vb0 * u;
            if (st.va0 == null) st.va0 = st.va;
            st.vb = st.vb0 - moved;
            st.va = st.va0 + moved;
            if (st.va > A.cap) st.spill = Math.min(1, st.spill + dt * 2);
            if (k >= 1) {
              st.phase = "done";
              st.back = 0;
              finish();
            }
          }
        }
        scene(g, "cove", 0, "#86cde8");
        cached(g, "ozbar", W, H - BOT + 10, 0, 0, BOT - 6, (q) => {
          const hh = H - BOT + 10, r2 = mkRng(8);
          for (let i = 0; i < 7; i++) {
            const x = i * 52 - 2;
            q.fillStyle = lin(q, x, 0, x + 52, 0, "#a86c3a", "#6b4020");
            q.fillRect(x, 12, 52, hh);
            for (let k = 0; k < 16; k++) {
              const a = x + r2() * 52;
              q.strokeStyle = k % 3 ? "rgba(44,20,4,.35)" : "rgba(255,214,150,.22)";
              q.lineWidth = 0.5 + r2();
              q.beginPath();
              q.moveTo(a, 12);
              q.lineTo(a + r2() * 2 - 1, hh);
              q.stroke();
            }
            q.fillStyle = "rgba(20,8,0,.8)";
            q.fillRect(x, 12, 1.6, hh);
          }
          q.fillStyle = lin(q, 0, 12, 0, 30, "rgba(0,0,0,.5)", "rgba(0,0,0,0)");
          q.fillRect(0, 12, W, 18);
          q.fillStyle = lin(q, 0, 0, 0, 13, "#f0bc7c", "#b87a42", "#7a4a22");
          q.fillRect(-2, 1, W + 4, 12);
          for (let k = 0; k < 30; k++) {
            q.strokeStyle = "rgba(70,34,8,.3)";
            q.lineWidth = 0.8;
            const y = 2 + r2() * 10, x = r2() * W;
            q.beginPath();
            q.moveTo(x, y);
            q.lineTo(x + 20 + r2() * 60, y);
            q.stroke();
          }
          q.strokeStyle = "#22180f";
          q.lineWidth = 1.8;
          q.strokeRect(-3, 1, W + 6, 12);
        });
        txt(g, "Shad's 5 Ounces", W / 2, 32, 30, "#ffe9b4");
        const tilt = st.pouring ? -0.9 : -0.2;
        g.save();
        g.translate(B.x + 50, 100);
        g.rotate(tilt);
        spr(g, "jug", 0, 0);
        g.restore();
        if (st.pouring) {
          g.fillStyle = "#efe6cf";
          const top = 90, bot = BOT - B.level(st.vb);
          const sx = B.x - 3 + Math.sin(t * 30) * 0.8;
          g.fillStyle = lin(g, sx, 0, sx + 6, 0, "#fffdf4", "#d9caa0");
          rrect(g, sx, top, 6, Math.max(1, bot - top), 3);
          g.fill();
          g.fillStyle = "rgba(255,253,244,.8)";
          for (let i = 0; i < 5; i++) {
            g.beginPath();
            g.arc(B.x + Math.sin(t * 22 + i * 2) * 12, bot - 2 - Math.abs(Math.sin(t * 16 + i)) * 7, 1.8, 0, 7);
            g.fill();
          }
        }
        st.drops.forEach((d) => {
          d.vy += 600 * dt;
          d.y += d.vy * dt;
        });
        st.drops = st.drops.filter((d) => d.y < BOT - B.level(st.vb));
        drawCup(g, A, A.x, BOT, st.va, st.res === "over" ? "#ff6b5b" : null);
        if (st.spill > 0) {
          g.fillStyle = "#efe6cf";
          g.fillRect(A.x - A.rt - 6, BOT - A.h - 2, A.rt * 2 + 12, 6);
          for (let i = 0; i < 6; i++) {
            const sx = A.x + (i < 3 ? -A.rt - 3 - i * 2 : A.rt + 3 + (i - 3) * 2);
            g.fillRect(sx, BOT - A.h, 4, A.h * st.spill * (0.6 + i % 3 * 0.2));
          }
          g.fillRect(A.x - A.rt - 30, BOT - 4, A.rt * 2 + 60, 4);
        }
        if (st.phase === "fill" || st.phase === "idle") {
          drawCup(g, B, B.x, BOT, st.vb);
        } else {
          if (st.phase === "done") st.back = Math.min(1, (st.back || 0) + dt * 1.4);
          const k = st.phase === "done" ? 1 : Math.min(1, st.tr), mv = clamp(k / 0.3, 0, 1), ease = (x) => x * x * (3 - 2 * x);
          const piv = [A.x + A.rt * 0.35, BOT - A.h - 14], rest = [B.x - B.rt, BOT - B.h], high = Math.min(rest[1] - 20, BOT - A.h - 24 - B.h);
          let rp = ease(clamp((k - 0.3) / 0.4, 0, 1)), lift = ease(clamp(mv * 1.6, 0, 1)), slide = ease(clamp((mv - 0.25) / 0.75, 0, 1));
          if (st.phase === "done") {
            const b1 = ease(clamp(st.back * 2, 0, 1)), b2 = ease(clamp(st.back * 2 - 1, 0, 1));
            rp = 1 - b1;
            slide = 1 - b2;
            lift = 1 - b2;
          }
          let px = rest[0] + (piv[0] - rest[0]) * slide, py = rest[1] + (high - rest[1]) * lift + (piv[1] - high) * rp, th = -2 * rp;
          const c = Math.cos(th), sn = Math.sin(th), tf = ([x, y]) => {
            const lx = x + B.rt, ly = y + B.h;
            return [px + lx * c - ly * sn, py + lx * sn + ly * c];
          };
          const poly = [[-B.rt, -B.h], [-B.rb, 0], [B.rb, 0], [B.rt, -B.h]].map(tf);
          const areaBelow = (Y) => {
            let out = [];
            for (let i = 0; i < poly.length; i++) {
              const a = poly[i], b = poly[(i + 1) % poly.length], ia = a[1] >= Y, ib2 = b[1] >= Y;
              if (ia) out.push(a);
              if (ia !== ib2) {
                const tt = (Y - a[1]) / (b[1] - a[1]);
                out.push([a[0] + (b[0] - a[0]) * tt, Y]);
              }
            }
            let ar = 0;
            for (let i = 0; i < out.length; i++) {
              const a = out[i], b = out[(i + 1) % out.length];
              ar += a[0] * b[1] - b[0] * a[1];
            }
            return Math.abs(ar) / 2;
          };
          const full = areaBelow(-1e4), want = full * clamp(st.vb / B.cap, 0, 1);
          g.save();
          g.beginPath();
          poly.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
          g.closePath();
          g.fillStyle = "rgba(220,240,255,.16)";
          g.fill();
          if (want > 1) {
            let lo = Math.min(...poly.map((q) => q[1])), hi = Math.max(...poly.map((q) => q[1]));
            for (let i = 0; i < 30; i++) {
              const m = (lo + hi) / 2;
              if (areaBelow(m) > want) lo = m;
              else hi = m;
            }
            g.clip();
            g.fillStyle = "#efe6cf";
            g.fillRect(0, lo, W, H);
            g.fillStyle = "#fffaf0";
            g.fillRect(0, lo, W, 3);
          }
          g.restore();
          g.lineJoin = g.lineCap = "round";
          for (const [pc, pw] of [["rgba(24,44,58,.75)", 7.4], ["#e4f6ff", 4.4]]) {
            g.lineWidth = pw;
            g.strokeStyle = pc;
            g.beginPath();
            g.moveTo(poly[0][0], poly[0][1]);
            g.lineTo(poly[1][0], poly[1][1]);
            g.lineTo(poly[2][0], poly[2][1]);
            g.lineTo(poly[3][0], poly[3][1]);
            g.stroke();
          }
          if (st.phase === "transfer" && st.vb > 1 && k > 0.42) {
            const lip = poly[0], sy = BOT - A.level(Math.min(st.va, A.cap));
            g.fillStyle = "#efe6cf";
            g.fillRect(lip[0] - 3, lip[1], 6, Math.max(0, sy - lip[1]));
          }
        }
        panel(g, A.x - 44, BOT + 18, 88, 26, 8);
        panel(g, B.x - 44, BOT + 18, 88, 26, 8);
        g.fillStyle = "#f6ead0";
        g.font = '700 14px "Fredoka",sans-serif';
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("Fill this", A.x, BOT + 31);
        g.fillText("Pour cup", B.x, BOT + 31);
      }
    };
  }
};
var LIVE = {};
var botLive = (b) => LIVE[b.n] || { p: 0 };
var BRANCH = {
  id: "branch-leap",
  name: "Branch Leap",
  rules: "Climb the tree for as long as the clock runs. Branches stick out to the left or right, and you can see which way the next one goes. Tap Left or Right (or the arrow keys) to jump to it. Jump the wrong way and you slip and lose a moment. Coconuts fall down one side of the trunk: get hit and you get knocked down 3 branches. The tree never ends: whoever is highest when time runs out wins.",
  settings: [
    { id: "time", label: "Time limit (seconds)", type: "number", def: 60, min: 15, max: 600 },
    { id: "nuts", label: "Falling coconuts", type: "select", def: "some", opts: ["none", "some", "lots"] },
    { id: "adv", label: "Advantage: start 5 branches up", type: "check", def: false }
  ],
  noTime: true,
  score: (s) => s.lv || 0,
  label: (p, s) => "Branch " + (s.lv || 0),
  makeBot: (n, r, o) => ({ n, rate: 1.5 + r() * 1.1, bonk: { none: 0, some: 9, lots: 5 }[o.nuts] ?? 9, ph: r() * 5 }),
  bot: (b, t) => {
    const bonks = b.bonk ? Math.floor((t + b.ph) / (b.bonk * (1 + Math.sin(b.ph) * 0.3))) : 0;
    const lv = Math.max(0, Math.floor(b.rate * t - bonks * 3.6));
    return { lv, p: Math.min(0.99, lv / 150) };
  },
  mount(api) {
    const o = api.opts, r = mkRng(api.seed), GAP = 54, NUTS = { none: 0, some: 1, lots: 2 }[o.nuts] ?? 1;
    const side = [1];
    const sideOf = (i) => {
      while (side.length <= i) side.push(r() < 0.5 ? -1 : 1);
      return side[i];
    };
    const nuts = [];
    if (NUTS) {
      let tt = 2 + r() * 2;
      while (tt < api.limit) {
        nuts.push({ t: tt, side: r() < 0.5 ? -1 : 1 });
        tt += (NUTS === 2 ? 1.1 : 2) * (0.6 + r() * 0.8);
      }
    }
    const st = { lv: o.adv ? 5 : 0, best: o.adv ? 5 : 0, stun: 0, slip: 0, hopT: 0, cam: 0, flash: "", flashT: 0, hits: 0 };
    api.ctrl(`<button class="big" id="blL" style="min-width:140px">◀ Left</button><button class="big" id="blR" style="min-width:140px">Right ▶</button>`);
    const report = () => api.report({ lv: st.lv, p: Math.min(0.99, st.lv / 150) });
    report();
    const jump = (d) => {
      if (!api.live() || st.stun > 0) return;
      if (sideOf(st.lv + 1) === d) {
        st.lv++;
        st.hopT = 0.14;
        SFX.tap();
        report();
      } else {
        st.stun = 0.55;
        st.slip = 0.55;
        st.flash = "Wrong way!";
        st.flashT = 0.6;
        SFX.bad();
      }
    };
    $("blL").addEventListener("pointerdown", (e) => {
      e.preventDefault();
      jump(-1);
    });
    $("blR").addEventListener("pointerdown", (e) => {
      e.preventDefault();
      jump(1);
    });
    api.on("pointerdown", (e) => {
      const [x] = local(e);
      jump(x < W / 2 ? -1 : 1);
    });
    api.key((k) => {
      if (k === "ArrowLeft" || k === "a" || k === "A") jump(-1);
      if (k === "ArrowRight" || k === "d" || k === "D") jump(1);
    });
    const TX = W / 2, TW = 34, BASEY = 500, yOfLv = (lv) => BASEY - lv * GAP;
    const vr = mkRng(7731);
    const mk = (w, h, fn) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      fn(c.getContext("2d"));
      return c;
    };
    const hx = (s) => [1, 3, 5].map((i) => parseInt(s.substr(i, 2), 16));
    const mixc = (a, b, k) => {
      const A = hx(a), B = hx(b);
      return A.map((v, i) => Math.round(v + (B[i] - v) * k));
    };
    const rgb = (a) => `rgb(${a[0]},${a[1]},${a[2]})`;
    const sm = (v, a, b) => {
      const k = clamp((v - a) / (b - a), 0, 1);
      return k * k * (3 - 2 * k);
    };
    const cloudSpr = (w, h) => mk(w, h, (c) => {
      const n = 7 + Math.floor(vr() * 4), P = [];
      for (let k = 0; k < n; k++) {
        const u = k / (n - 1), r2 = h * (0.2 + vr() * 0.18) * (1 - Math.abs(u - 0.5) * 0.55);
        P.push({ x: w * (0.16 + 0.68 * u) + (vr() - 0.5) * w * 0.05, r: r2, y: h - r2 * 0.8 - vr() * h * 0.14 });
      }
      for (let pass = 0; pass < 2; pass++) for (const q of P) {
        const col = pass ? "255,255,255" : "150,176,208", y = q.y + (pass ? 0 : q.r * 0.22);
        const gr = c.createRadialGradient(q.x, y, 0, q.x, y, q.r);
        gr.addColorStop(0, `rgba(${col},.96)`);
        gr.addColorStop(0.55, `rgba(${col},.8)`);
        gr.addColorStop(1, `rgba(${col},0)`);
        c.fillStyle = gr;
        c.beginPath();
        c.arc(q.x, y, q.r, 0, 7);
        c.fill();
      }
    });
    const CS = [cloudSpr(150, 64), cloudSpr(210, 84), cloudSpr(112, 50), cloudSpr(260, 96)];
    const clouds = [];
    for (let i = 0; i < 16; i++) {
      const par = [0.1, 0.22, 0.4][i % 3];
      clouds.push({ s: CS[Math.floor(vr() * 4)], x: vr() * (W + 320), y: vr() * (H + 240), par, v: (2 + vr() * 5) * (1 + par * 3), sc: 0.55 + par * 1.4 });
    }
    const stars = [];
    for (let i = 0; i < 130; i++) stars.push({ x: vr() * W, y: vr() * H, r: 0.6 + vr() * 1.5, ph: vr() * 6.3 });
    const leafP = ["#256b2c", "#2f7d32", "#3f9a3c", "#58b64a", "#7acb5a"];
    const leaf = (c, len, ang, ci) => {
      c.save();
      c.rotate(ang);
      c.fillStyle = leafP[ci];
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(len * 0.5, -len * 0.4, len, 0);
      c.quadraticCurveTo(len * 0.5, len * 0.4, 0, 0);
      c.fill();
      c.fillStyle = "rgba(0,0,0,.16)";
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(len * 0.5, len * 0.4, len, 0);
      c.quadraticCurveTo(len * 0.5, len * 0.08, 0, 0);
      c.fill();
      c.strokeStyle = "rgba(255,255,255,.28)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(len * 0.08, 0);
      c.lineTo(len * 0.9, 0);
      c.stroke();
      c.restore();
    };
    const fol = mk(96, 70, (c) => {
      c.translate(10, 35);
      const ls = [];
      for (let k = 0; k < 17; k++) ls.push({ a: (vr() - 0.5) * 2.5, l: 26 + vr() * 26, c: Math.floor(vr() * 5) });
      ls.sort((a, b) => a.c - b.c);
      ls.forEach((q) => leaf(c, q.l, q.a, q.c));
    });
    const bark = mk(34, 128, (c) => {
      const gr = c.createLinearGradient(0, 0, 34, 0);
      gr.addColorStop(0, "#4a2e17");
      gr.addColorStop(0.3, "#8d5f36");
      gr.addColorStop(0.55, "#7a5030");
      gr.addColorStop(1, "#43280f");
      c.fillStyle = gr;
      c.fillRect(0, 0, 34, 128);
      for (let k = 0; k < 16; k++) {
        const x = 3 + vr() * 28, y = 6 + vr() * 100, l = 10 + vr() * 18;
        c.strokeStyle = vr() < 0.5 ? "rgba(40,22,8,.55)" : "rgba(190,140,90,.25)";
        c.lineWidth = 1 + vr() * 1.4;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + (vr() - 0.5) * 5, y + l / 2, x + (vr() - 0.5) * 3, y + l);
        c.stroke();
      }
      c.fillStyle = "rgba(30,16,6,.5)";
      c.beginPath();
      c.ellipse(20, 60, 5, 3.5, 0, 0, 7);
      c.fill();
      c.strokeStyle = "rgba(30,16,6,.6)";
      c.stroke();
    });
    let barkPat = null;
    const SKY = [[0, "#3f9fe6", "#d6f1fb"], [26, "#3b86d4", "#fbd9a0"], [44, "#3a3f9a", "#e68a7c"], [64, "#141a52", "#4a3a7a"], [90, "#04051a", "#0c1040"]];
    const skyAt = (a) => {
      let i = 0;
      while (i < SKY.length - 2 && a > SKY[i + 1][0]) i++;
      const A = SKY[i], B = SKY[i + 1], k = clamp((a - A[0]) / (B[0] - A[0]), 0, 1);
      return [rgb(mixc(A[1], B[1], k)), rgb(mixc(A[2], B[2], k))];
    };
    const hill = (g, base, amp, ph, col, a) => {
      g.globalAlpha = a;
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W + 12; x += 12) g.lineTo(x, base - amp * (Math.sin(x * 0.018 + ph) + 0.5 * Math.sin(x * 0.043 + ph * 2)));
      g.lineTo(W, H);
      g.fill();
      g.globalAlpha = 1;
    };
    const FOLD = (g, x, y, s, rot, d) => {
      g.save();
      g.translate(x, y);
      g.scale(d * s, s);
      g.rotate(rot);
      g.drawImage(fol, -10, -35);
      g.restore();
    };
    return {
      frame(t, dt) {
        const g = api.g;
        if (st.stun > 0) st.stun -= dt;
        if (st.slip > 0) st.slip -= dt;
        if (st.hopT > 0) st.hopT -= dt;
        if (api.live()) for (const n of nuts) {
          if (n.hit || n.done || t < n.t) continue;
          if (n.y0 == null) n.y0 = -st.cam - 60;
          n.y = n.y0 + (t - n.t) * 430;
          if (n.y > H - st.cam + 40) {
            n.done = true;
            continue;
          }
          if (st.lv > 0 && n.side === sideOf(st.lv) && Math.abs(n.y - (yOfLv(st.lv) - 20)) < 18) {
            n.hit = true;
            st.lv = Math.max(0, st.lv - 3);
            st.stun = 0.9;
            st.hits++;
            st.flash = "Bonk! Down 3";
            st.flashT = 1;
            SFX.bad();
            report();
          }
        }
        const target = Math.max(0, st.lv * GAP - 90);
        st.cam += (target - st.cam) * Math.min(1, dt * 6);
        const off = st.cam;
        const alt = off / GAP;
        const [s0, s1] = skyAt(alt);
        const gr = g.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, s0);
        gr.addColorStop(1, s1);
        g.fillStyle = gr;
        g.fillRect(0, 0, W, H);
        const starA = sm(alt, 40, 78);
        if (starA > 0) {
          for (const s of stars) {
            const y = (s.y + off * 0.06) % H;
            g.globalAlpha = starA * (0.45 + 0.55 * Math.sin(t * 2 + s.ph) * Math.sin(t * 2 + s.ph));
            g.fillStyle = "#fff";
            g.fillRect(s.x, y, s.r, s.r);
          }
          g.globalAlpha = 1;
          const sk = t % 8 / 0.7;
          if (sk < 1 && alt > 70) {
            const sx = 40 + Math.floor(t / 8) * 97 % 260, sy = 40 + Math.floor(t / 8) * 53 % 160;
            g.strokeStyle = `rgba(255,255,255,${1 - sk})`;
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(sx + sk * 90, sy + sk * 50);
            g.lineTo(sx + sk * 90 - 26, sy + sk * 50 - 14);
            g.stroke();
          }
        }
        const sunA = 1 - sm(alt, 18, 50);
        if (sunA > 0) {
          const sy = 84 + off * 0.25, sg = g.createRadialGradient(W - 64, sy, 4, W - 64, sy, 110);
          sg.addColorStop(0, `rgba(255,247,200,${sunA})`);
          sg.addColorStop(0.25, `rgba(255,226,140,${0.55 * sunA})`);
          sg.addColorStop(1, "rgba(255,220,140,0)");
          g.fillStyle = sg;
          g.fillRect(0, 0, W, H);
          g.fillStyle = `rgba(255,252,225,${sunA})`;
          g.beginPath();
          g.arc(W - 64, sy, 22, 0, 7);
          g.fill();
        }
        const mp = clamp((alt - 52) / 50, 0, 1);
        if (mp > 0) {
          const my = H + 70 - mp * (H - 120), mx = W - 72, mg = g.createRadialGradient(mx, my, 10, mx, my, 70);
          mg.addColorStop(0, "rgba(230,235,255,.35)");
          mg.addColorStop(1, "rgba(230,235,255,0)");
          g.fillStyle = mg;
          g.fillRect(mx - 80, my - 80, 160, 160);
          const bg = g.createRadialGradient(mx - 8, my - 8, 4, mx, my, 30);
          bg.addColorStop(0, "#fffef2");
          bg.addColorStop(1, "#c9ccd8");
          g.fillStyle = bg;
          g.beginPath();
          g.arc(mx, my, 30, 0, 7);
          g.fill();
          g.fillStyle = "rgba(120,125,145,.35)";
          [[-9, -6, 6], [8, 4, 8], [-4, 12, 4], [10, -12, 3.5]].forEach((c) => {
            g.beginPath();
            g.arc(mx + c[0], my + c[1], c[2], 0, 7);
            g.fill();
          });
        }
        const pp = clamp((alt - 98) / 60, 0, 1);
        if (pp > 0) {
          const py = H + 90 - pp * (H * 0.82), px = 64;
          g.save();
          g.translate(px, py);
          g.rotate(-0.4);
          const pg = g.createRadialGradient(-10, -10, 4, 0, 0, 34);
          pg.addColorStop(0, "#ffb27a");
          pg.addColorStop(1, "#a24a6a");
          g.strokeStyle = "rgba(255,220,180,.55)";
          g.lineWidth = 5;
          g.beginPath();
          g.ellipse(0, 0, 56, 13, 0, Math.PI, 2 * Math.PI);
          g.stroke();
          g.fillStyle = pg;
          g.beginPath();
          g.arc(0, 0, 32, 0, 7);
          g.fill();
          g.beginPath();
          g.ellipse(0, 0, 56, 13, 0, 0, Math.PI);
          g.stroke();
          g.restore();
        }
        const cA = 1 - sm(alt, 36, 80);
        if (cA > 0) {
          const per = H + 240;
          for (const c of clouds) {
            const sy = ((c.y + off * c.par) % per + per) % per - 120, sx = (c.x + t * c.v) % (W + 320) - 160;
            g.globalAlpha = cA * (0.45 + c.par * 1.3 > 1 ? 1 : 0.45 + c.par * 1.3);
            g.drawImage(c.s, sx, sy, c.s.width * c.sc, c.s.height * c.sc);
          }
          g.globalAlpha = 1;
        }
        const hA = 1 - sm(alt, 4, 24);
        if (hA > 0) {
          hill(g, 470 + off * 0.3, 16, 1, "#8fcf9a", hA);
          hill(g, 500 + off * 0.5, 14, 4, "#6cb87a", hA);
        }
        g.save();
        g.translate(0, off);
        const top = -off - 40, bot = H - off + 40;
        if (!barkPat) barkPat = g.createPattern(bark, "repeat");
        g.fillStyle = barkPat;
        g.fillRect(TX - TW / 2, top, TW, bot - top);
        g.fillStyle = "rgba(0,0,0,.28)";
        g.fillRect(TX - TW / 2, top, 2, bot - top);
        g.fillRect(TX + TW / 2 - 2, top, 2, bot - top);
        g.fillStyle = "#4e9a3a";
        g.fillRect(0, BASEY + 20, W, 200);
        g.fillStyle = "#3a7f2c";
        g.fillRect(0, BASEY + 20, W, 5);
        g.fillStyle = "#62b44a";
        for (let x = 4; x < W; x += 13) g.fillRect(x, BASEY + 14 + x * 7 % 5, 2, 7);
        const lo = Math.max(1, Math.floor((BASEY - bot) / GAP)), hi = Math.ceil((BASEY - top) / GAP);
        g.textAlign = "center";
        g.textBaseline = "middle";
        for (let i = lo; i <= hi; i++) {
          const y = yOfLv(i), d2 = sideOf(i), hv = (i * 2654435761 >>> 0) % 1e3 / 1e3;
          g.fillStyle = "#6b4423";
          g.beginPath();
          g.moveTo(TX + d2 * TW / 2, y - 6);
          g.quadraticCurveTo(TX + d2 * (TW / 2 + 50), y - 7 - hv * 3, TX + d2 * (TW / 2 + 92), y - 3);
          g.lineTo(TX + d2 * (TW / 2 + 92), y + 2);
          g.quadraticCurveTo(TX + d2 * (TW / 2 + 50), y + 5, TX + d2 * TW / 2, y + 9);
          g.fill();
          g.strokeStyle = "rgba(190,140,90,.55)";
          g.lineWidth = 1.5;
          g.beginPath();
          g.moveTo(TX + d2 * TW / 2, y - 5);
          g.quadraticCurveTo(TX + d2 * (TW / 2 + 50), y - 6 - hv * 3, TX + d2 * (TW / 2 + 90), y - 3);
          g.stroke();
          FOLD(g, TX + d2 * (TW / 2 + 50), y + 2, 0.5 + hv * 0.12, 0.9 * d2 + 0.2, d2);
          FOLD(g, TX + d2 * (TW / 2 + 88), y - 3, 0.78 + hv * 0.12, -0.15, d2);
          FOLD(g, TX + d2 * (TW / 2 + 74), y + 4, 0.52, 1.2, d2);
          if (i % 10 === 0) {
            g.fillStyle = "rgba(255,255,255,.85)";
            g.font = '700 12px "Fredoka",sans-serif';
            g.fillText(i, TX, y + 2);
          }
          if (i === st.lv + 1 && api.live()) {
            g.strokeStyle = "rgba(255,255,255,.7)";
            g.lineWidth = 2;
            g.setLineDash([4, 4]);
            g.strokeRect(TX + (d2 < 0 ? -TW / 2 - 96 : TW / 2), y - 16, 96, 28);
            g.setLineDash([]);
          }
        }
        nuts.forEach((n) => {
          if (n.done || n.hit || t < n.t || n.y == null) return;
          const x = TX + n.side * (TW / 2 + 50);
          g.strokeStyle = "rgba(255,255,255,.22)";
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(x, n.y - 12);
          g.lineTo(x, n.y - 34);
          g.stroke();
          const cg = g.createRadialGradient(x - 3, n.y - 4, 1, x, n.y, 12);
          cg.addColorStop(0, "#9a6a40");
          cg.addColorStop(1, "#4a2c14");
          g.fillStyle = cg;
          g.beginPath();
          g.arc(x, n.y, 11, 0, 7);
          g.fill();
          g.fillStyle = "#2a170a";
          [[-3, 1], [3, 1], [0, 6]].forEach((e) => {
            g.beginPath();
            g.arc(x + e[0], n.y + e[1] - 1, 1.6, 0, 7);
            g.fill();
          });
        });
        const d = sideOf(st.lv), cy = yOfLv(st.lv) - 20 - (st.hopT > 0 ? Math.sin(st.hopT / 0.14 * Math.PI) * 10 : 0) + (st.slip > 0 ? Math.sin(st.slip * 30) * 3 : 0), cx = TX + d * (TW / 2 + 56);
        if (!drawAv(g, cx, cy + 21, 58, { flip: d > 0, frame: st.hopT > 0 ? 2 : 0, pose: st.stun > 0 ? "stunned" : st.hopT > 0 ? "jump" : "neutral" })) {
          g.fillStyle = "rgba(0,0,0,.2)";
          g.beginPath();
          g.ellipse(cx, cy + 20, 11, 3, 0, 0, 7);
          g.fill();
          g.fillStyle = "#2f6ea8";
          g.fillRect(cx - 7, cy + 4, 14, 14);
          g.fillStyle = "#ff8a2a";
          rrect(g, cx - 9, cy - 10, 18, 16, 5);
          g.fill();
          g.fillStyle = "#e8b088";
          g.beginPath();
          g.arc(cx, cy - 18, 9, 0, 7);
          g.fill();
          g.fillStyle = "#3b2410";
          g.beginPath();
          g.arc(cx, cy - 21, 9, Math.PI, 0);
          g.fill();
          g.fillStyle = "#ff6b5b";
          g.fillRect(cx - 10, cy - 23, 20, 4);
        }
        if (st.stun > 0) {
          g.fillStyle = "#ffd34a";
          g.font = "14px sans-serif";
          g.fillText("★", cx - 10 + Math.sin(t * 12) * 6, cy - (CUR.av ? 44 : 34));
        }
        g.restore();
        panel(g, 8, 8, W - 16, 34, 10);
        g.fillStyle = "#f6ead0";
        g.font = '700 15px "Fredoka",sans-serif';
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(`Branch ${st.lv}` + (st.hits ? ` · bonked ${st.hits}×` : ""), W / 2, 25);
        if (st.flashT > 0) {
          st.flashT -= dt;
          g.globalAlpha = Math.min(1, st.flashT * 2);
          g.fillStyle = "#ff6b5b";
          g.font = '26px "Lilita One",sans-serif';
          g.fillText(st.flash, W / 2, 90);
          g.globalAlpha = 1;
        }
      }
    };
  }
};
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
var CHOP = {
  id: "coconut-chop",
  name: "Coconut Chop",
  rules: "Chop down your coconut tree as fast as you can. Every tap of Chop (or the space bar) is one swing of the axe. Just mash. First tree to fall wins; if time runs out, the deepest cut wins.",
  settings: [
    { id: "time", label: "Time limit (seconds)", type: "number", def: 45, min: 10, max: 300 },
    { id: "chops", label: "Chops to fell the tree", type: "number", def: 120, min: 20, max: 600 },
    { id: "adv", label: "Advantage: tree starts 15% chopped", type: "check", def: false }
  ],
  botTime: (o) => (Number(o.chops) || 120) / 7.2,
  label: (p, s) => s.done ? "Timber!" : Math.round(p * 100) + "% chopped",
  mount(api) {
    const o = api.opts, N = clamp(Number(o.chops) || 120, 20, 600);
    const st = { n: o.adv ? Math.round(N * 0.15) : 0, swing: 0, chips: [], fall: 0, rate: [], shake: 0 };
    api.ctrl(`<button class="big" id="chChop" style="min-width:220px;min-height:80px;font-size:28px">CHOP!</button>`);
    const report = () => api.report({ p: st.n >= N ? 1 : Math.min(0.99, st.n / N), done: st.n >= N });
    report();
    const chop = () => {
      if (!api.live() || st.n >= N) return;
      st.n++;
      st.swing = 1;
      st.shake = 0.12;
      st.rate.push(performance.now());
      tone(180 + Math.random() * 60, 0.05, "square", 0.05, 0.6);
      for (let i = 0; i < 3; i++) st.chips.push({ x: 150, y: 430, vx: -40 - Math.random() * 120, vy: -120 - Math.random() * 160, l: 0.8 });
      report();
      if (st.n >= N) {
        SFX.win();
        api.finish();
      }
    };
    $("chChop").addEventListener("pointerdown", (e) => {
      e.preventDefault();
      chop();
    });
    api.on("pointerdown", () => chop());
    api.key((k) => {
      if (k === " " || k === "Enter") chop();
    });
    return {
      frame(t, dt) {
        const g = api.g;
        const k = st.n / N;
        if (st.n >= N) st.fall = Math.min(1, st.fall + dt * 1.2);
        st.swing = Math.max(0, st.swing - dt * 7);
        st.shake = Math.max(0, st.shake - dt);
        const now = performance.now();
        st.rate = st.rate.filter((x) => now - x < 1e3);
        scene(g, "cove", 0, "#86cde8");
        const bx = 180, by = 440, sh = st.shake > 0 ? Math.sin(t * 80) * 2 : 0;
        g.save();
        g.translate(bx + sh, by - 8);
        g.rotate(st.fall * st.fall * 1.45);
        spr(g, "cpalm", 0, 0);
        g.restore();
        spr(g, "stump", bx, by + 16);
        const nd = Math.min(27, k * 27);
        if (nd > 1) {
          g.beginPath();
          g.moveTo(bx - 16, by - 19);
          g.lineTo(bx - 15 + nd, by - 6);
          g.lineTo(bx - 16, by + 7);
          g.closePath();
          g.fillStyle = lin(g, bx - 16, 0, bx + 14, 0, "#fff0c4", "#d99a52");
          g.fill();
          g.strokeStyle = "#22180f";
          g.lineWidth = 2;
          g.stroke();
          g.strokeStyle = "rgba(120,70,24,.5)";
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(bx - 14, by - 10);
          g.lineTo(bx - 17 + nd * 0.8, by - 6);
          g.moveTo(bx - 14, by);
          g.lineTo(bx - 17 + nd * 0.8, by - 5);
          g.stroke();
        }
        st.chips.forEach((c) => {
          c.vy += 500 * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.l -= dt;
          g.save();
          g.globalAlpha = Math.max(0, Math.min(1, c.l * 2));
          g.translate(c.x, c.y);
          g.rotate(c.x * 0.2);
          g.fillStyle = "#f3d79c";
          g.fillRect(-3.4, -2, 6.8, 4);
          g.strokeStyle = "#5a3414";
          g.lineWidth = 1;
          g.strokeRect(-3.4, -2, 6.8, 4);
          g.restore();
        });
        st.chips = st.chips.filter((c) => c.l > 0);
        const px = 112, py = 458;
        const cpn = st.fall > 0 ? "cheer" : st.swing > 0.45 ? "axswing" : st.rate.length ? "axup" : "axdown";
        const cp = drawAv(g, px - 4, py + 17, 86, { flip: true, pose: cpn });
        if (!cp) {
          g.fillStyle = "#2f6ea8";
          g.fillRect(px - 8, py - 10, 16, 26);
          g.fillStyle = "#ff8a2a";
          rrect(g, px - 11, py - 36, 22, 28, 6);
          g.fill();
          g.fillStyle = "#e8b088";
          g.beginPath();
          g.arc(px, py - 48, 11, 0, 7);
          g.fill();
          g.fillStyle = "#3b2410";
          g.beginPath();
          g.arc(px, py - 52, 11, Math.PI, 0);
          g.fill();
        }
        if (cp !== "pose") {
          g.save();
          g.translate(px + 6, py - 30);
          g.rotate(-1.6 + (1 - st.swing) * 1.5);
          spr(g, "axe", 0, 0, 0.9);
          g.restore();
        }
        panel(g, 16, 12, W - 32, 58, 12);
        bar(g, 30, 45, W - 60, 15, k);
        g.fillStyle = "#f6ead0";
        g.font = '700 15px "Fredoka",sans-serif';
        g.textAlign = "left";
        g.textBaseline = "middle";
        g.fillText(`${Math.min(st.n, N)} / ${N} chops`, 30, 30);
        g.textAlign = "right";
        g.fillText(`${st.rate.length} per second`, W - 30, 30);
        if (st.fall > 0) {
          txt(g, "TIMBER!", W / 2, 150, 52, "#ffd34a", "center", 10);
        }
      }
    };
  }
};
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
var castaway = (g, x, y, s = 1, shirt = "#ff8a2a", walk, pose) => {
  if (drawAv(g, x, y + 2, 64 * s, { walk, pose })) return;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = "rgba(0,0,0,.25)";
  g.beginPath();
  g.ellipse(0, 2, 12, 4, 0, 0, 7);
  g.fill();
  g.fillStyle = "#2f6ea8";
  g.fillRect(-7, -16, 6, 16);
  g.fillRect(1, -16, 6, 16);
  g.fillStyle = shirt;
  rrect(g, -10, -40, 20, 26, 6);
  g.fill();
  g.fillStyle = "#e8b088";
  g.beginPath();
  g.arc(0, -50, 10, 0, 7);
  g.fill();
  g.fillStyle = "#3b2410";
  g.beginPath();
  g.arc(0, -54, 10, Math.PI, 0);
  g.fill();
  g.restore();
};
var lightPlan = (seed) => {
  const r = mkRng(seed + 77), segs = [{ c: "green", from: 0, to: 3 }];
  let t = 3;
  while (t < 1e3) {
    const red = 1.8 + r() * 1.7;
    segs.push({ c: "red", from: t, to: t + red });
    t += red;
    const gr = 1.3 + r() * 3.2;
    segs.push({ c: "green", from: t, to: t + gr });
    t += gr;
  }
  return segs;
};
var REDLIGHT = {
  id: "red-light",
  name: "Red Light, Green Light",
  rules: "Race up the beach to the tiki. Hold Run (or the space bar) to move. When the tiki turns around and its eyes glow red, let go right away. Get caught moving on red and you go back to the start. First one to touch the tiki wins; if time runs out, whoever got furthest wins.",
  settings: [
    { id: "time", label: "Time limit (seconds)", type: "number", def: 75, min: 30, max: 300 },
    { id: "caught", label: "Caught on red sends you", type: "select", def: "to the start", opts: ["to the start", "back halfway"] },
    { id: "speed", label: "Run speed", type: "select", def: "normal", opts: ["slow", "normal", "fast"] },
    { id: "adv", label: "Advantage: the first catch is forgiven", type: "check", def: false }
  ],
  botTime: (o) => ({ slow: 40, normal: 30, fast: 22 })[o.speed] || 30,
  makeBot: (n, r, o) => ({ n, rate: ({ slow: 5.5, normal: 7.5, fast: 10 }[o.speed] || 7.5) * (0.35 + r() * 0.3), catchAt: r() < 0.45 ? 6 + r() * 30 : 1e9, half: o.caught === "back halfway" }),
  bot: (b, t) => {
    let d = t * b.rate;
    if (t > b.catchAt) d = (b.half ? b.catchAt * b.rate * 0.5 : 0) + (t - b.catchAt - 1) * b.rate;
    d = clamp(d, 0, 100);
    if (d >= 100) {
      const at = b.catchAt < 1e9 ? b.catchAt + 1 + (100 - (b.half ? b.catchAt * b.rate * 0.5 : 0)) / b.rate : 100 / b.rate;
      return { p: 1, done: true, at, d: 100 };
    }
    return { p: Math.min(0.99, d / 100), d: Math.round(d) };
  },
  label: (p, s) => s.done ? "Touched the tiki" : Math.round(s.d != null ? s.d : p * 100) + "% up the beach" + (s.k ? " · caught " + s.k + "×" : ""),
  mount(api) {
    const o = api.opts, segs = lightPlan(api.seed), SPD = { slow: 5.5, normal: 7.5, fast: 10 }[o.speed] || 7.5, GRACE = 0.3;
    const st = { d: 0, k: 0, free: o.adv ? 1 : 0, hold: false, flash: 0, flashTxt: "", fin: false, dust: [], run: 0 };
    const lightAt = (t) => {
      if (t < 0) return { c: "wait", f: 0 };
      for (const s of segs) if (t >= s.from && t < s.to) return { c: s.c === "green" && s.to - t < 0.65 ? "yellow" : s.c, f: t - s.from };
      return { c: "green", f: 0 };
    };
    api.ctrl(`<button class="big" id="rlRun" style="min-width:240px;min-height:84px;font-size:26px;touch-action:none">HOLD TO RUN</button>`);
    const btn = $("rlRun");
    const down = (e) => {
      e && e.preventDefault();
      st.hold = true;
      btn.classList.add("sel");
    }, up = () => {
      st.hold = false;
      btn.classList.remove("sel");
    };
    btn.addEventListener("pointerdown", down);
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointerleave", up);
    btn.addEventListener("pointercancel", up);
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
    api.key((k) => {
      if (k === " ") st.hold = true;
    });
    api.keyUp((k) => {
      if (k === " ") up();
    });
    const report = () => api.report({ p: st.fin ? 1 : Math.min(0.99, st.d / 100), d: Math.round(st.d), k: st.k, done: st.fin });
    report();
    return {
      frame(t, dt) {
        const g = api.g, L = lightAt(t);
        if (api.live() && !st.fin && st.hold) {
          if (L.c === "red" && L.f > GRACE) {
            if (st.free > 0) {
              st.free--;
              st.flashTxt = "Forgiven! Freeze!";
              st.flash = 1.4;
              up();
            } else {
              st.k++;
              st.d = o.caught === "back halfway" ? st.d * 0.5 : 0;
              st.flashTxt = o.caught === "back halfway" ? "CAUGHT! Back halfway" : "CAUGHT! Back to the start";
              st.flash = 1.6;
              up();
              SFX.bad();
              report();
            }
          } else {
            st.d = Math.min(100, st.d + SPD * dt);
            st.run += dt;
            if (Math.random() < dt * 14) st.dust.push({ x: 0, y: 0, l: 0.5, vx: (Math.random() - 0.5) * 30 });
            if (st.d >= 100) {
              st.fin = true;
              SFX.win();
              report();
              api.finish();
            } else report();
          }
        }
        scene(g, "lane", 0, "#ecd08a");
        const red = L.c === "red", gl = red ? "#ff3b2a" : L.c === "yellow" ? "#ffd34a" : "#3fd36a";
        spr(g, "ped", 180, 176, 0.9);
        txt(g, "FINISH", 180, 192, 13, "#fff");
        if (red || L.c === "yellow") {
          const rg = g.createRadialGradient(180, 92, 10, 180, 92, red ? 92 : 70);
          rg.addColorStop(0, red ? "rgba(255,59,42,.55)" : "rgba(255,211,74,.4)");
          rg.addColorStop(1, "rgba(255,59,42,0)");
          g.fillStyle = rg;
          g.fillRect(80, 0, 200, 190);
        }
        const pf = red ? "face_angry" : L.c === "yellow" ? "face_scared" : "face_happy", shk = red ? Math.sin(t * 30) * 1.6 : 0;
        if (!drawFace(g, "survivorhost", pf, 180 + shk, 98, 104)) {
          g.fillStyle = "#e8b088";
          g.beginPath();
          g.arc(180, 98, 34, 0, 7);
          g.fill();
          g.fillStyle = "#2a1808";
          g.beginPath();
          g.arc(168, 92, 4, 0, 7);
          g.arc(192, 92, 4, 0, 7);
          g.fill();
          g.fillRect(166, 112, 28, 4);
        }
        const lc = { wait: "#9aa", green: "#3fd36a", yellow: "#ffd34a", red: "#ff4b3a" }[L.c];
        panel(g, W - 118, 62, 106, 38, 19);
        glow(g, W - 96, 81, 24, L.c === "red" ? "255,70,50" : L.c === "yellow" ? "255,210,80" : "70,230,120", 0.55);
        ball(g, W - 96, 81, 10.6, L.c === "wait" ? "#99a0a8" : lc);
        g.fillStyle = "#f6ead0";
        g.font = '700 15px "Fredoka",sans-serif';
        g.textAlign = "left";
        g.textBaseline = "middle";
        g.fillText({ wait: "READY", green: "GO", yellow: "GO", red: "STOP" }[L.c], W - 80, 81);
        const y = 520 - st.d / 100 * 340, bob = st.hold && api.live() ? Math.abs(Math.sin(st.run * 14)) * 4 : 0;
        st.dust.forEach((d) => {
          d.l -= dt;
          d.x += d.vx * dt;
          d.y += 20 * dt;
          puffs(g, 180 + d.x, y + 4 + d.y, 9, Math.max(0, d.l * 1.5), "196,160,100");
        });
        st.dust = st.dust.filter((d) => d.l > 0);
        castaway(g, 180, y, 1.1 + st.d / 400 * -1, "#ff8a2a", st.hold && api.live() ? st.run * 10 : void 0, st.fin ? "cheer" : st.flash > 0 ? "stunned" : st.hold && api.live() ? void 0 : api.live() ? "tiptoe" : "neutral");
        hud(g, Math.floor(st.d) + "% up the beach", st.k ? "Caught " + st.k + "×" : st.free ? "1 free catch" : "");
        if (st.flash > 0) {
          st.flash -= dt;
          banner(g, st.flashTxt.replace("! ", "!\n"), "#ff6b5b", 300, 32);
        } else if (st.fin) banner(g, "TAG!\nYou touched it", "#ffd34a", 300, 36);
      }
    };
  }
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
var MT_COL = ["#ff4b5c", "#2fd6ff", "#38e08c", "#ffd23f", "#ff5fd2", "#8b3dff", "#ff9a3c", "#4fb3ff", "#c6ff4f"];
var MT_NOTE = [262, 294, 330, 392, 440, 523, 587, 659, 784];
var MEMORY = {
  id: "memory-tiles",
  name: "Memory Tiles",
  rules: "The carved stones light up one at a time, each with its own note. When it says Your turn, tap them back in the same order. Every level adds one more stone. One wrong tap and you are done. Highest level wins; if two players tie, whoever got there first wins.",
  settings: [
    { id: "time", label: "Time limit (seconds)", type: "number", def: 180, min: 30, max: 900 },
    { id: "start", label: "Stones in the first pattern", type: "number", def: 3, min: 2, max: 6 },
    { id: "speed", label: "Pattern speed", type: "select", def: "normal", opts: ["slow", "normal", "fast"] },
    { id: "adv", label: "Advantage: one wrong tap forgiven (the pattern replays)", type: "check", def: false }
  ],
  noTime: true,
  score: (s) => s.k || 0,
  label: (p, s) => (s.out ? "Out at level " : "Level ") + (s.lv || 0),
  endText: (y) => (y.out ? "Wrong stone! " : "") + "Level " + (y.lv || 0),
  makeBot: (n, r) => ({ n, target: 2 + Math.floor(r() * 9), per: 5 + r() * 3 }),
  bot: (b, t, L) => {
    const lv = Math.min(b.target, Math.floor(t / b.per)), at = lv * b.per;
    const out = lv >= b.target;
    return { lv, out, k: lv + 0.5 * (1 - at / L), p: Math.min(0.99, lv / 15), ended: out ? 1 : void 0 };
  },
  mount(api) {
    const o = api.opts, L = api.limit, r = mkRng(api.seed + 5), seq = Array.from({ length: 80 }, () => Math.floor(r() * 9)), N0 = clamp(Number(o.start) || 3, 2, 6);
    const SP = { slow: 1.3, normal: 1, fast: 0.75 }[o.speed] || 1;
    const st = { lv: 0, phase: "wait", pos: 0, q: [], lit: new Array(9).fill(0), free: o.adv ? 1 : 0, at: 0, out: false, msg: "", msgT: 0 };
    const report = () => api.report({ lv: st.lv, out: st.out, k: st.lv + 0.5 * (1 - st.at / L), p: Math.min(0.99, st.lv / 15) });
    report();
    const cell = (i) => {
      const c = i % 3, rw = Math.floor(i / 3);
      return [30 + c * 104, 130 + rw * 112, 92, 100];
    };
    const play = (i) => {
      st.lit[i] = 0.25;
      tone(MT_NOTE[i], 0.22, "triangle", 0.08);
    };
    const show = () => {
      const n = st.lv + N0, on = Math.max(0.26, 0.56 - st.lv * 0.028) * SP, gap = 0.17 * SP;
      st.phase = "show";
      st.q = [];
      let tt = api.t() + 0.5;
      for (let k = 0; k < n; k++) {
        st.q.push({ t: tt, i: seq[k], on });
        tt += on + gap;
      }
      st.q.push({ t: tt, i: -1 });
      st.msg = "Watch…";
    };
    const tap = (i) => {
      if (st.phase !== "input" || !api.live()) return;
      play(i);
      if (i !== seq[st.pos]) {
        if (st.free > 0) {
          st.free--;
          st.msg = "Forgiven! Watch again";
          st.msgT = 1.4;
          SFX.bad();
          st.phase = "pause";
          setTimeout(() => {
            if (!api.over()) show();
          }, 900);
          return;
        }
        st.out = true;
        st.phase = "out";
        SFX.bad();
        report();
        api.finish();
        return;
      }
      st.pos++;
      if (st.pos >= st.lv + N0) {
        st.lv++;
        st.at = api.t();
        SFX.good();
        report();
        st.phase = "pause";
        st.msg = "Nice!";
        setTimeout(() => {
          if (!api.over()) show();
        }, 700);
      }
    };
    api.on("pointerdown", (e) => {
      const [x, y] = local(e);
      for (let i = 0; i < 9; i++) {
        const [cx, cy, w, h] = cell(i);
        if (x >= cx && x <= cx + w && y >= cy && y <= cy + h) {
          tap(i);
          break;
        }
      }
    });
    api.key((k) => {
      const n = "123456789".indexOf(k);
      if (n >= 0) tap(n);
    });
    return {
      frame(t, dt) {
        const g = api.g;
        if (st.phase === "wait" && t >= 0) show();
        if (st.phase === "show") {
          while (st.q.length && t >= st.q[0].t) {
            const q = st.q.shift();
            if (q.i < 0) {
              st.phase = "input";
              st.pos = 0;
              st.msg = "Your turn";
            } else {
              st.lit[q.i] = q.on;
              tone(MT_NOTE[q.i], q.on, "triangle", 0.08);
            }
          }
        }
        scene(g, "temple", 0, "#22403a");
        cached(g, "mtslab", 340, 360, 6, 10, 116, (q) => {
          q.save();
          q.shadowColor = "rgba(0,0,0,.6)";
          q.shadowBlur = 20;
          q.fillStyle = "rgba(12,20,18,.72)";
          rrect(q, 4, 4, 332, 352, 20);
          q.fill();
          q.restore();
          q.strokeStyle = "rgba(217,166,83,.6)";
          q.lineWidth = 1.6;
          rrect(q, 6, 6, 328, 348, 18);
          q.stroke();
        });
        for (const pass of [0, 1]) for (let i = 0; i < 9; i++) {
          const [x, y, w, h] = cell(i);
          if (!pass) st.lit[i] = Math.max(0, st.lit[i] - dt);
          const on = st.lit[i] > 0;
          if (on !== !!pass) continue;
          if (!spr(g, "mt" + i + (on ? "on" : ""), x + 46, y + 50 + (on ? 2 : 0), on ? 0.98 : 1)) {
            g.fillStyle = on ? MT_COL[i] : "#4a4c46";
            rrect(g, x, y, w, h, 16);
            g.fill();
          }
        }
        hud(g, "Level " + st.lv, st.free ? "1 free miss" : "");
        st.msgT = Math.max(0, st.msgT - dt);
        g.fillStyle = "#f6ead0";
        g.font = '24px "Lilita One",sans-serif';
        g.textAlign = "center";
        g.textBaseline = "middle";
        txt(g, st.out ? "Wrong stone!" : st.phase === "input" ? "Your turn: " + st.pos + "/" + (st.lv + N0) : st.msg, W / 2, 512, 27, st.out ? "#ff8a76" : st.phase === "input" ? "#9af0a0" : "#ffe08a");
      }
    };
  }
};
var WK_PTS = { face: 10, gold: 30, bomb: -20, spark: -30 };
var whackPlan = (seed) => {
  const r = mkRng(seed + 919), pops = [];
  let t = 0.6;
  while (t < 900) {
    const life = Math.max(0.62, 1.15 - t * 8e-3), busy = new Set(pops.filter((p) => p.at + p.life > t).map((p) => p.cell)), free = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((c) => !busy.has(c));
    const cell = free.length ? free[Math.floor(r() * free.length)] : Math.floor(r() * 9), x = r();
    pops.push({ at: t, life, cell, kind: x < 0.16 ? "bomb" : x < 0.23 ? "gold" : x < 0.29 ? "spark" : "face", face: Math.floor(r() * 24), star: r() < 0.5 ? "ferb" : "chickie" });
    t += Math.max(0.3, 0.72 - t * 7e-3) * (0.7 + r() * 0.6);
  }
  return pops;
};
var WHACK = {
  id: "whack-a-parent",
  name: "Whack-a-Parent",
  rules: "Heads pop out of the sand holes. Tap them before they duck back down: 10 points each. Golden Ferb and Chickie heads are worth 30. Do not tap the coconut bombs: they cost 20. And never, ever hit Sparkles the unicorn: that costs 30 and makes her cry. It gets faster as it goes. Most points when time runs out wins.",
  settings: [
    { id: "time", label: "Round length (seconds)", type: "number", def: 60, min: 20, max: 300 },
    { id: "bombs", label: "Coconut bombs", type: "select", def: "some", opts: ["none", "some", "lots"] },
    { id: "adv", label: "Advantage: heads stay up a little longer", type: "check", def: false }
  ],
  noTime: true,
  score: (s) => s.pts || 0,
  label: (p, s) => (s.pts || 0) + " pts",
  makeBot: (n, r) => ({ n, rate: 0.9 + r() * 1.3, bomb: 0.05 + r() * 0.15 }),
  bot: (b, t) => {
    const h = Math.floor(t * b.rate), bo = Math.floor(t * b.bomb);
    return { pts: Math.max(0, h * 10 + Math.floor(h / 9) * 20 - bo * 20), h, p: Math.min(0.99, h / 80) };
  },
  mount(api) {
    const o = api.opts, pops = whackPlan(api.seed), hit = /* @__PURE__ */ new Set(), stay = o.adv ? 1.25 : 1;
    pops.forEach((p) => {
      if (o.bombs === "none" && p.kind === "bomb") p.kind = "face";
      if (o.bombs === "lots" && p.kind === "face" && p.face % 5 === 0) p.kind = "bomb";
    });
    const st = { pts: 0, h: 0, b: 0, tags: [], fx: [] };
    const report = () => api.report({ pts: st.pts, h: st.h, p: Math.min(0.99, st.h / 80) });
    report();
    const C = (i) => [70 + i % 3 * 110, 190 + Math.floor(i / 3) * 120];
    const active = (cell, t) => {
      for (let i = 0; i < pops.length; i++) {
        const p = pops[i];
        if (p.at > t) break;
        if (p.cell === cell && t < p.at + p.life * stay && !hit.has(i)) return i;
      }
      return -1;
    };
    const tap = (x, y) => {
      if (!api.live()) return;
      const t = api.t();
      let best = -1, bd = 60;
      for (let c = 0; c < 9; c++) {
        const [cx2, cy2] = C(c), d = Math.hypot(cx2 - x, cy2 - 50 - y);
        if (d < bd) {
          bd = d;
          best = c;
        }
      }
      if (best < 0) return;
      const i = active(best, t);
      if (i < 0 || pops[i].kind === "spark" && !sparkReady()) return;
      hit.add(i);
      const p = pops[i], v = WK_PTS[p.kind];
      st.fx.push({ p, cell: best, t0: t });
      st.pts = Math.max(0, st.pts + v);
      if (p.kind === "bomb") st.b++;
      else if (p.kind === "spark") st.sp = (st.sp || 0) + 1;
      else st.h++;
      (v > 0 ? SFX.good : SFX.bad)();
      const [cx, cy] = C(best);
      st.tags.push({ x: cx, y: cy - 60, txt: (v > 0 ? "+" : "") + v, c: v > 0 ? "#ffd34a" : "#ff6b5b", l: 0.6 });
      report();
    };
    api.on("pointerdown", (e) => {
      const [x, y] = local(e);
      tap(x, y);
    });
    api.key((k) => {
      const n = "789456123".indexOf(k);
      if (n >= 0) {
        const [x, y] = C(n);
        tap(x, y - 50);
      }
    });
    const cast = Object.keys(SPR).filter((k) => !["overalls", "jeans", "survivorhost"].includes(k) && POSES[k]), wr = mkRng((api.seed >>> 0) + 77), mix = (a) => {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(wr() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    mix(cast);
    let deck = [], last = [];
    const ready = (k) => !!poseOf(k), warm = () => ["overalls", "jeans", ...cast].forEach(poseOf);
    warm();
    const deal = () => {
      for (let go = 0; go < 2; go++) {
        const i = deck.findIndex((k) => ready(k) && !last.includes(k));
        if (i >= 0) {
          const k = deck.splice(i, 1)[0];
          last = [k, ...last].slice(0, 6);
          return k;
        }
        if (!go) deck = deck.concat(mix(cast.filter((k) => !deck.includes(k))));
      }
      const ok = cast.filter(ready);
      return ok.length ? ok[Math.floor(wr() * ok.length)] : "";
    };
    const who = (p) => {
      if (!p.who) p.who = p.kind === "gold" ? p.star === "ferb" ? "overalls" : "jeans" : deal();
      return p.who;
    };
    const face = (g, p, x, y, s, age, life, over) => {
      if (p.kind === "spark") {
        sparkles(g, over ? "cry" : age > life * 0.6 ? "beg" : "happy", x, y + s * 0.62, s * 1.32, { head: 1 });
        return;
      }
      if (p.kind === "bomb") {
        spr(g, "cocobomb", x, y + 4, s * 0.44 / 19);
        glow(g, x + s * 0.4, y - s * 0.52, 10 + Math.random() * 8, "255,200,80", 0.8);
        return;
      }
      if (p.kind === "gold") {
        glow(g, x, y, s * 0.8, "255,215,70", 0.95);
        g.fillStyle = "#ffd34a";
        g.strokeStyle = "#a86a08";
        g.lineWidth = 2.4;
        g.beginPath();
        g.arc(x, y, s * 0.5, 0, 7);
        g.fill();
        g.stroke();
      }
      const k = who(p);
      if (k && drawFace(g, k, over || (age > life * 0.7 ? "face_scared" : "face_happy"), x, y + 4, s * (p.kind === "gold" ? 0.92 : 1.05), p.face % 2)) return;
      const a = CUR.av;
      if (a && a.img && a.img.complete && a.img.naturalWidth) {
        const q = s * 1.25 / a.w;
        g.drawImage(a.img, 0, 0, a.w, a.h * 0.62, x - a.w * q / 2, y - s * 0.5, a.w * q, a.h * 0.62 * q);
      }
    };
    return {
      frame(t, dt) {
        const g = api.g;
        if (t < 3) {
          warm();
          sparkReady();
        }
        scene(g, "holes", 0, "#ecd08a");
        for (let c = 0; c < 9; c++) {
          const [x, y] = C(c);
          if (!artOK()) {
            g.fillStyle = "#3b2a12";
            g.beginPath();
            g.ellipse(x, y, 40, 14, 0, 0, 7);
            g.fill();
          }
          const i = t >= 0 && api.live() ? active(c, t) : -1;
          if (i >= 0) {
            const p = pops[i], age = t - p.at, life = p.life * stay, up = Math.min(1, age / 0.12, (life - age) / 0.12);
            g.save();
            g.beginPath();
            g.rect(x - 55, y - 130, 110, 130);
            g.ellipse(x, y, 39, 15, 0, 0, 7);
            g.clip("nonzero");
            face(g, p, x, y + 7 - up * 52, 92, age, life);
            g.restore();
            cached(g, "wklip", 110, 34, 2, x - 55, y - 4, (q) => {
              q.beginPath();
              q.moveTo(14, 4);
              q.quadraticCurveTo(55, 33, 96, 4);
              q.quadraticCurveTo(108, 6, 105, 14);
              q.quadraticCurveTo(80, 32, 55, 31);
              q.quadraticCurveTo(30, 32, 5, 14);
              q.quadraticCurveTo(2, 6, 14, 4);
              q.fillStyle = lin(q, 0, 4, 0, 31, "#fdeab8", "#dcb068");
              q.fill();
              const r = mkRng(9);
              for (let i2 = 0; i2 < 26; i2++) {
                const u = r(), a = 8 + u * 94, b = 12 + Math.sin(u * 3.14) * 14 + r() * 4;
                q.beginPath();
                q.ellipse(a, b, 1.4 + r() * 2.6, 1 + r() * 1.6, 0, 0, 7);
                q.fillStyle = r() < 0.5 ? "#fff2cc" : "#c99a50";
                q.fill();
              }
              q.beginPath();
              q.moveTo(14, 4);
              q.quadraticCurveTo(55, 33, 96, 4);
              q.strokeStyle = "rgba(110,66,24,.75)";
              q.lineWidth = 1.8;
              q.stroke();
            });
          }
        }
        st.fx = st.fx.filter((f) => t - f.t0 < 0.4);
        st.fx.forEach((f) => {
          if (f.p.kind === "bomb") return;
          const [x, y] = C(f.cell), a = (t - f.t0) / 0.4;
          g.save();
          g.beginPath();
          g.rect(x - 55, y - 130, 110, 130);
          g.ellipse(x, y, 39, 15, 0, 0, 7);
          g.clip("nonzero");
          g.globalAlpha = 1 - a;
          face(g, f.p, x + Math.sin(a * 30) * 4, y + 7 - 52 + a * 52, 92, 0, 1, f.p.kind === "gold" ? null : "face_angry");
          g.restore();
        });
        st.tags.forEach((p) => {
          p.l -= dt;
          p.y -= 60 * dt;
          g.globalAlpha = Math.max(0, p.l * 1.7);
          txt(g, p.txt, p.x, p.y, 28, p.c);
        });
        st.tags = st.tags.filter((p) => p.l > 0);
        g.globalAlpha = 1;
        hud(g, st.pts + " pts", "hits " + st.h + (st.b ? " · bombs " + st.b : "") + (st.sp ? " · Sparkles " + st.sp : ""));
      }
    };
  }
};
var stDist = (t) => t <= 0 ? 0 : 80 * t + 2 * t * t;
var river = (seed) => {
  const r = mkRng(seed + 333), f1 = 150 + r() * 80, f2 = 60 + r() * 35, p1 = r() * 6.28, p2 = r() * 6.28, amp = (y) => Math.min(92, 18 + y / 45);
  return { cx: (y) => 150 + amp(y) * (0.62 * Math.sin(y / f1 + p1) + 0.38 * Math.sin(y / f2 + p2)) * Math.min(1, y / 300), hw: (y) => Math.max(15, 50 - y / 420) };
};
var STEADY = {
  id: "steady-hand",
  name: "Steady Hand",
  rules: "Paddle your canoe up a winding river that keeps getting faster and narrower. Drag anywhere on the screen (or hold the arrow keys) to steer. Touch the bank and you capsize, and your distance stops there. Whoever paddles the furthest wins.",
  settings: [
    { id: "time", label: "Time limit (seconds)", type: "number", def: 90, min: 20, max: 600 },
    { id: "speed", label: "River speed", type: "select", def: "normal", opts: ["slow", "normal", "fast"] },
    { id: "adv", label: "Advantage: one bump off the bank forgiven", type: "check", def: false }
  ],
  noTime: true,
  score: (s) => s.m || 0,
  label: (p, s) => (s.cap ? "Capsized at " : "") + (s.m || 0) + " m",
  endText: (y) => (y.cap ? "Capsized! " : "") + (y.m || 0) + " m",
  makeBot: (n, r, o, L) => ({ n, crash: 8 + r() * Math.max(20, L * 0.8), sp: { slow: 0.8, normal: 1, fast: 1.25 }[o.speed] || 1 }),
  bot: (b, t) => {
    const tt = Math.min(t, b.crash), m = Math.floor(stDist(tt) * b.sp / 10);
    const p = Math.min(0.99, m / 1e3);
    return t >= b.crash ? { m, cap: true, ended: 1, p } : { m, p };
  },
  mount(api) {
    const o = api.opts, T = river(api.seed), SP = { slow: 0.8, normal: 1, fast: 1.25 }[o.speed] || 1, R = 7, S = W / 300;
    const st = { d: 0, x: T.cx(0), key: 0, cap: false, free: o.adv ? 1 : 0, last: null, grace: 0 };
    const m = () => Math.floor(st.d / 10);
    const report = () => api.report({ m: m(), cap: st.cap, p: Math.min(0.99, m() / 1e3) });
    report();
    api.on("pointerdown", (e) => {
      st.last = local(e)[0];
    });
    api.on("pointermove", (e) => {
      if (st.last == null) return;
      const x = local(e)[0];
      st.x = clamp(st.x + (x - st.last) / S, 0, 300);
      st.last = x;
    });
    api.on("pointerup", () => {
      st.last = null;
    });
    api.on("pointercancel", () => {
      st.last = null;
    });
    api.key((k) => {
      if (k === "ArrowLeft") st.key = -1;
      if (k === "ArrowRight") st.key = 1;
    });
    api.keyUp((k) => {
      if (k === "ArrowLeft" || k === "ArrowRight") st.key = 0;
    });
    let lastRep = 0;
    return {
      frame(t, dt) {
        const g = api.g;
        if (api.live() && !st.cap) {
          st.x = clamp(st.x + st.key * 220 * dt, 0, 300);
          st.grace = Math.max(0, st.grace - dt);
          const nd = Math.max(st.d, stDist(t) * SP);
          for (let y = st.d; y <= nd; y += 4) {
            if (st.grace <= 0 && Math.abs(st.x - T.cx(y)) + R > T.hw(y)) {
              if (st.free > 0) {
                st.free--;
                st.grace = 1.2;
                st.x = T.cx(y);
                SFX.bad();
                api.status("Bump! Forgiven");
              } else {
                st.cap = true;
                st.d = y;
                SFX.bad();
                report();
                api.finish();
                break;
              }
            }
          }
          if (!st.cap) st.d = nd;
          if (t - lastRep > 0.3) {
            lastRep = t;
            report();
          }
        }
        const dotY = H * 0.74, top = st.d + dotY / S, bot = st.d - (H - dotY) / S, sy = (y) => dotY - (y - st.d) * S, stp = 6, Y0 = (y) => Math.max(0, y);
        const hh = (n) => {
          let h = Math.imul((n | 0) ^ 2654435769, 2654435761);
          h ^= h >>> 15;
          h = Math.imul(h, 2246822519);
          h ^= h >>> 13;
          return (h >>> 0) / 4294967296;
        };
        const edge = (sd, off) => {
          g.beginPath();
          for (let y = bot; y <= top + stp; y += stp) g.lineTo((T.cx(Y0(y)) + sd * (T.hw(Y0(y)) + off)) * S, sy(y));
        };
        g.fillStyle = lin(g, 0, 0, 0, H, "#3f8f3a", "#2f7a2f");
        g.fillRect(0, 0, W, H);
        for (let y = Math.floor(bot / 26) * 26; y <= top + 26; y += 26) for (let k = 0; k < 3; k++) {
          const r = hh(y * 7 + k * 131);
          g.fillStyle = r > 0.5 ? "rgba(20,70,20,.22)" : "rgba(140,210,90,.16)";
          g.beginPath();
          g.ellipse((r * 300 * ((k + 1) * 0.37 % 1) + k * 90) % 300 * S, sy(y), (14 + r * 20) * S, (7 + r * 8) * S, 0, 0, 7);
          g.fill();
        }
        g.fillStyle = "#e9d08e";
        g.beginPath();
        for (let y = bot; y <= top + stp; y += stp) g.lineTo((T.cx(Y0(y)) - T.hw(Y0(y)) - 13) * S, sy(y));
        for (let y = top + stp; y >= bot; y -= stp) g.lineTo((T.cx(Y0(y)) + T.hw(Y0(y)) + 13) * S, sy(y));
        g.closePath();
        g.fill();
        g.strokeStyle = "#cfae62";
        g.lineWidth = 2.5 * S;
        [-1, 1].forEach((sd) => {
          edge(sd, 13);
          g.stroke();
        });
        for (let y = Math.floor(bot / 18) * 18; y <= top + 18; y += 18) {
          const yy = Y0(y), r = hh(y * 3), sd = r > 0.5 ? 1 : -1, px2 = T.cx(yy) + sd * (T.hw(yy) + 3 + r * 8);
          g.fillStyle = hh(y * 5) > 0.5 ? "#b9a06a" : "#f4e6b8";
          g.beginPath();
          g.ellipse(px2 * S, sy(y), (1.5 + r * 1.5) * S, (1 + r) * S, r * 3, 0, 7);
          g.fill();
        }
        g.fillStyle = "#2b97b8";
        g.beginPath();
        for (let y = bot; y <= top + stp; y += stp) g.lineTo((T.cx(Y0(y)) - T.hw(Y0(y))) * S, sy(y));
        for (let y = top + stp; y >= bot; y -= stp) g.lineTo((T.cx(Y0(y)) + T.hw(Y0(y))) * S, sy(y));
        g.closePath();
        g.fill();
        g.save();
        g.clip();
        g.strokeStyle = "rgba(10,70,110,.35)";
        g.lineWidth = T.hw(st.d) * S * 0.9;
        g.beginPath();
        for (let y = bot; y <= top + stp; y += stp) g.lineTo(T.cx(Y0(y)) * S, sy(y));
        g.stroke();
        g.strokeStyle = "rgba(150,235,240,.42)";
        g.lineWidth = 11 * S;
        [-1, 1].forEach((sd) => {
          edge(sd, 0);
          g.stroke();
        });
        g.lineCap = "round";
        for (let y = Math.floor(bot / 16) * 16; y <= top + 16; y += 16) {
          const yy = Y0(y), r = hh(y * 11), r2 = hh(y * 17 + 3), cx = T.cx(yy), hw = T.hw(yy), x = cx + (r * 2 - 1) * (hw - 6), len = 10 + r2 * 16;
          g.strokeStyle = `rgba(255,255,255,${0.1 + r2 * 0.2})`;
          g.lineWidth = (1 + r * 1.4) * S;
          g.beginPath();
          g.moveTo(x * S + Math.sin(t * 1.4 + y) * 1.5, sy(y));
          g.lineTo(x * S + Math.sin(t * 1.4 + y) * 1.5, sy(y) - len * S);
          g.stroke();
        }
        for (let y = Math.floor(bot / 70) * 70; y <= top + 70; y += 70) {
          const yy = Y0(y), r = hh(y * 13);
          if (r < 0.45) continue;
          const sd = r > 0.72 ? 1 : -1, px2 = T.cx(yy) + sd * (T.hw(yy) - 7 - r * 4);
          g.fillStyle = "#3d9a3a";
          g.beginPath();
          g.arc(px2 * S, sy(y), 5.5 * S, 0.4, 6);
          g.lineTo(px2 * S, sy(y));
          g.fill();
          g.fillStyle = "#ff8fb8";
          if (r > 0.8) {
            g.beginPath();
            g.arc(px2 * S + 1, sy(y) - 1, 2 * S, 0, 7);
            g.fill();
          }
        }
        g.restore();
        g.strokeStyle = "rgba(255,255,255,.8)";
        g.lineWidth = 2.4 * S;
        [-1, 1].forEach((sd) => {
          edge(sd, -1);
          g.stroke();
        });
        g.strokeStyle = "rgba(255,255,255,.35)";
        g.lineWidth = 1.6 * S;
        g.setLineDash([7 * S, 9 * S]);
        g.lineDashOffset = -(t * 30) % 32;
        [-1, 1].forEach((sd) => {
          edge(sd, -4);
          g.stroke();
        });
        g.setLineDash([]);
        for (let y = Math.floor(top / 34) * 34 + 34; y >= bot - 34; y -= 34) {
          const yy = Y0(y), r = hh(y * 19), r2 = hh(y * 23 + 9), cx = T.cx(yy), hw = T.hw(yy), py = sy(y);
          if (r > 0.62) {
            const sd = r2 > 0.5 ? 1 : -1, rx = cx + sd * (hw - 1);
            g.fillStyle = "rgba(0,0,0,.22)";
            g.beginPath();
            g.ellipse((rx + 1.5) * S, py + 3 * S, 7 * S, 4.5 * S, 0, 0, 7);
            g.fill();
            g.fillStyle = lin(g, rx * S, py - 6 * S, rx * S, py + 6 * S, "#a6aba4", "#5b605a");
            g.beginPath();
            g.ellipse(rx * S, py, 6.5 * S, 5 * S, r * 3, 0, 7);
            g.fill();
            g.fillStyle = "rgba(255,255,255,.3)";
            g.beginPath();
            g.ellipse((rx - 1.6) * S, py - 1.8 * S, 2.4 * S, 1.4 * S, 0, 0, 7);
            g.fill();
          }
          [-1, 1].forEach((sd, k) => {
            const rr = hh(y * 29 + k * 7);
            if (rr < 0.45) return;
            const tx = cx + sd * (hw + 22 + rr * 42);
            if (tx < -24 || tx > 324) return;
            const px2 = tx * S, pz = py + (rr - 0.5) * 16 * S, big = rr > 0.8;
            if (mprop(g, rr > 0.7 ? k ? "palm1" : "palm0" : rr > 0.62 ? "tree" + Math.floor(rr * 100) % 4 : rr > 0.55 ? "bush1" : "bush0", px2, pz + 6 * S, (rr > 0.7 ? 0.8 : rr > 0.62 ? 0.72 : 1) * S)) return;
            if (rr > 0.7) {
              g.save();
              g.translate(px2, pz);
              g.fillStyle = "rgba(0,0,0,.2)";
              g.beginPath();
              g.ellipse(3 * S, 4 * S, 15 * S, 10 * S, 0, 0, 7);
              g.fill();
              for (let f = 0; f < 8; f++) {
                g.save();
                g.rotate(f * 0.785 + rr * 4 + Math.sin(t * 1.3 + y + f) * 0.04);
                g.fillStyle = f % 2 ? "#2f8a34" : "#3fa23f";
                g.beginPath();
                g.moveTo(0, 0);
                g.quadraticCurveTo(7 * S, -3 * S, 17 * S, 0);
                g.quadraticCurveTo(7 * S, 3 * S, 0, 0);
                g.fill();
                g.restore();
              }
              g.fillStyle = "#6b4423";
              g.beginPath();
              g.arc(0, 0, 3 * S, 0, 7);
              g.fill();
              g.restore();
            } else {
              g.fillStyle = "rgba(0,0,0,.2)";
              g.beginPath();
              g.ellipse(px2 + 3 * S, pz + 4 * S, (big ? 17 : 12) * S, (big ? 12 : 9) * S, 0, 0, 7);
              g.fill();
              g.fillStyle = "#1f5a22";
              g.beginPath();
              g.arc(px2, pz, (big ? 16 : 12) * S, 0, 7);
              g.fill();
              g.fillStyle = "#2f8a34";
              g.beginPath();
              g.arc(px2 - 1.5 * S, pz - 1.5 * S, (big ? 13 : 9.5) * S, 0, 7);
              g.fill();
              g.fillStyle = "#4fb04a";
              g.beginPath();
              g.arc(px2 - 4 * S, pz - 4 * S, (big ? 6 : 4.5) * S, 0, 7);
              g.fill();
              if (rr > 0.55 && rr < 0.62) {
                g.fillStyle = "#ff5b6b";
                [[3, 2], [-4, 3], [1, -5]].forEach(([a, b]) => {
                  g.beginPath();
                  g.arc(px2 + a * S, pz + b * S, 1.6 * S, 0, 7);
                  g.fill();
                });
              }
            }
          });
        }
        const ang = Math.atan2(T.cx(st.d + 6) - T.cx(Math.max(0, st.d - 6)), 12) + (st.cap ? 0.9 : 0), Lc = R * 3.5 * S, Wd = R * 1.25 * S, px = st.x * S;
        if (!st.cap) {
          g.save();
          g.translate(px, dotY);
          g.rotate(ang);
          g.strokeStyle = "rgba(255,255,255,.35)";
          g.lineWidth = 2 * S;
          [-1, 1].forEach((sd) => {
            g.beginPath();
            g.moveTo(sd * Wd * 0.9, Lc * 0.7);
            g.quadraticCurveTo(sd * Wd * 2.4, Lc * 1.9, sd * Wd * 4.2, Lc * 3.4);
            g.stroke();
          });
          g.strokeStyle = "rgba(255,255,255,.18)";
          for (let k = 1; k < 4; k++) {
            g.beginPath();
            g.ellipse(0, Lc * (0.9 + k * 0.55), Wd * (1.2 + k * 0.5), 3 * S, 0, 0, 7);
            g.stroke();
          }
          g.restore();
        }
        g.save();
        g.translate(px, dotY);
        g.rotate(ang);
        if (st.grace > 0 && Math.floor(t * 10) % 2) g.globalAlpha = 0.5;
        g.fillStyle = "rgba(0,0,0,.25)";
        g.beginPath();
        g.ellipse(2 * S, 3 * S, Wd * 1.5, Lc * 1.05, 0, 0, 7);
        g.fill();
        const hull = () => {
          g.beginPath();
          g.moveTo(0, -Lc);
          g.quadraticCurveTo(Wd * 1.7, -Lc * 0.25, Wd * 1.35, Lc * 0.55);
          g.quadraticCurveTo(Wd * 0.9, Lc * 0.95, 0, Lc);
          g.quadraticCurveTo(-Wd * 0.9, Lc * 0.95, -Wd * 1.35, Lc * 0.55);
          g.quadraticCurveTo(-Wd * 1.7, -Lc * 0.25, 0, -Lc);
          g.closePath();
        };
        hull();
        g.fillStyle = lin(g, -Wd * 1.7, 0, Wd * 1.7, 0, st.cap ? "#8a3a2a" : "#d68a46", st.cap ? "#6a2a1c" : "#9a5a24");
        g.fill();
        g.strokeStyle = "#5a3216";
        g.lineWidth = 1.6 * S;
        g.stroke();
        if (!st.cap) {
          g.save();
          g.translate(0, 0);
          g.scale(0.74, 0.82);
          hull();
          g.fillStyle = "#7a4620";
          g.fill();
          g.restore();
          g.strokeStyle = "rgba(255,220,160,.35)";
          g.lineWidth = 1.2 * S;
          [-0.55, -0.1, 0.35, 0.75].forEach((f) => {
            g.beginPath();
            g.moveTo(-Wd * 0.95 * Math.sqrt(Math.max(0, 1 - f * f * 0.6)), Lc * f);
            g.lineTo(Wd * 0.95 * Math.sqrt(Math.max(0, 1 - f * f * 0.6)), Lc * f);
            g.stroke();
          });
          g.fillStyle = "#e8b070";
          [-0.4, 0.5].forEach((f) => {
            g.fillRect(-Wd * 1.1, Lc * f - 1.5 * S, Wd * 2.2, 3 * S);
          });
          const pa = Math.sin(t * 5.5) * 0.5;
          g.save();
          g.rotate(0);
          g.fillStyle = "#ff8a2a";
          g.beginPath();
          g.ellipse(0, Lc * 0.06, Wd * 1, Wd * 0.62, 0, 0, 7);
          g.fill();
          g.strokeStyle = "rgba(60,30,5,.5)";
          g.lineWidth = 1.2 * S;
          g.stroke();
          g.strokeStyle = "#3b2410";
          g.lineWidth = 2.2 * S;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(-Wd * 2.1 * Math.cos(pa), Lc * 0.1 - Wd * 2.1 * Math.sin(pa));
          g.lineTo(Wd * 2.1 * Math.cos(pa), Lc * 0.1 + Wd * 2.1 * Math.sin(pa));
          g.stroke();
          g.fillStyle = "#d6a15a";
          [-1, 1].forEach((sd) => {
            g.save();
            g.translate(sd * Wd * 2.1 * Math.cos(pa), Lc * 0.1 + sd * Wd * 2.1 * Math.sin(pa));
            g.rotate(pa);
            g.beginPath();
            g.ellipse(0, 0, 2.4 * S, 5.4 * S, 0, 0, 7);
            g.fill();
            g.strokeStyle = "#7a4a1a";
            g.lineWidth = 1;
            g.stroke();
            g.restore();
          });
          const hk = CUR.av && CUR.av.k;
          g.rotate(-ang * 0.6);
          if (!hk || !drawFace(g, hk, "face_happy", 0, -Wd * 0.05, Wd * 2.3)) {
            g.fillStyle = "#e8b088";
            g.beginPath();
            g.arc(0, 0, Wd * 0.62, 0, 7);
            g.fill();
            g.fillStyle = "#3b2410";
            g.beginPath();
            g.arc(0, -Wd * 0.1, Wd * 0.62, Math.PI, 0);
            g.fill();
          }
          g.restore();
        }
        g.restore();
        g.globalAlpha = 1;
        if (st.cap) {
          const hk = CUR.av && CUR.av.k;
          g.save();
          g.translate(px + 14 * S, dotY - 3 * S);
          g.strokeStyle = "rgba(255,255,255,.7)";
          g.lineWidth = 2 * S;
          for (let k = 0; k < 3; k++) {
            g.beginPath();
            g.arc(0, 0, (6 + k * 6 + t * 14 % 6) * S, 0, 7);
            g.stroke();
          }
          if (!hk || !drawFace(g, hk, "face_scared", 0, -2 * S, 20 * S)) {
            g.fillStyle = "#e8b088";
            g.beginPath();
            g.arc(0, 0, 7 * S, 0, 7);
            g.fill();
          }
          g.restore();
        }
        hud(g, m() + " m", st.free ? "1 bump forgiven" : "");
        if (st.cap) banner(g, "CAPSIZED!\n" + m() + " m", "#ff6b5b", 240);
      }
    };
  }
};
var BEARS = {
  id: "airport-bears",
  name: "Bear Alert",
  rules: "Welcome to an American airport. Bears are charging through the terminal, so shoot them! Tap a bear to fire (or press space for the closest one). Brown bears go down in 1 hit: 10 points. Polar bears take 3 hits but are worth 40. A bear that reaches you bites for -20. It gets busier as it goes. Most points when time runs out wins.",
  settings: [
    { id: "time", label: "Round length (seconds)", type: "number", def: 60, min: 20, max: 300 },
    { id: "rate", label: "How many bears", type: "select", def: "busy", opts: ["calm", "busy", "swarm"] },
    { id: "polar", label: "Polar bears", type: "select", def: "some", opts: ["none", "some", "lots"] },
    { id: "adv", label: "Advantage: bears walk slower", type: "check", def: false }
  ],
  noTime: true,
  score: (s) => s.pts || 0,
  label: (p, s) => (s.pts || 0) + " pts",
  makeBot: (n, r) => ({ n, rate: 0.28 + r() * 0.42, bite: 0.02 + r() * 0.07 }),
  bot: (b, t) => {
    const k = Math.floor(t * b.rate), bi = Math.floor(t * b.bite), po = Math.floor(k / 6);
    return { pts: Math.max(0, k * 10 + po * 30 - bi * 20), k, p: Math.min(0.99, k / 45) };
  },
  mount(api) {
    const o = api.opts, r = mkRng(api.seed), LIM = api.limit || 60;
    const base = { calm: 1.5, busy: 1, swarm: 0.68 }[o.rate] ?? 1, pPol = { none: 0, some: 0.2, lots: 0.4 }[o.polar] ?? 0.2, slow = o.adv ? 1.3 : 1;
    const plan = [];
    {
      let tt = 1.2;
      while (tt < LIM) {
        const polar = r() < pPol, k = Math.min(1, tt / LIM);
        plan.push({ at: tt, lane: 30 + r() * 300, polar, dur: (polar ? 5.2 : 3.6 - 1.3 * k) * slow, hp: polar ? 3 : 1, ph: r() * 6 });
        tt += base * (1 - 0.45 * k) * (0.7 + r() * 0.6);
      }
    }
    const dead = new Array(plan.length).fill(false), flash = new Array(plan.length).fill(0), hpL = plan.map((b) => b.hp);
    const st = { pts: 0, k: 0, bites: 0, shake: 0, red: 0, aim: -1.2, tags: [], fx: [], shots: [] };
    const report = () => api.report({ pts: st.pts, k: st.k, p: Math.min(0.99, st.k / 45) });
    report();
    const CX = W / 2, PY = H - 14;
    const posOf = (b, t) => {
      const p = (t - b.at) / b.dur, q = Math.max(0, p), s = (b.polar ? 1.2 : 1) * (0.3 + 0.95 * q), y = 150 + 380 * Math.pow(q, 1.3), x = CX + (b.lane - CX) * (0.4 + 0.6 * q);
      return { p, s, x, y, h: (b.polar ? 118 : 100) * (0.3 + 0.95 * q) * (b.polar ? 1.2 : 1) / 1 };
    };
    const alive = (t) => {
      const a = [];
      for (let i = 0; i < plan.length; i++) {
        const b = plan[i];
        if (b.at > t) break;
        if (dead[i]) continue;
        const q = posOf(b, t);
        if (q.p >= 0 && q.p < 1) a.push({ i, q });
      }
      return a;
    };
    const damage = (i, x, y) => {
      hpL[i]--;
      flash[i] = 0.12;
      if (hpL[i] <= 0) {
        dead[i] = true;
        const b = plan[i], v = b.polar ? 40 : 10;
        st.pts += v;
        st.k++;
        st.fx.push({ x, y, s: posOf(b, api.t()).s, polar: b.polar, l: 0.5 });
        st.tags.push({ x, y: y - 70, txt: "+" + v, c: b.polar ? "#9ad8ff" : "#ffd34a", l: 0.7 });
        SFX.good();
      } else SFX.tap();
      report();
    };
    const shoot = (x, y) => {
      if (!api.live()) return;
      const t = api.t();
      let best = null, bd = 1e9;
      for (const a of alive(t)) {
        const q = a.q, d = Math.hypot(q.x - x, q.y - q.h * 0.5 - y), R = Math.max(34, q.h * 0.5);
        if (d < R && (best == null || q.y > best.q.y)) best = a;
      }
      st.aim = Math.atan2(y - (PY - 60), x - (CX + 14));
      const gx = poseSet() ? CX + (x < CX ? -46 : 46) : CX + 14, gy = poseSet() ? PY - 57 : PY - 62;
      st.shots.push({ x1: gx, y1: gy, x2: x, y2: y, l: 0.09 });
      if (best) {
        damage(best.i, best.q.x, best.q.y);
      } else tone(300, 0.04, "square", 0.03);
    };
    const front = () => {
      const a = alive(api.t());
      if (!a.length) return null;
      a.sort((u, v) => v.q.y - u.q.y);
      return a[0];
    };
    api.on("pointerdown", (e) => {
      const [x, y] = local(e);
      shoot(x, y);
    });
    api.key((k) => {
      if (k === " " || k === "Enter") {
        const f = front();
        if (f) shoot(f.q.x, f.q.y - f.q.h * 0.5);
        else shoot(CX, H * 0.5);
      }
    });
    const bg = document.createElement("canvas");
    bg.width = W * 2;
    bg.height = H * 2;
    {
      const c = bg.getContext("2d");
      c.scale(2, 2);
      const wl = c.createLinearGradient(0, 0, 0, 150);
      wl.addColorStop(0, "#dfe6ee");
      wl.addColorStop(1, "#b3bfcc");
      c.fillStyle = wl;
      c.fillRect(0, 0, W, 150);
      for (let i = 0; i < 3; i++) {
        const x = 14 + i * 115, w = 104;
        c.clearRect(x, 40, w, 92);
        c.fillStyle = "#8c949c";
        c.fillRect(x, 112, w, 20);
        c.fillStyle = "#fff";
        c.fillRect(x, 121, w, 2);
        c.fillStyle = "#6d7783";
        c.fillRect(x - 3, 38, w + 6, 4);
        c.fillRect(x - 3, 130, w + 6, 4);
        c.fillRect(x + w / 2 - 1.5, 40, 3, 92);
      }
      c.fillStyle = "#1b3f78";
      rrect(c, 10, 135, W - 20, 17, 5);
      c.fill();
      c.fillStyle = "#fff";
      c.font = '400 13px "Lilita One",sans-serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("ARRIVALS  ▸   WELCOME TO AMERICA", W / 2, 144);
      for (let i = 0; i < 14; i++) {
        c.fillStyle = i % 2 ? "#c2272d" : "#fff";
        c.fillRect(10 + i * (W - 20) / 14, 152, (W - 20) / 14, 3);
      }
      const fl = c.createLinearGradient(0, 150, 0, H);
      fl.addColorStop(0, "#e4ded0");
      fl.addColorStop(0.5, "#c4bba8");
      fl.addColorStop(1, "#a0957f");
      c.fillStyle = fl;
      c.fillRect(0, 150, W, H - 150);
      const FY = (k) => 150 + Math.pow(k / 11, 1.7) * (H - 150), FX = (k, y) => CX + k * (14 + (y - 150) / (H - 150) * 81), fr = mkRng(77);
      for (let k = 0; k < 11; k++) for (let q = -9; q < 9; q++) {
        const a = FY(k), b = FY(k + 1), v = fr();
        c.beginPath();
        c.moveTo(FX(q, a), a);
        c.lineTo(FX(q + 1, a), a);
        c.lineTo(FX(q + 1, b), b);
        c.lineTo(FX(q, b), b);
        c.closePath();
        c.fillStyle = k + q & 1 ? `rgba(120,98,66,${0.1 + v * 0.1})` : `rgba(255,250,236,${0.06 + v * 0.16})`;
        c.fill();
        c.strokeStyle = "rgba(84,68,44,.32)";
        c.lineWidth = 0.5 + k * 0.1;
        c.stroke();
      }
      c.save();
      c.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const x = 14 + i * 115;
        c.beginPath();
        c.moveTo(x, 152);
        c.lineTo(x + 104, 152);
        c.lineTo(CX + (x + 104 - CX) * 2.3, 420);
        c.lineTo(CX + (x - CX) * 2.3, 420);
        c.closePath();
        const q = c.createLinearGradient(0, 150, 0, 420);
        q.addColorStop(0, "rgba(190,226,255,.5)");
        q.addColorStop(1, "rgba(190,226,255,0)");
        c.fillStyle = q;
        c.fill();
      }
      c.restore();
      const vg = c.createRadialGradient(CX, 330, 150, CX, 330, 400);
      vg.addColorStop(0, "rgba(30,18,6,0)");
      vg.addColorStop(1, "rgba(30,18,6,.5)");
      c.fillStyle = vg;
      c.fillRect(0, 150, W, H - 150);
      for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
        const y = [214, 300, 430][i], x = CX + sd * [138, 158, 172][i], z = [0.6, 0.9, 1.4][i];
        c.fillStyle = "rgba(0,0,0,.25)";
        c.beginPath();
        c.ellipse(x + 3, y, 10 * z, 3 * z, 0, 0, 7);
        c.fill();
        c.fillStyle = lin(c, x - 3 * z, 0, x + 3 * z, 0, "#fff0b0", "#8a6414");
        c.strokeStyle = "#22180f";
        c.lineWidth = 1.2;
        rrect(c, x - 2.4 * z, y - 40 * z, 4.8 * z, 40 * z, 2);
        c.fill();
        c.stroke();
        c.beginPath();
        c.ellipse(x, y - 1, 8 * z, 2.8 * z, 0, 0, 7);
        c.fill();
        c.stroke();
        c.beginPath();
        c.arc(x, y - 41 * z, 4 * z, 0, 7);
        c.fill();
        c.stroke();
        if (i < 2) {
          const Y = [214, 300, 430][i + 1], X = CX + sd * [138, 158, 172][i + 1], Z = [0.6, 0.9, 1.4][i + 1];
          for (const [k, w] of [["#22180f", 5.4 * z], ["#b3202c", 3.6 * z]]) {
            c.strokeStyle = k;
            c.lineWidth = w;
            c.beginPath();
            c.moveTo(x, y - 36 * z);
            c.quadraticCurveTo((x + X) / 2, (y + Y) / 2 - 14 * Z, X, Y - 36 * Z);
            c.stroke();
          }
        }
      }
      const suit = (x, y, w, h, col) => {
        c.fillStyle = "rgba(0,0,0,.2)";
        c.beginPath();
        c.ellipse(x + w / 2, y + h, w * 0.6, 3, 0, 0, 7);
        c.fill();
        c.fillStyle = lin(c, x, 0, x + w, 0, "#ffffff55", "#00000044");
        const cc = c.fillStyle;
        c.fillStyle = col;
        rrect(c, x, y, w, h, 3);
        c.fill();
        c.fillStyle = cc;
        c.fill();
        c.strokeStyle = "#22180f";
        c.lineWidth = 1.4;
        c.stroke();
        c.fillStyle = "rgba(0,0,0,.3)";
        c.fillRect(x + w * 0.3, y - 3, w * 0.4, 3);
        c.fillRect(x + 3, y + h * 0.5, w - 6, 2);
      };
      suit(10, 160, 22, 26, "#2d6a9f");
      suit(34, 166, 16, 20, "#b4452e");
      suit(310, 158, 24, 28, "#3a8a4a");
      suit(290, 168, 16, 18, "#c9a23a");
      c.fillStyle = "#e8c33a";
      c.beginPath();
      c.moveTo(330, 200);
      c.lineTo(345, 200);
      c.lineTo(337.5, 186);
      c.closePath();
      c.fill();
      c.fillStyle = "#222";
      c.font = "700 6px sans-serif";
      c.fillText("BEARS", 337.5, 197);
    }
    const sc = document.createElement("canvas");
    sc.width = W * 2;
    sc.height = 300;
    {
      const c = sc.getContext("2d");
      c.scale(2, 2);
      const sk = c.createLinearGradient(0, 40, 0, 100);
      sk.addColorStop(0, "#5fb2e6");
      sk.addColorStop(1, "#d9f1fa");
      c.fillStyle = sk;
      c.fillRect(0, 0, W, 100);
      c.fillStyle = "#9fc2cf";
      c.beginPath();
      c.moveTo(0, 92);
      c.quadraticCurveTo(50, 70, 110, 90);
      c.quadraticCurveTo(170, 74, 230, 92);
      c.quadraticCurveTo(290, 72, 360, 90);
      c.lineTo(360, 100);
      c.lineTo(0, 100);
      c.fill();
      c.fillStyle = "#7faa8a";
      c.beginPath();
      c.moveTo(0, 96);
      c.quadraticCurveTo(80, 86, 160, 96);
      c.quadraticCurveTo(250, 88, 360, 96);
      c.lineTo(360, 104);
      c.lineTo(0, 104);
      c.fill();
      c.fillStyle = "#c9d1d8";
      c.fillRect(294, 70, 6, 30);
      c.fillStyle = "#8fb7d0";
      c.fillRect(288, 62, 18, 9);
      c.fillStyle = "#4a5a68";
      c.fillRect(286, 60, 22, 3);
      c.fillStyle = "#eaeff3";
      c.fillRect(296, 54, 2, 7);
      c.fillStyle = "#aeb7c0";
      c.fillRect(18, 86, 54, 14);
      c.fillStyle = "#8d97a1";
      c.beginPath();
      c.moveTo(18, 86);
      c.quadraticCurveTo(45, 72, 72, 86);
      c.fill();
      c.fillStyle = "#6b7480";
      c.fillRect(34, 92, 22, 8);
      const gr = c.createLinearGradient(0, 98, 0, 130);
      gr.addColorStop(0, "#6a727a");
      gr.addColorStop(1, "#4a5057");
      c.fillStyle = gr;
      c.fillRect(0, 98, W, 40);
      c.fillStyle = "#f1c40f";
      c.fillRect(0, 98, W, 1.5);
      c.fillStyle = "rgba(255,255,255,.85)";
      for (let x = -10; x < W; x += 34) c.fillRect(x, 106, 18, 2.2);
      c.fillStyle = "rgba(255,255,255,.25)";
      for (let x = 6; x < W; x += 22) c.fillRect(x, 100, 8, 1);
      c.fillStyle = "#f3c431";
      for (let x = 0; x < W; x += 24) {
        c.fillRect(x, 112, 12, 1.6);
      }
    }
    const jet = (g, x, y, dir, pitch, tail, t, gear) => {
      g.save();
      g.translate(x, y);
      g.scale(dir, 1);
      g.rotate(pitch);
      g.fillStyle = "rgba(0,0,0,.2)";
      if (gear > 0.5) {
        g.beginPath();
        g.ellipse(2, 12 - gear * 0, 26, 2.4, 0, 0, 7);
        g.fill();
      }
      g.fillStyle = "#aeb8c2";
      g.beginPath();
      g.moveTo(-4, -1);
      g.lineTo(-16, -8);
      g.lineTo(-10, -8);
      g.lineTo(6, -2);
      g.fill();
      g.fillStyle = "#cfd7de";
      g.beginPath();
      g.moveTo(-26, -2);
      g.lineTo(-34, -6);
      g.lineTo(-30, -6);
      g.lineTo(-20, -1);
      g.fill();
      g.fillStyle = tail;
      g.beginPath();
      g.moveTo(-23, -3);
      g.lineTo(-33, -17);
      g.lineTo(-27, -17);
      g.lineTo(-14, -3);
      g.closePath();
      g.fill();
      g.fillStyle = lin(g, 0, -6, 0, 6, "#ffffff", "#c9d3dc");
      g.beginPath();
      g.moveTo(-32, -1);
      g.quadraticCurveTo(-24, -6, -10, -6.5);
      g.lineTo(18, -6);
      g.quadraticCurveTo(32, -5, 34, 0);
      g.quadraticCurveTo(30, 5.5, 16, 6);
      g.lineTo(-14, 5.5);
      g.quadraticCurveTo(-26, 4, -32, -1);
      g.fill();
      g.strokeStyle = "rgba(60,70,85,.55)";
      g.lineWidth = 0.8;
      g.stroke();
      g.fillStyle = tail;
      g.fillRect(-10, 1.5, 36, 1.6);
      g.fillStyle = "#35546e";
      g.beginPath();
      g.moveTo(24, -4.5);
      g.quadraticCurveTo(30, -4.2, 32, -1.5);
      g.lineTo(24, -1.5);
      g.fill();
      g.fillStyle = "#4a6a86";
      for (let k = 0; k < 9; k++) g.fillRect(-14 + k * 4, -3.2, 2, 2);
      g.fillStyle = "#d6dde4";
      g.beginPath();
      g.moveTo(4, 1);
      g.lineTo(-14, 10);
      g.lineTo(-7, 10);
      g.lineTo(14, 2);
      g.fill();
      g.strokeStyle = "rgba(60,70,85,.5)";
      g.lineWidth = 0.7;
      g.stroke();
      g.fillStyle = "#8f9aa6";
      g.beginPath();
      g.ellipse(4, 7.5, 5.5, 2.6, 0, 0, 7);
      g.fill();
      g.fillStyle = "#4a5560";
      g.beginPath();
      g.ellipse(9, 7.5, 1.3, 2.2, 0, 0, 7);
      g.fill();
      if (gear > 0.5) {
        g.strokeStyle = "#3a4048";
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(14, 5);
        g.lineTo(14, 11);
        g.moveTo(-6, 5);
        g.lineTo(-6, 11);
        g.stroke();
        g.fillStyle = "#202428";
        g.beginPath();
        g.arc(14, 12, 2.2, 0, 7);
        g.arc(-6, 12, 2.6, 0, 7);
        g.fill();
      }
      g.restore();
    };
    const lerp = (a, b, u) => a + (b - a) * u, ease = (u) => u * u * (3 - 2 * u);
    const airfield = (g, t) => {
      g.drawImage(sc, 0, 0, W, 150);
      [[20, 52, 1, 7], [150, 64, 0.7, 5], [250, 46, 0.9, 9], [330, 70, 0.6, 6]].forEach(([x, y, s, sp]) => {
        const xx = (x + t * sp) % (W + 120) - 60;
        g.fillStyle = "rgba(255,255,255,.85)";
        [[0, 0, 9], [10, -3, 11], [22, 0, 9], [11, 3, 10]].forEach(([dx, dy, r2]) => {
          g.beginPath();
          g.arc(xx + dx * s, y + dy * s, r2 * s, 0, 7);
          g.fill();
        });
      });
      {
        const u = t / 26 % 1, fx = -30 + u * (W + 60), fy = 52 - u * 6;
        g.strokeStyle = "rgba(255,255,255,.7)";
        g.lineWidth = 1.8;
        g.beginPath();
        g.moveTo(fx - 70, fy + 1);
        g.lineTo(fx - 9, fy);
        g.stroke();
        g.save();
        g.translate(fx, fy);
        g.scale(0.32, 0.32);
        jet(g, 0, 0, 1, -0.04, "#2a6ab8", t, 0);
        g.restore();
      }
      {
        const P = 15, u = t % P / P, rollEnd = 0.34, rx = -40 + Math.min(1, u / rollEnd) ** 1.8 * 210;
        let x, y, pitch = 0, gear = 1;
        if (u < rollEnd) {
          x = rx;
          y = 103;
        } else {
          const k = (u - rollEnd) / (1 - rollEnd);
          x = 170 + k * 260;
          y = 103 - ease(Math.min(1, k * 1.6)) * 70 - k * k * 20;
          pitch = -0.1 - Math.min(1, k * 2) * 0.2;
          gear = k < 0.18 ? 1 : 0;
        }
        if (x < W + 50) jet(g, x, y, 1, pitch, "#d7263d", t, gear);
      }
      {
        const P = 19, u = (t + 8) % P / P;
        let x, y, pitch = 0, gear = 1;
        if (u < 0.32) {
          const k = u / 0.32;
          x = lerp(420, 250, k);
          y = lerp(40, 100, k * k * 0.6 + k * 0.4);
          pitch = 0.12 * (1 - k * 0.4);
        } else if (u < 0.82) {
          const k = (u - 0.32) / 0.5;
          x = 250 - (1 - (1 - k) * (1 - k)) * 300;
          y = 103;
          pitch = k < 0.1 ? 0.05 * (1 - k * 10) : 0;
        } else {
          x = -200;
          y = 103;
        }
        if (x > -50) jet(g, x, y, -1, pitch, "#1f7a3a", t, gear);
      }
      {
        const bx = t * 12 % (W + 80) - 40, by = 118;
        g.fillStyle = "#f2b01e";
        g.fillRect(bx, by - 6, 12, 6);
        g.fillStyle = "#2b6cb0";
        g.fillRect(bx - 20, by - 5, 18, 5);
        g.fillRect(bx - 40, by - 5, 18, 5);
        g.fillStyle = "#222";
        [bx + 2, bx + 9, bx - 17, bx - 6, bx - 36, bx - 25].forEach((wx) => {
          g.beginPath();
          g.arc(wx, by, 1.6, 0, 7);
          g.fill();
        });
      }
    };
    const bear = (g, x, y, s, polar, tt, ph, fl, rot) => {
      const q = tt * 11 + ph, f = Math.sin(q) > 0 ? 1 : 0;
      g.fillStyle = "rgba(0,0,0,.28)";
      g.beginPath();
      g.ellipse(x, y, 36 * s, 8 * s, 0, 0, 7);
      g.fill();
      spr(g, (polar ? "polar" : "brown") + f, x, y + 2 * s - Math.abs(Math.sin(q)) * 4 * s, s * 1.02, { rot: (rot || 0) + Math.sin(q) * 0.05 });
    };
    const me = (g, t) => {
      const sh = st.shake > 0 ? Math.sin(t * 90) * 3 : 0;
      g.save();
      g.translate(sh, 0);
      const bp = drawAv(g, CX, PY, 100, { shadow: true, pf: st.aim < -Math.PI / 2, pose: st.red > 0 ? "stunned" : st.shots.some((s) => s.l > 0) ? "recoil" : "blaster" });
      if (!bp) {
        g.fillStyle = "rgba(0,0,0,.2)";
        g.beginPath();
        g.ellipse(CX, PY, 22, 6, 0, 0, 7);
        g.fill();
        g.fillStyle = "#2f6ea8";
        g.fillRect(CX - 12, PY - 34, 24, 34);
        g.fillStyle = "#ff8a2a";
        rrect(g, CX - 15, PY - 66, 30, 34, 8);
        g.fill();
        g.fillStyle = "#e8b088";
        g.beginPath();
        g.arc(CX, PY - 78, 14, 0, 7);
        g.fill();
        g.fillStyle = "#ff6b5b";
        g.fillRect(CX - 16, PY - 88, 32, 6);
      }
      if (bp !== "pose") {
        g.translate(CX + 14, PY - 60);
        g.rotate(Math.max(-2.6, Math.min(-0.3, st.aim)));
        g.fillStyle = "#2b2b30";
        g.fillRect(0, -4, 30, 8);
        g.fillStyle = "#55555c";
        g.fillRect(22, -6, 10, 4);
      }
      g.restore();
    };
    return {
      frame(t, dt) {
        const g = api.g;
        airfield(g, Math.max(0, t) + 3);
        g.drawImage(bg, 0, 0, W, H);
        if (st.shake > 0) st.shake -= dt;
        if (st.red > 0) st.red -= dt;
        const now = Math.max(0, t), vis = [];
        if (api.live() || t > 0) {
          for (let i = 0; i < plan.length; i++) {
            const b = plan[i];
            if (b.at > now) break;
            if (dead[i]) continue;
            const q = posOf(b, now);
            if (q.p >= 1) {
              dead[i] = true;
              st.bites++;
              st.pts = Math.max(0, st.pts - 20);
              st.shake = 0.35;
              st.red = 0.35;
              st.tags.push({ x: CX, y: PY - 120, txt: "-20 Bitten!", c: "#ff6b5b", l: 0.9 });
              SFX.bad();
              report();
              continue;
            }
            if (flash[i] > 0) flash[i] -= dt;
            vis.push({ i, b, q });
          }
        }
        vis.sort((u, v) => u.q.y - v.q.y);
        for (const v of vis) {
          const { b, q } = v;
          bear(g, q.x, q.y, q.s, b.polar, now, b.ph, flash[v.i], 0);
          if (flash[v.i] > 0) {
            g.save();
            g.globalAlpha = 0.55;
            g.fillStyle = "#fff";
            g.beginPath();
            g.ellipse(q.x, q.y - q.h * 0.5, q.s * 30, q.s * 40, 0, 0, 7);
            g.fill();
            g.restore();
          }
          if (b.polar) {
            for (let k = 0; k < 3; k++) {
              g.fillStyle = k < hpL[v.i] ? "#ff6b5b" : "rgba(0,0,0,.4)";
              g.fillRect(q.x - q.s * 22 + k * q.s * 15, q.y - q.h - q.s * 18, q.s * 13, q.s * 6);
            }
          }
        }
        for (const f of st.fx) {
          f.l -= dt;
          const k = 1 - f.l / 0.5;
          g.save();
          g.globalAlpha = Math.max(0, f.l * 2);
          bear(g, f.x, f.y + k * 10, f.s, f.polar, 0, 0, 0, k * 1.5);
          g.restore();
          g.fillStyle = "rgba(235,235,235," + Math.max(0, f.l) + ")";
          for (let d = 0; d < 5; d++) {
            g.beginPath();
            g.arc(f.x + Math.cos(d * 1.3) * k * 30 * f.s, f.y - 20 * f.s - k * 20, 6 + k * 10, 0, 7);
            g.fill();
          }
        }
        st.fx = st.fx.filter((f) => f.l > 0);
        for (const s of st.shots) {
          s.l -= dt;
          g.strokeStyle = "rgba(255,230,120," + Math.max(0, s.l * 10) + ")";
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(s.x1, s.y1);
          g.lineTo(s.x2, s.y2);
          g.stroke();
          g.fillStyle = "rgba(255,240,160," + Math.max(0, s.l * 10) + ")";
          g.beginPath();
          g.arc(s.x2, s.y2, 8, 0, 7);
          g.fill();
        }
        st.shots = st.shots.filter((s) => s.l > 0);
        me(g, t);
        if (st.red > 0) {
          g.fillStyle = "rgba(200,20,20," + st.red * 0.9 + ")";
          g.fillRect(0, 0, W, H);
        }
        st.tags.forEach((p) => {
          p.l -= dt;
          p.y -= 50 * dt;
          g.globalAlpha = Math.max(0, Math.min(1, p.l * 1.7));
          g.fillStyle = p.c;
          g.font = '26px "Lilita One",sans-serif';
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.lineWidth = 4;
          g.strokeStyle = "rgba(0,0,0,.6)";
          g.strokeText(p.txt, p.x, p.y);
          g.fillText(p.txt, p.x, p.y);
        });
        st.tags = st.tags.filter((p) => p.l > 0);
        g.globalAlpha = 1;
        hud(g, st.pts + " pts", "bears " + st.k + (st.bites ? " · bites " + st.bites : ""));
      }
    };
  }
};
var sharedMeta = (id, name, rules, settings, limitFor) => ({ id, name, rules, settings, noTime: true, limitFor, score: (s) => s.sc || 0, label: (p, s) => s.lab || (s.pts || 0) + " pts", endText: (y) => y.lab || "Done", makeBot: (n) => ({ n }), bot: botLive, mount() {
  return { frame() {
  } };
} });
var QDRAW = sharedMeta("quick-draw", "Quick Draw", "A knockout tournament of one-on-one duels. The bracket shows who you face. A signal comes after a random wait: tap the moment it says FIRE, and the faster tap wins the duel and moves on. Tap too early and you lose the duel. One loss and you are out. The semifinals and the final are played one duel at a time, and the last player left wins. If the numbers are uneven, a few players get a free pass in the first round.", [], () => 170);
var DBLINK = sharedMeta("dont-blink", "Don’t Blink", "The screen starts red. Wait for it to turn green, then tap as fast as you can. Yellow and blue flashes are fakes: tapping on those counts as jumping the gun. First tap wins 3 points, second 2, third 1. Jump the gun and you lose a point. Most points after all the rounds wins.", [{ id: "n", label: "Number of rounds", type: "number", def: 8, min: 3, max: 20 }], (o) => clamp(Number(o.n) || 8, 3, 20) * 15 + 20);
var ISLANDP = sharedMeta("island-push", "Get Off My Island", "Everyone starts on the same small island, and it keeps shrinking. Drag to move and press Push to shove whoever is closest in front of you. Get between them and the middle, then send them into the water. Fall in and you are out. The last player standing wins. If time runs out, whoever pushed the most people in is on top.", [{ id: "time", label: "Time limit (seconds)", type: "number", def: 80, min: 30, max: 240 }]);
var BOMBS = sharedMeta("bombs-away", "Bombs Away", "Everyone is in the same arena of crates and pillars. Drop a bomb (one at a time): after two seconds it blasts two squares in each direction and blows up crates and chains into other bombs. Stand in a blast and you are out. Last player standing wins.", [{ id: "time", label: "Time limit (seconds)", type: "number", def: 120, min: 40, max: 300 }]);
var FISHY = sharedMeta("fishy-business", "Fishy Business", "Everyone fishes the same pond. Tap a fish to hook it, then keep tapping to reel it in before it gets away. Minnows are 1 point, perch 2, bass 4 and the golden fish 10, but the bigger ones take more taps. Reel in a boot and you lose 3. Once you hook a fish nobody else can take it. Most points wins.", [{ id: "time", label: "Time limit (seconds)", type: "number", def: 75, min: 30, max: 240 }]);
var SNAKEG = sharedMeta("snake-grass", "Carrot Patch Showdown", "Everyone is a carrot growing in the same garden bed. Swipe or use the arrows to steer. Eat baby carrots to grow longer, and golden carrots grow you even more. Hit a wall, any other carrot, or yourself and you are out, and your body turns into baby carrots for everyone else. Last carrot standing wins. If time runs out, the longest carrot wins.", [{ id: "time", label: "Time limit (seconds)", type: "number", def: 100, min: 30, max: 300 }, { id: "walls", label: "Walls", type: "select", def: "deadly", opts: ["deadly", "wrap"] }]);
var CONVC = sharedMeta("conveyor-chaos", "Conveyor Chaos", "You are running on a conveyor belt that keeps changing direction. Use the arrows to run (it carries you along, so run against it). JUMP over the crates and hold DUCK to get under the drones. Grab coins for 1 point and golden coins for 3. Hitting a crate or a drone costs you 2. Fall off either end and you lose 3 and respawn. Most points when time runs out wins.", [{ id: "time", label: "Time limit (seconds)", type: "number", def: 75, min: 30, max: 240 }]);
var TOWERT = sharedMeta("tower-trouble", "Tower of Trouble", "Stack a pile of odd things as high as you can: baby carrots, unicorn horns, microphones, bongs, anvils and all kinds of strange shapes. Slide each one into place, TURN it until it looks right, then LOWER it. It comes down slowly on a rope and lets go when it touches, so nothing bounces off. They really balance, roll and fall, and anything that falls off the stand is gone. The tallest tower standing when time runs out wins.", [{ id: "time", label: "Time limit (seconds)", type: "number", def: 90, min: 30, max: 240 }]);
var JUNKD = sharedMeta("defend-junk", "Defend Your Junk", "Pick the junk you want to guard: 5 ounces, baby carrots, Sparkles’ horn, Ferb’s Corolla Cross and more. Between waves you have a few seconds to build around it. Tap a square to put up a wall, and tap the same wall again to stack it higher (1 scrap each time). Taller walls take longer to chew through, and a wall 3 high or more blocks the birds too. Spike boards hurt whatever walks over them. Then rats, raccoons and birds attack: tap them to bonk them, and every one you stop earns scrap. The last wave ends with the Trash Goblin. The waves keep getting bigger, and your hammer can only swing so fast, so you will need walls and spikes too. Most junk left wins, and if yours is gone, whoever held out longer places higher.", [{ id: "waves", label: "Number of waves", type: "number", def: 4, min: 2, max: 8 }], (o) => clamp(Number(o.waves) || 4, 2, 8) * 25 + 8 + 14);
var ESCAPE = sharedMeta("great-escape", "Great Escape", "Race through a jungle obstacle course. Everyone runs it at the same time, and it is a new course every game. Hold the arrows to run and tap JUMP, holding it longer to jump higher. Ride the moving logs, bounce on the mushrooms and dodge spikes, swinging logs, rolling barrels and fire. Fall in the water and you go back to the last flag. First to the finish wins.", [{ id: "len", label: "Course length (number of sections)", type: "number", def: 10, min: 4, max: 30 }, { id: "after", label: "Seconds left once the first player finishes", type: "number", def: 45, min: 5, max: 300 }, { id: "time", label: "Time limit (seconds)", type: "number", def: 180, min: 60, max: 600 }]);
var JUMPC = sharedMeta("jump-conclusions", "Jumping to Conclusions", "Jump across the platforms to the other side of the lava. Some platforms move, some crumble, some blink in and out, and some are traps that drop the moment you land on them. Traps give themselves away with a little shiver and some falling dust, so look before you leap. Fall and you go back to the last flag. Fastest to the end wins.", [{ id: "len", label: "Course length (number of sections)", type: "number", def: 9, min: 4, max: 30 }, { id: "after", label: "Seconds left once the first player finishes", type: "number", def: 45, min: 5, max: 300 }, { id: "time", label: "Time limit (seconds)", type: "number", def: 180, min: 60, max: 600 }]);
var FALLA = sharedMeta("falling-apart", "Falling Apart", "The floor is collapsing under everyone. Move with the thumb stick (or the arrow keys) and tap JUMP to clear the gaps. Tiles turn red and shake just before they drop, and if you stand still for too long the tile under you goes too. Fall through and you are out. The last player standing wins.", [{ id: "time", label: "How long the floor lasts (seconds)", type: "number", def: 75, min: 40, max: 240 }]);
var CLAIMF = sharedMeta("claim-fame", "Claim to Fame", "Run across the floor to claim squares in your color. Cross someone else’s squares and they become yours. Grab the roller to paint wider, the boots to run faster, and the bomb to claim everything around it. Whoever owns the most squares when time runs out wins.", [{ id: "time", label: "Time limit (seconds)", type: "number", def: 75, min: 30, max: 300 }]);
var SPEEDW = sharedMeta("screwball-speedway", "Kumquat Speedway", "Everyone races karts on the same track, and it is a new track every game. Your kart drives itself: you steer with the arrows. Hold DRIFT while turning to slide around sharp corners, then let go for a boost. Hit the blue pads to go faster, steer around oil slicks and cones, and stay on the road because the dirt slows you down. First across the finish line after the last lap wins.", [{ id: "laps", label: "Laps", type: "number", def: 4, min: 1, max: 10 }, { id: "after", label: "Seconds left once the first player finishes", type: "number", def: 30, min: 5, max: 300 }, { id: "time", label: "Time limit (seconds)", type: "number", def: 180, min: 60, max: 600 }]);
var PUSHIT = sharedMeta("push-it", "Push It Real Good", "A crate puzzle. Push every crate onto a red target to clear the room, then move on to the next one. You can push one crate at a time and you can never pull, so do not get one stuck in a corner. If you do, use Undo or start the room over. Everyone gets the same rooms. First to clear them all wins, and if time runs out, whoever got the furthest wins.", [{ id: "rooms", label: "Number of rooms", type: "number", def: 3, min: 1, max: 8 }, { id: "after", label: "Seconds left once the first player finishes", type: "number", def: 60, min: 5, max: 600 }, { id: "time", label: "Time limit (seconds)", type: "number", def: 240, min: 60, max: 900 }]);
var BOWLS = sharedMeta("bowling", "Bad Parent Bowling", "Everyone bowls their own lane at the same time, with real bowling scoring. Slide the ball left or right to line up, then swipe up the lane toward the pins. Curve your swipe to hook the ball. Strikes and spares add the pins from your next throws. Highest score wins.", [{ id: "frames", label: "Frames", type: "number", def: 5, min: 1, max: 10 }], (o) => clamp(Math.round(Number(o.frames)) || 5, 1, 10) * 24 + 25);
var DERBY = sharedMeta("home-run-derby", "Home Run Derby", "Duke is pitching and everyone gets the same pitches. Tap right on the ball just as it reaches the plate. The closer your timing and your aim, the farther it flies. Swing early and it pulls left, late and it goes right, and too far off is a foul. Clear the wall for a home run. Most home runs wins, and the longest one breaks a tie.", [{ id: "pitches", label: "Number of pitches", type: "number", def: 12, min: 3, max: 30 }], (o) => clamp(Math.round(Number(o.pitches)) || 12, 3, 30) * 6.6 + 15);
var HOOPS = sharedMeta("free-throws", "Free Throw Frenzy", "Make as many shots as you can before time runs out. Hold SHOOT to fill the meter and let go inside the green. Every shot is from a new spot: close shots are worth 1, middle shots 2 and long shots 3, and the green gets smaller the farther out you are. Make three in a row and you are on fire: every shot counts double until you miss. In the last 15 seconds the hoop starts moving. Most points wins.", [{ id: "time", label: "Time limit (seconds)", type: "number", def: 60, min: 20, max: 240 }]);
var FGOAL = sharedMeta("field-goal", "Field Goal Frenzy", "Everyone gets the same kicks, and each one is farther out than the last. Read the wind, then tap to stop the arrow and set your aim, and tap again to stop the power bar. A kick inside 40 yards is worth 3 points, 40 to 49 is worth 4, and 50 or more is worth 5. Most points wins, and the longest kick breaks a tie.", [{ id: "kicks", label: "Number of kicks", type: "number", def: 8, min: 3, max: 12 }], (o) => clamp(Math.round(Number(o.kicks)) || 8, 3, 12) * 9.5 + 15);
var TRACKM = sharedMeta("track-meet", "Track Meet", "Three events, everyone side by side. In the 100 meter dash, tap LEFT and RIGHT back and forth as fast as you can (the same foot twice slows you down). Watch out for Sparkles the unicorn: she wanders onto the track, so tap JUMP to clear her. The hurdles are the same, but tap JUMP to clear each one. In the long jump, build up speed, then hold JUMP at the white board and let go at a good angle. You get two jumps and the best one counts. The top finishers in each event score the most points, and the most points overall wins.", [], () => 104);
var GUESSW = sharedMeta("guess-who", "Guess Who", "Everyone gets a secret avatar, and only you can see yours. Take turns: when it is your turn, type a yes or no question or ask it out loud. Everybody else taps YES or NO for their own secret avatar, and all the answers show up at once. Then tap the faces that are a YES and every board flips to match. Think you know who someone is? Use your turn to guess. Get it right and they are out. Get it wrong and you lose your turn. Last one still hidden wins.", [{ id: "secs", label: "Seconds to ask a question", type: "number", def: 45, min: 10, max: 180 }, { id: "look", label: "Seconds to flip faces after each question", type: "number", def: 20, min: 5, max: 60 }, { id: "mins", label: "Most minutes before the game is called", type: "number", def: 20, min: 3, max: 60 }], (o) => clamp(Number(o.mins) || 20, 3, 60) * 60);
GUESSW.max = 14;
var CORNER = sharedMeta("cornered", "Cornered", "Four players to a board, and each one starts in their own corner. Your first piece has to cover your corner square. After that, every piece has to touch one of your own pieces corner to corner, and never side to side. Everyone at the board places at the same time, so if someone takes your spot first, pick another. Block people in and leave yourself room. The game ends when nobody can move. Whoever covers the most squares wins, and using all 21 pieces is worth 15 extra. Bigger groups are split into boards of four, and the computer fills any empty seat.", [{ id: "turns", label: "Most turns", type: "number", def: 21, min: 3, max: 21 }, { id: "secs", label: "Seconds per turn", type: "number", def: 25, min: 8, max: 90 }], (o) => clamp(Math.round(Number(o.turns)) || 21, 3, 21) * (clamp(Number(o.secs) || 25, 8, 90) + 1) + 12);
CORNER.max = 16;
var CLUEG = sharedMeta("bpg-clue", "BPG Clue", "Someone stole the Golden Carrot. Who did it, with what, and in which room? The suspects are all of you. First, everyone votes for 5 weapons, and the top 7 are used. One card of each kind is hidden and the rest are dealt out. On your turn, roll the dice and walk through Bad Parent Manor. Make it into a room and you can ask a question, but only about the room you are standing in. The next player who holds one of those cards has to show it to you, and only you get to see it. Corner rooms have secret tunnels. When you are sure, press ACCUSE. Get it right and you win. Get it wrong and you are out.", [{ id: "turns", label: "Turns", type: "select", def: "one at a time", opts: ["one at a time", "everyone at once"] }, { id: "secs", label: "Seconds for each turn", type: "number", def: 60, min: 20, max: 180 }, { id: "rounds", label: "Most laps around the table before the case is closed", type: "number", def: 15, min: 3, max: 40 }], () => 14400);
CLUEG.noClock = 1;
CLUEG.max = 16;
var LANDS = 42;
var RISKG = sharedMeta("bpg-risk", "BPG Risk", "Take over the Bad Parent world. First, everyone takes turns claiming lands until they are all gone, then secretly places their starting troops. Every round after that you get new troops: put them on your own lands. Then give your orders: tap one of your lands and a land next to it to attack, or move troops to another land of yours. Everyone gives orders in secret at the same time, and then the battles are fought one by one with real dice. All but one of your troops go into each attack, so watch your back. Own a whole region and you get extra troops every round. Lose every land and you are out. Most lands at the end wins.", [{ id: "rounds", label: "Rounds", type: "number", def: 6, min: 2, max: 15 }, { id: "start", label: "How lands are given out", type: "select", def: "players pick", opts: ["players pick", "dealt out at random"] }, { id: "pick", label: "Seconds to claim each land", type: "number", def: 10, min: 4, max: 60 }, { id: "secs", label: "Seconds to give orders each round", type: "number", def: 45, min: 15, max: 120 }], (o) => clamp(Math.round(Number(o.rounds)) || 6, 2, 15) * (clamp(Number(o.secs) || 45, 15, 120) + 75) + 20 + (o.start === "dealt out at random" ? 0 : LANDS * clamp(Number(o.pick) || 10, 4, 60) + 75));
RISKG.max = 16;
var HOOPJ = sharedMeta("jump-hoops", "Jumping Through Hoops", "Everyone is on the same circus map, and it keeps rolling along with all of you. You run by yourself, and there are three floors. Tap JUMP to hop through a hoop, hold it to go up a floor, and press DOWN to drop to the one below. Only the first player through a hoop gets the points: bronze is 1, silver is 2 and gold is 3. Trampolines throw you up high, bears on balls knock you back, and the bottom floor has holes with a ball pit under them. The last 15 seconds are a gold rush. Most points wins.", [{ id: "time", label: "How long it lasts (seconds)", type: "number", def: 75, min: 30, max: 240 }]);
var RPSG = sharedMeta("rps-tourney", "Rock Paper Scissors", "A knockout tournament. Everybody gets matched up and all the matches in a round happen at the same time. Pick rock, paper or scissors on your phone before the time runs out. Rock breaks scissors, scissors cut paper and paper covers rock. Win your match and you advance to the next round. Lose and you are out. The last one left is the champion.", [{ id: "best", label: "To win a match", type: "select", def: "first to 2", opts: ["one throw", "first to 2", "first to 3"] }], () => 1500);
RPSG.noClock = 1;
RPSG.max = 32;
var STREETS = sharedMeta("busy-streets", "Busy Streets", "You are balancing on a ball, and there are five busy streets between you and the finish. Everyone is on the same map. Steer with the stick. The ball takes a moment to speed up and to stop, so wait for a gap and go for it. If a car hits you, you and your ball get knocked back. Bumping into other people is allowed. First one across the last street wins.", [{ id: "lvl", label: "Traffic", type: "select", def: "normal", opts: ["easy", "normal", "hard"] }, { id: "after", label: "Seconds left once the first player finishes", type: "number", def: 40, min: 5, max: 200 }, { id: "time", label: "Time limit (seconds)", type: "number", def: 150, min: 40, max: 400 }]);
STREETS.noSide = 1;
var SIDES = sharedMeta("pick-side", "Pick a Side", "There are two floors over a pit of Dookie. Every round you have a few seconds to pick a side, and you can run back and forth right up until the alarm. Then a wall comes up, nobody can move, and one of the two floors drops out. Everyone on it is out. If the whole group is on one side, it gets too crowded and one unlucky player gets pushed off. It keeps going until one player is left.", [{ id: "secs", label: "Seconds to choose (it gets shorter every round)", type: "number", def: 8, min: 5, max: 20 }], () => 1500);
SIDES.noClock = 1;
SIDES.noSide = 1;
var PBALL = sharedMeta("parent-ball", "Bad Parent Ball", "Two teams and one giant ball. Run into the ball to push it, and get it into the other team’s goal. Press BOOST to charge forward and hit it much harder. On your phone your team always scores at the top. The team with the most goals wins. If it is tied when time runs out, the next goal wins it.", [{ id: "time", label: "Playing time (seconds)", type: "number", def: 120, min: 30, max: 600 }, { id: "to", label: "Goals to win early", type: "number", def: 5, min: 1, max: 20 }], (o) => (Number(o.time) || 120) * 3 + 240);
PBALL.noClock = 1;
PBALL.noSide = 1;
var PIXELP = sharedMeta("pixel-painter", "Pixel Painter", "You get shown a random pattern of lit and unlit squares, 5 across and 5 down, and you have the same squares on the floor in front of you. When you walk on a square it lights up. Walk on it again and it turns off. Move around and jump over the squares you do not want until your floor matches the pattern. The faster you match it, the more points you get. More squares light up as you go.", [{ id: "rounds", label: "Number of patterns", type: "number", def: 5, min: 1, max: 12 }, { id: "secs", label: "Seconds for each pattern", type: "number", def: 45, min: 15, max: 120 }], () => 1500);
PIXELP.noClock = 1;
var LASERD = sharedMeta("laser-dodge", "Laser Dodge", "Everyone is on the same line and lasers come flying at all of you. Yellow ones are down low, so jump over them. Blue ones are up high, so hold duck and let them pass over your head. Red ones stand straight up, so move left or right to get between them. They keep getting faster, and later they come together. Run out of hearts and you are out. The last one standing wins.", [{ id: "hp", label: "Hearts", type: "select", def: "2 hearts", opts: ["one hit and out", "2 hearts", "3 hearts"] }], () => 600);
LASERD.noClock = 1;
LASERD.noSide = 1;
var PARTYG = sharedMeta("bad-parent-party", "Bad Parent Party", "A party board with a mini game after every round. Roll the dice and walk around the board. Blue spaces give you Cult Coins and red ones take them. Get to the Golden Carrot with 20 Cult Coins and you can buy it. Then it moves somewhere new. You can also buy items at the shops, rob people, call them out for a showdown, or land on the Wheel of Doom. After everyone has moved, you all play a mini game for more Cult Coins. Whoever has the most Golden Carrots at the end wins, and Cult Coins break a tie.", [{ id: "board", label: "Board", type: "select", def: "Baby Carrot Farm", opts: ["Baby Carrot Farm", "The Streak Express", "Bad Parent Boulevard", "surprise me"] }, { id: "rounds", label: "Rounds", type: "number", def: 10, min: 3, max: 30 }, { id: "turns", label: "Turns", type: "select", def: "automatic", opts: ["automatic", "one at a time", "everyone at once"] }, { id: "minis", label: "Mini games", type: "select", def: "after every round", opts: ["after every round", "every other round", "none"] }, { id: "bonus", label: "Bonus Golden Carrots at the end", type: "select", def: "on", opts: ["on", "off"] }, { id: "secs", label: "Seconds to roll", type: "number", def: 20, min: 8, max: 60 }], () => 14400);
PARTYG.noClock = 1;
PARTYG.max = 16;
PARTYG.more = { "surprise me": " TONIGHT’S BOARD is a surprise. If it turns out to be Bad Parent Boulevard, there is no Golden Carrot to buy. Put the most Cult Coins into a building instead, and its Golden Carrots are yours.", "The Streak Express": " TONIGHT’S BOARD is one long train. Everybody starts at the caboose. Run through the cars to the Golden Carrot on the engine, then climb up and run back over the roofs. When somebody buys one, the cars switch places with everybody still on board. Every car has its own trouble, and please do not wake Sparkles.", "Bad Parent Boulevard": "=A party board with a mini game after every round. Roll the dice and walk around town. Nobody buys a Golden Carrot here. They come from the seven buildings, and every time you pass one you can put Cult Coins into it. Whoever has put in the most owns the building and holds its Golden Carrots, until somebody puts in more. A building is worth 1 Golden Carrot at first, 2 once there are 20 Cult Coins in it, and 3 at 50. Put 60 of your own into one and nobody can ever take it. You can also buy items, rob people, call them out for a showdown, or land on the Wheel of Doom. The most Golden Carrots at the end wins, and Cult Coins break a tie." };
var SPARKC = sharedMeta("corrupt-sparkles", "Corrupt Sparkles", "Everyone gets a secret team, picked at random. PROTECTORS want Sparkles the unicorn clean and happy. CORRUPTERS want her muddy and mean, and only they know who is with them. Give her carrots, wash her in the tub or the pond, or drop her in the mud. Anyone can pick her up, but after about 5 seconds she bucks you off. Whistle and she comes to you. Corrupters can also feed her rotten carrots and spook her, and nobody is told who did it. Think you know who it is? Press ACCUSE. Enough accusations and they get PENALIZED: 15 seconds in the penalty box. When time runs out, the side the bar is on wins.", [{ id: "time", label: "Time limit (seconds)", type: "number", def: 180, min: 60, max: 600 }, { id: "bad", label: "How many Corrupters", type: "select", def: "half", opts: ["half", "about a third"] }], (o) => clamp(Number(o.time) || 180, 60, 600) + 10);
SPARKC.max = 16;
SPARKC.tail = 12.5;
var GAMES = [PARTYG, BOWLS, DERBY, HOOPS, FGOAL, TRACKM, GUESSW, CORNER, CLUEG, RISKG, SPARKC, HOOPJ, RPSG, STREETS, SIDES, PBALL, PIXELP, LASERD];
var MINI_GAMES = [QDRAW, DBLINK, ISLANDP, BOMBS, FISHY, SNAKEG, CONVC, TOWERT, JUNKD, ESCAPE, JUMPC, FALLA, CLAIMF, SPEEDW, PUSHIT, OUNCE, WHACK, BEARS, REDLIGHT, CHOP, STEADY, MEMORY, BRANCH, DALGONA];
var gameById = (id) => GAMES.find((g) => g.id === id) || MINI_GAMES.find((g) => g.id === id);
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
        const lb = rk ? rk.lab : mount ? gm.name : labelOf(gm, o, you);
        if (extra && extra.ico) {
          if (statEl._l !== lb) {
            statEl._l = lb;
            statEl.innerHTML = extra.ico(lb);
          }
        } else statEl.textContent = lb;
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
  MINI_GAMES,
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
