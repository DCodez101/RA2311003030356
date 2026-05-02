// notification_app_be/priorityInbox.js
// Stage 1 — fetches notifications and finds top-N using a Min-Heap

import 'dotenv/config';
import { Log } from '../logging_middleware/index.js';

const BASE = 'http://20.207.122.201/evaluation-service';

const TYPE_WEIGHT = { Placement: 300, Result: 200, Event: 100 };

// --- Min-Heap (smallest score at top) ---
class MinHeap {
  constructor() { this.heap = []; }
  size() { return this.heap.length; }
  peek() { return this.heap[0]; }

  push(item) {
    this.heap.push(item);
    this._bubbleUp(this.heap.length - 1);
  }

  pop() {
    const top = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._sinkDown(0);
    }
    return top;
  }

  _bubbleUp(i) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.heap[parent].score <= this.heap[i].score) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  _sinkDown(i) {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && this.heap[l].score < this.heap[smallest].score) smallest = l;
      if (r < n && this.heap[r].score < this.heap[smallest].score) smallest = r;
      if (smallest === i) break;
      [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
      i = smallest;
    }
  }
}

// get fresh auth token
async function getToken() {
  await Log('backend', 'info', 'auth', 'requesting fresh auth token');

  const res = await fetch(`${BASE}/auth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email:        process.env.CLIENT_EMAIL,
      name:         process.env.CLIENT_NAME,
      rollNo:       process.env.ROLL_NO,
      accessCode:   process.env.ACCESS_CODE,
      clientID:     process.env.CLIENT_ID,
      clientSecret: process.env.CLIENT_SECRET,
    }),
  });

  if (!res.ok) {
    await Log('backend', 'fatal', 'auth', `auth failed with status ${res.status}`);
    throw new Error(`Auth failed: ${res.status}`);
  }

  const data = await res.json();
  await Log('backend', 'info', 'auth', 'auth token received successfully');
  return data.access_token;
}

// fetch all notifications
async function fetchNotifications(token) {
  await Log('backend', 'debug', 'handler', 'calling notifications API');

  const res = await fetch(`${BASE}/notifications`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    await Log('backend', 'error', 'handler', `notifications API returned ${res.status}`);
    throw new Error(`Fetch failed: ${res.status}`);
  }

  const data = await res.json();
  await Log('backend', 'info', 'handler', `got ${data.notifications.length} notifications`);
  return data.notifications;
}

// score one notification
function computeScore(n, minTs, maxTs) {
  const weight = TYPE_WEIGHT[n.Type] ?? 50;
  const ts = new Date(n.Timestamp).getTime();
  const recency = ((ts - minTs) / (maxTs - minTs || 1)) * 100;
  return weight + recency;
}

// get top N using min-heap — O(M log N)
function getTopN(notifications, n = 10) {
  const times = notifications.map(x => new Date(x.Timestamp).getTime());
  const minTs = Math.min(...times);
  const maxTs = Math.max(...times);
  const heap = new MinHeap();

  for (const notif of notifications) {
    const score = computeScore(notif, minTs, maxTs);
    const item = { ...notif, score };
    if (heap.size() < n) {
      heap.push(item);
    } else if (score > heap.peek().score) {
      heap.pop();
      heap.push(item);
    }
  }

  const result = [];
  while (heap.size() > 0) result.unshift(heap.pop());
  return result;
}

async function main() {
  await Log('backend', 'info', 'service', 'priority inbox starting');

  const token = await getToken();
  process.env.AUTH_TOKEN = token; // so logger can use it from here on

  const notifications = await fetchNotifications(token);

  await Log('backend', 'debug', 'service', 'computing top 10 with min-heap');
  const top10 = getTopN(notifications, 10);
  await Log('backend', 'info', 'service', 'top 10 computed successfully');

  console.log('\n===== TOP 10 PRIORITY NOTIFICATIONS =====');
  top10.forEach((n, i) => {
    const rank = String(i + 1).padStart(2, ' ');
    const type = n.Type.padEnd(9, ' ');
    console.log(` ${rank}. [${type}] Score: ${n.score.toFixed(2)}  |  ${n.Timestamp}  |  ${n.Message}`);
  });

  await Log('backend', 'info', 'service', 'stage 1 complete');
}

main().catch(async err => {
  await Log('backend', 'fatal', 'service', `crash: ${err.message}`);
  console.error(err);
  process.exit(1);
});