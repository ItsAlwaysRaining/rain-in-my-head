// A trusted visitor's own Spotify, from the browser (openspec guest-spotify). Authorization Code with PKCE and
// the visitor's own Client ID: no client secret, and the tokens stay in this browser, never on the site's server.
// Matching mirrors rain_in_my_head.spotify.search_track (same queries, scoring and threshold).

const ACCOUNTS = "https://accounts.spotify.com";
const API = "https://api.spotify.com/v1";
const SCOPES = "playlist-modify-private playlist-modify-public";
const TOKENS_KEY = "rimh.spotify.v1";
const MATCHES_KEY = "rimh.spotify.matches.v1";
const PENDING_KEY = "rimh.spotify.pending";
export const MIN_MATCH = 0.85;

interface Tokens {
  client_id: string;
  access_token: string;
  refresh_token: string;
  expires_at: number;
}

export const redirectUri = () => `${location.origin}/settings/spotify`;

const readTokens = (): Tokens | null => {
  try {
    return JSON.parse(localStorage.getItem(TOKENS_KEY) ?? "null");
  } catch {
    return null;
  }
};
const listeners = new Set<() => void>();
const writeTokens = (t: Tokens | null) => {
  if (t) localStorage.setItem(TOKENS_KEY, JSON.stringify(t));
  else localStorage.removeItem(TOKENS_KEY);
  listeners.forEach((l) => l());
};
export const isConnected = () => readTokens() !== null;
export const onConnectionChange = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
/** Forgets the Spotify login (and the cached matches) in this browser. */
export function disconnect() {
  localStorage.removeItem(MATCHES_KEY);
  writeTokens(null);
}

// ---- PKCE ----------------------------------------------------------------------------------------------------
const base64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** Sends the browser to Spotify's consent page. */
export async function startLogin(clientId: string) {
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(64)));
  const state = base64url(crypto.getRandomValues(new Uint8Array(16)));
  const challenge = base64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
  sessionStorage.setItem(PENDING_KEY, JSON.stringify({ clientId, verifier, state }));
  const params = new URLSearchParams({
    client_id: clientId, response_type: "code", redirect_uri: redirectUri(), scope: SCOPES,
    code_challenge_method: "S256", code_challenge: challenge, state,
  });
  location.assign(`${ACCOUNTS}/authorize?${params}`);
}

async function tokenRequest(body: Record<string, string>): Promise<{ access_token: string; refresh_token?: string; expires_in: number }> {
  const response = await fetch(`${ACCOUNTS}/api/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body),
  });
  if (!response.ok) throw new Error(`Spotify login failed (${response.status}).`);
  return response.json();
}

/** Finishes the login on the redirect page. Returns null when the address isn't a Spotify callback. */
export async function finishLogin(search: string): Promise<"connected" | null> {
  const params = new URLSearchParams(search);
  if (!params.has("code") && !params.has("error")) return null;
  const pending = JSON.parse(sessionStorage.getItem(PENDING_KEY) ?? "null") as { clientId: string; verifier: string; state: string } | null;
  sessionStorage.removeItem(PENDING_KEY);
  if (params.get("error")) throw new Error(params.get("error") === "access_denied" ? "You cancelled the Spotify login." : `Spotify said: ${params.get("error")}`);
  if (!pending || params.get("state") !== pending.state) throw new Error("This login didn't start here. Try Log in to Spotify again.");
  const t = await tokenRequest({
    grant_type: "authorization_code", code: params.get("code")!, redirect_uri: redirectUri(),
    client_id: pending.clientId, code_verifier: pending.verifier,
  });
  writeTokens({ client_id: pending.clientId, access_token: t.access_token, refresh_token: t.refresh_token!, expires_at: Date.now() + t.expires_in * 1000 });
  return "connected";
}

async function accessToken(): Promise<string> {
  const t = readTokens();
  if (!t) throw new Error("Spotify isn't connected.");
  if (Date.now() < t.expires_at - 60_000) return t.access_token;
  const r = await tokenRequest({ grant_type: "refresh_token", refresh_token: t.refresh_token, client_id: t.client_id });
  const next = { ...t, access_token: r.access_token, refresh_token: r.refresh_token ?? t.refresh_token, expires_at: Date.now() + r.expires_in * 1000 };
  writeTokens(next);
  return next.access_token;
}

// ---- Calls, rate-limited ---------------------------------------------------------------------------------------
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let last = 0;

async function call<T>(method: string, path: string, body?: unknown, attempt = 0): Promise<T> {
  const wait = last + 200 - Date.now(); // about 5 requests a second
  if (wait > 0) await sleep(wait);
  last = Date.now();
  const response = await fetch(`${API}${path}`, {
    method,
    headers: { authorization: `Bearer ${await accessToken()}`, ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.status === 429 && attempt < 5) {
    await sleep((Number(response.headers.get("retry-after")) || 2) * 1000);
    return call(method, path, body, attempt + 1);
  }
  if (response.status === 401) {
    disconnect();
    throw new Error("Spotify logged you out. Connect again in Settings.");
  }
  if (!response.ok) throw new Error(`Spotify didn't respond (${response.status}).`);
  return response.json();
}

// ---- Matching (twin of spotify.py) -----------------------------------------------------------------------------
const DASH = /\s+[-–]\s+(\d{4}\s+)?(remaster(ed)?|digital(ly)? remaster(ed)?|mono|stereo|single version|radio edit|album version|original mix)\b.*$/i;
const PAREN = /\s*[([](feat\.?|ft\.?|featuring|(\d{4}\s+)?remaster(ed)?|mono|stereo|single version|radio edit)\b[^)\]]*[)\]]/gi;
export const normalize = (s: string) => s.toLocaleLowerCase().replace(/’/g, "'").split(/\s+/).filter(Boolean).join(" ");
export const normalizeTrack = (s: string) => normalize(s.replace(PAREN, "").replace(DASH, ""));

