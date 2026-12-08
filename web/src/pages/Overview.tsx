// Overview: the TypeScript twin of dashboard/views/overview.py. Every number comes from
// /api/overview (rain_in_my_head.overview); this file only decides how it looks.
// Behaviour follows openspec/specs/dashboard-overview/spec.md; layout follows the Figma prototype
// (specs/005-prototype-redesign). Unlike Streamlit, there's no Loved tracks section and the new
// artists list is its own page.
import { AddBar, SelectionLine, toSongs, useAddToPlaylist, useSelection } from "../components/AddBar";
import { songHref, songLink } from "../components/columns";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { fetchOverview, type Grain, type NamePlays, type OverviewFull, type Preset, type TopTrack } from "../api";
import * as charts from "../charts/overview";
import { GENRE_COLORS } from "../charts/config";
import { DataTable, type Column } from "../components/DataTable";
import { PRESET_KEYS, RangePicker } from "../components/RangePicker";
import { Card, ChipGroup, ErrorState, Kpi, Loading, Notice, PageHeader, rememberDashboardsSearch, SegmentedControl, Tabs } from "../components/ui";
import { VegaChart } from "../components/VegaChart";
import { capitalize, formatDateTime, percent, rangeLabel } from "../format";
import styles from "./Overview.module.css";

const GRAINS = ["week", "month", "year"] as const;
const MEASURES = ["scrobbles", "hours"] as const;
type Measure = (typeof MEASURES)[number];

const oneOf = <T extends string>(value: string | null, options: readonly T[], fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback;

/** "YYYY-MM" of a clicked temporal value (Vega gives a timestamp or a date string). */
const monthOf = (value: unknown) => {
  const d = new Date(value as string | number);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

/** A top list's columns: its name and plays, most played first. */
function topColumns<T extends NamePlays>(label: string): Column<T>[] {
  return [
    { key: "name", label },
    { key: "plays", label: "Plays", kind: "number" },
  ];
}

export default function Overview() {
  const [params, setParams] = useSearchParams();
  const { search } = useLocation();
  const preset = oneOf(params.get("preset"), PRESET_KEYS, "last12m");
  const grain = oneOf<Grain>(params.get("grain"), GRAINS, "month");
  const measure = oneOf<Measure>(params.get("measure"), MEASURES, "scrobbles");
  const period = params.get("period") ?? undefined;
  const start = params.get("start") ?? undefined;
  const end = params.get("end") ?? undefined;

  useEffect(() => rememberDashboardsSearch(search), [search]);

  const query = useQuery({
    queryKey: ["overview", preset, start, end, grain, period],
    queryFn: () => fetchOverview({ preset, start, end, grain, period }),
    placeholderData: keepPreviousData,
  });
  const data = query.data;

  /** Update URL params; changing the range or grain drops the selected period. */
  const update = (changes: Record<string, string | undefined>) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if ("preset" in changes || "grain" in changes || "start" in changes || "end" in changes) next.delete("period");
      for (const [k, v] of Object.entries(changes)) v === undefined ? next.delete(k) : next.set(k, v);
      return next;
    });

  // A period that no longer names a bar is ignored by the API; drop it from the URL too.
  useEffect(() => {
    if (period && data && !query.isPlaceholderData && data.selected === null) update({ period: undefined });
  });

  const range = data?.range;

  return (
    <>
      <PageHeader
        title="Overview"
        help="Your listening at a glance. Pick a range and grain, click a bar to narrow every chart to that period, and click any artist, genre or square to drill down."
      >
        {range ? (
          <>
            {rangeLabel({ preset, start: range.base_start, end: range.base_end })} · Last synced <span className={styles.synced}>{formatDateTime(range.data_through)}</span>
          </>
        ) : (
          " "
        )}
      </PageHeader>
      {data?.selected && (
        <div className={styles.narrowed} role="status">
          <span>
            Narrowed to {data.selected.label} — every chart shows only that {data.grain}
          </span>
          <button type="button" className={styles.clear} onClick={() => update({ period: undefined })}>
            × Show whole range
          </button>
        </div>
      )}

      <div className={styles.filters}>
        <RangePicker
          preset={preset}
          // Custom opens on the range before any selected period, as it did before.
          shown={range && { start: start ?? range.base_start, end: end ?? range.base_end, data_first: range.data_first, data_last: range.data_last }}
          onChange={(p, s, e) => update({ preset: p, start: s, end: e })}
        />
        <ChipGroup label="Grain · how charts group your plays" options={GRAINS} format={capitalize} value={grain} onChange={(g) => update({ grain: g })} />
      </div>

      {query.error ? (
        <ErrorState error={query.error} />
      ) : !data ? (
        <Loading text="Fetching your scrobbles…" />
      ) : data.empty && data.reason === "no_scrobbles" ? (
        <Notice>
          The database has no scrobbles yet. Run <code>uv run rain-in-my-head fetch</code> and <code>uv run rain-in-my-head build</code>.
        </Notice>
      ) : data.empty ? (
        <Notice tone="warning">No scrobbles in this range.</Notice>
      ) : (
        <OverviewBody data={data} preset={preset} measure={measure} loading={query.isFetching} onMeasure={(m) => update({ measure: m })} onPeriod={(p) => update({ period: p ?? undefined })} />
      )}
    </>
  );
}

