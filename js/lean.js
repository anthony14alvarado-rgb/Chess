function formatMoveNotation(board, fr, fc, m, promoPiece) {
  const p = board[fr][fc];
  const files = "abcdefgh";
  const toSq = `${files[m.c]}${8 - m.r}`;
  if (m.castle === "K") return "O-O";
  if (m.castle === "Q") return "O-O-O";
  const prefix = p.toUpperCase() === "P" ? "" : p.toUpperCase();
  const cap = m.capture ? "x" : "";
  const promo = m.promo ? `=${(promoPiece || "Q").toUpperCase()}` : "";
  return `${prefix}${prefix ? `${files[fc]}${8 - fr}` : m.capture ? files[fc] : ""}${cap}${toSq}${promo}`;
}

let _audioCtx = null;

function playChessSound(type, enabled) {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!_audioCtx) _audioCtx = new AudioCtx();
    if (_audioCtx.state === "suspended") _audioCtx.resume();

    const now = _audioCtx.currentTime;
    const osc = _audioCtx.createOscillator();
    const gain = _audioCtx.createGain();

    if (type === "capture") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(78, now + 0.09);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    } else if (type === "check") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.14);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(type === "castle" ? 210 : 175, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.075);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    }

    osc.connect(gain);
    gain.connect(_audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  } catch (_) {}
}
