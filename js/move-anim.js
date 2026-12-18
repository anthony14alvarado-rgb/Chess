function animatePieceMove(boardEl, from, to, pieceSVG, flipped, onDone) {
  const rect = boardEl.getBoundingClientRect();
  const sqSize = rect.width / 8;

  const toScreen = (pos) => {
    const vc = flipped ? 7 - pos.c : pos.c;
    const vr = flipped ? 7 - pos.r : pos.r;
    return {
      x: rect.left + (vc + 0.5) * sqSize,
      y: rect.top + (vr + 0.5) * sqSize,
    };
  };

  const start = toScreen(from);
  const end = toScreen(to);

  const flyer = document.createElement("div");
  flyer.className = "drag-ghost";
  flyer.innerHTML = pieceSVG;
  flyer.style.width = `${sqSize * 0.88}px`;
  flyer.style.height = `${sqSize * 0.88}px`;
  flyer.style.transform = `translate3d(${start.x}px, ${start.y}px, 0) translate(-50%, -50%) scale(1.1)`;
  document.body.appendChild(flyer);

  const anim = flyer.animate(buildGlideKeyframes(start, end), {
    duration: 260,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  });

  anim.onfinish = () => {
    flyer.remove();
    if (onDone) onDone();
  };
}
