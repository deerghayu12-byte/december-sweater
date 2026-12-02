// ---------- Rising embers (fireplace) ----------
(function embers() {
  const wrap = document.getElementById("embers");
  const glyphs = ["•", "*", "·", "✦"];
  for (let i = 0; i < 30; i++) {
    const e = document.createElement("span");
    e.className = "ember";
    e.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    e.style.left = Math.random() * 100 + "vw";
    e.style.fontSize = 6 + Math.random() * 12 + "px";
    e.style.animationDuration = 4 + Math.random() * 6 + "s";
    e.style.animationDelay = -Math.random() * 10 + "s";
    e.style.setProperty("--dx", (Math.random() * 60 - 30) + "px");
    wrap.appendChild(e);
  }
})();

// ---------- Cozy background music ("heather" song) ----------
// Plays a generated fireside loop. If you drop a file named `heather.mp3`
// (or `music.mp3) into the folder, that track is used instead.
const Music = (function () {
  let ctx, timer, step = 0, playing = false, userOff = false;
  const audio = new Audio("heather.mp3");
  audio.loop = true;
  audio.preload = "auto";
  let fileOK = false;
  audio.addEventListener("canplaythrough", () => (fileOK = true));
  audio.addEventListener("error", () => (fileOK = false));

  const melody = [392.0, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0, 329.63];
  const bass = [98.0, 110.0, 130.81, 98.0];

  function tone(freq, t, dur, vol, type) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || "sine";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function schedule() {
    if (!playing) return;
    const now = ctx.currentTime;
    tone(melody[step % melody.length], now, 0.55, 0.07, "triangle");
    if (step % 2 === 0) tone(bass[(step / 2) % bass.length], now, 0.9, 0.05, "sine");
    step++;
    timer = setTimeout(schedule, 460);
  }
  function genPlay() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    playing = true;
    schedule();
  }
  function genStop() { playing = false; clearTimeout(timer); }
  function setBtn(on) {
    const b = document.getElementById("musicBtn");
    if (!b) return;
    b.classList.toggle("on", on);
    b.firstChild.textContent = on ? "🔊" : "🔇";
  }
  function play() {
    if (userOff) return;
    if (fileOK) {
      audio.play().then(() => setBtn(true)).catch(() => { genPlay(); setBtn(true); });
    } else {
      genPlay();
      setBtn(true);
    }
  }
  function stop() {
    if (fileOK && !audio.paused) audio.pause();
    genStop();
    setBtn(false);
  }
  return {
    startOnGesture() { if (userOff || playing || (fileOK && !audio.paused)) return; play(); },
    toggle() {
      if (playing || (fileOK && !audio.paused)) { userOff = true; stop(); }
      else { userOff = false; play(); }
    },
  };
})();

// ---------- YouTube background song ("Heather" / December 3rd) ----------
// Created inside the first user gesture so the browser allows autoplay-with-sound.
const YT_VIDEO = "24u3NoPvgMw";
const ytHolder = document.getElementById("ytHolder");
let ytFrame = null, ytMuted = false;
function ytSrc(muted) {
  return "https://www.youtube.com/embed/" + YT_VIDEO +
    "?autoplay=1&loop=1&playlist=" + YT_VIDEO +
    "&controls=0&modestbranding=1&playsinline=1&rel=0&mute=" + (muted ? 1 : 0);
}
function startYT() {
  if (ytFrame) return;
  ytFrame = document.createElement("iframe");
  ytFrame.setAttribute("allow", "autoplay; encrypted-media");
  ytFrame.style.width = "2px";
  ytFrame.style.height = "2px";
  ytFrame.style.border = "0";
  ytFrame.src = ytSrc(false);
  ytFrame.addEventListener("error", () => { if (!navigator.onLine) Music.startOnGesture(); });
  ytHolder.appendChild(ytFrame);
}
function toggleYTMute() {
  if (!ytFrame) return false;
  ytMuted = !ytMuted;
  ytFrame.src = ytSrc(ytMuted);
  return ytMuted;
}

