// Browser port of the original Timer: the Node-only hrtime path is kept but
// guarded with typeof so it can't throw ReferenceError in the browser.
export default class Timer {
  constructor () {
    this.start();
  }

  static get NS_PER_SEC () {
    return 1e9;
  }

  static get MS_PER_SEC () {
    return 1e3;
  }

  hasHRTime () {
    return typeof process !== "undefined" && process && process.hrtime;
  }

  hasPerformanceTimer() {
    return typeof window !== "undefined" && window && window.performance && window.performance.now;
  }

  start () {
    if(this.hasHRTime()) {
      this.startTime = process.hrtime();
    } else if (this.hasPerformanceTimer()) {
      this.startTime = window.performance.now();
    } else {
      this.startTime = Date.now();
    }
  }

  _convertMsToNano (ms) {
    return Math.floor(ms * (Timer.NS_PER_SEC / Timer.MS_PER_SEC));
  }

  end () {
    if(this.hasHRTime()) {
      var result = process.hrtime(this.startTime);
      return result[0]*Timer.NS_PER_SEC+result[1];
    } else if (this.hasPerformanceTimer()) {
      return this._convertMsToNano(window.performance.now() - this.startTime);
    } else {
      return this._convertMsToNano(Date.now() - this.startTime);
    }
  }
}