# Coffee Rating

A small full-stack web app where you vote for your favourite coffee. Click **Vote** as often as you like: the list re-orders itself with the leader on top, and every vote is saved in a SQLite database, so the counts are still there after the server restarts. Votes are counted by the database itself, so none get lost even when many people click at the same moment.

<!-- Add a screenshot: save it as docs/screenshot.png, then replace this line with: ![Screenshot](docs/screenshot.png) -->

## Built with
Python, Flask, SQLite, HTML, CSS, JavaScript (fetch)

## Features
- Six coffees with an icon and a one-line description, highest votes first
- The leading coffee is highlighted
- The count shown is the number saved on the server, not one counted in the browser
- Safe under heavy traffic: a vote is a single `UPDATE items SET votes = votes + 1 WHERE id = ?`
- Voting for a coffee that does not exist returns a clear 404 error
- Database created and filled automatically from `schema.sql` (safe to run at every start)

## Run it on your computer
Requirements: Python 3.10 or newer.

Windows (PowerShell):
```
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python app.py
```
macOS / Linux:
```
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app.py
```
Open http://127.0.0.1:5000 (if the port is busy, set `PORT=5001` before starting). To start again from zero votes, stop the server and delete `coffee.db`.

## API
| Method | Path | What it does |
|---|---|---|
| GET | `/items` | All coffees with their votes, highest first (200) |
| POST | `/items/<id>/vote` | Add one vote and return `{"id", "name", "votes"}` (200); 404 `{"error": "..."}` if the id does not exist |

## Why one UPDATE?
Reading the count, adding one in Python and writing it back can lose votes: two requests that arrive together both read 5 and both write 6. Letting the database do `votes = votes + 1` makes the read and write one step. Explanation and diagram: [docs/atomic_updates.md](docs/atomic_updates.md) and [docs/lost_update.png](docs/lost_update.png).

## How I tested it
Start the server, then in another terminal:
```
python check_votes.py
```
It sends 100 votes at the same moment and checks that every one was counted. Then restart the server and run:
```
python check_votes.py --after-restart
```
Result:
```
PASS  GET /items answers 200 with a list
PASS  there are 4 to 6 items
PASS  every item has id, name and votes
PASS  POST /items/<id>/vote answers 200
PASS  the vote reply holds the saved count
PASS  all 100 fast votes were answered with 200
PASS  all 100 fast votes were counted
PASS  voting for an item that does not exist answers 404
PASS  the votes are the same after the restart
```
I also ran it with `--votes 300`: all 300 votes were counted.

## Project structure
```
app.py             Flask server and API routes
schema.sql         Table and the six coffees (run at every start)
requirements.txt   Python dependency (Flask)
check_votes.py     Test script for the running server
static/            index.html, app.js, style.css, icons/
docs/              Atomic updates guide, lost-update diagram, coffee descriptions
```

## What I learned
- Why "read, add one, write" loses data when requests arrive together, and how one atomic `UPDATE` fixes it
- Using `cursor.rowcount` to detect an id that does not exist and answering 404
- Making the browser show the value saved on the server instead of trusting its own counter
- Testing concurrency by sending many requests at once

## Credits
Starter files, schema, test script and coffee icons by VirtualWorks (internship practice material).
