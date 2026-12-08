// Adding Browse rows to the in-app playlist (openspec in-app-playlist; Figma 7v2 1.05–1.12, 1.11, 2.11):
// the row selection, the "Add N to playlist" bar, the over-200 dialog and the toast.
import { useState, type ReactNode } from "react";
import { fetchTopSongs, type Preset } from "../api";
import { addSongs, LIMIT, newSongs, usePlaylist, type PlaylistSong, type Trim } from "../playlist";
import { Dialog } from "./Dialog";
import { useToast } from "./Toast";
import { Button } from "./ui";
import styles from "./AddBar.module.css";

/** Which rows are ticked: all of them to start, and again whenever the rows change. */
export function useSelection(count: number, resetKey: unknown = count) {
  const [state, setState] = useState<{ key: unknown; off: Set<number> }>({ key: resetKey, off: new Set() });
  const off = state.key === resetKey ? state.off : new Set<number>();
  const set = (next: Set<number>) => setState({ key: resetKey, off: next });
  return {
    count,
    size: count - off.size,
    isOn: (i: number) => !off.has(i),
    toggle: (i: number) => {
      const next = new Set(off);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      set(next);
    },
    all: () => set(new Set()),
    none: () => set(new Set(Array.from({ length: count }, (_, i) => i))),
    picked: <T,>(rows: T[]) => rows.filter((_, i) => !off.has(i)),
  };
}
export type Selection = ReturnType<typeof useSelection>;

/** "3 of 4 selected · Select all · Select none" over a table. */
export function SelectionLine({ selection }: { selection: Selection }) {
  return (
    <div className={styles.selectionLine}>
      <span>
        {selection.size} of {selection.count} selected
      </span>
      <button type="button" className={styles.link} onClick={selection.all}>
        Select all
      </button>
      <span aria-hidden>·</span>
      <button type="button" className={styles.link} onClick={selection.none}>
        Select none
      </button>
    </div>
  );
}

/** Adds songs with the over-limit dialog when needed, then shows the toast. */
export function useAddToPlaylist() {
  const toast = useToast();
  const playlist = usePlaylist();
  const [pending, setPending] = useState<PlaylistSong[] | null>(null);
  const [trim, setTrim] = useState<Trim>("plays");

  const finish = (songs: PlaylistSong[], how: Trim) => {
    const r = addSongs(songs, how);
    toast({
      message: (
        <>
          <strong>
            Added {r.added} {r.added === 1 ? "song" : "songs"} to your in-app playlist
          </strong>
          <br />
          {r.skipped > 0 && (
            <>
              {r.skipped} duplicate {r.skipped === 1 ? "song was" : "songs were"} skipped, so your playlist has no repeats.
              <br />
            </>
          )}
          Now {r.total} songs.
        </>
      ),
      action: { label: "Generate Playlist →", to: "/generate" },
    });
  };

  const add = (songs: PlaylistSong[]) => {
    const fresh = newSongs(songs);
    if (playlist.length + fresh.length > LIMIT) {
      setTrim("plays");
      setPending(songs);
    } else finish(songs, "plays");
  };

  const dialog = pending && (
    <Dialog title={`Too many songs, limit is ${LIMIT}`} overline="Playlist" onClose={() => setPending(null)}>
      <p className={styles.dialogText}>
        Your playlist has {playlist.length}. Adding {newSongs(pending).length} would make {playlist.length + newSongs(pending).length}. Choose which
        songs to keep:
      </p>
      <fieldset className={styles.choices}>
        <legend className={styles.srOnly}>Which songs to keep</legend>
        {(
          [
            ["plays", `Keep top ${LIMIT} by total play count`],
            ["random", `Keep a random ${LIMIT}`],
          ] as const
        ).map(([value, label]) => (
          <label key={value} className={trim === value ? styles.choiceOn : styles.choice}>
            <input type="radio" name="trim" value={value} checked={trim === value} onChange={() => setTrim(value)} />
            {label}
          </label>
        ))}
      </fieldset>
      <div className={styles.dialogActions}>
        <Button onClick={() => setPending(null)}>Cancel</Button>
        <Button
          variant="primary"
          onClick={() => {
            finish(pending, trim);
            setPending(null);
          }}
        >
          Add and trim to {LIMIT}
        </Button>
      </div>
    </Dialog>
  );

  return { add, dialog };
}

/** The bar under a table: "Add 25 songs to your in-app playlist: <scope>" and the add button. */
export function AddBar({
  title,
  count,
  onAdd,
  artistRows,
  children,
}: {
  title: ReactNode;
  count: number;
  onAdd: () => void;
  /** The count is artists, not songs. */
  artistRows?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className={styles.bar}>
      <div>
        <div className={styles.barTitle}>{title}</div>
        <div className={styles.barNote}>In-app only · not sent to Spotify yet</div>
      </div>
      {children}
      <Button variant="primary" disabled={count === 0} onClick={onAdd}>
        Add {count}
        {artistRows ? (count === 1 ? " artist" : " artists") : ""} to playlist
      </Button>
    </div>
  );
}

/** Rows to playlist songs, keeping only what the playlist needs. */
export const toSongs = (
  rows: { track_key: string; name: string; artist?: string; artist_key?: string; thumb?: string | null; plays: number }[],
  artist: string | undefined,
  source: string,
): PlaylistSong[] =>
  rows.map((r) => ({
    track_key: r.track_key,
    name: r.name,
    artist: r.artist ?? artist ?? "",
    artist_key: r.artist_key,
    thumb: r.thumb ?? null,
    plays: r.plays,
    source,
  }));


/**
 * The add bar for a table of artists: each ticked artist adds their top `perArtist` songs in the range
 * (openspec in-app-playlist), fetched when the button is pressed.
 */
export function ArtistAddBar({
  artists,
  selection,
  range,
  scope,
  perArtist = 5,
}: {
  artists: { artist_key: string }[];
  selection: Selection;
  range: { preset?: Preset; start?: string; end?: string };
  scope: string;
  perArtist?: number;
}) {
  const { add, dialog } = useAddToPlaylist();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const picked = selection.picked(artists);
  return (
    <>
      <AddBar
        artistRows
        title={`Add up to ${perArtist} songs per artist to your in-app playlist: ${scope}`}
        count={busy ? 0 : picked.length}
        onAdd={async () => {
          setBusy(true);
          setError(null);
          try {
            const { songs } = await fetchTopSongs({ artist_keys: picked.map((a) => a.artist_key), per_artist: perArtist, ...range });
            add(toSongs(songs, undefined, scope));
          } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
          } finally {
            setBusy(false);
          }
        }}
      >
        {error && <span className={styles.error}>{error}</span>}
      </AddBar>
      {dialog}
    </>
  );
}
