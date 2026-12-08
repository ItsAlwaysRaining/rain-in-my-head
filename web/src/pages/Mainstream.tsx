// Mainstream vs. niche: the artists in one Last.fm listener band, opened from the Overview's bar chart with
// ?bucket=&start=&end=. Lists come from /api/mainstream (rain_in_my_head.overview.listener_band_artists).
import { ArtistAddBar, SelectionLine, useSelection } from "../components/AddBar";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useMemo, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { fetchMainstream, type MainstreamArtist, type MainstreamParams } from "../api";
import { DataTable, type Column } from "../components/DataTable";
import { BackLink, Card, ChipGroup, ErrorState, Loading, Notice, PageHeader } from "../components/ui";
import { formatCount, formatDayMonthYear, percent, rangeLabel } from "../format";
import styles from "./Mainstream.module.css";

// The same five labels as LISTENER_LABELS in rain_in_my_head/overview.py and the Overview chart.
const LISTENER_BANDS = ["<10k", "10k–100k", "100k–1M", "1M–5M", "5M+"];

// The page shows this many of the most played artists in the band; the API returns them all.
const TOP = 100;

const columns: Column<MainstreamArtist>[] = [
  { key: "name", label: "Artist" },
  { key: "listeners", label: "Last.fm listeners", kind: "number" },
  { key: "plays", label: "Your plays", kind: "number" },
];

export function Mainstream() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const asked: MainstreamParams = {
    bucket: params.get("bucket") ?? "",
    start: params.get("start") ?? undefined,
    end: params.get("end") ?? undefined,
  };
  const known = LISTENER_BANDS.includes(asked.bucket);
  const query = useQuery({
    queryKey: ["mainstream", asked.bucket, asked.start, asked.end],
    queryFn: () => fetchMainstream(asked),
    placeholderData: keepPreviousData,
    enabled: known,
  });
  const data = query.data;
  const top = useMemo(() => data?.artists.slice(0, TOP) ?? [], [data]);
  const selection = useSelection(top.length, top);

  const frame = (body: ReactNode, subtitle?: ReactNode) => (
    <>
      <BackLink />
      <PageHeader title={known ? `Artists with ${asked.bucket} listeners` : "Mainstream vs. niche"} help="Artists grouped by their global Last.fm listener count. Pick another band to switch; click an artist to open their page.">
        {subtitle}
      </PageHeader>
      <div className={styles.filters}>
        <ChipGroup
          label="Last.fm listeners"
          options={LISTENER_BANDS}
          value={asked.bucket}
          onChange={(b) =>
            setParams((prev) => {
              const next = new URLSearchParams(prev);
              next.set("bucket", b);
              return next;
            })
          }
        />
      </div>
      {body}
    </>
  );

  if (!known) return frame(<Notice tone="warning">There is no listener band called “{asked.bucket}”.</Notice>);
  if (query.error) return frame(<ErrorState error={query.error} />);
  if (!data) return frame(<Loading />);

  const range = data.start && data.end ? `${formatDayMonthYear(data.start)} – ${formatDayMonthYear(data.end)}` : "";
  const shown = rangeLabel({ preset: "custom", start: data.start, end: data.end });
  return frame(
    data.artists.length === 0 ? (
      <Notice tone="warning">No artists in the {asked.bucket} band for this range.</Notice>
    ) : (
      <Card title="Artists" range={shown}>
        <SelectionLine selection={selection} />
        <DataTable
          rows={top}
          selection={selection}
          rowLabel={(a) => a.name}
          columns={columns}
          maxHeight={640}
          onRowClick={(artist) => navigate(`/browse/artist?${new URLSearchParams({ artist: artist.artist_key, start: data.start ?? "", end: data.end ?? "" })}`)}
        />
        <ArtistAddBar
          artists={top}
          selection={selection}
          range={{ preset: "custom", start: data.start ?? undefined, end: data.end ?? undefined }}
          scope={`artists with ${asked.bucket} listeners`}
        />
        {data.artists.length > TOP && (
          <p className="caption">
            Showing the top {TOP} of {data.artists.length.toLocaleString("en-GB")} artists.
          </p>
        )}
      </Card>
    ),
    <>
      {range} · {percent(data.share)} of your plays · {formatCount(data.artists.length)} artists
    </>,
  );
}
