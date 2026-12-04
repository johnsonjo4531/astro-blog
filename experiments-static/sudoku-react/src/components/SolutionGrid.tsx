import type { CSSProperties } from "react";

interface Props {
  board: string[][];
}

/** Read-only rendered solution grid with 3x3 block borders. */
export default function SolutionGrid({ board }: Props) {
  const size = board.length;
  const root = Math.sqrt(size);
  const cellFont = size <= 9 ? "1.5rem" : size <= 16 ? "1rem" : "0.75rem";
  return (
    <div className="solution-grid" style={{ "--n": size, fontSize: cellFont } as CSSProperties}>
      {board.map((row, r) =>
        row.map((cell, c) => {
          const cls = [
            "solution-cell",
            c % root === 0 && c !== 0 ? "thick-left" : "",
            r % root === 0 && r !== 0 ? "thick-top" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <div key={`${r}-${c}`} className={cls}>
              {cell === "-" ? <span className="cell-empty">-</span> : cell}
            </div>
          );
        }),
      )}
    </div>
  );
}