// ---------- Knit & Match puzzle (sweater edition) ----------
(function knitGame() {
  const SVGNS = "http://www.w3.org/2000/svg";
  const N = 5;
  const UNDYED = 0;
  const SW = "M110,55 Q123,50 135,66 Q150,86 165,66 Q177,50 190,55 L255,150 L235,175 L205,160 L205,300 L95,300 L95,160 L65,175 L45,150 Z";
  const COLLAR = "M133,64 Q150,88 167,64";
  const X0 = 102, Y0 = 86, CW = 18, CH = 38, STEP = 20;
  const cellX = (c) => X0 + c * STEP;
  const cellY = (r) => Y0 + r * STEP;

  const palette = [
    { name: "Cream", color: "#f3e9d2" },
    { name: "Cranberry", color: "#c0392b" },
    { name: "Pine", color: "#2e7d5b" },
    { name: "Amber", color: "#e0a83b" },
    { name: "Sky", color: "#3a6ea5" },
  ];

  const randInt = (n) => Math.floor(Math.random() * n);

  // Build a target based on difficulty:
  //  easy   -> one solid colour (trivial to memorize)
  //  medium -> random mix of all 5 colours
  //  hard   -> random mix that uses ALL 5 colours (busiest; >=16 squares coloured)
  function makeTarget(d) {
    const t = Array.from({ length: N }, () => Array(N).fill(0));
    if (d === "easy") {
      const c = randInt(palette.length);
      for (let r = 0; r < N; r++) for (let c2 = 0; c2 < N; c2++) t[r][c2] = c;
      return t;
    }
    for (let r = 0; r < N; r++) for (let c2 = 0; c2 < N; c2++) t[r][c2] = randInt(palette.length);
    if (d === "hard") {
      // force every colour to appear at least once
      for (let k = 0; k < palette.length; k++) {
        if (!t.flat().includes(k)) t[randInt(N)][randInt(N)] = k;
      }
    }
    return t;
  }

  // A fully random 5-colour design — one of the ~298 quintillion possibilities
  function randomTarget() {
    const t = Array.from({ length: N }, () => Array(N).fill(0));
    for (let r = 0; r < N; r++) for (let c2 = 0; c2 < N; c2++) t[r][c2] = randInt(palette.length);
    for (let k = 0; k < palette.length; k++) {
      if (!t.flat().includes(k)) t[randInt(N)][randInt(N)] = k;
    }
    return t;
  }

  const DIFF = {
    easy:   { memo: null, peeks: 99 },
    medium: { memo: 5,    peeks: 2 },
    hard:   { memo: 3,    peeks: 1 },
  };

  let target, grid, selected = 1, done = false, diff = "medium", peeksLeft = 2, cellEls = [], memoIv = null, yesScale = 1, lastIdx = -1;

  const board = document.getElementById("board");
  const goal = document.getElementById("goal");
  const goalCover = document.getElementById("goalCover");
  const paletteEl = document.getElementById("palette");
  const statusEl = document.getElementById("status");
  const progressEl = document.getElementById("progress");
  const memoTimer = document.getElementById("memoTimer");
  const peekBtn = document.getElementById("peekBtn");
  const submitBtn = document.getElementById("submitBtn");
  const newBtn = document.getElementById("newBtn");
  const diffEl = document.getElementById("difficulty");
  const propose = document.getElementById("propose");
  const yesBtn = document.getElementById("yesBtn");
  const noBtn = document.getElementById("noBtn");
  const loveMsg = document.getElementById("loveMsg");
  const memoOverlay = document.getElementById("memoOverlay");
  const memoSweater = document.getElementById("memoSweater");
  const memoCount = document.getElementById("memoCount");
  const memoStart = document.getElementById("memoStart");
  const randomBtn = document.getElementById("randomBtn");

  function el(name, attrs) {
    const e = document.createElementNS(SVGNS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  function goalMarkup(t) {
    let s = `<path d="${SW}" fill="#f3e9d2" stroke="#6b4427" stroke-width="6" stroke-linejoin="round"/>`;
    s += `<path d="${COLLAR}" fill="none" stroke="#6b4427" stroke-width="6" stroke-linecap="round"/>`;
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++)
        s += `<rect x="${cellX(c)}" y="${cellY(r)}" width="${CW}" height="${CH}" rx="4" fill="${palette[t[r][c]].color}" stroke="rgba(0,0,0,0.12)"/>`;
    return s;
  }

  function buildBoard() {
    board.innerHTML = "";
    board.appendChild(el("path", { d: SW, fill: "#f3e9d2", stroke: "#6b4427", "stroke-width": 6, "stroke-linejoin": "round" }));
    board.appendChild(el("path", { d: COLLAR, fill: "none", stroke: "#6b4427", "stroke-width": 6, "stroke-linecap": "round" }));
    cellEls = [];
    for (let r = 0; r < N; r++) {
      cellEls[r] = [];
      for (let c = 0; c < N; c++) {
        const rect = el("rect", {
          x: cellX(c), y: cellY(r), width: CW, height: CH, rx: 4,
          fill: palette[0].color, stroke: "rgba(0,0,0,0.15)", class: "cell",
        });
        rect.addEventListener("click", () => onCell(r, c, rect));
        board.appendChild(rect);
        cellEls[r][c] = rect;
      }
    }
  }

  function buildPalette() {
    paletteEl.innerHTML = "";
    palette.forEach((p, i) => {
      const b = document.createElement("button");
      b.className = "yarn" + (i === selected ? " active" : "");
      b.style.backgroundColor = p.color;
      b.title = p.name;
      b.setAttribute("aria-label", p.name);
      b.addEventListener("click", () => {
        selected = i;
        [...paletteEl.children].forEach((c, j) => c.classList.toggle("active", j === i));
      });
      paletteEl.appendChild(b);
    });
  }

  function paint(rect, idx) { rect.setAttribute("fill", palette[idx].color); }

  function matchedCount() {
