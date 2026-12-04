export function computeBlockIndex (boardRootSize, col, row) {
  var colIdx = Math.floor(col / boardRootSize);
  var rowIdx = Math.floor(row / boardRootSize);
  return colIdx + (boardRootSize*rowIdx);
}