"""The SQL playlist type: a playlist from a read-only query (openspec/specs/sql-playlist)."""

import sqlite3
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from rain_in_my_head import api, config
from rain_in_my_head import sql_examples as sq

SCHEMA = Path(__file__).resolve().parents[1] / "src" / "rain_in_my_head" / "schema.sql"
PLAYS = [("Hozier", "Too Sweet"), ("Hozier", "Too Sweet"), ("bbno$", "Edamame"), ("Geese", "Cobra")]


@pytest.fixture
def db(tmp_path: Path) -> Path:
    path = tmp_path / "listening.db"
    conn = sqlite3.connect(path)
    conn.executescript(SCHEMA.read_text())
    for i, (artist, track) in enumerate(PLAYS):
        key = artist.lower()
        conn.execute(
            "INSERT INTO scrobbles (played_at, artist_name, track_name, album_name, artist_key, track_key) VALUES (?, ?, ?, 'A', ?, ?)",
            (1_770_000_000 + i, artist, track, key, f"{key}\t{track.lower()}"),
        )
    conn.commit()
    conn.close()
    return path


@pytest.fixture
def client(db: Path, monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setattr(config, "DB_PATH", db)
    return TestClient(api.app)


def preview(client: TestClient, sql: str):
    return client.post("/api/playlists/preview", json={"kind": "sql", "sql": sql})


def test_rows_come_back_in_query_order_with_extra_columns(client):
    body = preview(client, "SELECT artist_name AS Artist, track_name AS track, COUNT(*) AS plays FROM scrobbles "
                           "GROUP BY track_key ORDER BY plays DESC, artist").json()
    assert body["missing"] == [] and body["warning"] is None
    assert [c["key"] for c in body["columns"]] == ["artist", "track", "plays"]
    assert [(r["artist"], r["plays"]) for r in body["rows"]] == [("Hozier", 2), ("Geese", 1), ("bbno$", 1)]


@pytest.mark.parametrize(("sql", "missing"), [
    ("SELECT artist_name AS artist, 1 AS plays FROM scrobbles", ["track"]),
    ("SELECT 1 AS day, 2 AS plays", ["artist", "track"]),
])
def test_missing_columns_are_named(client, sql, missing):
    body = preview(client, sql).json()
    assert body["returned"][-1] == "plays"
    assert body["missing"] == missing and body["warning"] and "rows" not in body


def test_a_write_is_refused_and_changes_nothing(client, db):
    response = preview(client, "DELETE FROM scrobbles")
    assert response.status_code == 422
    assert sqlite3.connect(db).execute("SELECT COUNT(*) FROM scrobbles").fetchone()[0] == len(PLAYS)


def test_invalid_sql_returns_the_error(client):
    response = preview(client, "SELEC nonsense")
    assert response.status_code == 422 and "syntax" in response.json()["detail"]


def test_typed_sql_preview_is_refused_when_hosted(client, monkeypatch):
    monkeypatch.setattr(config, "HOSTED", True)
    response = preview(client, "SELECT 'a' AS artist, 'b' AS track")
    assert response.status_code == 403
    assert response.json()["message"] == "This DJ doesn't take requests."


LOVED = {"Loved-ish": "SELECT artist_name AS artist, track_name AS track FROM scrobbles ORDER BY played_at"}


def test_a_pre_defined_query_previews_by_name(client, monkeypatch):
    monkeypatch.setattr(sq, "EXAMPLES", LOVED)
    body = client.post("/api/playlists/preview", json={"kind": "sql", "example": "Loved-ish"}).json()
    assert [r["track"] for r in body["rows"]] == [t for _, t in PLAYS]


def test_hosted_runs_a_pre_defined_query_but_not_an_unknown_name(client, monkeypatch):
    monkeypatch.setattr(sq, "EXAMPLES", LOVED)
    monkeypatch.setattr(config, "HOSTED", True)
    monkeypatch.setattr(api, "_heavy", lambda *a, **k: None)  # the per-person count lives in Neon
    assert client.post("/api/playlists/preview", json={"kind": "sql", "example": "Loved-ish"}).status_code == 200
    assert client.post("/api/playlists/preview", json={"kind": "sql", "example": "Nope"}).status_code == 403


def test_send_stays_refused_when_hosted(client, monkeypatch):
    monkeypatch.setattr(sq, "EXAMPLES", LOVED)
    monkeypatch.setattr(config, "HOSTED", True)
    response = client.post("/api/playlists/send", json={"name": "x", "songs": [{"track_key": "a\\tb", "artist": "a", "name": "b"}]})
    assert response.status_code == 403 and response.json()["message"] == "This DJ doesn't take requests."


# ---- `songs` for the in-app playlist, one per preview row (openspec design-recipes, task 1.1) ----
from rain_in_my_head import playlist as pl  # noqa: E402

def songs_match_rows(body: dict) -> list[dict]:
    assert body["warning"] is None, body["warning"]
    assert [(s["artist"], s["name"]) for s in body["songs"]] == [(r["artist"], r["track"]) for r in body["rows"]]
    return body["songs"]


def test_sql_songs_look_up_all_time_plays(client):
    body = client.post("/api/playlists/preview", json={
        "kind": "sql", "sql": "SELECT 'Geese' AS artist, 'Cobra' AS track UNION ALL SELECT 'Hozier', 'Too Sweet' "
                              "UNION ALL SELECT 'Nobody', 'Never Played'"}).json()
    songs = songs_match_rows(body)
    assert [(s["track_key"], s["plays"]) for s in songs] == [
        ("geese\tcobra", 1), ("hozier\ttoo sweet", 2), ("nobody\tnever played", 0)]


@pytest.mark.parametrize(("request_body", "plays"), [
    ({"kind": "discoveries", "year": 2026, "min_plays": 1, "size": 50}, "year_plays"),
    ({"kind": "binges", "min_plays": 2, "window_days": 1, "size": 50}, "plays"),
])
def test_recipe_songs_carry_the_recipes_play_count(client, request_body, plays):
    body = client.post("/api/playlists/preview", json=request_body).json()
    songs = songs_match_rows(body)
    assert songs and all(s["track_key"] for s in songs)
    assert [s["plays"] for s in songs] == [r[plays] for r in body["rows"]]


def test_slot_songs_report_plays_in_the_slot():
    # The fixture's plays share one hour, so no song stands out in a slot: build the preview directly.
    import pandas as pd

    from rain_in_my_head import api

    ranked = pd.DataFrame({"track_key": ["a\tx", "b\ty"], "artist": ["A", "B"], "track": ["X", "Y"],
                           "slot_plays": [5, 3], "total_plays": [9, 4]})
    p = pl.Preview(ranked, 1, "", "", {}, plays_key="slot_plays")
    assert api._preview_songs(p) == [{"track_key": "a\tx", "name": "X", "artist": "A", "plays": 5}]


# ---- Sending the in-app playlist (openspec design-generate-playlist, task 1.1) ----

def test_send_matches_the_songs_in_playlist_order_without_repeats(client, monkeypatch):
    from rain_in_my_head import spotify

    seen = {}

    def fake_create(conn, client_, ranked, size, name, description, reorder=None, public=False, progress=None):
        seen.update(keys=list(ranked["track_key"]), tracks=list(ranked["track"]), size=size, name=name, public=public)
        hits = ranked.head(2).assign(spotify_uri="uri")
        return "https://open.spotify.com/playlist/x", hits, ranked.tail(1)

    monkeypatch.setattr(config, "spotify_client_id", lambda: "id")
    monkeypatch.setattr(spotify, "SpotifyClient", lambda *a, **k: object())
    monkeypatch.setattr(pl, "create_on_spotify", fake_create)
    songs = [{"track_key": k, "artist": "A", "name": t} for k, t in [("a\tx", "X"), ("a\ty", "Y"), ("a\tx", "X"), ("a\tz", "Z")]]
    body = client.post("/api/playlists/send", json={"name": "Mix", "public": True, "songs": songs}).text
    assert seen == {"keys": ["a\tx", "a\ty", "a\tz"], "tracks": ["X", "Y", "Z"], "size": 3, "name": "Mix", "public": True}
    assert '"count": 2' in body and '"track": "Z"' in body


def test_send_needs_songs(client):
    assert client.post("/api/playlists/send", json={"name": "Mix", "songs": []}).status_code == 422


# ---- Dig Deep: songs, time limit and error kinds (openspec design-dig-deep, task 1.1) ----

def run(client, sql):
    return client.post("/api/sql", json={"sql": sql}).json()


def test_dig_deep_songs_follow_rows_and_accept_name_columns(client):
    body = run(client, "SELECT artist_name, track_name, COUNT(*) AS n FROM scrobbles GROUP BY track_key ORDER BY n DESC, artist_name")
    assert body["seconds"] >= 0
    assert [(s["artist"], s["name"], s["plays"]) for s in body["songs"]] == [("Hozier", "Too Sweet", 2), ("Geese", "Cobra", 1), ("bbno$", "Edamame", 1)]


def test_dig_deep_rows_without_tracks_have_no_songs(client):
    assert run(client, "SELECT COUNT(*) AS plays FROM scrobbles")["songs"] is None
    body = run(client, "SELECT NULL AS artist, 'x' AS track")
    assert body["songs"] == [None]


@pytest.mark.parametrize(("sql", "expected"), [
    ("SELECT artist_name\nCOUNT(*) AS plays FROM scrobbles", {"kind": "syntax", "line": 2}),
    ("SELECT nope FROM scrobbles", {"kind": "unknown_column", "column": "nope"}),
    ("SELECT artist_name", {"kind": "missing_from"}),
    ("SELEC 1", {"kind": "syntax", "line": 1}),
])
def test_dig_deep_errors_have_kinds(client, sql, expected):
    body = run(client, sql)
    assert "error" in body and {k: body.get(k) for k in expected} == expected


def test_a_slow_query_is_stopped(db):
    with pytest.raises(sq.QueryTimeout):
        sq.run_readonly(db, "WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n) SELECT COUNT(*) FROM n", limit=0.2)
