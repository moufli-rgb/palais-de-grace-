import { useMemo } from 'react';

export function GraceDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 max-w-[120px] bg-[#C6A45C]/35" />
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-[#C6A45C]">
        <path d="M6 1V11M2 5H10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
      <span className="h-px flex-1 max-w-[120px] bg-[#C6A45C]/35" />
    </div>
  );
}

export function VerificationMatrix({ code, size = 76 }: { code: string; size?: number }) {
  const cells = useMemo(() => {
    const grid = 9;
    const matrix: boolean[] = [];
    let seed = 0;
    for (let i = 0; i < code.length; i += 1) {
      seed = (seed * 31 + code.charCodeAt(i)) >>> 0;
    }

    for (let r = 0; r < grid; r += 1) {
      for (let c = 0; c < grid; c += 1) {
        const isCornerFinder =
          (r < 3 && c < 3) || (r < 3 && c >= grid - 3) || (r >= grid - 3 && c < 3);
        if (isCornerFinder) {
          const lr = r < 3 ? r : r - (grid - 3);
          const lc = c < 3 ? c : c - (grid - 3);
          matrix.push(lr === 0 || lr === 2 || lc === 0 || lc === 2 || (lr === 1 && lc === 1));
        } else {
          // Symmetric deterministic pattern derived from member reference code
          const symC = c < Math.ceil(grid / 2) ? c : grid - 1 - c;
          const h = ((seed ^ (r * 137 + symC * 53)) * 2654435761) >>> 0;
          matrix.push((h & 1) === 1);
        }
      }
    }
    return { grid, matrix };
  }, [code]);

  const cellSize = 100 / cells.grid;

  return (
    <div
      className="shrink-0 rounded-lg border border-[#C6A45C]/45 bg-white p-1.5"
      style={{ width: size, height: size }}
      aria-label={`Code visuel de vérification ${code}`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {cells.matrix.map((filled, idx) => {
          if (!filled) return null;
          const r = Math.floor(idx / cells.grid);
          const c = idx % cells.grid;
          return (
            <rect
              key={idx}
              x={c * cellSize + 0.6}
              y={r * cellSize + 0.6}
              width={cellSize - 1.2}
              height={cellSize - 1.2}
              rx={1.5}
              fill="#145A32"
            />
          );
        })}
      </svg>
    </div>
  );
}
