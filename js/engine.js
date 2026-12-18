const START_BOARD = [
  ["r", "n", "b", "q", "k", "b", "n", "r"],
  ["p", "p", "p", "p", "p", "p", "p", "p"],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["P", "P", "P", "P", "P", "P", "P", "P"],
  ["R", "N", "B", "Q", "K", "B", "N", "R"],
];

const PIECE_VALUES = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 20000 };
const CAPTURE_VALUES = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };

function colorOf(p) {
  if (!p) return null;
  return p === p.toUpperCase() ? "w" : "b";
}

function inBounds(r, c) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function cloneState(state) {
  return {
    board: state.board.map((row) => [...row]),
    turn: state.turn,
    castling: { ...state.castling },
    ep: state.ep ? { ...state.ep } : null,
  };
}

function findKing(board, color) {
  const target = color === "w" ? "K" : "k";
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === target) return { r, c };
    }
  }
  return null;
}

function isSquareAttacked(board, r, c, byColor) {
  const pawnDir = byColor === "w" ? 1 : -1;
  const pawnChar = byColor === "w" ? "P" : "p";
  for (const dc of [-1, 1]) {
    const pr = r + pawnDir;
    const pc = c + dc;
    if (inBounds(pr, pc) && board[pr][pc] === pawnChar) return true;
  }

  const knightChar = byColor === "w" ? "N" : "n";
  for (const [dr, dc] of [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ]) {
    const nr = r + dr;
    const nc = c + dc;
    if (inBounds(nr, nc) && board[nr][nc] === knightChar) return true;
  }

  const kingChar = byColor === "w" ? "K" : "k";
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const kr = r + dr;
      const kc = c + dc;
      if (inBounds(kr, kc) && board[kr][kc] === kingChar) return true;
    }
  }

  const rookChar = byColor === "w" ? "R" : "r";
  const queenChar = byColor === "w" ? "Q" : "q";
  for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    let nr = r + dr;
    let nc = c + dc;
    while (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p === rookChar || p === queenChar) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  const bishopChar = byColor === "w" ? "B" : "b";
  for (const [dr, dc] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    let nr = r + dr;
    let nc = c + dc;
    while (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p === bishopChar || p === queenChar) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  return false;
}

function isSquareDefended(board, r, c, byColor) {
  const saved = board[r][c];
  board[r][c] = byColor === "w" ? "P" : "p";
  const defended = isSquareAttacked(board, r, c, byColor);
  board[r][c] = saved;
  return defended;
}

function generatePseudoMoves(state, r, c) {
  const p = state.board[r][c];
  if (!p) return [];
  const color = colorOf(p);
  const enemy = color === "w" ? "b" : "w";
  const type = p.toUpperCase();
  const moves = [];

  if (type === "P") {
    const dir = color === "w" ? -1 : 1;
    const startRow = color === "w" ? 6 : 1;
    const promoRow = color === "w" ? 0 : 7;

    if (inBounds(r + dir, c) && !state.board[r + dir][c]) {
      moves.push({ r: r + dir, c, promo: r + dir === promoRow });
      if (r === startRow && !state.board[r + dir * 2][c]) {
        moves.push({ r: r + dir * 2, c, doublePush: true });
      }
    }

    for (const dc of [-1, 1]) {
      const nr = r + dir;
      const nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      const target = state.board[nr][nc];
      if (target && colorOf(target) === enemy) {
        moves.push({ r: nr, c: nc, capture: target, promo: nr === promoRow });
      } else if (state.ep && state.ep.r === nr && state.ep.c === nc) {
        moves.push({ r: nr, c: nc, enPassant: true, capture: color === "w" ? "p" : "P" });
      }
    }
  } else if (type === "N") {
    for (const [dr, dc] of [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ]) {
      const nr = r + dr;
      const nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      const target = state.board[nr][nc];
      if (!target || colorOf(target) === enemy) {
        moves.push({ r: nr, c: nc, capture: target || null });
      }
    }
  } else if (type === "K") {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (!inBounds(nr, nc)) continue;
        const target = state.board[nr][nc];
        if (!target || colorOf(target) === enemy) {
          moves.push({ r: nr, c: nc, capture: target || null });
        }
      }
    }

    const row = color === "w" ? 7 : 0;
    if (r === row && c === 4 && !isSquareAttacked(state.board, row, 4, enemy)) {
      const kRights = color === "w" ? state.castling.K : state.castling.k;
      const qRights = color === "w" ? state.castling.Q : state.castling.q;
      if (kRights && !state.board[row][5] && !state.board[row][6] &&
          !isSquareAttacked(state.board, row, 5, enemy) &&
          !isSquareAttacked(state.board, row, 6, enemy)) {
        moves.push({ r: row, c: 6, castle: "K" });
      }
      if (qRights && !state.board[row][3] && !state.board[row][2] && !state.board[row][1] &&
          !isSquareAttacked(state.board, row, 3, enemy) &&
          !isSquareAttacked(state.board, row, 2, enemy)) {
        moves.push({ r: row, c: 2, castle: "Q" });
      }
    }
  } else {
    const dirs = [];
    if (type === "R" || type === "Q") dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]);
    if (type === "B" || type === "Q") dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(nr, nc)) {
        const target = state.board[nr][nc];
        if (!target) {
          moves.push({ r: nr, c: nc });
        } else {
          if (colorOf(target) === enemy) moves.push({ r: nr, c: nc, capture: target });
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  }

  return moves;
}

