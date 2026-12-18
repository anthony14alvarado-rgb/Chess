const START_FEN = [
  ["r", "n", "b", "q", "k", "b", "n", "r"],
  ["p", "p", "p", "p", "p", "p", "p", "p"],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ["P", "P", "P", "P", "P", "P", "P", "P"],
  ["R", "N", "B", "Q", "K", "B", "N", "R"],
];

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
const CAPTURE_GLYPHS = {
  K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
  k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟",
};

// Classic Staunton-inspired SVGs (flat, crisp, no random IDs)
function makePieceSVG(piece) {
  const isWhite = piece === piece.toUpperCase();
  const type = piece.toUpperCase();
  const fill = isWhite ? "#f7f3eb" : "#1f2228";
  const stroke = isWhite ? "#25201c" : "#f0ece4";
  const detail = isWhite ? "#25201c" : "#d8d3c9";

  const paths = {
    P: `<path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"/>`,
    R: `<g><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none"/></g>`,
    N: `<g><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/><circle cx="15" cy="14.5" r="1" fill="${detail}" stroke="none"/></g>`,
    B: `<g><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none" stroke="${detail}"/></g>`,
    Q: `<g><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><circle cx="6" cy="12" r="2"/><circle cx="14" cy="9" r="2"/><circle cx="22.5" cy="8" r="2"/><circle cx="31" cy="9" r="2"/><circle cx="39" cy="12" r="2"/></g>`,
    K: `<g><path d="M22.5 11.63V6M20 8h5" fill="none"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" fill="none" stroke="${detail}"/></g>`,
  };

  return `<svg viewBox="0 0 45 45" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${paths[type]}</svg>`;
}

let board, turn, selected, legalTargets, moves, lastMove, enPassant, castling, gameOver;
let flipped = false;
let capturedWhite = [];
let capturedBlack = [];
let pendingPromo = null;
let drag = null;
let rafId = null;

const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const historyEl = document.getElementById("history");
const capturedWEl = document.getElementById("captured-w");
const capturedBEl = document.getElementById("captured-b");
const promoModal = document.getElementById("promo-modal");
const promoChoices = document.getElementById("promo-choices");

const cloneBoard = (g) => g.map((r) => [...r]);
const inBounds = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const colorOf = (p) => (!p ? null : p === p.toUpperCase() ? "w" : "b");
const sqName = (r, c) => `${FILES[c]}${8 - r}`;

function playWoodSound(type = "move") {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const ctx = playWoodSound.ctx || (playWoodSound.ctx = new AC());
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";

  const startF = type === "capture" ? 160 : type === "check" ? 480 : 250;
  const endF = type === "capture" ? 55 : type === "check" ? 260 : 95;
  const dur = type === "capture" ? 0.12 : 0.075;

  osc.frequency.setValueAtTime(startF, now);
  osc.frequency.exponentialRampToValueAtTime(endF, now + dur);
  gain.gain.setValueAtTime(type === "capture" ? 0.25 : 0.16, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur);
}

function findKing(g, col) {
  const k = col === "w" ? "K" : "k";
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (g[r][c] === k) return { r, c };
    }
  }
  return null;
}

function isAttacked(g, tr, tc, by) {
  const pDir = by === "w" ? 1 : -1;
  const pawn = by === "w" ? "P" : "p";
  for (const dc of [-1, 1]) {
    const r = tr + pDir, c = tc + dc;
    if (inBounds(r, c) && g[r][c] === pawn) return true;
  }

  const knight = by === "w" ? "N" : "n";
  for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
    const r = tr + dr, c = tc + dc;
    if (inBounds(r, c) && g[r][c] === knight) return true;
  }

  const king = by === "w" ? "K" : "k";
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const r = tr + dr, c = tc + dc;
      if (inBounds(r, c) && g[r][c] === king) return true;
    }
  }

  const sliders = [
    { dirs: [[-1,0],[1,0],[0,-1],[0,1]], set: by === "w" ? "RQ" : "rq" },
    { dirs: [[-1,-1],[-1,1],[1,-1],[1,1]], set: by === "w" ? "BQ" : "bq" },
  ];
  for (const { dirs, set } of sliders) {
    for (const [dr, dc] of dirs) {
      let r = tr + dr, c = tc + dc;
      while (inBounds(r, c)) {
        const p = g[r][c];
        if (p) {
          if (set.includes(p)) return true;
          break;
        }
        r += dr;
        c += dc;
      }
    }
  }
  return false;
}

