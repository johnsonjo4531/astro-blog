/**
 * Yields a range of numbers from start inclusive to end exclusive.
 * @param {Number} start
 * @param {Number} end
 */
export function range (start, end) {
  return {
    *[Symbol.iterator] () {
      for(var i = start; i < end; ++i) {
        yield i;
      }
    }
  };
}

/**
 *
 * @param {Iterable<A>} X
 * @param {Iterable<B>} Y
 */
export function * cartesianProduct (X,Y) {
  for(var x of X) {
    for(var y of Y) {
      yield [x,y];
    }
  }
}