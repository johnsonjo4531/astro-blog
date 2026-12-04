export class DancingLinksNode {
  constructor  () {
    this.left = this;
    this.right = this;
    this.up = this;
    this.down = this;
    this.header = null;
  }

  coverRowCell () {
    this.down.up = this.up;
    this.up.down = this.down;
    this.header.size--;
  }

  uncoverRowCell () {
    this.header.size++;
    this.down.up = this;
    this.up.down = this;
  }

  coverRow () {
    for(const node of this.traverseRowRight()) {
      node.coverRowCell();
    }
  }

  chooseRow () {
    //this.header.coverCol();
    for(const neighborRowCell of this.traverseRowRight()) {
      neighborRowCell.header.coverCol();
    }
  }

  unchooseRow () {
    for(const neighborRowCell of this.traverseRowLeft()) {
      neighborRowCell.header.uncoverCol();
    }
    //this.header.uncoverCol();
  }

  uncoverRow () {
    for(const node of this.traverseRowLeft()) {
      node.uncoverRowCell();
    }
  }

  * traverseRowRight () {
    var start = this;
    var node = this.right;
    while(node != start) {
      yield node;
      node = node.right;
    }
  }

  getSolution () {
    var solution = [];
    for(const rowcell of this.traverseRowRight()) {
      const ids = rowcell.header.name.split("-");
      for(var i = 0; i < ids.length; ++i) {
        if(ids[i] !== "null") {
          solution[i] = ids[i];
        }
      }
    }
    return solution;
  }

  * traverseRowLeft () {
    var start = this;
    var node = this.left;
    while(node != start) {
      yield node;
      node = node.left;
    }
  }

  insertAfter (node) {
    node.right = this.right;
    node.left = this;
    this.right.left = node;
    this.right = node;
  }
}

export class DancingLinksHeaderNode extends DancingLinksNode {
  constructor (name) {
    super();
    this.header = this;
    this.size = 0;
    this.name = name;
  }

  coverCol () {
    this.right.left = this.left;
    this.left.right = this.right;
    for(const node of this.traverseColDown()) {
      node.coverRow();
    }
  }

  setSolution (row=null, col=null, block=null, symbol=null) {
    this.name = `${row}-${col}-${block}-${symbol}`;
  }

  uncoverCol () {
    for(const node of this.traverseColUp()) {
      node.uncoverRow();
    }
    this.right.left = this;
    this.left.right = this;
  }

  * traverseColDown () {
    var start = this.header;
    var node = start.down;
    while(node != start) {
      yield node;
      node = node.down;
    }
  }

  appendToCol (node) {
    this.size++;
    node.down = this;
    node.up = this.up;
    this.up.down = node;
    this.up = node;
  }

  * traverseColUp () {
    var start = this.header;
    var node = start.up;
    while(node != start) {
      yield node;
      node = node.up;
    }
  }
}