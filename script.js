const INIT = [
  ["r","n","b","q","k","b","n","r"],
  ["p","p","p","p","p","p","p","p"],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  ["P","P","P","P","P","P","P","P"],
  ["R","N","B","Q","K","B","N","R"],
];

const GLYPH = {
  K:"♔", Q:"♕", R:"♖", B:"♗", N:"♘", P:"♙",
  k:"♚", q:"♛", r:"♜", b:"♝", n:"♞", p:"♟",
};
const FILES = "abcdefgh";

let board, turn, sel, legal, log, last, ep, castling, over;
let drag = null, raf = null;

const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const historyEl = document.getElementById("history");

const clone = (g) => g.map((r) => [...r]);
const inside = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const colorOf = (p) => (!p ? null : p === p.toUpperCase() ? "w" : "b");
const sqName = (r, c) => `${FILES[c]}${8 - r}`;

function findKing(g, col) {
  const t = col === "w" ? "K" : "k";
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (g[r][c] === t) return { r, c };
  return null;
}

function attacked(g, tr, tc, by) {
  const pd = by === "w" ? 1 : -1;
  const pawn = by === "w" ? "P" : "p";
  for (const dc of [-1, 1]) {
    const r = tr + pd, c = tc + dc;
    if (inside(r, c) && g[r][c] === pawn) return true;
  }
  const knight = by === "w" ? "N" : "n";
  for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
    const r = tr + dr, c = tc + dc;
    if (inside(r, c) && g[r][c] === knight) return true;
  }
  const king = by === "w" ? "K" : "k";
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue;
    const r = tr + dr, c = tc + dc;
    if (inside(r, c) && g[r][c] === king) return true;
  }
  const lines = [
    { dirs: [[-1,0],[1,0],[0,-1],[0,1]], set: by === "w" ? "RQ" : "rq" },
    { dirs: [[-1,-1],[-1,1],[1,-1],[1,1]], set: by === "w" ? "BQ" : "bq" },
  ];
  for (const { dirs, set } of lines) {
    for (const [dr, dc] of dirs) {
      let r = tr + dr, c = tc + dc;
      while (inside(r, c)) {
        const p = g[r][c];
        if (p) { if (set.includes(p)) return true; break; }
        r += dr; c += dc;
      }
    }
  }
  return false;
}

const inCheck = (g, col) => {
  const k = findKing(g, col);
  return k ? attacked(g, k.r, k.c, col === "w" ? "b" : "w") : false;
};

function applyGrid(g, fr, fc, m) {
  const p = g[fr][fc];
  g[m.r][m.c] = p;
  g[fr][fc] = null;
  if (m.ep) g[fr][m.c] = null;
  if (m.castle === "K") { g[fr][5] = g[fr][7]; g[fr][7] = null; }
  if (m.castle === "Q") { g[fr][3] = g[fr][0]; g[fr][0] = null; }
  if (p === "P" && m.r === 0) g[m.r][m.c] = "Q";
  if (p === "p" && m.r === 7) g[m.r][m.c] = "q";
}

