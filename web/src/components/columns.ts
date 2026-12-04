// Column sets for the thumbnail tables that more than one page shows (the twins of
// dashboard/shared.py's thumb_table): artists, and one artist's songs.
import { createElement } from "react";
import { Link } from "react-router";
import type { Column } from "./DataTable";

/** The Song page for a track over a range (openspec song-page). */
export const songHref = (track_key: string, start?: string, end?: string, preset?: string) =>
  `/browse/song?${new URLSearchParams({
    track: track_key,
    // A preset carries over as itself, so the Song page shows the same chip; otherwise the dates (Custom).
    ...(preset && preset !== "custom" ? { preset } : start && end ? { start, end } : {}),
  })}`;

/** A song name that opens its Song page; the click doesn't also open the row. */
export const songLink = (name: string, href: string) =>
  createElement(Link, { to: href, onClick: (e: { stopPropagation: () => void }) => e.stopPropagation() }, name);

type Thumbed = { thumb: string | null; name: string; plays: number };

export function artistColumns<T extends Thumbed>(): Column<T>[] {
  return [
    { key: "thumb", label: "", kind: "image", width: "64px" },
    { key: "name", label: "Artist" },
    { key: "plays", label: "Plays", kind: "number" },
  ];
}

export function songColumns<T extends Thumbed & { album: string | null; track_key?: string }>(href?: (row: T) => string): Column<T>[] {
  return [
    { key: "thumb", label: "", kind: "image", width: "64px" },
    { key: "name", label: "Song", render: href ? (row) => songLink(row.name, href(row)) : undefined },
    { key: "album", label: "Album" },
    { key: "plays", label: "Plays", kind: "number" },
  ];
}
