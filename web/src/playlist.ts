// The in-app playlist (openspec in-app-playlist, Figma 7v2 1.11, 2.11, 4.x): up to 200 songs gathered while
// browsing, kept in this browser's localStorage and shared across tabs. Nothing goes to Spotify from here;
// Generate Playlist sends it. Nothing about visitors is stored on the server (constitution VII).
import { useSyncExternalStore } from "react";

export const LIMIT = 200;
const KEY = "rimh.playlist.v1";

export interface PlaylistSong {
  track_key: string;
  name: string;
  artist: string;
  artist_key?: string;
  thumb?: string | null;
  /** Plays in the range it was added from: "Keep top 200 by total play count" sorts on this. */
  plays: number;
  /** Where it came from, e.g. "Phoebe Bridgers, last 12 months". */
  source?: string;
  /** The part of the site it was added from; Browse when missing. Generate Playlist groups by area and source. */
  area?: "Browse" | "Recipes" | "Dig Deep";
}

const listeners = new Set<() => void>();
let cache: PlaylistSong[] | null = null;

function read(): PlaylistSong[] {
  if (cache) return cache;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(parsed) ? parsed : [];
  } catch {
    cache = [];
  }
  return cache!;
}

function write(songs: PlaylistSong[]) {
  cache = songs;
  localStorage.setItem(KEY, JSON.stringify(songs));
  listeners.forEach((l) => l());
}

// Another tab changed the playlist.
if (typeof window !== "undefined")
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    cache = null;
    listeners.forEach((l) => l());
  });

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const usePlaylist = () => useSyncExternalStore(subscribe, read, () => [] as PlaylistSong[]);

/** How many songs are in the playlist (the top bar's badge). */
export const usePlaylistCount = () => usePlaylist().length;

/** The songs not already in the playlist, de-duplicated among themselves too. */
export function newSongs(songs: PlaylistSong[]): PlaylistSong[] {
  const seen = new Set(read().map((s) => s.track_key));
  return songs.filter((s) => !seen.has(s.track_key) && (seen.add(s.track_key), true));
}

export type Trim = "plays" | "random";

/**
 * Add songs, skipping ones already there. Over the limit, `trim` picks which LIMIT songs stay: the most played,
 * or a random set (order kept either way). Returns what happened, for the toast.
 */
export function addSongs(songs: PlaylistSong[], trim: Trim = "plays") {
  const fresh = newSongs(songs);
  let next = [...read(), ...fresh];
  if (next.length > LIMIT) {
    const keep =
      trim === "plays"
        ? new Set(
            next
              .map((s, i) => ({ i, plays: s.plays }))
              .sort((a, b) => b.plays - a.plays || a.i - b.i)
              .slice(0, LIMIT)
              .map((x) => x.i),
          )
        : new Set(shuffle(next.map((_, i) => i)).slice(0, LIMIT));
    next = next.filter((_, i) => keep.has(i));
  }
  write(next);
  return { added: fresh.length, skipped: songs.length - fresh.length, total: next.length };
}

export function removeSongs(trackKeys: string[]) {
  const gone = new Set(trackKeys);
  write(read().filter((s) => !gone.has(s.track_key)));
}

export const clearPlaylist = () => write([]);

function shuffle<T>(xs: T[]): T[] {
  const out = [...xs];
  const r = new Uint32Array(out.length);
  crypto.getRandomValues(r);
  for (let i = out.length - 1; i > 0; i--) {
    const j = r[i] % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ---- Name and visibility for sending (Generate Playlist) ----------------------------------------------------
const SETTINGS_KEY = "rimh.playlist.settings.v1";
export interface PlaylistSettings {
  name: string;
  public: boolean;
}
export const DEFAULT_NAME = "Rain in My Head mix";

export function readSettings(): PlaylistSettings {
  try {
    const v = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}");
    return { name: typeof v.name === "string" ? v.name : DEFAULT_NAME, public: v.public === true };
  } catch {
    return { name: DEFAULT_NAME, public: false };
  }
}

export const saveSettings = (s: PlaylistSettings) => localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
