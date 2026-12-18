const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const historyEl = document.getElementById("history");
const capWEl = document.getElementById("captured-w");
const capBEl = document.getElementById("captured-b");
const resetBtn = document.getElementById("reset-btn");
const flipBtn = document.getElementById("flip-btn");
const promoModal = document.getElementById("promo-modal");
const promoChoices = document.getElementById("promo-choices");

let gameState;
let selected = null;
let legalForSelected = [];
let lastMove = null;
let moves = [];
let captured = { w: [], b: [] };
let flipped = false;
let pendingPromo = null;

let dragSession = null;
let suppressNextClick = false;

function createInitialState() {
  return {
    board: START_BOARD.map((row) => [...row]),
    turn: "w",
    castling: { K: true, Q: true, k: true, q: true },
    ep: null,
  };
}

function cancelDrag() {
  if (!dragSession) return;
  if (dragSession.sqEl) dragSession.sqEl.classList.remove("dragging-source");
  if (dragSession.ghost) dragSession.ghost.remove();
  dragSession = null;
}

function resetGame() {
  cancelDrag();
  gameState = createInitialState();
  selected = null;
  legalForSelected = [];
  lastMove = null;
  moves = [];
  captured = { w: [], b: [] };
  pendingPromo = null;
  promoModal.classList.add("hidden");
  render();
}

function commitMove(fr, fc, m, promoPiece = "Q", skipFlyAnim = false) {
  const p = gameState.board[fr][fc];
  const color = colorOf(p);
  const note = formatMoveNotation(gameState.board, fr, fc, m, promoPiece);

  if (m.capture) {
    captured[color].push(m.capture);
  }

  gameState = applyMove(gameState, fr, fc, m, promoPiece);
  lastMove = { fr, fc, tr: m.r, tc: m.c };
  selected = null;
  legalForSelected = [];

  const pieceSVG = makePieceSVG(
    m.promo ? (color === "w" ? promoPiece.toUpperCase() : promoPiece.toLowerCase()) : p
  );
  moves.push(note);
  render();
  if (!skipFlyAnim) {
    animatePieceMove(boardEl, { r: fr, c: fc }, { r: m.r, c: m.c }, pieceSVG, flipped);
  }
}

function openPromoModal(fr, fc, m) {
  const color = colorOf(gameState.board[fr][fc]);
  pendingPromo = { fr, fc, m };
  promoChoices.innerHTML = "";
  for (const type of ["Q", "R", "B", "N"]) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.innerHTML = makePieceSVG(color === "w" ? type : type.toLowerCase());
    btn.addEventListener("click", () => {
      const { fr: r0, fc: c0, m: mv } = pendingPromo;
      pendingPromo = null;
      promoModal.classList.add("hidden");
      commitMove(r0, c0, mv, type, true);
    });
    promoChoices.appendChild(btn);
  }
  promoModal.classList.remove("hidden");
}

function squareFromPoint(clientX, clientY) {
  const rect = boardEl.getBoundingClientRect();
  if (
    clientX < rect.left ||
    clientX >= rect.right ||
    clientY < rect.top ||
    clientY >= rect.bottom
  ) {
    return null;
  }
  const sqSize = rect.width / 8;
  const vc = Math.floor((clientX - rect.left) / sqSize);
  const vr = Math.floor((clientY - rect.top) / sqSize);
  const r = flipped ? 7 - vr : vr;
  const c = flipped ? 7 - vc : vc;
  return { r, c };
}

function updateGhostPosition(clientX, clientY) {
  if (!dragSession) return;
  dragSession.ghost.style.transform = `translate3d(${clientX}px, ${clientY}px, 0) translate(-50%, -50%) scale(1.16)`;
}

function handlePointerDown(e, r, c, sqEl) {
  if (e.button !== 0 || pendingPromo) return;
  const piece = gameState.board[r][c];
  if (!piece || colorOf(piece) !== gameState.turn) return;

  e.preventDefault();
  cancelDrag();

  selected = { r, c };
  legalForSelected = getLegalMoves(gameState, r, c);

  const rect = boardEl.getBoundingClientRect();
  const sqSize = rect.width / 8;
  const ghost = document.createElement("div");
  ghost.className = "drag-ghost";
  ghost.innerHTML = makePieceSVG(piece);
  ghost.style.width = `${sqSize * 0.9}px`;
  ghost.style.height = `${sqSize * 0.9}px`;
  document.body.appendChild(ghost);

  sqEl.classList.add("dragging-source");

  dragSession = {
    pointerId: e.pointerId,
    fromR: r,
    fromC: c,
    sqEl,
    startX: e.clientX,
    startY: e.clientY,
    moved: false,
    ghost,
  };

  updateGhostPosition(e.clientX, e.clientY);
}

