import Timer from "./Timer.js";

export class SudokuStrategy {
  constructor () {
    this.name = "Sudoku Strategy"
    this.time = 0;
    this.uses = 0;
  }

  findCol (root, incUses) {
    var timer = new Timer();
    var col = this.getCol(root);
    this.time += timer.end();
    if(incUses) this.uses++;
    return col;
  }

  getCol () {

  }
}

export class LowestColStrategy extends SudokuStrategy {
  constructor() {
    super();
    this.name = "Lowest Possibility";
  }
  getCol (root) {
    var curr = null;
    for(const col of root.traverseRowRight()) {
      if(curr === null || col.size > 0 && col.size < curr.size) {
        curr = col;
        if(col.size == 1) {
          break;
        }
      }
    }
    return curr;
  }
}

export class SingleColStrategy extends SudokuStrategy {
  constructor() {
    super();
    this.name = "One Possibility";
  }
  getCol (root) {
    var curr = null;
    for(const col of root.traverseRowRight()) {
      if(col.size <= 1 && (curr === null || col.size > 0)) {
        curr = col;
        break;
      }
    }
    return curr;
  }
}

export class DoubleColStrategy extends SudokuStrategy {
  constructor() {
    super();
    this.name = "Two Possibilities";
  }
  getCol (root) {
    var curr = null;
    for(const col of root.traverseRowRight()) {
      if(col.size <= 2 && (curr === null || col.size > 0)) {
        curr = col;
        break;
      }
    }
    return curr;
  }
}