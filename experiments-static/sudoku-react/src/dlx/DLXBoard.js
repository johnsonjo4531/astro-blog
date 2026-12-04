import { DancingLinksHeaderNode, DancingLinksNode } from "./DancingLinksNode.js";
import { range, cartesianProduct } from "./iterUtils.js";
import { computeBlockIndex } from "./boardMath.js";
import { LowestColStrategy, SingleColStrategy, DoubleColStrategy } from "./SudokuStrategies.js";
import Timer from "./Timer.js";
import { BadPuzzleError } from "./boardUtils.js";
import nanosecondTimePrinter from "./nanosecondTimePrinter.js";

class MultiMap extends Map {
  set (key, val) {
    var arr = (this.get(key)||[]);
    arr.push(val)
    super.set(key, arr);
  }
}

// Knuth's X-Algorithm with Dancing Links Board.
// Direct port of the original experiments-static/sudoku engine; the only
// changes are module syntax and replacing process.nextTick with setTimeout
// so the recursive search yields to the browser event loop.
export default class DLXBoard {
  constructor (board, symbolset) {
    if(board.length !== symbolset.size) {
      throw new Error("Incorrect number of symbols");
    }
    this.board = board;
    this.size = symbolset.size;
    this.symbolset = symbolset;

    this._root = new DancingLinksHeaderNode();
    this._presolved = 0;
    this._chosenObjects = [];
    this._constructDLXBoard();
    this._mainStrategy = {
      name: "Knuth's DLX Algo",
      time: 0,
      uses: 0,
    };
    this._strategies = [
      new SingleColStrategy(),
      new DoubleColStrategy(),
      new LowestColStrategy()
    ];
    this._solutions = [];
    this._currentStrategy = 0;
    this._lastUsedStrategy = -1;
  }

  _chooseColumnObject() {
    var col = undefined;
    while (!col) {
      col = this._strategies[this._currentStrategy].findCol(this._root);
      if(this._currentStrategy != this._lastUsedStrategy) {
        this._strategies[this._currentStrategy].uses++;
      }
      this._lastUsedStrategy = this._currentStrategy;
      if(!col) {
        this._currentStrategy++;
      }
    }
    this._currentStrategy = 0;
    return col;
  }

  async solve () {
    this._mainStrategy.time = 0;
    this._mainStrategy.uses = 1;
    for(const key of Object.keys(this._strategies)) {
      this._strategies[key].time = 0;
      this._strategies[key].uses = 0;
    }
    var timer = new Timer();
    this._strategies
    this._solutions = [];
    await this._search();
    this._mainStrategy.time += timer.end();
    return this._solutions;
  }

  printStats () {
    var convert = s=>[s.name,s.uses,nanosecondTimePrinter(s.time)];
    var stats = [
      ["Strategy", "Uses", "Time"],
      ...[this._mainStrategy].map(convert),
      ...this._strategies.map(convert)
    ];
    var lengths = stats[0].map((x,i)=>Math.max(...stats.map(s=>(""+s[i]).length)));
    return stats.map(arr=>arr.map((x,i)=>(""+x).padEnd(lengths[i])).join(" ")).join("\n");
  }

  getStats () {
    var convert = s=>[s.name,s.uses,nanosecondTimePrinter(s.time)];
    var stats = [
      ["Strategy", "Uses", "Time"],
      ...[this._mainStrategy].map(convert),
      ...this._strategies.map(convert)
    ];
    var lengths = stats[0].map((x,i)=>Math.max(...stats.map(s=>(""+s[i]).length)));
    return stats.map(arr=>arr.map((x,i)=>(""+x).padEnd(lengths[i])).join(" ")).join("\n");
  }

  // Structured stats for the UI table (additive; printStats kept for parity).
  statsRows () {
    const convert = (s) => ({ name: s.name, uses: s.uses, time: nanosecondTimePrinter(s.time) });
    return [convert(this._mainStrategy), ...this._strategies.map(convert)];
  }

  async _search (k=this._presolved) {
    if(this._solutions.length > 1) return;
    if(this._root.right == this._root) {
      this._solutions.push(this._getSolution());
      return;
    }
    var col = this._chooseColumnObject();
    col.coverCol();
    for(const rowcell of col.traverseColDown()) {
      this._chosenObjects[k] = rowcell;
      rowcell.chooseRow();
      await new Promise(res=>{
        // Browser port: yield to the event loop so the UI stays responsive.
        setTimeout(()=>res(this._search(k+1)), 0);
      });
      rowcell.unchooseRow();
    }
    col.uncoverCol();
  }

