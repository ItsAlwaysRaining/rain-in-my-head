// Settings (Figma 7v2 6.01–6.02, openspec design-account-pages): one page with a chip per tab the visitor can open.
// Spotify API for trusted visitors and the owner; Visitors for the owner only (its API refuses anyone else).
import { Link, Navigate, useParams } from "react-router";
import { RequireAccess, useAuth } from "../auth";
import { Loading, PageHeader } from "../components/ui";
import ui from "../components/ui.module.css";
import styles from "./Settings.module.css";
import LastfmSettings from "./LastfmSettings";
import Listeners from "./Listeners";
import LoadData from "./LoadData";
import SpotifySettings from "./SpotifySettings";
import Visitors from "./Visitors";

const TABS = { spotify: "Spotify API", lastfm: "Last.fm API", data: "Load your data", listeners: "Listeners", visitors: "Visitors" } as const;
type Tab = keyof typeof TABS;
const LEDES: Record<Tab, string> = {
  spotify: "Connect the Spotify account your playlists go to.",
  lastfm: "The Last.fm account your listening comes from.",
  data: "Bring in new plays from Last.fm and rebuild the database.",
  listeners: "Load another Last.fm user's history. Only the owner sees this page.",
  visitors: "Who used an invite code, and when.",
};

export default function Settings() {
  const auth = useAuth();
  const { tab } = useParams();
  if (auth.status === "loading") return <Loading />;
  const open: Tab[] = [
    ...(auth.trusted || auth.local ? (["spotify"] as const) : []),
    ...(auth.local ? (["lastfm", "data", "listeners"] as const) : []),
    ...(auth.can("visitors") ? (["visitors"] as const) : []),
  ];
  if (!open.length) return <Navigate to={auth.loggedIn ? "/browse" : "/login?next=/settings"} replace />;
  const current = open.includes(tab as Tab) ? (tab as Tab) : null;
  if (!current) return <Navigate to={`/settings/${open[0]}`} replace />;
  return (
    <>
      <PageHeader title="Settings">
        {LEDES[current]}
      </PageHeader>
      <nav className={`${ui.chips} ${styles.tabs}`} aria-label="Settings">
        {open.map((t) => (
          <Link key={t} to={`/settings/${t}`} replace className={t === current ? ui.chipOn : ui.chip} aria-current={t === current ? "page" : undefined}>
            {TABS[t]}
          </Link>
        ))}
      </nav>
      <p className={styles.note}>Last.fm API, Load your data, Listeners and Visitors are owner only. Settings shows in the menu only after logging in as trusted, or on your Mac.</p>
      {current === "spotify" ? <SpotifySettings />
        : current === "lastfm" ? <LastfmSettings />
        : current === "data" ? <LoadData />
        : current === "listeners" ? <Listeners />
        : <RequireAccess page="visitors"><Visitors /></RequireAccess>}
    </>
  );
}