/** Python's difflib.SequenceMatcher(None, a, b).ratio(), without its junk heuristic (Ratcliff/Obershelp). */
export function similar(a: string, b: string): number {
  const matches = (a: string, b: string): number => {
    let best = 0, ai = 0, bj = 0;
    for (let i = 0; i < a.length; i++)
      for (let j = 0; j < b.length; j++) {
        let k = 0;
        while (i + k < a.length && j + k < b.length && a[i + k] === b[j + k]) k++;
        if (k > best) [best, ai, bj] = [k, i, j];
      }
    return best === 0 ? 0 : best + matches(a.slice(0, ai), b.slice(0, bj)) + matches(a.slice(ai + best), b.slice(bj + best));
  };
  return a.length + b.length === 0 ? 1 : (2 * matches(a, b)) / (a.length + b.length);
}

interface Item {
  uri: string;
  name: string;
  artists: { name: string }[];
}

export function matchScore(artist: string, track: string, item: Item): number {
  const title = similar(normalizeTrack(track), normalizeTrack(item.name));
  const artistN = normalize(artist);
  let artistScore = Math.max(0, ...item.artists.map((a) => similar(artistN, normalize(a.name))));
  if (artistScore < MIN_MATCH && item.artists.some((a) => normalize(a.name).length >= 3 && artistN.includes(normalize(a.name)))) artistScore = MIN_MATCH;
  return Math.min(title, artistScore);
}

async function searchTrack(artist: string, track: string): Promise<string | null> {
  let best: { uri: string; score: number } | null = null;
  for (const q of [`track:"${track}" artist:"${artist}"`, `${artist} ${normalizeTrack(track)}`]) {
    const r = await call<{ tracks?: { items: Item[] } }>("GET", `/search?${new URLSearchParams({ q, type: "track", limit: "10" })}`);
    for (const item of r.tracks?.items ?? []) {
      const score = matchScore(artist, track, item);
      if (!best || score > best.score) best = { uri: item.uri, score };
    }
    if (best && best.score >= MIN_MATCH) return best.uri;
  }
  return null;
}

export interface SendSong {
  track_key: string;
  artist: string;
  name: string;
}

/** Matches the songs in order (cached in this browser) and creates the playlist. Same shape as the server's `done`. */
export async function sendFromBrowser(
  songs: SendSong[], name: string, isPublic: boolean, progress: (fraction: number, message: string) => void,
): Promise<{ url: string; name: string; count: number; misses: { artist: string; track: string }[] }> {
  const cache: Record<string, string | null> = JSON.parse(localStorage.getItem(MATCHES_KEY) ?? "{}");
  const uris: string[] = [];
  const misses: { artist: string; track: string }[] = [];
  for (const [i, s] of songs.entries()) {
    if (!(s.track_key in cache)) {
      cache[s.track_key] = await searchTrack(s.artist, s.name);
      localStorage.setItem(MATCHES_KEY, JSON.stringify(cache));
    }
    const uri = cache[s.track_key];
    if (uri) uris.push(uri);
    else misses.push({ artist: s.artist, track: s.name });
    progress((i + 1) / songs.length, `Matched ${uris.length}/${songs.length} (checked ${i + 1})`);
  }
  const playlist = await call<{ id: string; external_urls: { spotify: string } }>("POST", "/me/playlists", {
    name, description: "Made with Rain in My Head, from Last.fm listening history.", public: isPublic,
  });
  for (let i = 0; i < uris.length; i += 100) await call("POST", `/playlists/${playlist.id}/items`, { uris: uris.slice(i, i + 100) });
  return { url: playlist.external_urls.spotify, name, count: uris.length, misses };
}
