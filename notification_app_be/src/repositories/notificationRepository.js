const axios = require("axios");
const config = require("../config");
const { log } = require("../utils/logger");

const TYPE_WEIGHT = { Placement: 3, Result: 2, Event: 1 };
const TOP_N_SIZE = 10;

class MinHeap {
  constructor() {
    this.heap = [];
  }

  score(n) {
    const weight = TYPE_WEIGHT[n.Type] || 0;
    const ts = new Date(n.Timestamp).getTime();
    return weight * 1e13 + ts;
  }

  push(notification) {
    this.heap.push(notification);
    this._bubbleUp(this.heap.length - 1);
    if (this.heap.length > TOP_N_SIZE) {
      this._pop();
    }
  }

  _pop() {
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

const priorityHeap = new MinHeap();

async function fetchNotifications(token, { limit, page, notification_type } = {}) {
  await log("debug", "repository", `Fetching notifications from test server limit=${limit} page=${page} type=${notification_type}`);

  const params = {};
  if (limit) params.limit = Math.min(parseInt(limit) || 10, 10);
  if (page) params.page = page;
  if (notification_type) params.notification_type = notification_type;

  const response = await axios.get(
    `${config.testServer.baseUrl}/evaluation-service/notifications`,
    {
      headers: { Authorization: `Bearer ${token}` },
      params,
    }
  );

  const notifications = response.data.notifications || [];
  await log("info", "repository", `Fetched ${notifications.length} notifications from test server`);
  return notifications;
}

async function buildPriorityInbox(token) {
  await log("debug", "repository", "Building priority inbox from notifications");
  const allNotifications = await fetchNotifications(token);

  const fresh = new MinHeap();
  for (const n of allNotifications) {
    fresh.push(n);
  }

  const top = fresh.getTopN();
  for (const n of top) {
    priorityHeap.push(n);
  }

  await log("info", "repository", `Priority inbox built with ${priorityHeap.size()} notifications`);
  return priorityHeap.getTopN();
}

function getPriorityInbox() {
  return priorityHeap.getTopN();
}

function ingestNotification(notification) {
  priorityHeap.push(notification);
}

module.exports = {
  fetchNotifications,
  buildPriorityInbox,
  getPriorityInbox,
  ingestNotification,
};
