# Notification System Design Document

**Author:** Ashok Kumar Mishra (2311981130)  
**Institution:** Chitkara University  
**Date:** May 2025  

---

## Stage 1: REST API Design & Real-Time Mechanism

### 1.1 REST API Endpoints

#### GET /notifications

Fetch all notifications for a student with optional filters.

**Request:**
```http
GET /notifications?type=placement&isRead=false&page=1&limit=10
Authorization: Bearer <ACCESS_TOKEN>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "notif_001",
      "studentID": "2311981130",
      "type": "placement",
      "message": "TCS is visiting campus on 15th June for recruitment.",
      "isRead": false,
      "createdAt": "2025-05-05T10:30:00.000Z"
    },
    {
      "id": "notif_002",
      "studentID": "2311981130",
      "type": "result",
      "message": "Your semester 4 results have been published.",
      "isRead": true,
      "createdAt": "2025-05-04T14:15:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5
  },
  "timestamp": "2025-05-05T11:00:00.000Z"
}
```

---

#### POST /notifications

Create a new notification (admin or system use).

**Request:**
```http
POST /notifications
Authorization: Bearer <ACCESS_TOKEN>
Content-Type: application/json
```

```json
{
  "studentID": "2311981130",
  "type": "event",
  "message": "Annual tech fest 'Technovation 2025' registrations open now!"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "notif_099",
    "studentID": "2311981130",
    "type": "event",
    "message": "Annual tech fest 'Technovation 2025' registrations open now!",
    "isRead": false,
    "createdAt": "2025-05-05T11:05:00.000Z"
  },
  "timestamp": "2025-05-05T11:05:00.000Z"
}
```

---

#### PATCH /notifications/:id/read

Mark a specific notification as read.

**Request:**
```http
PATCH /notifications/notif_001/read
Authorization: Bearer <ACCESS_TOKEN>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "notif_001",
    "studentID": "2311981130",
    "type": "placement",
    "message": "TCS is visiting campus on 15th June for recruitment.",
    "isRead": true,
    "createdAt": "2025-05-05T10:30:00.000Z",
    "readAt": "2025-05-05T11:10:00.000Z"
  },
  "timestamp": "2025-05-05T11:10:00.000Z"
}
```

---

### 1.2 Real-Time Notification Mechanism

For real-time delivery, we can employ two strategies:

#### Option A: WebSocket (Recommended for low-latency)

```
Client ←→ WebSocket Server (ws://server/notifications/live)
```

- **How it works:** The client establishes a persistent WebSocket connection. The server pushes new notifications instantly when they're created.
- **Pros:** True real-time, low latency (~50ms), bidirectional communication.
- **Cons:** More complex to implement, requires maintaining persistent connections, harder to scale horizontally.
- **Best for:** Applications needing instant delivery (e.g., chat, live dashboards).

**Implementation:** Use `socket.io` on both server and client:
```javascript
/* Server-side */
io.on("connection", (socket) => {
  socket.join(`student_${studentID}`);
});

/* When a new notification is created */
io.to(`student_${studentID}`).emit("new_notification", notificationData);
```

#### Option B: Long Polling (Simpler alternative)

```
Client → GET /notifications/poll?since=<timestamp> → Server
(repeat every 5-10 seconds)
```

- **How it works:** The client periodically polls the server for new notifications since the last check.
- **Pros:** Simple to implement, works with standard HTTP, easy to debug.
- **Cons:** Higher latency (up to polling interval), more server load, not truly real-time.
- **Best for:** Applications where a few seconds of delay is acceptable.

**Recommendation:** Use **WebSocket** for production (lower latency, better UX), and **long polling** as a fallback for environments where WebSocket is blocked.

---

## Stage 2: Database Design

### 2.1 Database Choice: PostgreSQL

PostgreSQL is chosen because:
- ACID-compliant for data consistency
- Excellent indexing support (B-tree, GIN, BRIN)
- Partitioning support for large datasets
- Rich query capabilities (JSON, full-text search)
- Mature and battle-tested in production environments

### 2.2 Table Schema

