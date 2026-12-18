function svgPiece(color, bodyPaths) {
  const isWhite = color === "w";
  const gradId = `grad-${color}-${Math.random().toString(36).slice(2, 7)}`;
  const fillStart = isWhite ? "#fffaf0" : "#4b5563";
  const fillEnd = isWhite ? "#d6c3a5" : "#111827";
  const stroke = isWhite ? "#3b281c" : "#e5e7eb";

  return `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${fillStart}" />
          <stop offset="100%" stop-color="${fillEnd}" />
        </linearGradient>
      </defs>
      <g fill="url(#${gradId})" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
        ${bodyPaths}
      </g>
    </svg>
  `;
}

const PIECE_BODIES = {
  P: `
    <circle cx="32" cy="19" r="7.5" />
    <path d="M22 33c3-3 6-4 10-4s7 1 10 4l3 14H19l3-14z" />
    <rect x="14" y="47" width="36" height="7" rx="3" />
  `,
  R: `
    <path d="M18 14h6v5h5v-5h6v5h5v-5h6v11l-4 4v18H22V29l-4-4V14z" />
    <rect x="14" y="47" width="36" height="7" rx="3" />
  `,
  N: `
    <path d="M21 47l3-17-6-3 3-9 9-6 7 3 8 11-5 7-4-2-4 16H21z" />
    <circle cx="31" cy="20" r="1.8" fill="#111827" stroke="none" />
    <rect x="14" y="47" width="36" height="7" rx="3" />
  `,
  B: `
    <circle cx="32" cy="12" r="3.5" />
    <path d="M32 16c-9 6-12 15-9 25l3 6h12l3-6c3-10 0-19-9-25z" />
    <path d="M27 28l10-6" />
    <rect x="14" y="47" width="36" height="7" rx="3" />
  `,
  Q: `
    <circle cx="14" cy="21" r="3" />
    <circle cx="23" cy="16" r="3" />
    <circle cx="32" cy="14" r="3.3" />
    <circle cx="41" cy="16" r="3" />
    <circle cx="50" cy="21" r="3" />
    <path d="M15 24l6 23h22l6-23-9 11-8-16-8 16-9-11z" />
    <rect x="14" y="47" width="36" height="7" rx="3" />
  `,
  K: `
    <path d="M32 10v10M27 15h10" />
    <path d="M22 47l-3-14c0-7 6-12 13-12s13 5 13 12l-3 14H22z" />
    <path d="M25 32h14" />
    <rect x="14" y="47" width="36" height="7" rx="3" />
  `,
};

const PIECE_SVG = {
  K: svgPiece("w", PIECE_BODIES.K),
  Q: svgPiece("w", PIECE_BODIES.Q),
  R: svgPiece("w", PIECE_BODIES.R),
  B: svgPiece("w", PIECE_BODIES.B),
  N: svgPiece("w", PIECE_BODIES.N),
  P: svgPiece("w", PIECE_BODIES.P),
  k: svgPiece("b", PIECE_BODIES.K),
  q: svgPiece("b", PIECE_BODIES.Q),
  r: svgPiece("b", PIECE_BODIES.R),
  b: svgPiece("b", PIECE_BODIES.B),
  n: svgPiece("b", PIECE_BODIES.N),
  p: svgPiece("b", PIECE_BODIES.P),
};
