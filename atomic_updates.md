# Atomic updates: why some votes go missing

The example is a DIFFERENT feature (likes on a post), so the method is yours to apply.

## The bug: read, add one, write
```python
likes = conn.execute("SELECT likes FROM posts WHERE id = ?", (post_id,)).fetchone()["likes"]
conn.execute("UPDATE posts SET likes = ? WHERE id = ?", (likes + 1, post_id))
```
Flask handles several requests at the same time. If two arrive together, both can read 5, both write 6,
and one like is lost (see lost_update.png). Nobody sees an error: the number is simply wrong.

## The fix: let the database add one
```python
cur = conn.execute("UPDATE posts SET likes = likes + 1 WHERE id = ?", (post_id,))
if cur.rowcount == 0:
    ...  # no post with that id: reply 404
```
The database does the read and the write as one step, so two requests cannot interleave.
cursor.rowcount tells you how many rows changed: 0 means the id does not exist.

## Prove it
check_votes.py sends 100 votes at once. With the bug, the final count is usually lower than expected.
With one UPDATE it is exact every time.

## "database is locked"?
SQLite lets one writer at a time; others wait. sqlite3.connect(path, timeout=10) waits up to 10 seconds
(the starter sets this). Keep each write short and commit straight away.