```sql
CREATE TABLE notifications (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    studentID     VARCHAR(20) NOT NULL,
    type          VARCHAR(20) NOT NULL CHECK (type IN ('event', 'result', 'placement')),
    message       TEXT NOT NULL,
    isRead        BOOLEAN DEFAULT FALSE,
    createdAt     TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    /* Constraints */
    CONSTRAINT valid_type CHECK (type IN ('event', 'result', 'placement'))
);
```

### 2.3 Problems with Large Datasets

When the notifications table grows to millions of rows, several problems emerge:

1. **Full Table Scans:** Without indexes, queries like `SELECT * FROM notifications WHERE studentID = 'X' AND isRead = false` must scan every row → O(n) time complexity.

2. **Slow Queries:** Sorting by `createdAt` on large datasets becomes expensive, especially combined with WHERE clauses on `studentID` and `isRead`.

3. **Lock Contention:** High-frequency INSERTs (e.g., notify_all) combined with concurrent reads cause row-level lock contention.

4. **Storage Bloat:** Old, read notifications accumulate and waste storage/IO bandwidth.

5. **Connection Pool Exhaustion:** Slow queries hold database connections longer, reducing availability for other requests.

### 2.4 Solutions

#### Indexing
```sql
/* Composite index for the most common query pattern */
CREATE INDEX idx_notifications_student_read_time
    ON notifications (studentID, isRead, createdAt DESC);

/* Single-column index for type-based filtering */
CREATE INDEX idx_notifications_type
    ON notifications (type);
```

#### Partitioning (by time range)
```sql
/* Partition by month for efficient time-based queries */
CREATE TABLE notifications (
    id          UUID DEFAULT gen_random_uuid(),
    studentID   VARCHAR(20) NOT NULL,
    type        VARCHAR(20) NOT NULL,
    message     TEXT NOT NULL,
    isRead      BOOLEAN DEFAULT FALSE,
    createdAt   TIMESTAMP WITH TIME ZONE DEFAULT NOW()
) PARTITION BY RANGE (createdAt);

/* Create monthly partitions */
CREATE TABLE notifications_2025_05 PARTITION OF notifications
    FOR VALUES FROM ('2025-05-01') TO ('2025-06-01');

CREATE TABLE notifications_2025_06 PARTITION OF notifications
    FOR VALUES FROM ('2025-06-01') TO ('2025-07-01');
```

#### Archival Strategy
- Move notifications older than 90 days to an `notifications_archive` table
- Run a scheduled job (cron) weekly to archive old data
- Keep the main table lean for fast queries

---

## Stage 3: Query Optimization & Indexing

### 3.1 The Slow Query Problem (Full Table Scan)

Consider this query **without an index:**

```sql
SELECT * FROM notifications
WHERE studentID = '2311981130'
  AND isRead = false
ORDER BY createdAt DESC
LIMIT 20;
```

**Without an index**, PostgreSQL must:
1. **Sequential scan** the entire table (millions of rows)
2. **Filter** rows matching `studentID` and `isRead`
3. **Sort** the filtered results by `createdAt`
4. **Return** only 20 rows

This is extremely inefficient — the database reads millions of rows to return just 20.

**EXPLAIN output (no index):**
```
Seq Scan on notifications  (cost=0.00..245789.00 rows=5000000)
  Filter: (studentID = '2311981130' AND isRead = false)
  Sort: createdAt DESC
  Rows Removed by Filter: 4999800
```

### 3.2 Adding the Composite Index

```sql
CREATE INDEX idx_student_read_created
    ON notifications (studentID, isRead, createdAt DESC);
```

**Why this specific order?**
1. `studentID` — **first** because it's the most selective (narrows to one student's data)
2. `isRead` — **second** because it further filters within a student's notifications
3. `createdAt DESC` — **third** for pre-sorted results, eliminating the need for a sort step

**EXPLAIN output (with index):**
```
Index Scan using idx_student_read_created on notifications (cost=0.56..48.20 rows=20)
  Index Cond: (studentID = '2311981130' AND isRead = false)
  Rows Fetched: 20
```