function pseudoMoves(g, r, c, epCur, cr) {
  const p = g[r][c];
  if (!p) return [];
  const col = colorOf(p);
  const t = p.toUpperCase();
  const out = [];

  if (t === "P") {
    const dir = col === "w" ? -1 : 1;
    const start = col === "w" ? 6 : 1;
    if (inside(r + dir, c) && !g[r + dir][c]) {
      out.push({ r: r + dir, c });
      if (r === start && !g[r + 2 * dir][c]) out.push({ r: r + 2 * dir, c, dbl: true });
    }
    for (const dc of [-1, 1]) {
      const nr = r + dir, nc = c + dc;
      if (!inside(nr, nc)) continue;
      if (g[nr][nc] && colorOf(g[nr][nc]) !== col) out.push({ r: nr, c: nc });
      else if (epCur && epCur.r === nr && epCur.c === nc) out.push({ r: nr, c: nc, ep: true });
    }
  } else if (t === "N") {
    for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
      const nr = r + dr, nc = c + dc;
      if (inside(nr, nc) && colorOf(g[nr][nc]) !== col) out.push({ r: nr, c: nc });
    }
  } else if ("BRQ".includes(t)) {
    const dirs = [];
    if (t !== "B") dirs.push([-1,0],[1,0],[0,-1],[0,1]);
    if (t !== "R") dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
    for (const [dr, dc] of dirs) {
      let nr = r + dr, nc = c + dc;
      while (inside(nr, nc)) {
        if (!g[nr][nc]) out.push({ r: nr, c: nc });
        else { if (colorOf(g[nr][nc]) !== col) out.push({ r: nr, c: nc }); break; }
        nr += dr; nc += dc;
      }
    }
  } else if (t === "K") {
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr, nc = c + dc;
      if (inside(nr, nc) && colorOf(g[nr][nc]) !== col) out.push({ r: nr, c: nc });
    }
    const enemy = col === "w" ? "b" : "w";
    const row = col === "w" ? 7 : 0;
    if (r === row && c === 4 && !attacked(g, row, 4, enemy)) {
      if ((col === "w" ? cr.wK : cr.bK) && !g[row][5] && !g[row][6] &&
          !attacked(g, row, 5, enemy) && !attacked(g, row, 6, enemy)) out.push({ r: row, c: 6, castle: "K" });
      if ((col === "w" ? cr.wQ : cr.bQ) && !g[row][3] && !g[row][2] && !g[row][1] &&
          !attacked(g, row, 3, enemy) && !attacked(g, row, 2, enemy)) out.push({ r: row, c: 2, castle: "Q" });
    }
  }
  return out;
}

function legalMoves(r, c) {
  const col = colorOf(board[r][c]);
  if (!col || col !== turn) return [];
  return pseudoMoves(board, r, c, ep, castling).filter((m) => {
    const next = clone(board);
    applyGrid(next, r, c, m);
    return !inCheck(next, col);
  });
}

function hasMoves(col) {
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    if (colorOf(board[r][c]) !== col) continue;
    if (pseudoMoves(board, r, c, ep, castling).some((m) => {
      const next = clone(board);
      applyGrid(next, r, c, m);
      return !inCheck(next, col);
    })) return true;
  }
  return false;
}

function render() {
  boardEl.innerHTML = "";
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const sq = document.createElement("div");
    sq.className = `sq ${(r + c) % 2 ? "dark" : "light"}`;
    if (last && ((last.fr === r && last.fc === c) || (last.tr === r && last.tc === c))) sq.classList.add("last");
    if (sel && sel.r === r && sel.c === c) sq.classList.add("sel");
    if (drag && drag.from.r === r && drag.from.c === c) sq.classList.add("dragging");
    if (legal.some((m) => m.r === r && m.c === c)) sq.classList.add("legal");

    const p = board[r][c];
    if (p) {
      const span = document.createElement("span");
      span.className = "piece";
      span.textContent = GLYPH[p];
      sq.appendChild(span);
    }
    sq.addEventListener("pointerdown", (e) => onDown(e, r, c));
    boardEl.appendChild(sq);
  }

  const rows = [];
  for (let i = 0; i < log.length; i += 2) {
    rows.push(`<li>${log[i] || ""} ${log[i + 1] || ""}</li>`);
  }
  historyEl.innerHTML = rows.join("");
  historyEl.scrollTop = historyEl.scrollHeight;
}