function isInCheck(g, col) {
  const k = findKing(g, col);
  return k ? isAttacked(g, k.r, k.c, col === "w" ? "b" : "w") : false;
}

function applyToGrid(g, fr, fc, m, promoPiece = null) {
  const p = g[fr][fc];
  g[m.r][m.c] = p;
  g[fr][fc] = null;
  if (m.ep) g[fr][m.c] = null;
  if (m.castle === "K") { g[fr][5] = g[fr][7]; g[fr][7] = null; }
  if (m.castle === "Q") { g[fr][3] = g[fr][0]; g[fr][0] = null; }
  if (p === "P" && m.r === 0) g[m.r][m.c] = promoPiece || "Q";
  if (p === "p" && m.r === 7) g[m.r][m.c] = (promoPiece || "q").toLowerCase();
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
    if (inBounds(r + dir, c) && !g[r + dir][c]) {
      out.push({ r: r + dir, c });
      if (r === start && !g[r + 2 * dir][c]) out.push({ r: r + 2 * dir, c, dbl: true });
    }
    for (const dc of [-1, 1]) {
      const nr = r + dir, nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      if (g[nr][nc] && colorOf(g[nr][nc]) !== col) out.push({ r: nr, c: nc });
      else if (epCur && epCur.r === nr && epCur.c === nc) out.push({ r: nr, c: nc, ep: true });
    }
  } else if (t === "N") {
    for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
      const nr = r + dr, nc = c + dc;
      if (inBounds(nr, nc) && colorOf(g[nr][nc]) !== col) out.push({ r: nr, c: nc });
    }
  } else if ("BRQ".includes(t)) {
    const dirs = [];
    if (t !== "B") dirs.push([-1,0],[1,0],[0,-1],[0,1]);
    if (t !== "R") dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
    for (const [dr, dc] of dirs) {
      let nr = r + dr, nc = c + dc;
      while (inBounds(nr, nc)) {
        if (!g[nr][nc]) out.push({ r: nr, c: nc });
        else {
          if (colorOf(g[nr][nc]) !== col) out.push({ r: nr, c: nc });
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  } else if (t === "K") {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const nr = r + dr, nc = c + dc;
        if (inBounds(nr, nc) && colorOf(g[nr][nc]) !== col) out.push({ r: nr, c: nc });
      }
    }
    const enemy = col === "w" ? "b" : "w";
    const row = col === "w" ? 7 : 0;
    if (r === row && c === 4 && !isAttacked(g, row, 4, enemy)) {
      if ((col === "w" ? cr.wK : cr.bK) && !g[row][5] && !g[row][6] &&
          !isAttacked(g, row, 5, enemy) && !isAttacked(g, row, 6, enemy)) {
        out.push({ r: row, c: 6, castle: "K" });
      }
      if ((col === "w" ? cr.wQ : cr.bQ) && !g[row][3] && !g[row][2] && !g[row][1] &&
          !isAttacked(g, row, 3, enemy) && !isAttacked(g, row, 2, enemy)) {
        out.push({ r: row, c: 2, castle: "Q" });
      }
    }
  }
  return out;
}

function getLegalMoves(r, c) {
  const col = colorOf(board[r][c]);
  if (!col || col !== turn) return [];
  return pseudoMoves(board, r, c, enPassant, castling).filter((m) => {
    const next = cloneBoard(board);
    applyToGrid(next, r, c, m);
    return !isInCheck(next, col);
  });
}

function hasAnyLegalMove(col) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (colorOf(board[r][c]) !== col) continue;
      if (pseudoMoves(board, r, c, enPassant, castling).some((m) => {
        const next = cloneBoard(board);
        applyToGrid(next, r, c, m);
        return !isInCheck(next, col);
      })) return true;
    }
  }
  return false;
}

function screenToSquare(clientX, clientY) {
  const rect = boardEl.getBoundingClientRect();
  let c = Math.floor(((clientX - rect.left) / rect.width) * 8);
  let r = Math.floor(((clientY - rect.top) / rect.height) * 8);
  if (flipped) { r = 7 - r; c = 7 - c; }
  return { r, c };
}

