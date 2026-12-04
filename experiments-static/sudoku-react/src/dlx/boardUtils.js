export class BadPuzzleError extends Error  {
  constructor(message) {
    super(message);
    this.name = "BadPuzzleError";
  }
};

/**
 * parses the board
 * @param {*} input
 * @throws {BadPuzzleError}
 * @returns {Object}
 * {
 *  board: // 2d array of board
 *  symbolset: // the set of symbols for the board
 * }
 */
export function parseBoard (input) {
  input = input.split("\n");

  var boardSize = Number(input[0])
  var symbolset = new Set(input[1].split(" "));
  if(symbolset.size != boardSize) {
    throw new BadPuzzleError("symbol set size does not match input size given");
  }
  var board = input.slice(2, 2+boardSize).map(s=>{
    var rowcells = s.split(" ");
    if(rowcells.some(s=>s!="-"&&!symbolset.has(s))) {
      throw new BadPuzzleError("symbol cannot be in puzzle");
    }
    if(rowcells.length != boardSize) {
      throw new BadPuzzleError("row size is not the right length");
    }
    return rowcells;
  });

  return {
    boardSize,
    symbolset,
    board
  };
}

export function boardToString (board) {
  return board.map(s=>s.join(" ")).join("\n");
}