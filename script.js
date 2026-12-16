const START_BOARD = [
  ["r", "n", "b", "q", "k", "b", "n", "r"],
  ["p", "p", "p", "p", "p", "p", "p", "p"],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ["P", "P", "P", "P", "P", "P", "P", "P"],
  ["R", "N", "B", "Q", "K", "B", "N", "R"],
];

const GLYPHS = {
  K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
  k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟",
};

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];

let board = cloneBoard(START_BOARD);
let turn = "w";
let selected = null;
let halfMoves = [];

const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const historyEl = document.getElementById("history");
const resetBtn = document.getElementById("reset-btn");

function cloneBoard(grid) {
  return grid.map((row) => [...row]);
}

function isWhite(piece) {
  return Boolean(piece) && piece === piece.toUpperCase();
}

function isCurrentTurnPiece(piece) {
  if (!piece) return false;
  return turn === "w" ? isWhite(piece) : !isWhite(piece);
}

function toSquareName(r, c) {
  return `${FILES[c]}${8 - r}`;
}

function renderBoard() {
  boardEl.innerHTML = "";

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const square = document.createElement("div");
      square.className = `square ${(r + c) % 2 === 0 ? "light" : "dark"}`;
      square.setAttribute("role", "button");
      square.setAttribute("aria-label", toSquareName(r, c));

      if (selected && selected.r === r && selected.c === c) {
        square.classList.add("selected");
      }

      const piece = board[r][c];
      if (piece) {
        square.textContent = GLYPHS[piece];
      }

      square.addEventListener("click", () => handleSquareClick(r, c));
      boardEl.appendChild(square);
    }
  }
}

function renderHistory() {
  const rows = [];
  for (let i = 0; i < halfMoves.length; i += 2) {
    const moveNumber = Math.floor(i / 2) + 1;
    const whiteMove = halfMoves[i] || "";
    const blackMove = halfMoves[i + 1] || "";
    rows.push(`<li><strong>${moveNumber}.</strong> ${whiteMove} ${blackMove}</li>`);
  }
  historyEl.innerHTML = rows.join("");
  historyEl.scrollTop = historyEl.scrollHeight;
}

function renderStatus() {
  statusEl.textContent = `${turn === "w" ? "White" : "Black"} to move`;
}

function handleSquareClick(r, c) {
  const clickedPiece = board[r][c];

  if (!selected) {
    if (isCurrentTurnPiece(clickedPiece)) {
      selected = { r, c };
      renderBoard();
    }
    return;
  }

  if (selected.r === r && selected.c === c) {
    selected = null;
    renderBoard();
    return;
  }

  if (isCurrentTurnPiece(clickedPiece)) {
    selected = { r, c };
    renderBoard();
    return;
  }

  const movingPiece = board[selected.r][selected.c];
  const capturedPiece = board[r][c];
  const fromSq = toSquareName(selected.r, selected.c);
  const toSq = toSquareName(r, c);

  board[r][c] = movingPiece;
  board[selected.r][selected.c] = null;

  let promoted = false;
  if (movingPiece === "P" && r === 0) {
    board[r][c] = "Q";
    promoted = true;
  } else if (movingPiece === "p" && r === 7) {
    board[r][c] = "q";
    promoted = true;
  }

  const piecePrefix = movingPiece.toUpperCase() === "P" ? "" : movingPiece.toUpperCase();
  const captureSymbol = capturedPiece ? "x" : "";
  const promoSuffix = promoted ? "=Q" : "";
  const moveText = `${piecePrefix}${captureSymbol}${toSq}${promoSuffix} (${fromSq}→${toSq})`;

  halfMoves.push(moveText);
  selected = null;
  turn = turn === "w" ? "b" : "w";

  renderBoard();
  renderHistory();
  renderStatus();
}

function resetGame() {
  board = cloneBoard(START_BOARD);
  turn = "w";
  selected = null;
  halfMoves = [];
  renderBoard();
  renderHistory();
  renderStatus();
}

resetBtn.addEventListener("click", resetGame);

resetGame();
