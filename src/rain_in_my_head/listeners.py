"""Other Last.fm users, loaded on the owner's Mac (Settings › Listeners, openspec design-listeners).

Each lives in config.LISTENERS_DIR/<name>/ with listener.json, raw/ and listening.db. The folder is git-ignored and
never published; tag lookups come from the shared data/cache/."""

from __future__ import annotations

import json
import re
import shutil
import sqlite3
import time
from contextlib import closing
from pathlib import Path

from . import config, data_jobs

NAME = re.compile(r"^[A-Za-z][A-Za-z0-9_-]{1,14}$")  # Last.fm user names: 2–15 characters
YEAR = 365 * 86400


def valid(name: str | None) -> bool:
    return bool(name and NAME.match(name))


def _meta_path(name: str) -> Path:
    return config.listener_dir(name) / "listener.json"


def exists(name: str | None) -> bool:
    """A loaded listener whose database is built (the switcher only offers these)."""
    return valid(name) and (config.listener_dir(name) / "listening.db").exists()


def _last_play(db: Path) -> str | None:
    if not db.exists():
        return None
    with closing(sqlite3.connect(f"file:{db}?mode=ro", uri=True)) as conn:
        return conn.execute("SELECT MAX(played_local) FROM v_plays").fetchone()[0]


def all_listeners() -> list[dict]:
    if not config.LISTENERS_DIR.exists():
        return []
    out = []
    for meta in sorted(config.LISTENERS_DIR.glob("*/listener.json")):
        info = json.loads(meta.read_text())
        info["ready"] = exists(info["name"])
        info["last_play"] = _last_play(meta.parent / "listening.db")
        out.append(info)
    return out


def pull(name: str, display: str, scope: str, runner=None) -> data_jobs.Job:
    """Save the listener and fetch then build their plays in the background. scope is "year" or "full"."""
    if not valid(name):
        raise ValueError("That isn't a Last.fm user name (2–15 letters, numbers, - or _).")
    if name.casefold() == (config.lastfm_user() or "").casefold():
        raise ValueError("That's you. Your own plays are already loaded.")
    folder = config.listener_dir(name)
    folder.mkdir(parents=True, exist_ok=True)
    meta = _meta_path(name)
    old = json.loads(meta.read_text()) if meta.exists() else {}
    meta.write_text(json.dumps({"name": name, "display": display.strip() or name, "scope": scope,
                                "added_at": old.get("added_at", int(time.time()))}))
    return data_jobs.start_custom("listener", lambda job: (runner or _pull)(job, name, scope), listener=name)


def _pull(job: data_jobs.Job, name: str, scope: str) -> str:
    from .build import build
    from .fetch import fetch
    from .lastfm import LastfmClient

    folder = config.listener_dir(name)
    key, _ = config.lastfm_credentials()
    since = int(time.time()) - YEAR if scope == "year" else None

    def progress(done: int, total: int):
        job.done, job.total = done, total

    added = fetch(LastfmClient(key, name), folder / "raw", since, progress)
    build(folder / "raw", folder / "listening.db", config.CACHE_DIR)
    return f"Loaded {added:,} new scrobbles for {name}."


def remove(name: str) -> None:
    if not valid(name):
        raise ValueError(name)
    folder = config.listener_dir(name).resolve()
    if folder.parent != config.LISTENERS_DIR.resolve():
        raise ValueError(name)
    shutil.rmtree(folder, ignore_errors=True)
