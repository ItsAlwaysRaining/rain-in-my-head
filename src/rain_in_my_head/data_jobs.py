"""Background jobs for Settings › Load your data (openspec design-settings-data): the CLI's fetch, build and
enrich steps, run one at a time in a thread on the owner's Mac, with their printed lines kept for the page."""

from __future__ import annotations

import contextlib
import io
import threading
import time
from collections import deque
from dataclasses import dataclass, field

from . import config

KINDS = ("fetch", "build", "enrich")
ENRICH_LIMIT = 500  # lookups per run from the page; the CLI has no limit by default
LOG_LINES = 20


class Busy(Exception):
    """A job is already running."""


@dataclass
class Job:
    kind: str
    started: float = field(default_factory=time.time)
    finished: float | None = None
    status: str = "running"  # running, done, failed
    result: str | None = None
    listener: str | None = None  # Settings › Listeners pulls
    done: int = 0  # scrobbles so far, for a progress bar
    total: int = 0
    lines: deque = field(default_factory=lambda: deque(maxlen=LOG_LINES))

    def as_dict(self) -> dict:
        return {"kind": self.kind, "status": self.status, "started": self.started, "finished": self.finished,
                "result": self.result, "lines": list(self.lines), "listener": self.listener,
                "done": self.done, "total": self.total}


class _Lines(io.TextIOBase):
    """A stdout that keeps whole lines in the job's log."""

    def __init__(self, job: Job):
        self.job, self.buf = job, ""

    def write(self, s: str) -> int:
        self.buf += s
        *done, self.buf = self.buf.split("\n")
        self.job.lines.extend(line for line in done if line.strip())
        return len(s)


_lock = threading.Lock()
_current: Job | None = None


def current() -> Job | None:
    return _current


def _run(kind: str):
    from .lastfm import LastfmClient

    if kind == "build":
        from .build import build

        n = build(config.raw_dir(), config.db_path(), config.CACHE_DIR)
        return f"Database rebuilt with {n:,} scrobbles." if isinstance(n, int) else "Database rebuilt."
    client = LastfmClient(*config.lastfm_credentials())
    if kind == "fetch":
        from .fetch import fetch

        n = fetch(client, config.raw_dir())
        return f"Added {n:,} new scrobbles. Rebuild the database to see them." if n else "No new scrobbles."
    from .enrich import enrich

    enrich(client, config.db_path(), ENRICH_LIMIT, None)
    return f"Looked up tags for up to {ENRICH_LIMIT} tracks and artists. Run again for more."


def start(kind: str, runner=_run) -> Job:
    """Start `kind` in the background. Raises Busy if a job is running, ValueError for an unknown kind."""
    if kind not in KINDS:
        raise ValueError(kind)
    return start_custom(kind, lambda job: runner(kind))


def start_custom(kind: str, fn, listener: str | None = None) -> Job:
    """Run fn(job) in the background as the one job. Raises Busy if a job is running."""
    global _current
    with _lock:
        if _current and _current.status == "running":
            raise Busy
        job = _current = Job(kind, listener=listener)

    def work():
        try:
            with contextlib.redirect_stdout(_Lines(job)):
                job.result = fn(job)
            job.status = "done"
        except BaseException as e:  # SystemExit from missing .env values, network errors
            job.status, job.result = "failed", str(e) or type(e).__name__
        finally:
            job.finished = time.time()

    threading.Thread(target=work, daemon=True).start()
    return job
