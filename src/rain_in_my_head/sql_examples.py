"""Ad-hoc SQL against the listening database, shared by the Streamlit SQL view and the API.

Queries run on a read-only connection, so a stray UPDATE/DELETE can't damage the database.
"""

from __future__ import annotations

import re
import time
from contextlib import closing
from pathlib import Path

import pandas as pd

from .build import connect_readonly

EXAMPLES = {
    "Top artists this year": """SELECT artist_name, COUNT(*) AS plays, ROUND(SUM(est_minutes) / 60, 1) AS hours
FROM v_plays
WHERE year = CAST(strftime('%Y', 'now') AS INTEGER)
GROUP BY artist_name
ORDER BY plays DESC
LIMIT 25""",
    "Most-played track each year": """SELECT year, artist_name, track_name, plays FROM (
  SELECT year, artist_name, track_name, COUNT(*) AS plays,
         ROW_NUMBER() OVER (PARTITION BY year ORDER BY COUNT(*) DESC) AS rn
  FROM v_plays GROUP BY year, track_key
) WHERE rn = 1 ORDER BY year""",
    "Biggest listening days": """SELECT date(played_local) AS day, COUNT(*) AS plays
FROM v_plays GROUP BY day ORDER BY plays DESC LIMIT 20""",
    "Artists I've stopped listening to": """SELECT artist_name, COUNT(*) AS plays, MAX(date(played_local)) AS last_played
FROM v_plays GROUP BY artist_key
HAVING plays >= 100 AND last_played < date('now', '-2 years')
ORDER BY plays DESC""",
    "First play of my top 50 artists": """SELECT artist_name, MIN(date(played_local)) AS first_play, COUNT(*) AS plays
FROM v_plays GROUP BY artist_key ORDER BY plays DESC LIMIT 50""",
    "Plays by genre": """SELECT COALESCE(primary_genre, '(untagged)') AS genre, COUNT(*) AS plays
FROM v_plays GROUP BY genre ORDER BY plays DESC LIMIT 30""",
    # Returns artist and track, so Playlist Generator's SQL tab can turn it into a playlist.
    "Loved tracks, most played first": """SELECT artist_name AS artist, track_name AS track, album_name AS album,
       COUNT(*) AS plays, MAX(date(played_local)) AS last_played
FROM v_plays
WHERE loved = 1
GROUP BY track_key
ORDER BY plays DESC
LIMIT 50""",
}


def _quote(name: str) -> str:
    """A table name as a quoted SQL identifier (the same rule as schema_info)."""
    return '"' + name.replace('"', '""') + '"'


def schema(db_path: Path) -> pd.DataFrame:
    """Every table and view with its columns: `object` ("name (kind)"), `column`, `type`."""
    with closing(connect_readonly(db_path)) as conn:
        objects = conn.execute(
            "SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') ORDER BY type DESC, name"
        ).fetchall()
        rows = []
        for name, kind in objects:
            for col in conn.execute(f"PRAGMA table_info({_quote(name)})"):
                rows.append({"object": f"{name} ({kind})", "column": col[1], "type": col[2]})
    return pd.DataFrame(rows)


def run_example(db_path: Path, name: str) -> pd.DataFrame:
    """One of EXAMPLES by name: the only queries the hosted site runs. KeyError for an unknown name."""
    return run_readonly(db_path, EXAMPLES[name])


TIME_LIMIT = 10.0  # seconds a query may run (openspec design-dig-deep)


class QueryTimeout(Exception):
    """The query ran past TIME_LIMIT and was stopped."""


def run_readonly(db_path: Path, sql: str, limit: float = TIME_LIMIT) -> pd.DataFrame:
    """The query's result. Raises the database's error for invalid SQL or an attempted write, QueryTimeout if slow."""
    deadline = time.monotonic() + limit
    with closing(connect_readonly(db_path)) as conn:
        # Called every 10,000 virtual-machine steps; a non-zero return interrupts the query.
        conn.set_progress_handler(lambda: int(time.monotonic() > deadline), 10_000)
        try:
            return pd.read_sql(sql, conn)
        except Exception as e:
            if "interrupted" in str(e):
                raise QueryTimeout(f"The query ran for more than {limit:g} seconds and was stopped.") from e
            raise


def explain_error(sql: str, message: str) -> dict:
    """A query error in plain words: its kind, and for a syntax error the line it is on (openspec design-dig-deep)."""
    if m := re.search(r'near "(.+?)": syntax error', message):
        token = m.group(1)
        line = next((i for i, text in enumerate(sql.splitlines(), 1) if token.casefold() in text.casefold()), 1)
        return {"kind": "syntax", "line": line, "near": token}
    if "incomplete input" in message:
        return {"kind": "syntax", "line": max(len(sql.splitlines()), 1), "near": None}
    if m := re.search(r"no such column: (\S+)", message):
        if not re.search(r"\bfrom\b", sql, re.IGNORECASE):
            return {"kind": "missing_from"}
        return {"kind": "unknown_column", "column": m.group(1)}
    return {"kind": "other"}