**Performance improvement:** From scanning 5 million rows to directly fetching 20 — roughly **100,000x faster**.

### 3.3 Why Indexing ALL Columns is Bad

Creating an index on every column is harmful because:

1. **Storage Overhead:** Each index consumes disk space. With 10 columns and 5M rows, you could use 2-3x the original table size just for indexes.

2. **Write Performance Degradation:** Every INSERT, UPDATE, or DELETE must update ALL indexes. With 10 indexes, a single INSERT becomes 10+ write operations.

3. **Index Maintenance Cost:** PostgreSQL must periodically VACUUM and REINDEX, which becomes expensive with many indexes.

4. **Diminishing Returns:** Indexes on low-cardinality columns (e.g., `isRead` with only TRUE/FALSE) provide minimal selectivity benefit on their own.

5. **Query Planner Confusion:** Too many indexes can cause the query planner to choose suboptimal execution plans.

**Rule of thumb:** Index only the columns that appear in your WHERE, ORDER BY, and JOIN clauses. Use composite indexes for multi-column query patterns.

### 3.4 Query: Placement Notifications in Last 7 Days

```sql
SELECT id, studentID, message, createdAt
FROM notifications
WHERE type = 'placement'
  AND createdAt >= NOW() - INTERVAL '7 days'
ORDER BY createdAt DESC;
```

**Optimized with a targeted index:**
```sql
CREATE INDEX idx_type_created
    ON notifications (type, createdAt DESC);
```

This index enables:
- Direct lookup by `type = 'placement'`
- Pre-sorted results by `createdAt DESC`
- Index-only scan if we include the selected columns

---

## Stage 4: Performance Improvements

### 4.1 Pagination (Cursor-based)

Instead of OFFSET-based pagination (which re-reads skipped rows), use **cursor-based pagination:**

```sql
/* First page */
SELECT * FROM notifications
WHERE studentID = '2311981130'
ORDER BY createdAt DESC
LIMIT 20;

/* Subsequent pages (using the last item's createdAt as cursor) */
SELECT * FROM notifications
WHERE studentID = '2311981130'
  AND createdAt < '2025-05-04T10:30:00Z'
ORDER BY createdAt DESC
LIMIT 20;
```

**Why cursor pagination is better:**
- O(1) regardless of page depth (OFFSET pagination is O(offset + limit))
- No missing/duplicate rows when new data is inserted
- Consistent performance across all pages

### 4.2 Redis Caching

Cache frequently accessed notification data in Redis to reduce database load:

```javascript
/* Cache Strategy: Cache-Aside Pattern */

async function getNotifications(studentID) {
    const cacheKey = `notifications:${studentID}:unread`;

    /* 1. Check Redis cache first */
    const cached = await redis.get(cacheKey);
    if (cached) {
        return JSON.parse(cached);
    }

    /* 2. Cache miss → query database */
    const notifications = await db.query(
        "SELECT * FROM notifications WHERE studentID = $1 AND isRead = false ORDER BY createdAt DESC LIMIT 20",
        [studentID]
    );

    /* 3. Store in cache with TTL of 60 seconds */
    await redis.setex(cacheKey, 60, JSON.stringify(notifications));

    return notifications;
}

/* Invalidate cache when a new notification is created */
async function createNotification(data) {
    const result = await db.query("INSERT INTO notifications ...", [...]);
    await redis.del(`notifications:${data.studentID}:unread`);
    return result;
}
```

**Cache invalidation strategies:**
- **TTL (Time-to-Live):** Auto-expire cache entries after 60 seconds
- **Write-through:** Invalidate cache on every write operation
- **Event-driven:** Use Redis Pub/Sub to broadcast cache invalidation

### 4.3 Lazy Loading

Load notifications progressively as the user scrolls:

