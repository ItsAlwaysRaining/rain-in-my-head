// Settings › Connect your Spotify (Figma 7v2 4.06, openspec guest-spotify): a trusted visitor connects their own
// Spotify developer app. The login stays in this browser; the site's server never sees it.
import { useEffect, useState, useSyncExternalStore } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../auth";
import { Button, Card, ErrorState, Loading, Notice, PageHeader } from "../components/ui";
import { disconnect, finishLogin, isConnected, onConnectionChange, redirectUri, startLogin } from "../spotify";
import styles from "./SpotifySettings.module.css";

export default function SpotifySettings() {
  const auth = useAuth();
  const { search } = useLocation();
  const navigate = useNavigate();
  const connected = useSyncExternalStore(onConnectionChange, isConnected);
  const [clientId, setClientId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [finishing, setFinishing] = useState(() => new URLSearchParams(search).has("code") || new URLSearchParams(search).has("error"));

  // Back from Spotify's consent page: swap the code for tokens, then clear the address.
  useEffect(() => {
    if (!finishing) return;
    finishLogin(search)
      .catch((e: Error) => setError(e.message))
      .finally(() => {
        setFinishing(false);
        navigate("/settings/spotify", { replace: true });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (auth.status === "loading" || finishing) return <Loading />;
  if (auth.status === "error") return <ErrorState error={auth.error} />;
  if (!auth.trusted)
    return (
      <>
        <PageHeader title="Connect your Spotify" />
        <Notice>
          {auth.local
            ? "On your Mac, Spotify is connected from the terminal: run uv run rain-in-my-head spotify-login."
            : "Sending to Spotify is for trusted guests. Have an invite code? Log in to unlock it."}
        </Notice>
      </>
    );

  return (
    <>
      <PageHeader title="Connect your Spotify">Use your own Spotify developer app (free; it needs Premium). Takes about 5 minutes.</PageHeader>
      {error && <Notice tone="error">{error}</Notice>}
      <Card title="Spotify developer app" range={connected ? "Connected" : "About 5 minutes"} className={styles.card}>
        {connected ? (
          <div className={styles.stack}>
            <p>Spotify is connected in this browser. Send your playlist from <Link to="/generate">Generate Playlist</Link>.</p>
            <Button onClick={disconnect}>Disconnect</Button>
          </div>
        ) : (
          <form
            className={styles.stack}
            onSubmit={(e) => {
              e.preventDefault();
              if (clientId.trim()) void startLogin(clientId.trim());
            }}
          >
            <ol className={styles.steps}>
              <li>
                Create an app at{" "}
                <a href="https://developer.spotify.com/dashboard" target="_blank" rel="noreferrer">
                  developer.spotify.com
                </a>
                .
              </li>
              <li>Paste this redirect URI into the app's settings.</li>
              <li>Paste your Client ID below, then log in.</li>
            </ol>
            <label className={styles.field}>
              <span className={styles.label}>Redirect URI</span>
              <span className={styles.row}>
                <input className={styles.input} readOnly value={redirectUri()} onFocus={(e) => e.target.select()} />
                <Button onClick={() => navigator.clipboard.writeText(redirectUri()).then(() => setCopied(true))}>{copied ? "Copied" : "Copy"}</Button>
              </span>
              <span className="caption">Copy this into your Spotify app.</span>
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Client ID</span>
              <input className={styles.input} value={clientId} placeholder="Paste your Client ID" autoComplete="off" spellCheck={false} onChange={(e) => setClientId(e.target.value)} />
              <span className="caption">From your app's dashboard.</span>
            </label>
            <Button variant="primary" type="submit" disabled={!clientId.trim()} className={styles.submit}>
              Log in to Spotify
            </Button>
          </form>
        )}
        <p className="caption">Your Spotify login stays in this browser. Disconnect any time.</p>
      </Card>
    </>
  );
}
