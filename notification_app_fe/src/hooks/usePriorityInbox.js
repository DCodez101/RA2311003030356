// src/hooks/usePriorityInbox.js
import { useMemo } from 'react';
import { Log } from '../../../logging_middleware/index.js';

const TYPE_WEIGHT = { Placement: 300, Result: 200, Event: 100 };

class MinHeap {
  constructor() { this.h = []; }
  size() { return this.h.length; }
  peek() { return this.h[0]; }
  push(x) { this.h.push(x); this._up(this.h.length - 1); }
  pop() {
    const top = this.h[0];
    const last = this.h.pop();
    if (this.h.length) { this.h[0] = last; this._down(0); }
    return top;
  }
  _up(i) {
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (this.h[p].score <= this.h[i].score) break;
      [this.h[p], this.h[i]] = [this.h[i], this.h[p]];
      i = p;
    }
  }
  _down(i) {
    const n = this.h.length;
    while (true) {
      let s = i;
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && this.h[l].score < this.h[s].score) s = l;
      if (r < n && this.h[r].score < this.h[s].score) s = r;
      if (s === i) break;
      [this.h[s], this.h[i]] = [this.h[i], this.h[s]];
      i = s;
    }
  }
}

export function usePriorityInbox(notifications, topN = 10) {
  return useMemo(() => {
    if (!notifications.length) return [];

    Log('frontend', 'debug', 'hook', `computing top ${topN} via min-heap`);

    const times = notifications.map(n => new Date(n.Timestamp).getTime());
    const minTs = Math.min(...times);
    const maxTs = Math.max(...times);
    const range = maxTs - minTs || 1;

    const heap = new MinHeap();

    for (const n of notifications) {
      const ts = new Date(n.Timestamp).getTime();
      const score = (TYPE_WEIGHT[n.Type] ?? 50) + ((ts - minTs) / range) * 100;
      const item = { ...n, score };
      if (heap.size() < topN) heap.push(item);
      else if (score > heap.peek().score) { heap.pop(); heap.push(item); }
    }

    const result = [];
    while (heap.size()) result.unshift(heap.pop());
    return result;
  }, [notifications, topN]);
}