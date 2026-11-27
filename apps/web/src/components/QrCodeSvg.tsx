export function QrCodeSvg({ seed = 17 }: { seed?: number }) {
  const size = 21;

  function isFilled(r: number, c: number): boolean {
    const inFinder = (fr: number, fc: number) => {
      const dr = r - fr;
      const dc = c - fc;
      if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return null;
      if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
      if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true;
      return false;
    };

    const tl = inFinder(0, 0);
    if (tl !== null) return tl;
    const tr = inFinder(0, size - 7);
    if (tr !== null) return tr;
    const bl = inFinder(size - 7, 0);
    if (bl !== null) return bl;

    // Quiet separator around finders
    if ((r === 7 && c <= 7) || (c === 7 && r <= 7)) return false;
    if ((r === 7 && c >= size - 8) || (c === size - 8 && r <= 7)) return false;
    if ((r === size - 8 && c <= 7) || (c === 7 && r >= size - 8)) return false;

    // Timing patterns
    if (r === 6 && c % 2 === 0) return true;
    if (c === 6 && r % 2 === 0) return true;

    // Deterministic data modules
    const hash = (r * 31 + c * 17 + seed * 13 + r * c) % 11;
    return hash < 5;
  }

  const cells: { x: number; y: number }[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isFilled(r, c)) cells.push({ x: c, y: r });
    }
  }

  return (
    <svg
      viewBox={`-1 -1 ${size + 2} ${size + 2}`}
      className="h-36 w-36 rounded-lg bg-white p-1"
      shapeRendering="crispEdges"
      aria-label="Demo QR code">
      <rect x={-1} y={-1} width={size + 2} height={size + 2} fill="#ffffff" />
      {cells.map((cell, idx) => (
        <rect key={idx} x={cell.x} y={cell.y} width={1} height={1} fill="#111827" />
      ))}
    </svg>
  );
}