  _constructDLXBoard () {
    var rows = range(0, this.size);
    var cols = range(0, this.size);
    var blocks = range(0,this.size);
    var symbols = [...this.symbolset];
    var headers = [];
    var getHeader = {
      rowCol: (row, col)=> {
        return headers[row*this.size+col];
      },
      rowSymbol: (row, symbolIdx)=> {
        return headers[this.size**2+row*this.size+symbolIdx];
      },
      colSymbol: (col, symbolIdx)=> {
        return headers[this.size**2*2+col*this.size+symbolIdx];
      },
      blockSymbol: (block, symbolIdx)=> {
        return headers[this.size**2*3+block*this.size+symbolIdx];
      }
    }
    var prevHeader = this._root;
    var setHeader = (headers, row, col, block, symbol) => {
      var newHeader = new DancingLinksHeaderNode();
      newHeader.setSolution(row, col, block, symbol);
      prevHeader.insertAfter(newHeader);
      prevHeader = newHeader;
      headers.push(newHeader);
    }
    // create headers
    for(var [row, col] of cartesianProduct(rows, cols)) {
      setHeader(headers, row, col);
    }
    for(var [row, symbol] of cartesianProduct(rows, symbols)) {
      setHeader(headers, row, null, null, symbol);
    }
    for(var [col, symbol] of cartesianProduct(rows, symbols)) {
      setHeader(headers, null, col, null, symbol);
    }
    for(var [block, symbol] of cartesianProduct(blocks, symbols)) {
      setHeader(headers, null, null, block, symbol);
    }
    // create all rows
    var symbolIdxMap = new Map([...this.symbolset].map((x,i)=>[x,i]));
    for(var row = 0; row < this.board.length; ++row) {
      for(var col = 0; col < this.board.length; ++col) {
        var symbol = this.board[row][col];
        var symbols = [];
        var cellSolved = false;
        if(symbol === "-") {
          symbols = this.symbolset;
        } else {
          symbols = [symbol];
          cellSolved = true;
        }
        var block = computeBlockIndex(Math.sqrt(this.size),col,row);
        for(const symbol of symbols) {
          var symbolIdx = symbolIdxMap.get(symbol);
          // add constraint to exact cover matrix.
          var header = null;
          // set up cols in row
          const rowCol =  new DancingLinksNode();
          header = getHeader.rowCol(row, col);
          rowCol.header = header;
          header.appendToCol(rowCol);
          const rowSymbol = new DancingLinksNode();
          header = getHeader.rowSymbol(row, symbolIdx);
          rowSymbol.header = header;
          header.appendToCol(rowSymbol);
          const colSymbol = new DancingLinksNode();
          header = getHeader.colSymbol(col, symbolIdx);
          colSymbol.header = header;
          header.appendToCol(colSymbol);
          const blockSymbol = new DancingLinksNode();
          header = getHeader.blockSymbol(block, symbolIdx);
          blockSymbol.header = header;
          header.appendToCol(blockSymbol);

          // set up row
          rowCol.insertAfter(rowSymbol);
          rowSymbol.insertAfter(colSymbol);
          colSymbol.insertAfter(blockSymbol);

          if(cellSolved) {
            this._chosenObjects.push(rowCol);
          }
        }
      }
    }
    if(this._checkConflictingChosen().length > 0){
      throw new BadPuzzleError("Invalid Sudoku Board Positions");
    }
    this._chosenObjects.forEach(x=>{
      x.header.coverCol();
      x.chooseRow()
    });
    this._presolved = this._chosenObjects.length;
  }

  _getSolution () {
    for(const chosen of this._chosenObjects) {
      const [row, col, block, symbol] = chosen.getSolution();
      this.board[row][col] = symbol;
    }
    return this.board.map(row=>row.slice()).slice();
  }

  _checkConflictingChosen () {
    if(this._chosenObjects.length <= 0) {
      return [];
    }
    var solutions = this._chosenObjects.map(x=>x.getSolution());
    var rows = new MultiMap(solutions.map(c=>[c[0],c]));
    var cols = new MultiMap(solutions.map(c=>[c[1],c]));
    var blocks = new MultiMap(solutions.map(c=>[c[2],c]));
    var symbols = new MultiMap(solutions.map(c=>[c[3],c]));
    var symbolset = [...this.symbolset];
    return symbolset.map((s,i)=> {
      var strI = i + "";
      var row = rows.get(strI);
      var col = cols.get(strI);
      var block = blocks.get(strI);
      var symbol = symbols.get(symbolset[i]);
      var arr = [].concat(
        ...(!row || !col ? [] : row.map(r=>col.filter(c=>r[0]==c[0] && r[1] == c[1] && r !== c).map(c=>["matching row col",r,c])).filter(a=>a.length)),
        ...(!row || !symbol ? [] : row.map(r=>symbol.filter(s=>r[0]==s[0] && r[3] == s[3] && r !== s).map(s=>["matching row symbol",r,s])).filter(a=>a.length)),
        ...(!col || !symbol ? [] : col.map(c=>symbol.filter(s=>c[1]==s[1] && c[3] == s[3] && c !== s).map(s=>["matching col symbol",c,s])).filter(a=>a.length)),
        ...(!block || !symbol ? [] : block.map(b=>symbol.filter(s=>b[2]==s[2] && b[3] == s[3] && b !== s).map(s=>["matching block symbol",b,s])).filter(a=>a.length)),
      );
      return arr.length > 0 ? arr : undefined;
    }).filter(x=>!!x);
  }
}