function startLoop() {
  cancelAnimationFrame(raf);
  const tick = (now) => {
    if (!drag) return;
    drag.x += (drag.tx - drag.x) * 0.25;
    drag.y += (drag.ty - drag.y) * 0.25;

    const vx = drag.tx - drag.px;
    drag.px = drag.tx;
    drag.hist.push({ t: now, vx });
    drag.hist = drag.hist.filter((item) => now - item.t <= 1300);

    const rightTilt = Math.max(0, Math.min(24, vx * 1.4));
    const oldLeft = drag.hist.filter((item) => now - item.t >= 950);
    const leftVx = oldLeft.length ? oldLeft[oldLeft.length - 1].vx : 0;
    const leftTilt = Math.min(0, Math.max(-24, leftVx * 1.4));

    const targetTilt = vx >= 0 ? rightTilt : leftTilt;
    drag.tilt += (targetTilt - drag.tilt) * (targetTilt < 0 ? 0.08 : 0.22);

    drag.ghost.style.transform =
      `translate3d(${drag.x}px,${drag.y}px,0) translate(-50%,-50%) scale(1.15) rotate(${drag.tilt.toFixed(1)}deg)`;
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

function onDown(e, r, c) {
  if (over || e.button !== 0) return;
  if (sel && !(sel.r === r && sel.c === c)) {
    const m = legal.find((x) => x.r === r && x.c === c);
    if (m) return move(sel.r, sel.c, m);
  }
  const p = board[r][c];
  if (!p || colorOf(p) !== turn) { sel = null; legal = []; return render(); }

  sel = { r, c };
  legal = legalMoves(r, c);

  const ghost = document.createElement("div");
  ghost.className = "ghost";
  ghost.textContent = GLYPH[p];
  document.body.appendChild(ghost);

  const now = performance.now();
  drag = {
    from: { r, c }, x: e.clientX, y: e.clientY, tx: e.clientX, ty: e.clientY, px: e.clientX,
    tilt: 0, hist: [{ t: now, vx: 0 }], ghost,
  };
  render();
  startLoop();
}

window.addEventListener("pointermove", (e) => {
  if (!drag) return;
  drag.tx = e.clientX;
  drag.ty = e.clientY;
});

window.addEventListener("pointerup", (e) => {
  if (!drag) return;
  const rect = boardEl.getBoundingClientRect();
  const c = Math.floor(((e.clientX - rect.left) / rect.width) * 8);
  const r = Math.floor(((e.clientY - rect.top) / rect.height) * 8);
  const m = inside(r, c) ? legal.find((x) => x.r === r && x.c === c) : null;

  drag.ghost.remove();
  drag = null;
  cancelAnimationFrame(raf);
  if (m) move(sel.r, sel.c, m);
  else render();
});

function move(fr, fc, m) {
  const p = board[fr][fc];
  const cap = Boolean(board[m.r][m.c] || m.ep);
  const promo = (p === "P" && m.r === 0) || (p === "p" && m.r === 7);

  if (p === "K") castling.wK = castling.wQ = false;
  if (p === "k") castling.bK = castling.bQ = false;
  if (fr === 7 && fc === 0 || m.r === 7 && m.c === 0) castling.wQ = false;
  if (fr === 7 && fc === 7 || m.r === 7 && m.c === 7) castling.wK = false;
  if (fr === 0 && fc === 0 || m.r === 0 && m.c === 0) castling.bQ = false;
  if (fr === 0 && fc === 7 || m.r === 0 && m.c === 7) castling.bK = false;

  applyGrid(board, fr, fc, m);
  ep = m.dbl ? { r: (fr + m.r) / 2, c: fc } : null;
  last = { fr, fc, tr: m.r, tc: m.c };

  let note = m.castle === "K" ? "O-O" : m.castle === "Q" ? "O-O-O" :
    `${p.toUpperCase() === "P" ? (cap ? FILES[fc] : "") : p.toUpperCase()}${cap ? "x" : ""}${sqName(m.r, m.c)}${promo ? "=Q" : ""}`;

  turn = turn === "w" ? "b" : "w";
  sel = null;
  legal = [];

  const chk = inCheck(board, turn);
  const ok = hasMoves(turn);
  if (!ok) {
    over = true;
    note += chk ? "#" : "";
    statusEl.textContent = chk ? `Checkmate — ${turn === "w" ? "Black" : "White"} wins` : "Draw";
  } else {
    if (chk) note += "+";
    statusEl.textContent = `${turn === "w" ? "White" : "Black"} to move${chk ? " (Check)" : ""}`;
  }

  log.push(note);
  render();
}

function reset() {
  if (drag?.ghost) drag.ghost.remove();
  drag = null;
  board = clone(INIT);
  turn = "w"; sel = null; legal = []; log = []; last = null; ep = null;
  castling = { wK: true, wQ: true, bK: true, bQ: true };
  over = false;
  statusEl.textContent = "White to move";
  render();
}

document.getElementById("reset").addEventListener("click", reset);
reset();