```javascript
/* Frontend: Infinite scroll implementation */
function useInfiniteNotifications() {
    const [notifications, setNotifications] = useState([]);
    const [cursor, setCursor] = useState(null);
    const [hasMore, setHasMore] = useState(true);

    const loadMore = async () => {
        const params = cursor ? { before: cursor, limit: 20 } : { limit: 20 };
        const response = await api.get("/notifications", { params });

        setNotifications(prev => [...prev, ...response.data]);
        setCursor(response.nextCursor);
        setHasMore(response.data.length === 20);
    };

    return { notifications, loadMore, hasMore };
}
```

**Benefits:**
- Faster initial page load (only 20 items instead of 500+)
- Reduced memory usage on the client
- Better perceived performance

---

## Stage 5: Scaling notify_all with Message Queues

### 5.1 The Problem

The `notify_all` function must send notifications to ALL students (potentially 100K+). Doing this synchronously is catastrophic:

```javascript
/* BAD: Synchronous approach (blocks the server for minutes) */
async function notifyAll(message) {
    const students = await db.query("SELECT id FROM students");
    for (const student of students) {
        await db.query("INSERT INTO notifications ...", [student.id, message]);
        await sendEmail(student.email, message);
        await sendPushNotification(student.deviceToken, message);
    }
    /* This takes 30+ minutes for 100K students */
}
```

### 5.2 Solution: Message Queue Architecture

Use **RabbitMQ** or **Apache Kafka** for async processing:

```
┌──────────────┐     ┌─────────────┐     ┌──────────────────┐
│  API Server  │────▶│  RabbitMQ   │────▶│  Worker Nodes    │
│  (Producer)  │     │  (Queue)    │     │  (Consumers)     │
└──────────────┘     └─────────────┘     └──────────────────┘
                                               │
                                    ┌──────────┼──────────┐
                                    ▼          ▼          ▼
                               ┌────────┐ ┌────────┐ ┌────────┐
                               │ DB     │ │ Email  │ │ Push   │
                               │ Insert │ │ Service│ │ Notif  │
                               └────────┘ └────────┘ └────────┘
```

### 5.3 Implementation

```javascript
/* Producer: API Server (fast — returns immediately) */
async function notifyAll(message, type) {
    const students = await db.query("SELECT id FROM students");

    /* Batch students into chunks of 100 */
    const batches = chunkArray(students, 100);

    for (const batch of batches) {
        await rabbitmq.publish("notification_queue", {
            studentIDs: batch.map(s => s.id),
            message,
            type,
            channels: ["db", "email", "push"]
        });
    }

    /* Return immediately — processing happens async */
    return { queued: students.length, batches: batches.length };
}

/* Consumer: Worker Node (processes in background) */
async function processNotificationBatch(payload) {
    const { studentIDs, message, type, channels } = payload;

    /* Process each channel in parallel */
    const promises = [];

    if (channels.includes("db")) {
        promises.push(bulkInsertNotifications(studentIDs, message, type));
    }
    if (channels.includes("email")) {
        promises.push(sendBulkEmails(studentIDs, message));
    }
    if (channels.includes("push")) {
        promises.push(sendBulkPushNotifications(studentIDs, message));
    }

    await Promise.allSettled(promises);
}
```

### 5.4 Scalability Benefits

| Aspect | Synchronous | Queue-based |
|--------|-------------|-------------|
| Response time | 30+ minutes | < 200ms |
| Throughput | 1 request blocks server | 10K+ msgs/sec |
| Failure handling | Single failure = all fail | Retry individual failures |
| Horizontal scaling | Not possible | Add more worker nodes |
| Resource usage | Spikes to 100% CPU | Distributed evenly |

### 5.5 Fault Tolerance

1. **Dead Letter Queue (DLQ):** Failed messages are routed to a DLQ after 3 retries, preventing infinite retry loops.
2. **Idempotency:** Each notification has a unique ID. Workers check for duplicates before processing.
3. **Acknowledgements:** Workers only ACK messages after successful processing. Unacknowledged messages are redelivered.
4. **Circuit Breaker:** If the email service is down, the circuit breaker stops sending email tasks and retries after a cooldown.
5. **Monitoring:** Track queue depth, processing time, and failure rates with Prometheus/Grafana.

---

