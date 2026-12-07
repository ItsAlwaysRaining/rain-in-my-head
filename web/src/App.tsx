import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Component, Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { BrowserRouter, Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from "react-router";
import { ApiError, type Me } from "./api";
import styles from "./App.module.css";
import { AuthProvider, ME_KEY, RequireAccess, useAuth } from "./auth";
import { Breadcrumbs, Notice, PageHeader } from "./components/ui";
import { ToastProvider } from "./components/Toast";
import { usePlaylistCount } from "./playlist";
import About from "./pages/About";
import Analyst from "./pages/Analyst";
import Artist from "./pages/Artist";
import Contact from "./pages/Contact";
import Genre from "./pages/Genre";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import { Mainstream } from "./pages/Mainstream";
import NewArtists from "./pages/NewArtists";
import Overview from "./pages/Overview";
import Generate from "./pages/Generate";
import SpotifySettings from "./pages/SpotifySettings";
import Slot from "./pages/Slot";
import Song from "./pages/Song";
import Recipes from "./pages/Recipes";
import Storm from "./pages/Storm";
import Visitors from "./pages/Visitors";
import { breadcrumbs, lockReason, OWNER, SECTIONS, SETTINGS, type Section } from "./routes";
import { useTracking } from "./usage";

// A data request the hosted site answers with "log in" (no session, or it was ended) sends the visitor to the login page.
const sessionEnded = (error: unknown) => {
  if (error instanceof ApiError && error.kind === "locked") queryClient.setQueryData<Me>(ME_KEY, { logged_in: false });
};

const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError: sessionEnded }),
  mutationCache: new MutationCache({ onError: sessionEnded }),
  defaultOptions: { queries: { staleTime: 60_000, retry: false, refetchOnWindowFocus: false } },
});

/** The cloud from the logo, as an outline. */
function CloudLogo() {
  return (
    <svg viewBox="0 0 32 22" width="28" height="20" aria-hidden>
      <path d="M8 20h16a6 6 0 0 0 .5-12A8 8 0 0 0 9 9.5 5.3 5.3 0 0 0 8 20Z" fill="none" stroke="var(--rain)" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/** A small padlock beside a locked section. The reason is in text for screen readers, so this is decoration. */
function LockIcon() {
  return (
    <svg viewBox="0 0 12 14" width="10" height="12" aria-hidden className={styles.lock}>
      <rect x="1" y="6" width="10" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3.5 6V4a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** The section links and Log out. The desktop bar and the Mobile menu both use this, so locks stay in one place. */
function NavLinks({ className }: { className: string }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const count = usePlaylistCount();
  const owner = auth.can(OWNER.pages[0]);
  const item = (s: Section, i: number, all: readonly Section[]) => {
    const locked = lockReason(s, auth);
    const badge = s.path === "/generate" && count > 0;
    return (
      <Fragment key={s.path}>
        {/* The divider between the numbered steps and About / Contact. */}
        {s.secondary && !all[i - 1]?.secondary && <span className={styles.divider} aria-hidden />}
        {/* A locked section is still a link: its page shows the login or "not available" screen, never data. */}
        <NavLink
          to={s.path}
          className={({ isActive }) =>
            [isActive ? styles.navActive : styles.navLink, s.secondary && styles.navSecondary, locked && styles.navLocked, className].filter(Boolean).join(" ")
          }
        >
          {locked && <LockIcon />}
          {s.step && <span className={styles.step}>{s.step}</span>}
          {/* Tablet widths swap in the short label. */}
          {s.short ? (
            <>
              <span className={styles.fullLabel}>{s.label}</span>
              <span className={styles.shortLabel}>{s.short}</span>
            </>
          ) : (
            s.label
          )}
          {badge && (
            <span className={styles.badge}>
              {count}
              <span className={styles.srOnly}> tracks</span>
            </span>
          )}
          {locked && <span className={styles.srOnly}>, locked: {locked}</span>}
        </NavLink>
      </Fragment>
    );
  };
  return (
    <>
      {SECTIONS.map(item)}
      {auth.trusted && item(SETTINGS, 1, [SETTINGS])}
      {owner && item({ ...OWNER, secondary: true }, 1, [{ ...OWNER, secondary: true }])}
      {auth.loggedIn && (
        <button type="button" className={`${styles.logout} ${className}`} onClick={() => auth.logOut().then(() => navigate("/login", { replace: true }))}>
          Log out
        </button>
      )}
      {/* Logged out on the hosted site: Log in sits where Log out would. On your Mac there is no login. */}
      {auth.status === "ready" && !auth.loggedIn && !auth.local && (
        <NavLink to="/login" className={({ isActive }) => `${isActive ? styles.navActive : styles.navLink} ${styles.navSecondary} ${className}`}>
          Log in
        </NavLink>
      )}
    </>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden>
      <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function TopBar() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();

  // A new page closes the Mobile menu.
  useEffect(() => setOpen(false), [pathname]);

  // Escape closes it and puts focus back on the button.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={styles.topBar}>
      <div className={styles.topBarInner}>
        {/* Dissolves home, as the prototype's "Back to home" from Storm does. */}
        <Link to="/" viewTransition className={styles.brand}>
          <CloudLogo />
          <span className={styles.wordmark}>Rain in My Head</span>
        </Link>
        <nav aria-label="Main" className={styles.nav}>
          <NavLinks className="" />
        </nav>
        <button
          ref={button}
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <MenuIcon />
          <span className={styles.srOnly}>Menu</span>
        </button>
      </div>
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          className={styles.mobileMenu}
        >
          <NavLinks className={styles.mobileItem} />
        </nav>
      )}
    </header>
  );
}

/** Sends an old address to its new page, keeping the query string. */
function Redirect({ to, extra }: { to: string; extra?: Record<string, string> }) {
  const params = new URLSearchParams(useLocation().search);
  for (const [k, v] of Object.entries(extra ?? {})) params.set(k, v);
  return <Navigate to={params.size ? `${to}?${params}` : to} replace />;
}

function NotFound() {
  return (
    <>
      <PageHeader title="Not found">There's no page at this address. It may have moved in the redesign.</PageHeader>
      <Notice>
        Try <Link to="/browse">Browse</Link>, or pick a section from the top bar.
      </Notice>
    </>
  );
}

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) return <Notice tone="error">Something went wrong: {this.state.error.message}</Notice>;
    return this.props.children;
  }
}