function render() {
  boardEl.innerHTML = "";
  const checkedKing = isInCheck(board, turn) ? findKing(board, turn) : null;

  for (let vr = 0; vr < 8; vr++) {
    for (let vc = 0; vc < 8; vc++) {
      const r = flipped ? 7 - vr : vr;
      const c = flipped ? 7 - vc : vc;

      const sq = document.createElement("div");
      sq.className = `sq ${(r + c) % 2 === 0 ? "light" : "dark"}`;

      if (lastMove && ((lastMove.fr === r && lastMove.fc === c) || (lastMove.tr === r && lastMove.tc === c))) {
        sq.classList.add("last-move");
      }
      if (selected && selected.r === r && selected.c === c) {
        sq.classList.add("selected");
      }
      if (checkedKing && checkedKing.r === r && checkedKing.c === c) {
        sq.classList.add("in-check");
      }
      if (drag && drag.from.r === r && drag.from.c === c) {
        sq.classList.add("dragging-origin");
      }

      const legalMatch = legalTargets.find((m) => m.r === r && m.c === c);
      if (legalMatch) {
        const isCap = Boolean(board[r][c] || legalMatch.ep);
        sq.classList.add(isCap ? "legal-capture" : "legal-empty");
      }

      if (vc === 0) {
        const rankLabel = document.createElement("span");
        rankLabel.className = "coord coord-rank";
        rankLabel.textContent = String(8 - r);
        sq.appendChild(rankLabel);
      }
      if (vr === 7) {
        const fileLabel = document.createElement("span");
        fileLabel.className = "coord coord-file";
        fileLabel.textContent = FILES[c];
        sq.appendChild(fileLabel);
      }

      const p = board[r][c];
      if (p) {
        const pieceEl = document.createElement("div");
        pieceEl.className = "piece";
        pieceEl.innerHTML = makePieceSVG(p);
        sq.appendChild(pieceEl);
      }

      sq.addEventListener("pointerdown", (e) => onPointerDown(e, r, c));
      boardEl.appendChild(sq);
    }
  }

  // Move history table
  const rows = [];
  for (let i = 0; i < moves.length; i += 2) {
    const num = Math.floor(i / 2) + 1;
    rows.push(
      `<div class="history-row"><span class="history-num">${num}.</span><span>${moves[i] || ""}</span><span>${moves[i + 1] || ""}</span></div>`
    );
  }
  historyEl.innerHTML = rows.join("");
  historyEl.scrollTop = historyEl.scrollHeight;

  capturedWEl.textContent = capturedWhite.map((p) => CAPTURE_GLYPHS[p]).join("");
  capturedBEl.textContent = capturedBlack.map((p) => CAPTURE_GLYPHS[p]).join("");
}

function startDragLoop() {
  cancelAnimationFrame(rafId);
  const tick = (now) => {
    if (!drag) return;

    drag.x += (drag.tx - drag.x) * 0.28;
    drag.y += (drag.ty - drag.y) * 0.28;

    const vx = drag.tx - drag.px;
    drag.px = drag.tx;
    drag.hist.push({ t: now, vx });
    drag.hist = drag.hist.filter((item) => now - item.t <= 1300);

    // Immediate right lean when moving right
    const rightTilt = Math.max(0, Math.min(24, vx * 1.4));

    // ~1 second delayed left lean when moving left
    const oldLeft = drag.hist.filter((item) => now - item.t >= 950);
    const leftVx = oldLeft.length ? oldLeft[oldLeft.length - 1].vx : 0;
    const leftTilt = Math.min(0, Math.max(-24, leftVx * 1.4));

    const targetTilt = vx >= 0 ? rightTilt : leftTilt;
    drag.tilt += (targetTilt - drag.tilt) * (targetTilt < 0 ? 0.08 : 0.22);

    drag.ghost.style.transform =
      `translate3d(${drag.x}px, ${drag.y}px, 0) translate(-50%, -50%) scale(1.14) rotate(${drag.tilt.toFixed(1)}deg)`;

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
}

function onPointerDown(e, r, c) {
  if (gameOver || pendingPromo || e.button !== 0) return;

  if (selected && !(selected.r === r && selected.c === c)) {
    const m = legalTargets.find((x) => x.r === r && x.c === c);
    if (m) return tryMove(selected.r, selected.c, m);
  }

  const p = board[r][c];
  if (!p || colorOf(p) !== turn) {
    selected = null;
    legalTargets = [];
    render();
    return;
  }

  selected = { r, c };
  legalTargets = getLegalMoves(r, c);

  const ghost = document.createElement("div");
  ghost.className = "drag-ghost";
  ghost.innerHTML = makePieceSVG(p);
  document.body.appendChild(ghost);

  const now = performance.now();
  drag = {
    from: { r, c },
    x: e.clientX,
    y: e.clientY,
    tx: e.clientX,
    ty: e.clientY,
    px: e.clientX,
    tilt: 0,
    hist: [{ t: now, vx: 0 }],
    ghost,
  };

  render();
  startDragLoop();
}

window.addEventListener("pointermove", (e) => {
  if (!drag) return;
  drag.tx = e.clientX;
  drag.ty = e.clientY;
});

window.addEventListener("pointerup", (e) => {
  if (!drag) return;
  const { r, c } = screenToSquare(e.clientX, e.clientY);
  const m = inBounds(r, c) ? legalTargets.find((x) => x.r === r && x.c === c) : null;

  drag.ghost.remove();
  drag = null;
  cancelAnimationFrame(rafId);

  if (m) tryMove(selected.r, selected.c, m);
  else render();
});

function tryMove(fr, fc, m) {
  const p = board[fr][fc];
  const isPromo = (p === "P" && m.r === 0) || (p === "p" && m.r === 7);

  if (isPromo) {
    pendingPromo = { fr, fc, m };
    openPromoModal(colorOf(p));
    return;
  }
  commitMove(fr, fc, m, null);
}

function openPromoModal(col) {
  promoChoices.innerHTML = "";
  const opts = col === "w" ? ["Q", "R", "B", "N"] : ["q", "r", "b", "n"];
  for (const piece of opts) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "promo-btn";
    btn.innerHTML = makePieceSVG(piece);
    btn.addEventListener("click", () => {
      promoModal.classList.add("hidden");
      const { fr, fc, m } = pendingPromo;
      pendingPromo = null;
      commitMove(fr, fc, m, piece.toUpperCase());
    });
    promoChoices.appendChild(btn);
  }
  promoModal.classList.remove("hidden");
}

