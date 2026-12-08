// Generate Playlist (Figma 7v2 4.01–4.10, openspec design-generate-playlist): the in-app playlist gathered from
// Browse and Recipes, grouped by where each song came from, with Remove, Clear all, the CSV and Send to Spotify.
// Sending works on the owner's Mac; the hosted site shows the locked dialog (per-guest Spotify is chunk 6b).
import { useQuery } from "@tanstack/react-query";
import { useState, useSyncExternalStore } from "react";
import { Link } from "react-router";
import { ApiError, fetchSpotifyStatus, sendPlaylist, type CreateEvent } from "../api";
import { useAuth } from "../auth";
import { Dialog } from "../components/Dialog";
import { Button, Card, Notice, PageHeader } from "../components/ui";
import { isConnected, onConnectionChange, sendFromBrowser } from "../spotify";
import { clearPlaylist, LIMIT, readSettings, removeSongs, saveSettings, usePlaylist, type PlaylistSong } from "../playlist";
import ui from "../components/ui.module.css";
import styles from "./Generate.module.css";

const SHOWN = 3;

interface Group {
  key: string;
  label: string;
  songs: PlaylistSong[];
}

/** Songs grouped by area and source, in the order each group was first added. */
function groups(songs: PlaylistSong[]): Group[] {
  const out = new Map<string, Group>();
  for (const s of songs) {
    const area = s.area ?? "Browse";
    const key = `${area}\t${s.source ?? ""}`;
    if (!out.has(key)) out.set(key, { key, label: s.source ? `${area} › ${s.source}` : area, songs: [] });
    out.get(key)!.songs.push(s);
  }
  return [...out.values()];
}

function csv(songs: PlaylistSong[]): string {
  const cell = (v: string | number) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  return ["artist,track,plays,source", ...songs.map((s) => [s.artist, s.name, s.plays, s.source ?? ""].map(cell).join(","))].join("\n") + "\n";
}

