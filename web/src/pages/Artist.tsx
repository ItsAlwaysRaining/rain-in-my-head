// Artist: the TypeScript twin of dashboard/views/artist.py. Data comes from /api/artist
// (rain_in_my_head.artist). Opened from the New artists page with ?artist=&start=&end=;
// not in the menu. Contract: specs/001-new-artist-page/contracts/artist-page.md
// The "Plays per month" chart narrows the songs with ?month=YYYY-MM (openspec/changes/artist-detail-plays-chart).
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { fetchArtist, NO_ART, type ArtistSong, type MonthPlays, type Preset } from "../api";
import { AddBar, SelectionLine, toSongs, useAddToPlaylist, useSelection } from "../components/AddBar";
import { songColumns, songHref } from "../components/columns";
import { DataTable } from "../components/DataTable";
import { VegaChart } from "../components/VegaChart";
import { PRESET_KEYS, RangePicker } from "../components/RangePicker";
import { BackLink, Button, Card, ErrorState, Loading, Notice, PageHeader } from "../components/ui";
import { playsPerMonth, monthLabel } from "../charts/artist";
import { formatCount, formatDayMonthYear, rangeLabel } from "../format";
import styles from "./Artist.module.css";

export default function Artist() {
  const [params, setParams] = useSearchParams();
  const asked = {
    artist: params.get("artist") ?? undefined,
    start: params.get("start") ?? undefined,
    end: params.get("end") ?? undefined,
    month: params.get("month") ?? undefined,
    // No preset: dates are Custom, nothing at all is All time (the page's old default).
    preset: (PRESET_KEYS as string[]).includes(params.get("preset") ?? "")
      ? (params.get("preset") as Preset)
      : params.get("start") || params.get("end")
        ? "custom"
        : "all",
  };
  const query = useQuery({
    queryKey: ["artist", asked.artist, asked.preset, asked.start, asked.end, asked.month],
    queryFn: () => fetchArtist(asked),
    enabled: asked.artist !== undefined,
    placeholderData: keepPreviousData,
  });

  const setRange = (preset: Preset, start?: string, end?: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("preset", preset);
      next.delete("month");
      for (const [k, v] of Object.entries({ start, end })) v ? next.set(k, v) : next.delete(k);
      return next;
    });
  const data = query.data;

  const pickMonth = (month: string | null) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (month) next.set("month", month);
      else next.delete("month");
      return next;
    });

  if (asked.artist === undefined || data?.found === false || query.error)
    return (
      <>
        <BackLink />
        <h1 className={styles.title}>Artist</h1>
        {query.error ? (
          <ErrorState error={query.error} />
        ) : (
          <Notice>No plays found for this artist. Open one from the New finds page in Browse.</Notice>
        )}
      </>
    );
  if (!data) return <Loading />;
  const shown = data.range ? rangeLabel(data.range) : data.period?.label ?? "All time";

  return (
    <>
      <BackLink />
      <PageHeader
        title={data.name}
        media={<img className={styles.cover} src={data.cover ?? NO_ART} alt="" />}
        help="This artist's plays per month and their songs. Click a month to show just its songs."
      >
        {data.period === null
          ? `${formatCount(data.all_time_plays)} plays · all time`
          : `${formatCount(data.period_plays)} plays in ${data.period.label} · ${formatCount(data.all_time_plays)} all time`}
        {data.first_played && ` · first played ${formatDayMonthYear(data.first_played)}`}
      </PageHeader>

      {data.range && (
        <div className={styles.filters}>
          <RangePicker label="Date range · carried over from Overview" preset={data.range.preset} shown={data.range} onChange={setRange} />
        </div>
      )}

      <Card title="Plays per month" range={shown} className={styles.section}>
        <MonthChart monthly={data.monthly} selected={asked.month ?? null} onSelect={pickMonth} />
      </Card>

      <Card
        title="Songs"
        range={asked.month ? monthLabel(asked.month) : shown}
        className={styles.section}
        actions={
          asked.month && (
            <Button onClick={() => pickMonth(null)}>Show every month</Button>
          )
        }
      >
      {data.songs.length === 0 ? (
        <Notice>
          {asked.month ? `No plays by ${data.name} in ${monthLabel(asked.month)}.` : `No plays by ${data.name} in ${data.period?.label}.`}
        </Notice>
      ) : (
        <Songs
          songs={data.songs}
          artist={data.name}
          artistKey={data.artist_key}
          scope={`${data.name}, ${(asked.month ? monthLabel(asked.month) : shown).toLowerCase()}`}
          range={data.range ?? data.period}
        />
      )}
      </Card>
    </>
  );
}

function MonthChart({ monthly, selected, onSelect }: { monthly: MonthPlays[]; selected: string | null; onSelect: (month: string | null) => void }) {
  const spec = useMemo(() => playsPerMonth(monthly, selected), [monthly, selected]);
  return (
    <>
      <VegaChart spec={spec} param="pick" onSelect={(v) => onSelect(v ? String((v.month as string[])[0]) : null)} />
      {selected === null && <p className="caption">Click a month to show just its songs.</p>}
    </>
  );
}

function Songs({
  songs,
  artist,
  artistKey,
  scope,
  range,
}: {
  songs: ArtistSong[];
  artist: string;
  artistKey: string;
  scope: string;
  range: { start: string; end: string; preset?: string } | null;
}) {
  const rows = useMemo(() => songs.map((s) => ({ ...s, thumb: s.thumb ?? NO_ART })), [songs]);
  const selection = useSelection(rows.length, songs);
  const { add, dialog } = useAddToPlaylist();
  const columns = useMemo(() => songColumns<(typeof rows)[number]>((r) => songHref(r.track_key, range?.start, range?.end, range?.preset)), [range]);
  return (
    <>
      <SelectionLine selection={selection} />
      <DataTable rows={rows} columns={columns} maxHeight={640} selection={selection} rowLabel={(r) => r.name} />
      <AddBar
        title={`Add ${rows.length} songs to your in-app playlist: ${scope}`}
        count={selection.size}
        onAdd={() => add(toSongs(selection.picked(songs).map((s) => ({ ...s, artist_key: artistKey })), artist, scope))}
      />
      {dialog}
    </>
  );
}
