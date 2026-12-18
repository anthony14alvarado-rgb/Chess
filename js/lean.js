function formatMoveNotation(board, fr, fc, m, promoPiece) {
  const p = board[fr][fc];
  const files = "abcdefgh";
  const fromSq = `${files[fc]}${8 - fr}`;
  const toSq = `${files[m.c]}${8 - m.r}`;
  if (m.castle === "K") return "O-O";
  if (m.castle === "Q") return "O-O-O";
  const prefix = p.toUpperCase() === "P" ? "" : p.toUpperCase();
  const cap = m.capture ? "x" : "";
  const promo = m.promo ? `=${(promoPiece || "Q").toUpperCase()}` : "";
  return `${prefix}${prefix ? fromSq : m.capture ? files[fc] : ""}${cap}${toSq}${promo}`;
}
