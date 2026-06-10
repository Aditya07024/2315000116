# Notification System Design

## Stage 1 - API Design

### Get Notifications

GET /api/notifications

Query Params:
- page
- limit
- type

Response

```json
{
  "notifications": [],
  "total": 100
}
```

### Get Notification By Id

GET /api/notifications/:id

Response

```json
{
  "id": "1",
  "type": "Placement",
  "message": "Google Hiring Drive",
  "isRead": false
}
```

### Mark Notification As Read

PATCH /api/notifications/:id/read

Response

```json
{
  "message": "Notification marked as read"
}
```

### Create Notification

POST /api/notifications

Request

```json
{
  "type": "Placement",
  "message": "Google Hiring Drive",
  "studentIds": ["1", "2", "3"]
}
```

Response

```json
{
  "message": "Notification created"
}
```

---

## Stage 2 - Database Design

I would use PostgreSQL because the data is structured and requires filtering, sorting and joins.

### Students

```sql
CREATE TABLE students (
    id UUID PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100),
    roll_no VARCHAR(50)
);
```

### Notifications

```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY,
    type VARCHAR(20),
    message TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);
```

### Student Notifications

```sql
CREATE TABLE student_notifications (
    id UUID PRIMARY KEY,
    student_id UUID REFERENCES students(id),
    notification_id UUID REFERENCES notifications(id),
    is_read BOOLEAN DEFAULT FALSE
);
```

Indexes

```sql
CREATE INDEX idx_student_notifications
ON student_notifications(student_id);

CREATE INDEX idx_unread_notifications
ON student_notifications(student_id, is_read);
```

---

## Stage 3 - Query Optimization

Given Query

```sql
SELECT *
FROM notifications
WHERE studentID = 1042
AND isRead = false
ORDER BY createdAt ASC;
```

Problem:
- Full table scan
- Missing index
- Sorting large amount of data

Solution

```sql
CREATE INDEX idx_student_read_created
ON notifications(studentID, isRead, createdAt);
```

Optimized Query

```sql
SELECT id, type, message, createdAt
FROM notifications
WHERE studentID = 1042
AND isRead = false
ORDER BY createdAt ASC;
```

Indexes should only be added on columns that are frequently searched or sorted.

---

## Stage 4 - Performance Improvements

To reduce database load:

- Use pagination
- Cache recent notifications
- Load notifications only when required
- Use proper indexes

These changes reduce unnecessary database queries and improve response time.

---

## Stage 5 - Bulk Notification Handling

Current approach sends notifications one by one.

Problems:
- Slow processing
- Request timeout risk
- Difficult failure handling

Better approach:

1. Save notifications in database
2. Push jobs into queue
3. Process emails in background
4. Retry failed jobs

This keeps the API fast and scalable.

---

## Stage 6 - Priority Inbox

Priority:

1. Placement
2. Result
3. Event

Use a min heap to maintain top 10 unread notifications.

Operations:

- Insert notification -> O(log n)
- Get top notifications -> O(n)

This allows efficient retrieval without sorting all notifications every time.