function Shell() {
  const { pathname } = useLocation();
  useTracking();
  return (
    <>
      <TopBar />
      <main className={styles.main}>
        <Breadcrumbs crumbs={breadcrumbs(pathname)} />
        <div className={styles.page}>
          {/* Keyed by path so an error on one page clears when you navigate away. */}
          <ErrorBoundary key={pathname}>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/browse" element={<RequireAccess page="overview"><Overview /></RequireAccess>} />
              <Route path="/browse/new-finds" element={<RequireAccess page="new-artists"><NewArtists /></RequireAccess>} />
              <Route path="/browse/genre" element={<RequireAccess page="genre"><Genre /></RequireAccess>} />
              <Route path="/browse/artist" element={<RequireAccess page="artist"><Artist /></RequireAccess>} />
              <Route path="/browse/when-you-listen" element={<RequireAccess page="slot"><Slot /></RequireAccess>} />
              <Route path="/browse/song" element={<RequireAccess page="artist"><Song /></RequireAccess>} />
              <Route path="/browse/mainstream" element={<RequireAccess page="mainstream"><Mainstream /></RequireAccess>} />
              <Route path="/recipes" element={<RequireAccess page="playlists"><Recipes /></RequireAccess>} />
              <Route path="/generate" element={<Generate />} />
              <Route path="/settings" element={<Redirect to="/settings/spotify" />} />
              <Route path="/settings/spotify" element={<SpotifySettings />} />
              <Route path="/dig-deep" element={<RequireAccess page="analyst"><Analyst /></RequireAccess>} />
              <Route path="/owner/visitors" element={<RequireAccess page="visitors"><Visitors /></RequireAccess>} />
              <Route path="/about" element={<RequireAccess page="about"><About /></RequireAccess>} />
              <Route path="/contact" element={<RequireAccess page="contact"><Contact /></RequireAccess>} />
              <Route path="/storm" element={<RequireAccess page="storm"><Storm /></RequireAccess>} />
              {/* Addresses from before the 7v2 redesign, then from before the first redesign (the Streamlit paths). */}
              <Route path="/dashboards" element={<Redirect to="/browse" />} />
              <Route path="/dashboards/new-artists" element={<Redirect to="/browse/new-finds" />} />
              <Route path="/dashboards/slot" element={<Redirect to="/browse/when-you-listen" />} />
              <Route path="/dashboards/genre" element={<Redirect to="/browse/genre" />} />
              <Route path="/dashboards/artist" element={<Redirect to="/browse/artist" />} />
              <Route path="/dashboards/mainstream" element={<Redirect to="/browse/mainstream" />} />
              <Route path="/playlists" element={<Redirect to="/recipes" />} />
              <Route path="/analyst" element={<Redirect to="/dig-deep" />} />
              <Route path="/ai" element={<Redirect to="/recipes" />} />
              <Route path="/visitors" element={<Redirect to="/owner/visitors" />} />
              <Route path="/genre" element={<Redirect to="/browse/genre" />} />
              <Route path="/artist" element={<Redirect to="/browse/artist" />} />
              <Route path="/sql" element={<Redirect to="/dig-deep" />} />
              <Route path="/schema" element={<Redirect to="/dig-deep" extra={{ schema: "open" }} />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ErrorBoundary>
        </div>
      </main>
    </>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <Shell />
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
