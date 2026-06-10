const TYPE_WEIGHT = { Placement: 3, Result: 2, Event: 1 };

class MinHeap {
  constructor(maxSize) {
    this.heap = [];
    this.maxSize = maxSize;
  }

  score(notification) {
    const weight = TYPE_WEIGHT[notification.Type] || 0;
    const timestamp = new Date(notification.Timestamp).getTime();
    return weight * 1e13 + timestamp;
  }

  push(notification) {
    if (this.heap.length < this.maxSize) {
      this.heap.push(notification);
      this._bubbleUp(this.heap.length - 1);
    } else if (this.score(notification) > this.score(this.heap[0])) {
      this.heap[0] = notification;
      this._sinkDown(0);
    }
  }

  _bubbleUp(i) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.score(this.heap[parent]) <= this.score(this.heap[i])) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  _sinkDown(i) {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && this.score(this.heap[l]) < this.score(this.heap[smallest])) smallest = l;
      if (r < n && this.score(this.heap[r]) < this.score(this.heap[smallest])) smallest = r;
      if (smallest === i) break;
      [this.heap[i], this.heap[smallest]] = [this.heap[smallest], this.heap[i]];
      i = smallest;
    }
  }

  getTopN() {
    return [...this.heap].sort((a, b) => this.score(b) - this.score(a));
  }

  size() {
    return this.heap.length;
  }
}

function getTopPriorityNotifications(notifications, n = 10) {
  const heap = new MinHeap(n);
  for (const notification of notifications) {
    heap.push(notification);
  }
  return heap.getTopN();
}

const sampleNotifications = [
  { ID: "d146095a-0d86-4a34-9e69-3900a14576bc", Type: "Result", Message: "mid-sem", Timestamp: "2026-04-22 17:51:30" },
  { ID: "b283218f-ea5a-4b7c-93a9-1f2f240d64b0", Type: "Placement", Message: "CSX Corporation hiring", Timestamp: "2026-04-22 17:51:18" },
  { ID: "81589ada-0ad3-4f77-9554-f52fb558e09d", Type: "Event", Message: "farewell", Timestamp: "2026-04-22 17:51:06" },
  { ID: "0005513a-142b-4bbc-8678-eefec65e1ede", Type: "Result", Message: "mid-sem", Timestamp: "2026-04-22 17:50:54" },
  { ID: "ea836726-c25e-4f21-a72f-544a6af8a37f", Type: "Result", Message: "project-review", Timestamp: "2026-04-22 17:50:42" },
  { ID: "003cb427-8fc6-47f7-bb00-be228f6b0d2c", Type: "Result", Message: "external", Timestamp: "2026-04-22 17:50:30" },
  { ID: "e5c4ff20-31bf-4d40-8f02-72fda59e8918", Type: "Result", Message: "project-review", Timestamp: "2026-04-22 17:50:18" },
  { ID: "1cfce5ee-ad37-4894-8946-d707627176a5", Type: "Event", Message: "tech-fest", Timestamp: "2026-04-22 17:50:06" },
  { ID: "cf2885a6-45ac-4ba0-b548-6e9e9d4c52c8", Type: "Result", Message: "project-review", Timestamp: "2026-04-22 17:49:54" },
  { ID: "8a7412bd-6065-4d09-8501-a37f11cc848b", Type: "Placement", Message: "Advanced Micro Devices Inc. hiring", Timestamp: "2026-04-22 17:49:42" },
];

const top10 = getTopPriorityNotifications(sampleNotifications, 10);

console.log("Top 10 Priority Notifications:");
console.log("================================");
top10.forEach((n, i) => {
  console.log(`${i + 1}. [${n.Type}] ${n.Message} - ${n.Timestamp}`);
});

module.exports = { getTopPriorityNotifications, MinHeap };
