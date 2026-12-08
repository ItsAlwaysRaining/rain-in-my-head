// Every page's address, breadcrumb label and top-bar section, in one place (contracts/routes.md in
// specs/005-prototype-redesign). The top bar and the breadcrumbs both read this. Every item is shown to everyone; a locked one is only marked,
// because the server and RequireAccess check every request.

export interface Section {
  path: string;
  label: string;
  /** Step number shown before primary sections (Figma 7v2 Nav / Header). */
  step?: number;
  /** Shorter label for tablet widths. */
  short?: string;
  pages: readonly string[];
  /** On no hosted tier: only the owner's Mac opens it. */
  ownerOnly?: true;
  /** Shown after the divider, in the quieter style (About, Contact). */
  secondary?: true;
}

/** Top-bar items, left to right. `pages` are the access keys (src/rain_in_my_head/access.py) that open each one. */
export const SECTIONS = [
  { path: "/browse", label: "Browse", step: 1, pages: ["overview", "new-artists", "genre", "artist", "slot", "mainstream"] },
  { path: "/recipes", label: "Recipes", step: 2, pages: ["playlists", "ai"] },
  { path: "/dig-deep", label: "Dig Deep", step: 3, pages: ["analyst"] },
  { path: "/generate", label: "Generate Playlist", short: "Generate", step: 4, pages: ["playlists"] },
  { path: "/about", label: "About", pages: ["about"], secondary: true },
  { path: "/contact", label: "Contact", pages: ["contact"], secondary: true },
] as const satisfies readonly Section[];

/** The owner's pages: reached from the Owner link, shown only to whoever can open them. */
/** Settings: for trusted visitors and the owner (openspec design-account-pages). Not an access key; the page checks each tab. */
export const SETTINGS = { path: "/settings", label: "Settings", pages: [], secondary: true } as const satisfies Section;

export const OWNER = { path: "/owner/visitors", label: "Owner", pages: ["visitors"], ownerOnly: true } as const satisfies Section;

/** Why a section is locked for this visitor, in words (shown to screen readers beside the lock), or null if they can open it. */
export function lockReason(section: Section, auth: { can: (page: string) => boolean; loggedIn: boolean }): string | null {
  if (section.pages.length === 0 || section.pages.some(auth.can)) return null;
  if (!auth.loggedIn) return "Log in to open";
  return section.ownerOnly ? "Owner only" : "Not in your invite code";
}

/** The access key for each page. "playlists" is on no tier, so on the hosted site nobody can open it. */
export const PAGE_KEYS = {
  "/browse": "overview",
  "/browse/new-finds": "new-artists",
  "/browse/genre": "genre",
  "/browse/artist": "artist",
  "/browse/when-you-listen": "slot",
  "/browse/mainstream": "mainstream",
  // The Song page is part of the Artist drill-down, so the same key opens it.
  "/browse/song": "artist",
  "/recipes": "playlists",
  "/generate": "playlists",
  "/dig-deep": "analyst",
  // The owner's usage report. On no hosted tier, so only your Mac opens it (specs/012-usage-tracking).
  "/settings/visitors": "visitors",
  "/storm": "storm",
  "/about": "about",
  "/contact": "contact",
} as const;
export type PageKey = (typeof PAGE_KEYS)[keyof typeof PAGE_KEYS];

/** Breadcrumb label for each path below a section (the section's own label comes from SECTIONS). */
const PAGES: Record<string, string> = {
  "/settings/spotify": "Spotify API",
  "/settings/visitors": "Visitors",
  "/settings/lastfm": "Last.fm API",
  "/settings/data": "Load your data",
  "/settings/listeners": "Listeners",
  "/browse/new-finds": "New finds",
  "/browse/genre": "Genre",
  "/browse/artist": "Artist",
  "/browse/when-you-listen": "When you listen",
  "/browse/mainstream": "Mainstream vs. niche",
  "/browse/song": "Song",
  "/storm": "Storm",
  "/login": "Log in",
};

export interface Crumb {
  label: string;
  to?: string;
}

/** Home › Section › Page for a path; empty on the home page. Unknown paths end in "Not found". */
export function breadcrumbs(pathname: string): Crumb[] {
  if (pathname === "/") return [];
  const crumbs: Crumb[] = [{ label: "Home", to: "/" }];
  const section = [...SECTIONS, SETTINGS, OWNER].find((s) => pathname === s.path || pathname.startsWith(`${s.path}/`));
  if (section) crumbs.push({ label: section.label, to: section.path });
  if (PAGES[pathname]) crumbs.push({ label: PAGES[pathname] });
  else if (!section) crumbs.push({ label: "Not found" });
  // The last crumb is the current page, so it isn't a link.
  delete crumbs[crumbs.length - 1].to;
  return crumbs;
}

export const issueUrl = (n: number) => `https://github.com/ItsAlwaysRaining/rain-in-my-head/issues/${n}`;