function OverviewBody({
  data,
  preset,
  measure,
  loading,
  onMeasure,
  onPeriod,
}: {
  data: OverviewFull;
  preset: Preset;
  measure: Measure;
  loading: boolean;
  onMeasure: (m: Measure) => void;
  onPeriod: (period: string | null) => void;
}) {
  const navigate = useNavigate();
  const { start, end } = data.range;
  const selected = data.selected?.label ?? null;
  const overTimeSpec = useMemo(() => charts.overTime(data.over_time, measure, data.grain, selected), [data.over_time, measure, data.grain, selected]);
  const heatSpec = useMemo(() => charts.heatmap(data.heatmap), [data.heatmap]);
  const newSpec = useMemo(() => charts.newArtists(data.new_artists, data.inner_grain), [data.new_artists, data.inner_grain]);
  const genreSpec = useMemo(() => (data.genres ? charts.genreLines(data.genres.panels, data.inner_grain) : null), [data.genres, data.inner_grain]);
  const bucketSpec = useMemo(() => (data.listener_buckets ? charts.listenerBuckets(data.listener_buckets) : null), [data.listener_buckets]);
  const maxPlays = Math.max(0, ...data.heatmap.map((h) => h.plays));

  const shown = rangeLabel({ preset: selected ? "custom" : preset, start, end });
  // A selected period or a Custom range opens as Custom dates; a preset opens with the same chip.
  const openGenre = (genre: string) =>
    navigate(`/browse/genre?${new URLSearchParams(selected || preset === "custom" ? { genre, preset: "custom", start, end } : { genre, preset })}`);

  return (
    <div className={loading ? styles.loading : undefined}>
      <div className={styles.kpis}>
        {data.kpis.map((k) => (
          <Kpi key={k.label} {...k} range={shown} help="Change vs. the previous period of equal length" />
        ))}
      </div>

      <Card
        title={`${capitalize(measure)} per ${data.grain}${selected ? ` · ${selected}, selected` : ""}`}
        range={shown}
        help={`Click a bar to show just that ${data.grain}; click the background or "Show whole range" to undo.`}
        actions={<SegmentedControl label="Measure" options={MEASURES} format={capitalize} value={measure} onChange={onMeasure} />}
      >
        <VegaChart spec={overTimeSpec} onSelect={(v) => onPeriod(v ? String((v.period as string[])[0]) : null)} />
        {selected !== null && (
          <button type="button" className={`${styles.clear} ${styles.clearBelow}`} onClick={() => onPeriod(null)}>
            × Show whole range
          </button>
        )}
      </Card>

      <section className={styles.section}>
        <Card title="Top" range={shown} help="Plays per artist, track or album in the range. Click an artist to open their page.">
          <Tabs
            tabs={[
              {
                key: "artists",
                label: "Artists",
                content: (
                  <DataTable
                    rows={data.top.artists}
                    columns={topColumns("Artist")}
                    maxHeight={420}
                    onRowClick={(artist) => navigate(`/browse/artist?${new URLSearchParams({ artist: artist.artist_key, start, end })}`)}
                  />
                ),
              },
              { key: "tracks", label: "Tracks", content: <TopTracks tracks={data.top.tracks} start={start} end={end} preset={selected ? "custom" : preset} scope={`top tracks, ${shown.toLowerCase()}`} /> },
              { key: "albums", label: "Albums", content: <DataTable rows={data.top.albums} columns={topColumns("Album")} maxHeight={420} /> },
              {
                key: "per-year",
                label: "#1 per year",
                content: (
                  <DataTable
                    rows={data.top_per_year}
                    columns={[
                      { key: "year", label: "Year", kind: "year" },
                      { key: "artist", label: "Artist" },
                      { key: "plays", label: "plays", kind: "number" },
                      { key: "share", label: "Share of year", kind: "progress" },
                    ]}
                  />
                ),
              },
            ]}
          />
        </Card>
      </section>

      <div className={`${styles.section} ${styles.twoCol}`}>
        <Card title="When you listen" range={shown} help={`Plays by hour of day and weekday. Darkest is 0 plays, lightest is ${maxPlays}. Click a square to see those tracks.`}>
          <VegaChart
            spec={heatSpec}
            onSelect={(v) =>
              v && navigate(`/browse/when-you-listen?${new URLSearchParams({ day: String((v.weekday as string[])[0]), hour: String((v.hour as number[])[0]), start, end })}`)
            }
          />
        </Card>
        <Card
          title={`New artists per ${data.inner_grain}`}
          range={shown}
          help={`${percent(data.new_share)} of plays in this range were artists you first heard that same year. Click a point to see the artists you found that month.`}
        >
          <VegaChart spec={newSpec} onSelect={(v) => v && navigate(`/browse/new-finds?month=${monthOf((v.start as unknown[])[0])}`)} />
        </Card>
      </div>

      <section className={styles.section}>
        <h2>Genres and mainstream-ness</h2>
        {data.genres === null || genreSpec === null ? (
          <Notice>
            Run <code>uv run rain-in-my-head enrich</code> to add genres (Last.fm tags), durations and artist popularity.
          </Notice>
        ) : (
          <>
            <p className={styles.lede}>
              Share of tagged plays per {data.inner_grain} for your top {data.genres.panels.length} genres (artist's top Last.fm tag). Click a genre to see its
              artists.
            </p>
            <Card title="Genre share over time" range={shown} help="Share of tagged plays for each genre. Click a line or a genre name to see its artists.">
              <div className={styles.legend} role="list" aria-label="Genres">
                {data.genres.panels.map((p, i) => (
                  <button key={p.genre} role="listitem" className={styles.legendChip} onClick={() => openGenre(p.genre)}>
                    <span className={styles.swatch} style={{ background: GENRE_COLORS[i % GENRE_COLORS.length] }} aria-hidden />
                    {p.genre}
                    <span aria-hidden>›</span>
                  </button>
                ))}
              </div>
              <VegaChart spec={genreSpec} onSelect={(v) => v && openGenre(String((v.genre as string[])[0]))} />
            </Card>
          </>
        )}
      </section>

      <div className={`${styles.section} ${styles.twoCol}`}>
        {bucketSpec && (
          <Card
            title="Mainstream vs. niche"
            range={shown}
            help="Share of your plays by the artist's global Last.fm listener count. Click a bar to see those artists."
          >
            <VegaChart
              spec={bucketSpec}
              onSelect={(v) => v && navigate(`/browse/mainstream?${new URLSearchParams({ bucket: String((v.bucket as string[])[0]), start, end })}`)}
            />
          </Card>
        )}
        <Card title="Data quality" range={shown} help="How many plays have each detail. Hours are estimated: plays without a known duration count as 3.5 minutes.">
          <DataTable
            rows={data.coverage}
            columns={[
              { key: "check", label: "Check" },
              { key: "coverage", label: "Coverage", kind: "progress" },
            ]}
          />
        </Card>
      </div>
    </div>
  );
}

function TopTracks({ tracks, start, end, preset, scope }: { tracks: TopTrack[]; start: string; end: string; preset: string; scope: string }) {
  const selection = useSelection(tracks.length, tracks);
  const { add, dialog } = useAddToPlaylist();
  const columns = topColumns<TopTrack>("Track").map((c) =>
    c.key === "name" ? { ...c, render: (t: TopTrack) => songLink(t.name, songHref(t.track_key, start, end, preset)) } : c,
  );
  return (
    <>
      <SelectionLine selection={selection} />
      <DataTable rows={tracks} columns={columns} maxHeight={420} selection={selection} rowLabel={(t) => t.name} />
      <AddBar
        title={`Add the top ${tracks.length} songs to your in-app playlist: ${scope}`}
        count={selection.size}
        onAdd={() => add(toSongs(selection.picked(tracks).map((t) => ({ ...t, name: t.track })), undefined, scope))}
      />
      {dialog}
    </>
  );
}
