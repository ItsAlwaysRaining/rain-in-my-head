"""The Song page and the artists' top songs used by the in-app playlist (openspec song-page, in-app-playlist)."""

import calendar
import sqlite3
import time
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from rain_in_my_head import access, api, config

SCHEMA = Path(__file__).resolve().parents[1] / "src" / "rain_in_my_head" / "schema.sql"
ALL = {"preset": "all"}

# 5 and 12 March 2026 are Thursdays, 8 March a Sunday.
PLAYS = [
    ("Hozier", "Too Sweet", "2026-03-05", 15),
    ("Hozier", "Too Sweet", "2026-03-12", 15),
    ("Hozier", "Too Sweet", "2026-03-08", 22),
    ("Hozier", "Work Song", "2026-03-08", 9),
    ("bbno$", "Edamame", "2026-03-05", 16),
    ("bbno$", "Edamame", "2026-03-06", 16),
    ("bbno$", "Lil Boo Thang", "2026-04-01", 10),
]


@pytest.fixture(autouse=True)
def utc(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("TZ", "UTC")
    time.tzset()
    yield
    monkeypatch.delenv("TZ")
    time.tzset()


@pytest.fixture
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> TestClient:
    path = tmp_path / "listening.db"
    conn = sqlite3.connect(path)
    conn.executescript(SCHEMA.read_text())
    for i, (artist, track, day, hour) in enumerate(PLAYS):
        key = artist.lower()
        conn.execute(
            "INSERT INTO scrobbles (played_at, artist_name, track_name, album_name, artist_key, track_key) "
            "VALUES (?, ?, ?, 'Album', ?, ?)",
            (calendar.timegm((*map(int, day.split("-")), hour, 10, 0)) + i, artist, track, key, f"{key}\t{track.lower()}"),
        )
    conn.commit()
    conn.close()
    monkeypatch.setattr(config, "HOSTED", False)
    monkeypatch.setattr(config, "DB_PATH", path)
    return TestClient(api.app)


def test_song_page(client: TestClient) -> None:
    body = client.get("/api/song", params={"track": "hozier\ttoo sweet", **ALL}).json()
    assert body["found"] is True
    assert (body["name"], body["artist"], body["plays"], body["first_played"]) == ("Too Sweet", "Hozier", 3, "2026-03-05")
    assert body["slots"][0] == {"day": "Thu", "hour": 15, "plays": 2, "share": pytest.approx(2 / 3)}
    assert sum(m["plays"] for m in body["monthly"]) == 3


def test_unknown_song(client: TestClient) -> None:
    assert client.get("/api/song", params={"track": "nobody\tnothing", **ALL}).json() == {"found": False}


def test_top_songs_per_artist_in_order(client: TestClient) -> None:
    songs = client.get("/api/artists/top-songs", params={"artist_keys": "bbno$,hozier", "per_artist": 1, **ALL}).json()["songs"]
    assert [(s["artist"], s["name"], s["plays"]) for s in songs] == [("bbno$", "Edamame", 2), ("Hozier", "Too Sweet", 3)]


def test_routes_are_access_checked() -> None:
    assert access.allowed({"artist"}, "GET", "/api/song")
    assert not access.allowed({"overview"}, "GET", "/api/song")
    assert access.allowed({"mainstream"}, "GET", "/api/artists/top-songs")