function applyMove(state, fr, fc, m, promoPiece = "Q") {
  const next = cloneState(state);
  const p = next.board[fr][fc];
  const color = colorOf(p);

  next.board[fr][fc] = "";
  if (m.enPassant) {
    const capRow = color === "w" ? m.r + 1 : m.r - 1;
    next.board[capRow][m.c] = "";
  }

  let placed = p;
  if (m.promo) {
    placed = color === "w" ? promoPiece.toUpperCase() : promoPiece.toLowerCase();
  }
  next.board[m.r][m.c] = placed;

  if (m.castle) {
    const row = color === "w" ? 7 : 0;
    if (m.castle === "K") {
      next.board[row][5] = next.board[row][7];
      next.board[row][7] = "";
    } else {
      next.board[row][3] = next.board[row][0];
      next.board[row][0] = "";
    }
  }

  if (p === "K") { next.castling.K = false; next.castling.Q = false; }
  if (p === "k") { next.castling.k = false; next.castling.q = false; }
  if (fr === 7 && fc === 7) next.castling.K = false;
  if (fr === 7 && fc === 0) next.castling.Q = false;
  if (fr === 0 && fc === 7) next.castling.k = false;
  if (fr === 0 && fc === 0) next.castling.q = false;
  if (m.r === 7 && m.c === 7) next.castling.K = false;
  if (m.r === 7 && m.c === 0) next.castling.Q = false;
  if (m.r === 0 && m.c === 7) next.castling.k = false;
  if (m.r === 0 && m.c === 0) next.castling.q = false;

  next.ep = m.doublePush ? { r: (fr + m.r) / 2, c: fc } : null;
  next.turn = color === "w" ? "b" : "w";
  return next;
}

function getLegalMoves(state, r, c) {
  const p = state.board[r][c];
  if (!p) return [];
  const color = colorOf(p);
  const enemy = color === "w" ? "b" : "w";
  return generatePseudoMoves(state, r, c).filter((m) => {
    const test = applyMove(state, r, c, m, "Q");
    const king = findKing(test.board, color);
    return king && !isSquareAttacked(test.board, king.r, king.c, enemy);
  });
}

function hasAnyLegalMove(state, color) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (colorOf(state.board[r][c]) === color && getLegalMoves(state, r, c).length > 0) {
        return true;
      }
    }
  }
  return false;
}

function evaluateBoard(board) {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const val = PIECE_VALUES[p.toUpperCase()] || 0;
      score += colorOf(p) === "w" ? val : -val;
    }
  }
  return score;
}

function minimax(state, depth, alpha, beta, maximizing) {
  const color = state.turn;
  const enemy = color === "w" ? "b" : "w";
  if (depth === 0) return evaluateBoard(state.board);

  const moves = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (colorOf(state.board[r][c]) === color) {
        for (const m of getLegalMoves(state, r, c)) {
          moves.push({ fr: r, fc: c, m });
        }
      }
    }
  }

  if (!moves.length) {
    const king = findKing(state.board, color);
    const inCheck = king && isSquareAttacked(state.board, king.r, king.c, enemy);
    if (inCheck) return maximizing ? -99999 - depth : 99999 + depth;
    return 0;
  }

  if (maximizing) {
    let best = -Infinity;
    for (const item of moves) {
      const next = applyMove(state, item.fr, item.fc, item.m, "Q");
      const val = minimax(next, depth - 1, alpha, beta, false);
      if (val > best) best = val;
      if (val > alpha) alpha = val;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const item of moves) {
      const next = applyMove(state, item.fr, item.fc, item.m, "Q");
      const val = minimax(next, depth - 1, alpha, beta, true);
      if (val < best) best = val;
      if (val < beta) beta = val;
      if (beta <= alpha) break;
    }
    return best;
  }
}

function chooseBestAIMove(state, depth) {
  const color = state.turn;
  const maximizing = color === "w";
  let bestScore = maximizing ? -Infinity : Infinity;
  let bestMove = null;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (colorOf(state.board[r][c]) !== color) continue;
      for (const m of getLegalMoves(state, r, c)) {
        const next = applyMove(state, r, c, m, "Q");
        const score = minimax(next, Math.max(0, depth - 1), -Infinity, Infinity, !maximizing);
        if (maximizing ? score > bestScore : score < bestScore) {
          bestScore = score;
          bestMove = { fr: r, fc: c, m };
        }
      }
    }
  }
  return bestMove;
}
