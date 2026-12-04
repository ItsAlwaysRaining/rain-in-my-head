// Song (Figma 7v2, 1.12 · Browse · Song; openspec song-page, #98): one song's plays, rank, listening time,
// plays per month and when you play it most, with an add bar. Data from /api/song (rain_in_my_head.song).
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { fetchSong, NO_ART, type Preset } from "../api";
import { AddBar, toSongs, useAddToPlaylist } from "../components/AddBar";
import { PRESET_KEYS, RangePicker } from "../components/RangePicker";
import { VegaChart } from "../components/VegaChart";
import { BackLink, Card, ErrorState, Loading, Notice, PageHeader } from "../components/ui";
import { playsPerMonth } from "../charts/artist";
import { formatCount, formatDayMonthYear, rangeLabel } from "../format";
import { hourLabel } from "./Slot";
import styles from "./Song.module.css";

const DAY_NAMES: Record<string, string> = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };

/** 190 -> "3h 10m"; 42 -> "42m" */
const hoursMinutes = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m`;
};
/** 4.63 -> "4:38" */
const minSec = (minutes: number) => `${Math.floor(minutes)}:${String(Math.round((minutes % 1) * 60)).padStart(2, "0")}`;

export default function Song() {
  const [params, setParams] = useSearchParams();
  const raw = params.get("preset") ?? "";
  const asked = {
    track: params.get("track") ?? undefined,
    start: params.get("start") ?? undefined,
    end: params.get("end") ?? undefined,
    preset: (PRESET_KEYS as string[]).includes(raw) ? (raw as Preset) : undefined,
  };
  const query = useQuery({
    queryKey: ["song", asked.track, asked.preset, asked.start, asked.end],
    queryFn: () => fetchSong(asked),
    enabled: asked.track !== undefined,
    placeholderData: keepPreviousData,
  });
  const data = query.data;
  const { add, dialog } = useAddToPlaylist();
  const chart = useMemo(() => (data?.found ? playsPerMonth(data.monthly, null) : null), [data]);

  const setRange = (preset: Preset, start?: string, end?: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("preset", preset);
      for (const [k, v] of Object.entries({ start, end })) v ? next.set(k, v) : next.delete(k);
      return next;
    });

  if (asked.track === undefined || data?.found === false || query.error)
    return (
      <>
        <BackLink />
        <PageHeader title="Song" />
        {query.error ? <ErrorState error={query.error} /> : <Notice>That song wasn't found. Open one from a song list in Browse.</Notice>}
      </>
    );
  if (!data) return <Loading />;

  const shown = rangeLabel(data.range);
  const artistHref = `/browse/artist?${new URLSearchParams({ artist: data.artist_key, start: data.range.start, end: data.range.end })}`;
  const scope = `${data.name}, ${shown.toLowerCase()}`;

  return (
    <>
      <BackLink />
      <PageHeader
        title={data.name}
        media={<img className={styles.cover} src={data.thumb ?? NO_ART} alt="" />}
        help="How often you play this song, when, and how it ranks in its genre."
      >
        by <Link to={artistHref}>{data.artist}</Link>
        {data.album && ` · ${data.album}`} · {formatCount(data.plays)} plays in {data.range_label.toLowerCase()} · first played{" "}
        {formatDayMonthYear(data.first_played)}
      </PageHeader>

      <div className={styles.filters}>
        <RangePicker label="Date range · carried over from Overview" preset={data.range.preset} shown={data.range} onChange={setRange} />
      </div>

      <div className={styles.kpis}>
        <Card title="Plays" range={shown}>
          <div className={styles.value}>{formatCount(data.plays)}</div>
          {data.plays_delta !== null && (
            <div className={styles.note}>
              {data.plays_delta >= 0 ? "↑" : "↓"} {Math.abs(data.plays_delta)} vs prior period
            </div>
          )}
        </Card>
        <Card title="Rank" range={shown}>
          <div className={styles.value}>{data.rank === null ? "—" : `#${data.rank}`}</div>
          <div className={styles.note}>{data.genre ? `in ${data.genre}` : "no genre tag"}</div>
        </Card>
        <Card title="Listening time" range={shown}>
          <div className={styles.value}>{hoursMinutes(data.minutes)}</div>
          <div className={styles.note}>{minSec(data.minutes_per_play)} per play</div>
        </Card>
      </div>

      <Card title="Plays per month" range={shown} className={styles.section}>
        {chart && <VegaChart spec={chart} />}
      </Card>

      <Card title="When you play it most" range={shown} className={styles.section}>
        {data.slots.length === 0 ? (
          <Notice>No plays in this range.</Notice>
        ) : (
          <table className={styles.slots}>
            <thead>
              <tr>
                <th>Day &amp; hour</th>
                <th>Share of plays</th>
                <th className={styles.num}>Plays</th>
              </tr>
            </thead>
            <tbody>
              {data.slots.map((s) => (
                <tr key={`${s.day}-${s.hour}`}>
                  <td>
                    <Link
                      to={`/browse/when-you-listen?${new URLSearchParams({ day: s.day, hour: String(s.hour), start: data.range.start, end: data.range.end })}`}
                    >
                      {DAY_NAMES[s.day]} {hourLabel(s.hour)}
                    </Link>
                  </td>
                  <td>{Math.round(s.share * 100)}%</td>
                  <td className={styles.num}>{s.plays}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <AddBar
        title="Add this song to your in-app playlist"
        count={1}
        onAdd={() => add(toSongs([{ ...data, plays: data.plays }], data.artist, scope))}
      />
      {dialog}
    </>
  );
}
