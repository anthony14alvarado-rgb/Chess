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
  flyer.style.width = `${sqSize * 0.82}px`;
  flyer.style.height = `${sqSize * 0.82}px`;
  flyer.style.transform = `translate3d(${start.x}px, ${start.y}px, 0) translate(-50%, -50%) scale(1.08)`;
  document.body.appendChild(flyer);

  const anim = flyer.animate(
    [
      { transform: `translate3d(${start.x}px, ${start.y}px, 0) translate(-50%, -50%) scale(1.12)` },
      { transform: `translate3d(${end.x}px, ${end.y}px, 0) translate(-50%, -50%) scale(1.04)`, offset: 0.85 },
      { transform: `translate3d(${end.x}px, ${end.y}px, 0) translate(-50%, -50%) scale(1)` },
    ],
    {
      duration: 210,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    }
  );

  anim.onfinish = () => {
    flyer.remove();
    if (onDone) onDone();
  };
}
