import { useRef } from "react";
import type { CSSProperties, KeyboardEvent } from "react";

interface Props {
  size: number;
  board: string[][];
  symbols: Set<string>;
  onCellChange: (row: number, col: number, value: string) => void;
  onInvalid: () => void;
}

/** Editable puzzle grid. Only symbols from the symbol set (or empty) are accepted. */
export default function PuzzleGrid({ size, board, symbols, onCellChange, onInvalid }: Props) {
  const root = Math.sqrt(size);
  const cellFont = size <= 9 ? "1.05rem" : size <= 16 ? "0.78rem" : "0.6rem";
  const cellRefs = useRef(new Map<string, HTMLInputElement | null>());

  // Arrow navigation mirrors the original UI: left/right wrap within the row,
  // up/down wrap across the whole board.
  const moveFocus = (r: number, c: number, dr: number, dc: number) => {
    const r2 = (r + dr + size) % size;
    const c2 = (c + dc + size) % size;
    cellRefs.current.get(`${r2}-${c2}`)?.focus();
  };

  const handleKeyDown = (r: number, c: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "ArrowLeft":
        e.preventDefault();
        moveFocus(r, c, 0, -1);
        break;
      case "ArrowRight":
        e.preventDefault();
        moveFocus(r, c, 0, 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        moveFocus(r, c, -1, 0);
        break;
      case "ArrowDown":
        e.preventDefault();
        moveFocus(r, c, 1, 0);
        break;
      default:
        // Typing a symbol overwrites the cell, like the original UI.
        if (e.key.length === 1 && symbols.has(e.key)) {
          e.preventDefault();
          onCellChange(r, c, e.key);
        }
    }
  };

  return (
    <div className="puzzle-grid" style={{ "--n": size, fontSize: cellFont } as CSSProperties}>
      {board.map((row, r) =>
        row.map((cell, c) => {
          const cls = [
            "puzzle-cell",
            c % root === 0 && c !== 0 ? "thick-left" : "",
            r % root === 0 && r !== 0 ? "thick-top" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <input
              key={`${r}-${c}`}
              ref={(el) => {
                cellRefs.current.set(`${r}-${c}`, el);
              }}
              className={cls}
              type="text"
              value={cell === "-" ? "" : cell}
              placeholder="-"
              aria-label={`Row ${r + 1}, column ${c + 1}`}
              onKeyDown={handleKeyDown(r, c)}
              onChange={(e) => {
                const raw = e.target.value;
                if (raw === "") {
                  onCellChange(r, c, "-");
                  return;
                }
                // Symbol typing is handled in onKeyDown (overwrite); a longer
                // value here means a paste, so take its first character.
                const v = raw[0];
                if (symbols.has(v)) {
                  onCellChange(r, c, v);
                  return;
                }
                e.target.value = cell === "-" ? "" : cell;
                onInvalid();
              }}
            />
          );
        }),
      )}
    </div>
  );
}