window.addEventListener("pointermove", (e) => {
  if (!dragSession || e.pointerId !== dragSession.pointerId) return;
  const dist = Math.hypot(e.clientX - dragSession.startX, e.clientY - dragSession.startY);
  if (dist > 5) dragSession.moved = true;
  updateGhostPosition(e.clientX, e.clientY);
});

window.addEventListener("pointerup", (e) => {
  if (!dragSession || e.pointerId !== dragSession.pointerId) return;
  const session = dragSession;
  cancelDrag();

  if (!session.moved) {
    render();
    return;
  }

  suppressNextClick = true;
  const target = squareFromPoint(e.clientX, e.clientY);
  if (target) {
    const legal = getLegalMoves(gameState, session.fromR, session.fromC);
    const match = legal.find((m) => m.r === target.r && m.c === target.c);
    if (match) {
      if (match.promo) {
        openPromoModal(session.fromR, session.fromC, match);
      } else {
        commitMove(session.fromR, session.fromC, match, "Q", true);
      }
      return;
    }
  }
  render();
});

window.addEventListener("pointercancel", () => {
  cancelDrag();
  render();
});

function handleSquareClick(r, c) {
  if (suppressNextClick) {
    suppressNextClick = false;
    return;
  }
  if (pendingPromo) return;
  const piece = gameState.board[r][c];

  if (selected) {
    const match = legalForSelected.find((m) => m.r === r && m.c === c);
    if (match) {
      if (match.promo) {
        openPromoModal(selected.r, selected.c, match);
      } else {
        commitMove(selected.r, selected.c, match);
      }
      return;
    }
  }

  if (piece && colorOf(piece) === gameState.turn) {
    selected = { r, c };
    legalForSelected = getLegalMoves(gameState, r, c);
  } else {
    selected = null;
    legalForSelected = [];
  }
  render();
}

function render() {
  boardEl.innerHTML = "";
  const kingPos = findKing(gameState.board, gameState.turn);
  const enemy = gameState.turn === "w" ? "b" : "w";
  const inCheck = kingPos && isSquareAttacked(gameState.board, kingPos.r, kingPos.c, enemy);

  for (let vr = 0; vr < 8; vr++) {
    for (let vc = 0; vc < 8; vc++) {
      const r = flipped ? 7 - vr : vr;
      const c = flipped ? 7 - vc : vc;
      const sq = document.createElement("div");
      sq.className = `square ${(r + c) % 2 === 0 ? "light" : "dark"}`;

      if (selected && selected.r === r && selected.c === c) sq.classList.add("selected");
      const legalMatch = legalForSelected.find((m) => m.r === r && m.c === c);
      if (legalMatch) {
        sq.classList.add("legal");
        if (legalMatch.capture) sq.classList.add("capture");
      }
      if (lastMove && ((lastMove.fr === r && lastMove.fc === c) || (lastMove.tr === r && lastMove.tc === c))) {
        sq.classList.add("last-move");
      }
      if (inCheck && kingPos.r === r && kingPos.c === c) {
        sq.classList.add("in-check");
      }

      const p = gameState.board[r][c];
      if (p) sq.innerHTML = makePieceSVG(p);
      sq.addEventListener("pointerdown", (e) => handlePointerDown(e, r, c, sq));
      sq.addEventListener("click", () => handleSquareClick(r, c));
      boardEl.appendChild(sq);
    }
  }

  const hasMove = hasAnyLegalMove(gameState, gameState.turn);
  if (!hasMove) {
    statusEl.textContent = inCheck
      ? `Checkmate — ${gameState.turn === "w" ? "Black" : "White"} wins`
      : "Stalemate — Draw";
  } else {
    statusEl.textContent = `${gameState.turn === "w" ? "White" : "Black"} to move${inCheck ? " (Check)" : ""}`;
  }

  capWEl.innerHTML = captured.w.map(makePieceSVG).join("");
  capBEl.innerHTML = captured.b.map(makePieceSVG).join("");

  historyEl.innerHTML = "";
  for (let i = 0; i < moves.length; i += 2) {
    const row = document.createElement("div");
    row.className = "history-row";
    row.innerHTML = `<span>${i / 2 + 1}.</span><span>${moves[i] || ""}</span><span>${moves[i + 1] || ""}</span>`;
    historyEl.appendChild(row);
  }
  historyEl.scrollTop = historyEl.scrollHeight;
}

resetBtn.addEventListener("click", resetGame);
flipBtn.addEventListener("click", () => {
  flipped = !flipped;
  render();
});

resetGame();
