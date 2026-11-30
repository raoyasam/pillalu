/* Concept graph + "Why am I stuck?" diagnosis. Pure logic, no DOM, so it can be tested in node. */
(function (root) {
  'use strict';

  function Graph(data) {
    var self = this;
    this.data = data;
    this.c = data.concepts;
    this.ids = Object.keys(this.c);
    this.deps = {};
    this.ids.forEach(function (i) { self.deps[i] = []; });
    this.ids.forEach(function (i) {
      (self.c[i].requires || []).forEach(function (r) {
        if (!self.c[r]) throw new Error('Unknown prerequisite "' + r + '" of "' + i + '"');
        self.deps[r].push(i);
      });
    });
    this._depth = {};
    this._checkAcyclic();
  }

  Graph.prototype._checkAcyclic = function () {
    var self = this, state = {};
    function visit(id, trail) {
      if (state[id] === 2) return;
      if (state[id] === 1) throw new Error('Cycle in concept graph: ' + trail.concat(id).join(' -> '));
      state[id] = 1;
      (self.c[id].requires || []).forEach(function (r) { visit(r, trail.concat(id)); });
      state[id] = 2;
    }
    this.ids.forEach(function (i) { visit(i, []); });
  };

  Graph.prototype.requires = function (id) { return this.c[id].requires || []; };

  Graph.prototype.ancestors = function (id) {
    var seen = {}, out = [], self = this;
    (function walk(x) {
      self.requires(x).forEach(function (r) {
        if (!seen[r]) { seen[r] = 1; out.push(r); walk(r); }
      });
    })(id);
    return out;
  };

  Graph.prototype.depth = function (id) {
    if (this._depth[id] != null) return this._depth[id];
    var self = this, d = 0;
    this.requires(id).forEach(function (r) { d = Math.max(d, 1 + self.depth(r)); });
    return (this._depth[id] = d);
  };

  /* order ids so every prerequisite comes before the concept that needs it */
  Graph.prototype.topo = function (ids) {
    var self = this;
    return ids.slice().sort(function (a, b) {
      return self.depth(a) - self.depth(b) || self.c[a].cls - self.c[b].cls || (a < b ? -1 : 1);
    });
  };

  /* concepts that stand on top of `id` (directly) */
  Graph.prototype.unlocks = function (id) { return this.deps[id].slice(); };

  /* ---- Diagnosis: walk DOWN the graph from the thing the child is stuck on ---- */
  function Diagnosis(graph, hasProbe, target) {
    this.g = graph;
    this.hasProbe = hasProbe;
    this.target = target;
    this.st = {};            // id -> 'gap' | 'ok' | 'inferred'
    this.st[target] = 'gap'; // the child told us they are stuck here
    this.assumed = {};       // gaps with no probe (planned concepts) – assumed, not tested
    this.log = [];           // [{id, ok}]
  }

  Diagnosis.prototype._settle = function () {
    var self = this, changed = true;
    while (changed) {
      changed = false;
      Object.keys(this.st).forEach(function (id) {
        if (self.st[id] !== 'gap') return;
        self.g.requires(id).forEach(function (r) {
          if (self.st[r] === undefined && !self.hasProbe(r)) {
            self.st[r] = 'gap'; self.assumed[r] = true; changed = true;
          }
        });
      });
    }
  };

  Diagnosis.prototype.candidates = function () {
    this._settle();
    var self = this, out = {};
    Object.keys(this.st).forEach(function (id) {
      if (self.st[id] !== 'gap') return;
      self.g.requires(id).forEach(function (r) { if (self.st[r] === undefined) out[r] = 1; });
    });
    return Object.keys(out);
  };

  /* next concept to ask about, or null when we have found every root gap */
  Diagnosis.prototype.next = function () {
    var self = this, c = this.candidates();
    if (!c.length) return null;
    c.sort(function (a, b) {
      return self.g.c[b].cls - self.g.c[a].cls ||
        self.g.ancestors(b).length - self.g.ancestors(a).length || (a < b ? -1 : 1);
    });
    return c[0];
  };

  Diagnosis.prototype.answer = function (id, correct) {
    var self = this;
    this.log.push({ id: id, ok: !!correct });
    if (correct) {
      this.st[id] = 'ok';
      this.g.ancestors(id).forEach(function (a) { if (self.st[a] === undefined) self.st[a] = 'inferred'; });
    } else {
      this.st[id] = 'gap';
    }
  };

  /* upper bound on questions still possible (for a progress hint) */
  Diagnosis.prototype.remainingMax = function () {
    var self = this, n = 0;
    this.g.ancestors(this.target).forEach(function (a) { if (self.st[a] === undefined && self.hasProbe(a)) n++; });
    return n;
  };

  Diagnosis.prototype.result = function () {
    this._settle();
    var self = this;
    var gaps = Object.keys(this.st).filter(function (i) { return self.st[i] === 'gap'; });
    var roots = gaps.filter(function (i) {
      return self.g.requires(i).every(function (r) { return self.st[r] !== 'gap'; });
    });
    return {
      target: this.target,
      gaps: gaps,
      roots: roots,
      path: this.g.topo(gaps),           // learn in this order, ends at the target
      assumed: Object.keys(this.assumed),
      asked: this.log.slice()
    };
  };

  var api = { Graph: Graph, Diagnosis: Diagnosis };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MBGraph = api;
})(typeof window !== 'undefined' ? window : this);