function commitMove(fr, fc, m, promoPiece) {
  const p = board[fr][fc];
  const capturedPiece = m.ep ? board[fr][m.c] : board[m.r][m.c];
  const isCap = Boolean(capturedPiece);

  if (capturedPiece) {
    if (colorOf(p) === "w") capturedWhite.push(capturedPiece);
    else capturedBlack.push(capturedPiece);
  }

  if (p === "K") castling.wK = castling.wQ = false;
  if (p === "k") castling.bK = castling.bQ = false;
  if ((fr === 7 && fc === 0) || (m.r === 7 && m.c === 0)) castling.wQ = false;
  if ((fr === 7 && fc === 7) || (m.r === 7 && m.c === 7)) castling.wK = false;
  if ((fr === 0 && fc === 0) || (m.r === 0 && m.c === 0)) castling.bQ = false;
  if ((fr === 0 && fc === 7) || (m.r === 0 && m.c === 7)) castling.bK = false;

  applyToGrid(board, fr, fc, m, promoPiece);
  enPassant = m.dbl ? { r: (fr + m.r) / 2, c: fc } : null;
  lastMove = { fr, fc, tr: m.r, tc: m.c };

  let note = m.castle === "K" ? "O-O" : m.castle === "Q" ? "O-O-O" :
    `${p.toUpperCase() === "P" ? (isCap ? FILES[fc] : "") : p.toUpperCase()}${isCap ? "x" : ""}${sqName(m.r, m.c)}${promoPiece ? "=" + promoPiece : ""}`;

  turn = turn === "w" ? "b" : "w";
  selected = null;
  legalTargets = [];

  const chk = isInCheck(board, turn);
  const ok = hasAnyLegalMove(turn);

  if (!ok) {
    gameOver = true;
    note += chk ? "#" : "";
    statusEl.textContent = chk
      ? `Checkmate — ${turn === "w" ? "Black" : "White"} wins`
      : "Stalemate — Draw";
    playWoodSound(chk ? "check" : "move");
  } else {
    if (chk) {
      note += "+";
      playWoodSound("check");
    } else {
      playWoodSound(isCap ? "capture" : "move");
    }
    statusEl.textContent = `${turn === "w" ? "White" : "Black"} to move${chk ? " (Check)" : ""}`;
  }

  moves.push(note);
  render();
}

function resetGame() {
  if (drag?.ghost) drag.ghost.remove();
  drag = null;
  cancelAnimationFrame(rafId);
  pendingPromo = null;
  promoModal.classList.add("hidden");

  board = cloneBoard(START_FEN);
  turn = "w";
  selected = null;
  legalTargets = [];
  moves = [];
  lastMove = null;
  enPassant = null;
  castling = { wK: true, wQ: true, bK: true, bQ: true };
  capturedWhite = [];
  capturedBlack = [];
  gameOver = false;
  statusEl.textContent = "White to move";
  render();
}

document.getElementById("reset-btn").addEventListener("click", resetGame);
document.getElementById("flip-btn").addEventListener("click", () => {
  flipped = !flipped;
  render();
});

resetGame();
