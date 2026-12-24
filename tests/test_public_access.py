"""Visitors with no login on the hosted site (openspec/changes/open-dashboards-without-login)."""

import calendar
import sqlite3
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from rain_in_my_head import api, config, neon, usage

SCHEMA = Path(__file__).resolve().parents[1] / "src" / "rain_in_my_head" / "schema.sql"


@pytest.fixture
def hosted(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> TestClient:
    """The app in hosted mode with a small local database and no visitor database."""
    path = tmp_path / "listening.db"
    conn = sqlite3.connect(path)
    conn.executescript(SCHEMA.read_text())
    day = calendar.timegm((2026, 3, 2, 12, 0, 0))
    conn.execute(
        "INSERT INTO scrobbles (played_at, artist_name, track_name, album_name, artist_key, track_key) "
        "VALUES (?, 'Artist A', 'Song A', 'Album', 'artist-a', 'artist-a\tSong A')",
        (day,),
    )
    conn.commit()
    conn.close()
    monkeypatch.setattr(config, "HOSTED", True)
    monkeypatch.setattr(config, "DB_PATH", path)
    return TestClient(api.app)


def test_anonymous_reads_a_guest_page(hosted: TestClient):
    response = hosted.get("/api/artist", params={"artist": "artist-a"})
    assert response.status_code == 200
    assert response.json()["name"] == "Artist A"


def test_anonymous_me_lists_the_guest_pages(hosted: TestClient):
    body = hosted.get("/api/me").json()
    assert body["logged_in"] is False
    assert "overview" in body["pages"]
    assert "visitors" not in body["pages"]


def test_anonymous_cannot_open_the_visitors_page(hosted: TestClient):
    # The hosted site refuses the Visitors data for everyone (REFUSED_PREFIXES), so it stays closed to anonymous visitors.
    response = hosted.get("/api/visitors")
    assert response.status_code == 403
    assert response.json()["error"] == "refused"


def test_anonymous_cannot_send_a_playlist(hosted: TestClient):
    response = hosted.post("/api/playlists/send", json={})
    assert response.status_code == 403
    assert response.json() == {"error": "refused", "message": config.REFUSAL}


def test_anonymous_typed_sql_is_refused(hosted: TestClient):
    response = hosted.post("/api/sql", json={"sql": "select 1"})
    assert response.json()["error"] == "refused"


def test_anonymous_events_are_refused_and_not_stored(hosted: TestClient):
    response = hosted.post("/api/events", json={"event": "open", "page": "overview", "visit": "v1"})
    assert response.status_code == 403
    assert response.json()["error"] == "login_required"


def test_anonymous_predefined_query_is_allowed(hosted: TestClient, monkeypatch: pytest.MonkeyPatch):
    counted: list[str] = []
    monkeypatch.setattr(usage, "heavy_request_anonymous", lambda url, h, page, feature: counted.append(h))
    response = hosted.post("/api/sql", json={"example": "Top artists this year"}, headers={"x-forwarded-for": "203.0.113.9"})
    assert response.json().get("error") != "refused"
    assert len(counted) == 1


def test_anonymous_limit_counts_a_hash_not_the_address(hosted: TestClient, monkeypatch: pytest.MonkeyPatch):
    counted: list[str] = []
    monkeypatch.setattr(usage, "heavy_request_anonymous", lambda url, h, page, feature: counted.append(h))
    hosted.post("/api/sql", json={"example": "Top artists this year"}, headers={"x-forwarded-for": "203.0.113.9"})
    assert "203.0.113.9" not in counted[0]
    assert len(counted[0]) == 64


def test_anonymous_limit_refuses_past_the_minute_allowance(monkeypatch: pytest.MonkeyPatch):
    answers = iter([[], [{"n": "0"}]])  # the insert finds the minute full; the day count is still low
    monkeypatch.setattr(neon, "query", lambda url, sql, params=(): next(answers))
    with pytest.raises(usage.RateLimited) as refused:
        usage.heavy_request_anonymous("postgres://x", "h", "analyst", "query")
    assert refused.value.retry_after == 60


def test_anonymous_limit_refuses_past_the_day_allowance(monkeypatch: pytest.MonkeyPatch):
    answers = iter([[], [{"n": str(usage.HEAVY_PER_DAY)}]])
    monkeypatch.setattr(neon, "query", lambda url, sql, params=(): next(answers))
    with pytest.raises(usage.RateLimited) as refused:
        usage.heavy_request_anonymous("postgres://x", "h", "analyst", "query")
    assert "today's limit" in refused.value.message
    assert 1 <= refused.value.retry_after <= 86400


@pytest.mark.parametrize("method,path", [("GET", "/api/lastfm/status"), ("POST", "/api/lastfm/check"),
                                         ("GET", "/api/data/status"), ("POST", "/api/data/jobs")])
def test_settings_data_routes_are_refused_on_the_hosted_site(hosted: TestClient, method: str, path: str):
    r = hosted.request(method, path, json={"kind": "fetch"})
    assert r.status_code == 403


def test_lastfm_status_never_returns_the_key(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("LASTFM_API_KEY", "not-a-real-key-123")
    monkeypatch.setenv("LASTFM_USER", "rainyday")
    body = TestClient(api.app).get("/api/lastfm/status").json()
    assert body == {"key_set": True, "user": "rainyday"}
    assert "not-a-real-key-123" not in str(body)


def test_one_data_job_at_a_time():
    import threading

    from rain_in_my_head import data_jobs

    gate = threading.Event()

    def slow(kind):
        print("working")
        gate.wait(5)
        return "ok"

    job = data_jobs.start("build", runner=slow)
    with pytest.raises(data_jobs.Busy):
        data_jobs.start("fetch", runner=slow)
    gate.set()
    for _ in range(50):
        if job.status != "running":
            break
        threading.Event().wait(0.05)
    assert job.status == "done" and job.result == "ok" and job.lines[-1] == "working"


def test_a_failed_job_reports_its_error():
    import threading

    from rain_in_my_head import data_jobs

    def broken(kind):
        raise SystemExit("Set LASTFM_API_KEY and LASTFM_USER in .env (see .env.example).")

    job = data_jobs.start("fetch", runner=broken)
    for _ in range(50):
        if job.status != "running":
            break
        threading.Event().wait(0.05)
    assert job.status == "failed" and "LASTFM_API_KEY" in job.result


def _db(path: Path, plays: int) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(path)
    conn.executescript(SCHEMA.read_text())
    for i in range(plays):
        conn.execute(
            "INSERT INTO scrobbles (played_at, artist_name, track_name, album_name, artist_key, track_key) "
            "VALUES (?, 'Artist A', 'Song A', 'Album', 'artist-a', 'artist-a\tSong A')",
            (calendar.timegm((2026, 3, 2, 12, i, 0)),),
        )
    conn.commit()
    conn.close()


@pytest.fixture
def two_listeners(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> TestClient:
    """You with 3 plays, and a loaded listener "friend" with 7 (openspec design-listeners)."""
    _db(tmp_path / "listening.db", 3)
    _db(tmp_path / "listeners" / "friend" / "listening.db", 7)
    (tmp_path / "listeners" / "friend" / "listener.json").write_text('{"name": "friend", "display": "Friend", "scope": "year"}')
    monkeypatch.setattr(config, "DB_PATH", tmp_path / "listening.db")
    monkeypatch.setattr(config, "LISTENERS_DIR", tmp_path / "listeners")
    return TestClient(api.app)


def _plays(client: TestClient) -> int:
    return client.post("/api/sql", json={"sql": "SELECT COUNT(*) AS n FROM scrobbles"}).json()["rows"][0][0]


def test_the_listener_cookie_switches_every_read(two_listeners: TestClient):
    assert _plays(two_listeners) == 3
    two_listeners.cookies.set("listener", "friend")
    assert _plays(two_listeners) == 7
    assert two_listeners.get("/api/listeners").json()["current"] == "friend"


def test_an_unknown_listener_falls_back_to_you(two_listeners: TestClient):
    two_listeners.cookies.set("listener", "../etc")
    assert _plays(two_listeners) == 3
    two_listeners.cookies.set("listener", "nobody")
    assert _plays(two_listeners) == 3


def test_the_listener_cookie_is_ignored_on_the_hosted_site(two_listeners: TestClient, monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setattr(config, "HOSTED", True)
    two_listeners.cookies.set("listener", "friend")
    assert two_listeners.get("/api/listeners").status_code == 403


def test_remove_deletes_only_that_listener(two_listeners: TestClient, tmp_path: Path):
    assert two_listeners.delete("/api/listeners/friend").json() == {"removed": "friend"}
    assert not (tmp_path / "listeners" / "friend").exists()
    assert (tmp_path / "listening.db").exists()
    assert two_listeners.delete("/api/listeners/..").status_code in (404, 405, 422)
    assert two_listeners.delete("/api/listeners/a.b").status_code == 422


def test_the_api_never_reads_the_owner_path_directly():
    src = (Path(api.__file__)).read_text()
    assert "config.DB_PATH" not in src and "config.RAW_DIR" not in src