## Stage 6: Priority Function Implementation

### 6.1 Priority Logic Code

```javascript
/**
 * Returns the top 10 notifications sorted by priority.
 *
 * Priority order:
 *   1. Placement (highest)
 *   2. Result
 *   3. Event (lowest)
 *
 * Within the same type, notifications are sorted by latest timestamp first.
 *
 * @param {Array} notifications - Array of notification objects
 * @returns {Array} Top 10 priority-sorted notifications
 */
function getTopNotifications(notifications) {
    /* Priority weight mapping */
    const PRIORITY = {
        placement: 3,
        result: 2,
        event: 1
    };

    /* Guard clause for invalid input */
    if (!Array.isArray(notifications) || notifications.length === 0) {
        return [];
    }

    /* Sort by priority (descending), then by timestamp (latest first) */
    const sorted = [...notifications].sort((a, b) => {
        const priorityA = PRIORITY[a.type?.toLowerCase()] || 0;
        const priorityB = PRIORITY[b.type?.toLowerCase()] || 0;

        /* Primary: higher priority first */
        if (priorityB !== priorityA) {
            return priorityB - priorityA;
        }

        /* Secondary: latest timestamp first */
        const timeA = new Date(a.timestamp || a.createdAt || 0).getTime();
        const timeB = new Date(b.timestamp || b.createdAt || 0).getTime();
        return timeB - timeA;
    });

    /* Return only the top 10 */
    return sorted.slice(0, 10);
}
```

### 6.2 Example

**Input:**
```json
[
    { "type": "event",     "message": "Tech fest",      "timestamp": "2025-05-05T10:00:00Z" },
    { "type": "placement", "message": "Google hiring",  "timestamp": "2025-05-04T09:00:00Z" },
    { "type": "result",    "message": "Sem 4 results",  "timestamp": "2025-05-05T08:00:00Z" },
    { "type": "placement", "message": "Amazon hiring",  "timestamp": "2025-05-05T11:00:00Z" },
    { "type": "result",    "message": "Sem 3 results",  "timestamp": "2025-05-03T12:00:00Z" }
]
```

**Output (sorted):**
```json
[
    { "type": "placement", "message": "Amazon hiring",  "timestamp": "2025-05-05T11:00:00Z" },
    { "type": "placement", "message": "Google hiring",  "timestamp": "2025-05-04T09:00:00Z" },
    { "type": "result",    "message": "Sem 4 results",  "timestamp": "2025-05-05T08:00:00Z" },
    { "type": "result",    "message": "Sem 3 results",  "timestamp": "2025-05-03T12:00:00Z" },
    { "type": "event",     "message": "Tech fest",      "timestamp": "2025-05-05T10:00:00Z" }
]
```

**Explanation:**
1. Placement notifications appear first (priority weight 3)
2. Within Placement, Amazon (May 5) comes before Google (May 4) — latest first
3. Result notifications come next (priority weight 2)
4. Event notifications appear last (priority weight 1)

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (React + MUI)                     │
│  ┌──────────┐  ┌──────────┐  ┌───────────┐  ┌───────────────┐ │
│  │ FilterBar│  │NotifList │  │ Pagination│  │ Priority View │ │
│  └──────────┘  └──────────┘  └───────────┘  └───────────────┘ │
│                         │ HTTP (axios)                          │
└─────────────────────────┼──────────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND (Express.js)                          │
│  ┌────────┐  ┌────────────┐  ┌──────────┐  ┌───────────────┐  │
│  │ Routes │→│ Controllers │→│ Services  │→│ Priority Svc  │  │
│  └────────┘  └────────────┘  └──────────┘  └───────────────┘  │
│                         │                                       │
│  ┌──────────────────────┴────────────────────────────────────┐ │
│  │              Logging Middleware (Log())                     │ │
│  └───────────────────────────────────────────────────────────┘ │
└─────────────────────────┼──────────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│              EXTERNAL EVALUATION SERVICE                        │
│  GET /evaluation-service/notifications                          │
│  POST /evaluation-service/logs                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

*End of Design Document*
