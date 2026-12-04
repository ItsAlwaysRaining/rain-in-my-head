"""One song's page, and the top songs of chosen artists (openspec song-page, in-app-playlist).

Both work on the plays DataFrame from `overview.load_plays`, so their counts match the Overview and the other
Browse pages (constitution VI)."""
from __future__ import annotations

from dataclasses import dataclass
from datetime import date

import pandas as pd

from rain_in_my_head import overview as ov


@dataclass
class SongPage:
    track_key: str
    name: str
    artist: str
    artist_key: str
    album: str | None
    plays: int
    plays_delta: int | None
    all_time_plays: int
    first_played: str
    genre: str | None
    rank: int | None
    minutes: float
    minutes_per_play: float
    monthly: list[tuple[str, int]]
    slots: list[dict]


def song_page(data: pd.DataFrame, track_key: str, start: date, end: date) -> SongPage | None:
    """The Song page for `track_key` over `start`..`end`, or None if the song was never played."""
    song_all = data[data["track_key"] == track_key]
    if song_all.empty:
        return None
    first = song_all.iloc[0]
    cur_all = ov.in_range(data, start, end)
    cur = cur_all[cur_all["track_key"] == track_key]
    prev = ov.previous(data, start, end)
    prev_plays = int((prev["track_key"] == track_key).sum())

    # Rank among songs whose artist shares this song's top genre, in the range.
    genre = first["primary_genre"] if pd.notna(first["primary_genre"]) else None
    rank = None
    if genre is not None and len(cur):
        counts = cur_all[cur_all["primary_genre"] == genre]["track_key"].value_counts()
        rank = int((counts > counts.get(track_key, 0)).sum()) + 1

    # One point per month of the range, zero where there were no plays.
    months = pd.period_range(pd.Timestamp(start), pd.Timestamp(end), freq="M")
    per_month = cur["played_local"].dt.to_period("M").value_counts()
    monthly = [(str(m), int(per_month.get(m, 0))) for m in months]

    slots = []
    if len(cur):
        grouped = cur.groupby(["weekday_name", "hour"], observed=True).size().sort_values(ascending=False, kind="stable")
        for (day, hour), n in grouped.head(3).items():
            slots.append({"day": str(day), "hour": int(hour), "plays": int(n), "share": n / len(cur)})

    minutes = float(cur["est_minutes"].sum())
    return SongPage(
        track_key=track_key,
        name=str(first["track_name"]),
        artist=str(first["artist_name"]),
        artist_key=str(first["artist_key"]),
        album=None if pd.isna(first["album_name"]) or not first["album_name"] else str(first["album_name"]),
        plays=len(cur),
        plays_delta=len(cur) - prev_plays if len(prev) else None,
        all_time_plays=len(song_all),
        first_played=song_all["played_local"].min().date().isoformat(),
        genre=genre,
        rank=rank if len(cur) else None,
        minutes=minutes,
        minutes_per_play=float(song_all["est_minutes"].iloc[0]),
        monthly=monthly,
        slots=slots,
    )


def top_songs_for_artists(df: pd.DataFrame, artist_keys: list[str], per_artist: int = 5) -> pd.DataFrame:
    """Each artist's `per_artist` most played songs in `df`, artists in the order given.

    Columns: `track_key`, `name`, `artist`, `artist_key`, `plays`."""
    order = {k: i for i, k in enumerate(artist_keys)}
    picked = df[df["artist_key"].isin(order)]
    songs = (
        picked.groupby("track_key")
        .agg(name=("track_name", "first"), artist=("artist_name", "first"), artist_key=("artist_key", "first"),
             plays=("track_name", "size"))
        .reset_index()
        .assign(order=lambda d: d["artist_key"].map(order))
        .sort_values(["order", "plays", "name"], ascending=[True, False, True], kind="stable")
    )
    return songs.groupby("artist_key", sort=False).head(per_artist).drop(columns="order").reset_index(drop=True)
