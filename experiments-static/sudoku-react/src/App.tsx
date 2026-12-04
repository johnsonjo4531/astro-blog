import { useMemo, useRef, useState } from "react";
import DLXBoard from "./dlx/DLXBoard";
import { parseBoard } from "./dlx/boardUtils";
import PuzzleGrid from "./components/PuzzleGrid";
import SolutionGrid from "./components/SolutionGrid";
import StatsPanel, { type StatsRow } from "./components/StatsPanel";
import {
  CheckIcon,
  DownloadIcon,
  FileIcon,
  GearIcon,
  HexagonLogo,
  KeyboardIcon,
  ListIcon,
  PlayIcon,
  RotateIcon,
} from "./components/Icons";

const BOARD_SIZES = [4, 9, 16, 25];

// Single-character symbol pool: digits first, then letters, so every default
// symbol stays typeable into a one-character cell (no "10", "11", ...).
const SYMBOL_POOL = "123456789abcdefghijklmnopqrstuvwxyz";

function defaultSymbols(count: number): string {
  return Array.from({ length: count }, (_, i) => SYMBOL_POOL[i]).join(", ");
}

function emptyBoard(size: number): string[][] {
  return Array.from({ length: size }, () => Array.from({ length: size }, () => "-"));
}

type Phase = "idle" | "solving" | "solved" | "error";

