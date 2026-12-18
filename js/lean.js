// ============================================================================
// js/lean.js
// Notation formatting, Web Audio foley, and velocity-driven piece tilt/lean
// ============================================================================

const LEAN_CONFIG = {
  maxTiltDeg: 24,          // Max horizontal lean angle in degrees
  velocityScale: 0.042,    // How strongly px/ms horizontal speed bends the piece
  smoothing: 0.22,         // Velocity low-pass filter (0..1)
  springStiffness: 0.24,   // Return-to-upright spring pull
  springDamping: 0.76,     // Oscillation damping
  liftScaleBase: 1.14,     // Scale while held
  liftScaleSpeedBoost: 0.08,
  squashMax: 0.08,         // Subtle squash/stretch on fast lateral whips
  glidePeakTilt: 16,       // Bank angle during automated move animations
};

// ----------------------------------------------------------------------------
// Algebraic move notation
// ----------------------------------------------------------------------------
function formatMoveNotation(board, fr, fc, m, promoPiece) {
  const p = board[fr][fc];
  const files = "abcdefgh";
  const toSq = `${files[m.c]}${8 - m.r}`;
  if (m.castle === "K") return "O-O";
  if (m.castle === "Q") return "O-O-O";
  const prefix = p.toUpperCase() === "P" ? "" : p.toUpperCase();
  const cap = m.capture ? "x" : "";
  const promo = m.promo ? `=${(promoPiece || "Q").toUpperCase()}` : "";
  const disambig = prefix ? `${files[fc]}${8 - fr}` : m.capture ? files[fc] : "";
  return `${prefix}${disambig}${cap}${toSq}${promo}`;
}

// ----------------------------------------------------------------------------
// Web Audio synthesized chess sounds
// ----------------------------------------------------------------------------
let _leanAudioCtx = null;

function playChessSound(type, enabled = true) {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!_leanAudioCtx) _leanAudioCtx = new AudioCtx();
    if (_leanAudioCtx.state === "suspended") _leanAudioCtx.resume();

    const now = _leanAudioCtx.currentTime;
    const osc = _leanAudioCtx.createOscillator();
    const gain = _leanAudioCtx.createGain();

    if (type === "capture") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(275, now);
      osc.frequency.exponentialRampToValueAtTime(72, now + 0.095);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.105);
    } else if (type === "check") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.15);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    } else if (type === "castle") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(84, now + 0.11);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(66, now + 0.075);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    }

    osc.connect(gain);
    gain.connect(_leanAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  } catch (_) {
    // Ignore autoplay or audio hardware restrictions
  }
}

// ----------------------------------------------------------------------------
// Real-time drag lean controller (rAF spring + velocity tracker)
// ----------------------------------------------------------------------------
function createDragLeanController(ghostEl, initialX, initialY) {
  let targetX = initialX;
  let targetY = initialY;
  let renderX = initialX;
  let renderY = initialY;

  let lastPointerX = initialX;
  let lastPointerTime = performance.now();
  let smoothedVx = 0;

  let angle = 0;
  let angularVel = 0;
  let rafId = null;
  let destroyed = false;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function pushPointer(clientX, clientY) {
    if (destroyed) return;
    const now = performance.now();
    const dt = Math.max(1, now - lastPointerTime);
    const instantVx = (clientX - lastPointerX) / dt; // px per ms

    smoothedVx = smoothedVx + (instantVx - smoothedVx) * LEAN_CONFIG.smoothing;
    targetX = clientX;
    targetY = clientY;

    lastPointerX = clientX;
    lastPointerTime = now;
  }

  function step() {
    if (destroyed) return;

    // Follow pointer smoothly so fast drags don't jitter
    renderX += (targetX - renderX) * 0.65;
    renderY += (targetY - renderY) * 0.65;

    // Decay horizontal velocity when pointer stops moving
    smoothedVx *= 0.84;

    const desiredAngle = clamp(
      smoothedVx * 1000 * LEAN_CONFIG.velocityScale,
      -LEAN_CONFIG.maxTiltDeg,
      LEAN_CONFIG.maxTiltDeg
    );

    // Damped spring toward desired lean angle
    const force = (desiredAngle - angle) * LEAN_CONFIG.springStiffness;
    angularVel = (angularVel + force) * LEAN_CONFIG.springDamping;
    angle += angularVel;

    const speedNorm = clamp(Math.abs(smoothedVx) * 1.4, 0, 1);
    const scale = LEAN_CONFIG.liftScaleBase + speedNorm * LEAN_CONFIG.liftScaleSpeedBoost;
    const skewX = clamp(-smoothedVx * 8, -LEAN_CONFIG.squashMax, LEAN_CONFIG.squashMax);

    ghostEl.style.transform =
      `translate3d(${renderX}px, ${renderY}px, 0) ` +
      `translate(-50%, -50%) ` +
      `rotate(${angle.toFixed(2)}deg) ` +
      `skewX(${skewX.toFixed(3)}rad) ` +
      `scale(${scale.toFixed(3)})`;

    rafId = requestAnimationFrame(step);
  }

  function destroy() {
    destroyed = true;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  rafId = requestAnimationFrame(step);

  return {
    pushPointer,
    destroy,
  };
}

// ----------------------------------------------------------------------------
// Animated move banking helper (used by js/move-anim.js)
// ----------------------------------------------------------------------------
function buildGlideKeyframes(start, end) {
  const dx = end.x - start.x;
  const dir = dx === 0 ? 0 : Math.sign(dx);
  const magnitude = Math.min(1, Math.abs(dx) / 220);
  const bankDeg = dir * LEAN_CONFIG.glidePeakTilt * Math.max(0.25, magnitude);
  const settleDeg = -bankDeg * 0.22;

  return [
    {
      transform: `translate3d(${start.x}px, ${start.y}px, 0) translate(-50%, -50%) rotate(0deg) scale(1.06)`,
      offset: 0,
    },
    {
      transform: `translate3d(${(start.x + end.x) * 0.5}px, ${(start.y + end.y) * 0.5}px, 0) translate(-50%, -50%) rotate(${bankDeg.toFixed(1)}deg) scale(1.14)`,
      offset: 0.48,
    },
    {
      transform: `translate3d(${end.x}px, ${end.y}px, 0) translate(-50%, -50%) rotate(${settleDeg.toFixed(1)}deg) scale(1.03)`,
      offset: 0.84,
    },
    {
      transform: `translate3d(${end.x}px, ${end.y}px, 0) translate(-50%, -50%) rotate(0deg) scale(1)`,
      offset: 1,
    },
  ];
}