function download(songs: PlaylistSong[], name: string) {
  const url = URL.createObjectURL(new Blob([csv(songs)], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name.trim() || "playlist"}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Generate() {
  const songs = usePlaylist();
  if (songs.length === 0) return <Empty />;
  return <Review songs={songs} />;
}

/** 4.01 */
function Empty() {
  return (
    <>
      <PageHeader title="Generate Playlist" />
      <Card title="Your playlist" range={`0 of ${LIMIT}`}>
        <div className={styles.empty}>
          <h2>Your playlist is empty</h2>
          <p>Add songs from Browse, Recipes, or Dig Deep. They collect here.</p>
          <div className={styles.actions}>
            <Link className={ui.primary} to="/browse">Start in Browse</Link>
            <Link className={ui.secondary} to="/recipes">Try a recipe</Link>
          </div>
        </div>
      </Card>
    </>
  );
}

type SendState =
  | { status: "idle" }
  | { status: "locked" }
  | { status: "connect" }
  | { status: "sending"; fraction: number; message: string }
  | { status: "sent"; event: Extract<CreateEvent, { event: "done" }>; showMisses: boolean }
  | { status: "failed"; message: string };

/** 4.02–4.10 */
function Review({ songs }: { songs: PlaylistSong[] }) {
  const auth = useAuth();
  const hosted = !auth.local;
  const browserSpotify = useSyncExternalStore(onConnectionChange, isConnected);
  const spotify = useQuery({ queryKey: ["spotify-status"], queryFn: fetchSpotifyStatus, enabled: !hosted });
  const [settings, setSettings] = useState(readSettings);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [confirmClear, setConfirmClear] = useState(false);
  const [send, setSend] = useState<SendState>({ status: "idle" });
  const update = (s: typeof settings) => {
    setSettings(s);
    saveSettings(s);
  };
  const connected = !hosted && spotify.data?.connected === true;

  const start = () => {
    if (hosted && !auth.trusted) return setSend({ status: "locked" });
    if (hosted && !browserSpotify) return setSend({ status: "connect" });
    setSend({ status: "sending", fraction: 0, message: "Matching tracks on Spotify…" });
    const picked = songs.map(({ track_key, artist, name }) => ({ track_key, artist, name }));
    if (hosted) {
      // A trusted visitor's own Spotify, straight from this browser (openspec guest-spotify).
      sendFromBrowser(picked, settings.name.trim(), settings.public, (fraction, message) => setSend({ status: "sending", fraction, message }))
        .then((done) => setSend({ status: "sent", event: { event: "done", ...done }, showMisses: false }))
        .catch((e: Error) => setSend({ status: "failed", message: e.message }));
      return;
    }
    sendPlaylist({ name: settings.name.trim(), public: settings.public, songs: songs.map(({ track_key, artist, name }) => ({ track_key, artist, name })) }, (e) => {
      if (e.event === "progress") setSend({ status: "sending", fraction: e.fraction, message: e.message });
      else if (e.event === "done") setSend({ status: "sent", event: e, showMisses: false });
      else setSend({ status: "failed", message: e.message });
    }).catch((e: Error) => setSend(e instanceof ApiError && e.kind === "refused" ? { status: "locked" } : { status: "failed", message: e.message }));
  };

  return (
    <>
      <PageHeader title={`Your playlist · ${songs.length} of ${LIMIT}`}>Grouped by where each song came from.</PageHeader>
      <Notice>Each song is in your playlist once. Adding a song that's already here skips it, so there are no repeats.</Notice>

      <div className={styles.settings}>
        <label className={styles.nameField}>
          <span className={styles.label}>Playlist name</span>
          <input className={styles.input} value={settings.name} maxLength={100} onChange={(e) => update({ ...settings, name: e.target.value })} />
          <span className="caption">Shown on Spotify.</span>
        </label>
        <div className={styles.visibility} role="radiogroup" aria-label="Visibility on Spotify">
          {([false, true] as const).map((pub) => (
            <button key={String(pub)} type="button" role="radio" aria-checked={settings.public === pub} className={settings.public === pub ? ui.chipOn : ui.chip} onClick={() => update({ ...settings, public: pub })}>
              {pub ? "Public" : "Private"}
            </button>
          ))}
        </div>
        <Button onClick={() => setConfirmClear(true)}>Clear all</Button>
      </div>

      <div className={styles.groups}>
        {groups(songs).map((g) => {
          const all = open.has(g.key);
          return (
            <Card key={g.key} title={g.label} range={`${g.songs.length} ${g.songs.length === 1 ? "song" : "songs"}`}>
              <button type="button" className={styles.link} onClick={() => removeSongs(g.songs.map((s) => s.track_key))}>
                Remove all from this source
              </button>
              <ul className={styles.songs}>
                {(all ? g.songs : g.songs.slice(0, SHOWN)).map((s) => (
                  <li key={s.track_key} className={styles.song}>
                    <span className={styles.thumb}>{s.thumb && <img src={s.thumb} alt="" />}</span>
                    <span className={styles.track}>{s.name}</span>
                    <span className={styles.artist}>{s.artist}</span>
                    <span className={styles.plays}>{s.plays.toLocaleString()}</span>
                    <button type="button" className={styles.remove} aria-label={`Remove ${s.name}`} onClick={() => removeSongs([s.track_key])}>
                      × Remove
                    </button>
                  </li>
                ))}
              </ul>
              {g.songs.length > SHOWN && (
                <button type="button" className={styles.link} onClick={() => setOpen((o) => { const n = new Set(o); if (all) n.delete(g.key); else n.add(g.key); return n; })}>
                  {all ? "Show fewer ↑" : `Show all ${g.songs.length} songs ↓`}
                </button>
              )}
            </Card>
          );
        })}
      </div>

      <div className={styles.sendBar}>
        <div className={styles.sendNote}>
          {send.status === "sending" ? (
            <div className={styles.progress} role="progressbar" aria-valuenow={Math.round(send.fraction * 100)} aria-valuemin={0} aria-valuemax={100}>
              <span>{send.message}</span>
              <div className={styles.bar}><span style={{ width: `${send.fraction * 100}%` }} /></div>
            </div>
          ) : hosted && auth.trusted ? (
            browserSpotify ? `Ready. This creates a ${settings.public ? "public" : "private"} playlist on your Spotify.` : "Connect your Spotify in Settings to send this playlist."
          ) : hosted ? (
            "Anyone can download the song list. Sending to Spotify needs a trusted account."
          ) : !spotify.data ? null : connected ? (
            `Ready. This creates a ${settings.public ? "public" : "private"} playlist on your Spotify.`
          ) : (
            <>
              Connect Spotify once from the terminal: add <code>SPOTIFY_CLIENT_ID</code> to <code>.env</code>, then run <code>uv run rain-in-my-head spotify-login</code>.
            </>
          )}
        </div>
        <Button onClick={() => download(songs, settings.name)}>Download song list (CSV)</Button>
        <Button variant="primary" onClick={start} disabled={send.status === "sending" || !settings.name.trim() || (!hosted && !connected)}>
          {send.status === "sending" ? "Sending…" : "Send to Spotify"}
        </Button>
      </div>

      {confirmClear && (
        <Dialog title="Clear your playlist?" overline="Playlist" onClose={() => setConfirmClear(false)}>
          <p className={styles.dialogText}>This removes all {songs.length} songs. It can't be undone.</p>
          <div className={styles.dialogActions}>
            <Button onClick={() => setConfirmClear(false)}>Cancel</Button>
            <Button variant="primary" onClick={() => { clearPlaylist(); setConfirmClear(false); }}>Clear all</Button>
          </div>
        </Dialog>
      )}

      {send.status === "locked" && (
        <Dialog title="Sending to Spotify needs an invite code" overline="Guest" onClose={() => setSend({ status: "idle" })}>
          <p className={styles.dialogText}>Anyone can build a playlist here. Sending to Spotify is for trusted guests with their own Spotify app. Have an invite code? Log in to unlock it.</p>
          <p className="caption">Guests can still see this playlist and download the song list.</p>
          <div className={styles.dialogActions}>
            <Button onClick={() => setSend({ status: "idle" })}>Close</Button>
            <Button onClick={() => download(songs, settings.name)}>Download song list (CSV)</Button>
            <Link className={ui.primary} to="/login">Log in with invite code</Link>
          </div>
        </Dialog>
      )}

      {send.status === "connect" && (
        <Dialog title="Connect your Spotify" overline="Trusted" onClose={() => setSend({ status: "idle" })}>
          <p className={styles.dialogText}>To send this playlist, connect your own Spotify developer app first. It takes about 5 minutes, and your Spotify login stays in this browser.</p>
          <div className={styles.dialogActions}>
            <Button onClick={() => setSend({ status: "idle" })}>Close</Button>
            <Link className={ui.primary} to="/settings/spotify">Connect your Spotify</Link>
          </div>
        </Dialog>
      )}

      {send.status === "sent" && (
        <Dialog title="Playlist created" overline="Sent" onClose={() => setSend({ status: "idle" })}>
          <p className={styles.dialogText}>
            “{send.event.name}” is on Spotify with {send.event.count} tracks.
            {send.event.misses.length > 0 && ` ${send.event.misses.length} ${send.event.misses.length === 1 ? "track had" : "tracks had"} no Spotify match and ${send.event.misses.length === 1 ? "was" : "were"} skipped.`}
          </p>
          {send.showMisses && (
            <ul className={styles.misses}>
              {send.event.misses.map((m) => <li key={`${m.artist}\t${m.track}`}>{m.track} · {m.artist}</li>)}
            </ul>
          )}
          <div className={styles.dialogActions}>
            {send.event.misses.length > 0 && !send.showMisses && <Button onClick={() => setSend({ ...send, showMisses: true })}>Show skipped tracks</Button>}
            <a className={ui.primary} href={send.event.url} target="_blank" rel="noreferrer">Open in Spotify</a>
          </div>
        </Dialog>
      )}

      {send.status === "failed" && (
        <Dialog title="Couldn't create the playlist" overline="Error" onClose={() => setSend({ status: "idle" })}>
          <p className={styles.dialogText}>{send.message} Nothing was created, and your playlist is still here, so you can try again.</p>
          <div className={styles.dialogActions}>
            <Button onClick={() => setSend({ status: "idle" })}>Close</Button>
            <Button variant="primary" onClick={start}>Try again</Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