export default function App() {
  const [size, setSize] = useState(9);
  const [symbolsText, setSymbolsText] = useState(defaultSymbols(9));
  const [board, setBoard] = useState<string[][]>(() => emptyBoard(9));
  const [fileName, setFileName] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [solutions, setSolutions] = useState<string[][][]>([]);
  const [statsRows, setStatsRows] = useState<StatsRow[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeSol, setActiveSol] = useState(0);
  const [invalidHint, setInvalidHint] = useState(false);
  const hintTimer = useRef<number | undefined>(undefined);

  const symbols = useMemo(
    () => new Set(symbolsText.split(",").map((s) => s.trim()).filter(Boolean)),
    [symbolsText],
  );

  const changeSize = (next: number) => {
    setSize(next);
    setBoard(emptyBoard(next));
    setPhase("idle");
    setSolutions([]);
    setStatsRows([]);
    setErrorMessage(null);
    // Keep the symbol list usable for the new board size.
    if (symbols.size !== next) {
      setSymbolsText(defaultSymbols(next));
    }
  };

  const changeCell = (row: number, col: number, value: string) => {
    setBoard((b) =>
      b.map((r, ri) => (ri === row ? r.map((cell, ci) => (ci === col ? value : cell)) : r)),
    );
  };

  const flashInvalid = () => {
    setInvalidHint(true);
    window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setInvalidHint(false), 1600);
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const { boardSize, symbolset, board: parsed } = parseBoard(String(reader.result));
        setSize(boardSize);
        setSymbolsText([...symbolset].join(", "));
        setBoard(parsed.map((r) => r.slice()));
        setFileName(file.name);
        setPhase("idle");
        setSolutions([]);
        setStatsRows([]);
        setErrorMessage(null);
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : String(err));
        setPhase("error");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const clear = () => {
    setBoard(emptyBoard(size));
    setFileName(null);
    setPhase("idle");
    setSolutions([]);
    setStatsRows([]);
    setErrorMessage(null);
  };

  // Board in the same text format the file loader (parseBoard) accepts.
  const buildInputText = () =>
    [String(size), [...symbols].join(" "), board.map((r) => r.join(" ")).join("\n")].join("\n");

  const solve = async () => {
    setErrorMessage(null);
    const input = buildInputText();
    setPhase("solving");
    try {
      const { board: parsed, symbolset } = parseBoard(input);
      const dlx = new DLXBoard(parsed.map((r) => r.slice()), symbolset);
      const found = await dlx.solve();
      setSolutions(found);
      setStatsRows(dlx.statsRows());
      setActiveSol(0);
      setPhase("solved");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : String(err));
      setSolutions([]);
      setStatsRows([]);
      setPhase("error");
    }
  };

  // Same download as the original UI: a text file in parseBoard format.
  const downloadInput = () => {
    const blob = new Blob([buildInputText()], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sudoku_board${size}x${size}.txt`;
    document.body.appendChild(link);
    // wait for the link to be added to the document
    requestAnimationFrame(() => {
      link.dispatchEvent(new MouseEvent("click"));
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 0);
    });
  };

  const copySolution = async () => {
    const sol = solutions[activeSol];
    if (!sol) return;
    try {
      await navigator.clipboard.writeText(boardToString(sol));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable (e.g. insecure context) */
    }
  };

  const active = solutions[activeSol] ?? null;

  const statusText =
    phase === "solved" && solutions.length === 0
      ? "No solutions — this puzzle cannot be solved"
      : phase === "solved" && solutions.length === 1
        ? "Solved — unique solution"
        : phase === "solved"
          ? `Multiple solutions (${solutions.length} found)`
          : null;

  return (
    <div className="page">
      <header className="topbar">
        <div className="topbar-inner">
          <HexagonLogo className="brand-hex" />
          <span className="brand-title">
            Sudoku <em>Solver</em>
          </span>
          <p className="tagline">Enter a puzzle. Get the solution.</p>
        </div>
      </header>

      <main className="main">
        <div className="layout">
          <section className="card options-card">
            <div className="sec-head">
              <GearIcon />
              <h2>Options</h2>
            </div>

            <div className="file-row">
              <label className="file-chip">
                <FileIcon />
                Choose Input File
                <input type="file" accept=".txt,text/plain" onChange={onFile} />
              </label>
              <span className="file-name">{fileName ?? "No file chosen"}</span>
            </div>

            <div className="or-divider">or</div>

            <label className="field-label" htmlFor="board-size">
              Select Board Size:
            </label>
            <select
              id="board-size"
              className="field-select"
              value={size}
              onChange={(e) => changeSize(Number(e.target.value))}
            >
              {BOARD_SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}x{s}
                </option>
              ))}
            </select>

            <div className="sec-head sub">
              <ListIcon />
              <h3>Enter Symbols</h3>
            </div>
            <input
              className="field-input"
              value={symbolsText}
              onChange={(e) => setSymbolsText(e.target.value)}
              placeholder="Enter a comma separated list"
              aria-label="Comma separated symbol list"
            />
            <p className="helper">Example: 1, 2, 3, 4, 5, 6, 7, 8, 9</p>

            <div className="sec-head sub">
              <KeyboardIcon />
              <h3>Input Sudoku Symbols</h3>
            </div>
            <p className="helper">
              Only symbols can be input
              {invalidHint && <span className="hint-error"> — that symbol is not in your list</span>}
            </p>
            <PuzzleGrid
              size={size}
              board={board}
              symbols={symbols}
              onCellChange={changeCell}
              onInvalid={flashInvalid}
            />

            <div className="actions">
              <button type="button" className="btn btn-outline" onClick={clear}>
                <RotateIcon />
                Clear
              </button>
              <button type="button" className="btn btn-outline" onClick={downloadInput}>
                <DownloadIcon />
                Download Input
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={solve}
                disabled={phase === "solving"}
              >
                <PlayIcon />
                {phase === "solving" ? "Solving…" : "Solve"}
              </button>
            </div>
          </section>

          <section className="card solution-card">
            <div className="sol-head">
              <span className="check-badge">
                <CheckIcon />
              </span>
              <h2>Solution</h2>
            </div>

            {phase === "idle" && (
              <p className="placeholder">Enter a puzzle on the left and press Solve to see it here.</p>
            )}
            {phase === "solving" && <p className="placeholder solving">Solving…</p>}
            {phase === "error" && (
              <div className="error-banner" role="alert">
                {errorMessage}
              </div>
            )}
            {statusText && <span className="status-chip">{statusText}</span>}
            {phase === "solved" && solutions.length > 1 && (
              <div className="sol-tabs" role="tablist" aria-label="Solutions">
                {solutions.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={activeSol === i}
                    className={"sol-tab" + (activeSol === i ? " active" : "")}
                    onClick={() => setActiveSol(i)}
                  >
                    Solution {i + 1}
                  </button>
                ))}
              </div>
            )}
            {active && <SolutionGrid board={active} />}

            <StatsPanel rows={statsRows} />
          </section>
        </div>
      </main>

      <div className="wave" aria-hidden="true">
        <svg viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path
            fill="#cfe3d8"
            fillOpacity="0.5"
            d="M0,224 C240,144 480,288 720,224 C960,160 1200,272 1440,192 L1440,320 L0,320 Z"
          />
          <path
            fill="#dfeee6"
            fillOpacity="0.8"
            d="M0,272 C260,208 520,320 780,256 C1040,192 1240,288 1440,240 L1440,320 L0,320 Z"
          />
        </svg>
      </div>

      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <HexagonLogo className="brand-hex" size={30} />
            <span className="brand-title small">
              Sudoku <em>Solver</em>
            </span>
          </div>
          <p className="footer-tags">
            Fast <span>•</span> Accurate <span>•</span> Modern
          </p>
        </div>
      </footer>
    </div>
  );
}