// Recipes (Figma 7v2 2.01–2.11, openspec design-recipes), formerly the Playlist Generator: the TypeScript twin of dashboard/views/playlists.py. The form has the same controls,
// defaults and help text; the preview and the Spotify matching come from rain_in_my_head.playlist
// through the API, so both apps list the same tracks. Laid out as in the Figma prototype. The SQL tab builds a
// playlist from a read-only query (owner's Mac only); the AI tab (#32) shows what's coming.
import { keepPreviousData, useQuery, type UseQueryResult } from "@tanstack/react-query";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import {
  createPlaylist, fetchPlaylistsMeta, fetchSqlMeta, fetchSpotifyStatus, previewPlaylist,
  type BingeOrder, type CreateEvent, type PlaylistKind, type PlaylistPreview, type PlaylistRequest, type PlaylistsMeta,
} from "../api";
import { ApiError } from "../api";
import { useAuth } from "../auth";
import { AddBar, SelectionLine, toSongs, useAddToPlaylist, useSelection, type Selection } from "../components/AddBar";
import { CalendarPopover } from "../components/Calendar";
import { DataTable, type Column } from "../components/DataTable";
import { Chips, Field, RangeSlider, Slider } from "../components/Form";
import { Button, Card, ChipGroup, ErrorState, Loading, Notice, PageHeader } from "../components/ui";
import { formatDayMonthYear } from "../format";
import ui from "../components/ui.module.css";
import styles from "./Recipes.module.css";
import sqlStyles from "./Sql.module.css";
import { AiPlaylistComingSoon } from "./Placeholders";

type FormKind = Exclude<PlaylistKind, "sql">;
type Tab = PlaylistKind | "ai";
const TABS: Tab[] = ["slot", "discoveries", "binges", "ai", "sql"];
/** The hub's chips and cards (2.01), in the order of the recipe tabs. */
const RECIPES: Record<Tab, { label: string; blurb: string }> = {
  slot: { label: "Time slot", blurb: "The songs you play at a time of the week more than any other time." },
  discoveries: { label: "Discovery", blurb: "The songs you first heard in a year, by how much they hooked you." },
  binges: { label: "Binge", blurb: "Songs you played again and again in a short stretch." },
  ai: { label: "AI", blurb: "Describe a mood or a moment and get songs from your own history. Coming soon." },
  sql: { label: "SQL", blurb: "Any read-only query that returns artist and track." },
};

/** The **bold** and *italic* that the shared notices use. */
function inline(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map((part, i) =>
    part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part.startsWith("*") ? <em key={i}>{part.slice(1, -1)}</em> : <Fragment key={i}>{part}</Fragment>,
  );
}

function useDebounced<T>(value: T, ms = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

/** The form's starting values: the Streamlit defaults. */
function defaults(meta: PlaylistsMeta): Record<FormKind, PlaylistRequest> {
  const first = Number(meta.first.slice(0, 4));
  const last = Number(meta.last.slice(0, 4));
  return {
    slot: { kind: "slot", days: ["Friday"], hours: [17, 19], span: "All time", since: meta.first, until: meta.last, size: 50, min_plays: 3 },
    discoveries: { kind: "discoveries", year: last - 1 >= first ? last - 1 : last, rank_by: "year", order: "Ranking", size: 50, min_plays: 2 },
    binges: { kind: "binges", years: [first, last], window_days: 7, min_plays: 8, size: 50, binge_order: "oldest" },
  };
}

export default function Recipes() {
  const [params] = useSearchParams();
  const type = params.get("type") as Tab;
  return TABS.includes(type) ? <Recipe tab={type} /> : <Hub />;
}

/** `/recipes` with no recipe chosen (2.01): chips and a card per recipe. */
function Hub() {
  return (
    <>
      <PageHeader title="Recipes">Ready-made ways to pick songs. Every recipe ends in “Add to playlist”.</PageHeader>
      <RecipeChips />
      <div className={styles.hub}>
        {TABS.map((t) => (
          <Card key={t} title={RECIPES[t].label} className={styles.recipeCard}>
            <p>{RECIPES[t].blurb}</p>
            <Link className={styles.open} to={`/recipes?type=${t}`}>Open →</Link>
          </Card>
        ))}
      </div>
    </>
  );
}

function RecipeChips({ active }: { active?: Tab }) {
  return (
    <nav className={`${ui.chips} ${styles.chips}`} aria-label="Recipes">
      {TABS.map((t) => (
        <Link key={t} to={`/recipes?type=${t}`} replace={active !== undefined} className={t === active ? ui.chipOn : ui.chip} aria-current={t === active ? "page" : undefined}>
          {RECIPES[t].label}
        </Link>
      ))}
    </nav>
  );
}

function Recipe({ tab }: { tab: Tab }) {
  const meta = useQuery({ queryKey: ["playlists-meta"], queryFn: fetchPlaylistsMeta });
  const [params] = useSearchParams();
  const content =
    tab === "ai" ? <AiRecipe />
    : tab === "sql" ? <SqlPlaylist initial={params.get("sql") ?? ""} example={params.get("example") ?? ""} />
    : meta.error ? <ErrorState error={meta.error} />
    : !meta.data ? <Loading />
    : <PlaylistsForm key={tab} kind={tab} meta={meta.data} />;

  return (
    <>
      <PageHeader title="Recipes">Pick a recipe, set the sliders, then add the songs to your playlist.</PageHeader>
      <RecipeChips active={tab} />
      {content}
    </>
  );
}

/** Each type keeps its own form while you switch tabs (the forms live in this module, not the tab). */
const saved: Partial<Record<FormKind, PlaylistRequest>> = {};

function PlaylistsForm({ kind, meta }: { kind: FormKind; meta: PlaylistsMeta }) {
  const [form, setForm] = useState(() => saved[kind] ?? defaults(meta)[kind]);
  const set = (changes: Partial<PlaylistRequest>) =>
    setForm((f) => {
      const next = { ...f, ...changes };
      saved[kind] = next;
      return next;
    });

  const request = useDebounced(form);
  const preview = useQuery({
    queryKey: ["playlist-preview", request],
    queryFn: () => previewPlaylist(request),
    placeholderData: keepPreviousData,
  });
  return (
    <RecipeCards
      tab={kind}
      request={request}
      preview={preview}
      loadingText={kind === "binges" ? "Finding binges…" : undefined}
      onReset={() => {
        delete saved[kind];
        setForm(defaults(meta)[kind]);
      }}
      settings={
        <>
          {kind === "slot" && <SlotForm meta={meta} form={form} set={set} />}
          {kind === "discoveries" && <DiscoveriesForm meta={meta} form={form} set={set} />}
          {kind === "binges" && <BingesForm meta={meta} form={form} set={set} />}
        </>
      }
    />
  );
}

/**
 * A recipe's layout (7v2 2.02): settings card beside the Results · Preview card, the add bar under both, then
 * Create on Spotify until chunk 6. `request` null = nothing run yet (SQL before Run query).
 */
function RecipeCards({
  tab, settings, request, preview, loadingText, onReset, idle,
}: {
  tab: Tab;
  settings: ReactNode;
  request: PlaylistRequest | null;
  preview: UseQueryResult<PlaylistPreview>;
  loadingText?: string;
  onReset?: () => void;
  /** Shown in Results before anything has run. */
  idle?: ReactNode;
}) {
  const data = request !== null ? preview.data : undefined;
  const ready = data && data.title !== undefined && !data.warning && !data.missing?.length ? data : null;
  const rows = ready?.songs ?? [];
  const selection = useSelection(rows.length, rows);
  const { add, dialog } = useAddToPlaylist();
  const scope = ready?.title ?? RECIPES[tab].label;

  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        <Card title={`${RECIPES[tab].label} settings`} range="Recipe" className={styles.settings}>
          <div className={styles.stack}>{settings}</div>
        </Card>
        <Card title="Results" range="Preview" className={styles.results}>
          {request === null ? (
            idle
          ) : preview.error ? (
            <ErrorState error={preview.error} />
          ) : !data || data.title === undefined ? (
            <Loading text={loadingText} />
          ) : data.missing?.length ? (
            <MissingColumns missing={data.missing} returned={data.returned ?? []} />
          ) : (
            <div className={preview.isFetching ? styles.stale : undefined}>
              <Preview data={data} selection={ready ? selection : undefined} onReset={onReset} />
            </div>
          )}
        </Card>
      </div>
      {tab !== "ai" && (
        <AddBar
          title={`Add ${selection.size} ${selection.size === 1 ? "song" : "songs"} to your in-app playlist: ${scope}`}
          count={preview.isFetching ? 0 : selection.size}
          onAdd={() => add(toSongs(selection.picked(rows), undefined, `${RECIPES[tab].label} recipe: ${scope}`))}
        />
      )}
      {dialog}
      {ready && request && <CreateOnSpotify request={request} preview={ready} />}
    </div>
  );
}

/** The SQL type: a read-only query that returns `artist` and `track`, previewed on click (a half-typed query only errors). */
let savedSql = "";

function SqlPlaylist({ initial, example }: { initial: string; example: string }) {
  const hosted = !useAuth().local;
  if (hosted) return <HostedSqlPlaylist initial={example} />;
  return <TypedSqlPlaylist initial={initial} />;
}

/** The hosted SQL tab: pick one of the owner's pre-defined queries; nothing can be typed. Create shows the refusal. */
const sqlIdle = <p className={styles.intro}>Run a query to see its songs here.</p>;

/** AI (7v2 2.06–2.08): the Coming soon card (#32) in the Results card; nothing to set yet. */
function AiRecipe() {
  const none = useQuery({ queryKey: ["ai-recipe"], queryFn: () => null as unknown as PlaylistPreview, enabled: false });
  return (
    <RecipeCards
      tab="ai"
      request={null}
      preview={none}
      idle={<AiPlaylistComingSoon />}
      settings={<p className={styles.intro}>Describe a mood, a time or a memory. Settings arrive with the AI recipe.</p>}
    />
  );
}

function HostedSqlPlaylist({ initial }: { initial: string }) {
  const meta = useQuery({ queryKey: ["sql-meta"], queryFn: fetchSqlMeta });
  const names = Object.keys(meta.data?.examples ?? {});
  const [chosen, setChosen] = useState(initial);
  const example = names.includes(chosen) ? chosen : (names[0] ?? "");
  const [request, setRequest] = useState<PlaylistRequest | null>(() => (initial ? exampleRequest(initial) : null));
  const preview = useQuery({ queryKey: ["playlist-preview", request], queryFn: () => previewPlaylist(request!), enabled: request !== null });

  if (meta.error) return <ErrorState error={meta.error} />;
  if (!meta.data) return <Loading />;
  return (
    <RecipeCards tab="sql" request={request} preview={preview} idle={sqlIdle} settings={<>
      <p className={styles.intro}>Pick a query from the Analyst page. It needs to return artist and track columns; any other columns show up in the preview.</p>
      <label className={sqlStyles.label}>
        SQL query
        <select
          className={`${sqlStyles.field} ${sqlStyles.select}`}
          value={example}
          onChange={(e) => {
            setChosen(e.target.value);
            setRequest(null);
          }}
        >
          {names.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        <span className="caption">On this site you can run these queries but not write your own.</span>
      </label>
      <pre className={`${sqlStyles.field} ${sqlStyles.editor}`} aria-label="SQL for the chosen query">
        {meta.data.examples[example]}
      </pre>
      <div className={sqlStyles.actions}>
        <Button variant="primary" onClick={() => setRequest(exampleRequest(example))} disabled={preview.isFetching || !example}>
          Run query
        </Button>
      </div>
    </>} />
  );
}

function TypedSqlPlaylist({ initial }: { initial: string }) {
  const [sql, setSql] = useState(() => initial || savedSql);
  const [request, setRequest] = useState<PlaylistRequest | null>(() => (initial.trim() ? sqlRequest(initial) : null));
  const preview = useQuery({ queryKey: ["playlist-preview", request], queryFn: () => previewPlaylist(request!), enabled: request !== null });

  const submit = () => sql.trim() && setRequest(sqlRequest(sql));

  const missing = preview.data?.missing?.length ? preview.data : null;
  return (
    <RecipeCards tab="sql" request={request} preview={preview} idle={sqlIdle} settings={<>
      <p className={styles.intro}>Paste a query from the Analyst page. It needs to return artist and track columns; any other columns show up in the preview.</p>
      <label className={sqlStyles.label}>
        SQL query
        <textarea
          className={`${sqlStyles.field} ${sqlStyles.editor}`}
          style={missing ? { borderColor: "var(--coral)" } : undefined}
          aria-invalid={missing ? true : undefined}
          value={sql}
          spellCheck={false}
          placeholder="SELECT artist_name AS artist, track_name AS track, COUNT(*) AS plays FROM v_plays GROUP BY track_key ORDER BY plays DESC LIMIT 50"
          onChange={(e) => {
            setSql(e.target.value);
            savedSql = e.target.value;
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              submit();
            }
          }}
        />
        <span className="caption">
          {missing ? "This query doesn't return artist and track columns." : "Read-only. Runs against your scrobbles, the same database as the Analyst page. Up to 100 tracks, in query order."}
        </span>
      </label>
      <div className={sqlStyles.actions}>
        <Button variant="primary" onClick={submit} disabled={preview.isFetching}>
          Run query
        </Button>
        <Button
          onClick={() => {
            setSql("");
            savedSql = "";
            setRequest(null);
          }}
        >
          Clear
        </Button>
      </div>
    </>} />
  );
}

const sqlRequest = (sql: string): PlaylistRequest => ({ kind: "sql", sql, size: 100, min_plays: 1 });
const exampleRequest = (example: string): PlaylistRequest => ({ kind: "sql", example, size: 100, min_plays: 1 });

/** Figma "SQL - Missing Columns": names what the query returned, so the fix (rename with AS) is plain. */
function MissingColumns({ missing, returned }: { missing: string[]; returned: string[] }) {
  const list = (cols: string[]) => cols.map((c, i) => (
    <Fragment key={c}>
      {i > 0 && (i === returned.length - 1 ? " and " : ", ")}
      <code>{c}</code>
    </Fragment>
  ));
  return (
    <Notice tone="error">
      <strong>Missing {missing.length > 1 ? "columns" : "column"}</strong>
      <br />
      The query needs to return {list(missing)} {missing.length > 1 ? "columns" : "column"}. It returned {list(returned)}.
    </Notice>
  );
}

type FormProps = { meta: PlaylistsMeta; form: PlaylistRequest; set: (changes: Partial<PlaylistRequest>) => void };

const hour = (h: number) => `${h}:00`;
const songs = (n: number) => `${n} songs`;

function SlotForm({ meta, form, set }: FormProps) {
  return (
    <>
      <p className={styles.intro}>
        Tracks you play <em>more than usual</em> in a time slot, compared with your listening overall. Tracks with only a few plays are weighted down so one-offs don't
        dominate.
      </p>
      <>
        <Chips label="Day of week" format={(d) => d.slice(0, 3)} options={meta.weekdays} value={form.days!} onChange={(days) => set({ days })} />
        <div className={styles.stack}>
          <SpanPicker meta={meta} form={form} set={set} />
        </div>
      </>
      <>
        <RangeSlider label="Hours (local time)" help="End is exclusive: 17–19 means 5:00pm to 6:59pm." min={0} max={24} value={form.hours!} format={hour} onChange={(hours) => set({ hours })} />
        <Slider label="Min. plays in the slot" help="Higher = only tracks you've played in this slot repeatedly." min={1} max={10} value={form.min_plays} onChange={(min_plays) => set({ min_plays })} />
        <Slider label="Playlist length" min={10} max={100} step={5} value={form.size} format={songs} onChange={(size) => set({ size })} />
      </>
    </>
  );
}

/** "Listening from" chips; Custom opens the Calendar popover (7v2 2.03) instead of two date inputs. */
function SpanPicker({ meta, form, set }: FormProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className={styles.spanField}>
      <ChipGroup label="Listening from" options={meta.spans} value={form.span!} onChange={(span) => (span === "Custom" ? setOpen(true) : set({ span }))} />
      {form.span === "Custom" && (
        <button type="button" className={styles.dateButton} onClick={() => setOpen(true)}>
          {formatDayMonthYear(form.since!)} – {formatDayMonthYear(form.until!)}
        </button>
      )}
      {open && (
        <CalendarPopover
          value={{ start: form.since ?? meta.first, end: form.until ?? meta.last }}
          min={meta.first}
          max={meta.last}
          onCancel={() => setOpen(false)}
          onApply={(r) => {
            set({ span: "Custom", since: r.start, until: r.end });
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

function DiscoveriesForm({ meta, form, set }: FormProps) {
  const first = Number(meta.first.slice(0, 4));
  const last = Number(meta.last.slice(0, 4));
  const years = Array.from({ length: last - first + 1 }, (_, i) => last - i);
  return (
    <>
      <p className={styles.intro}>Songs you heard for the first time in a given year.</p>
      <>
        <div className={styles.stack}>
          <Field label="Year">
            <select className={styles.input} value={form.year} onChange={(e) => set({ year: Number(e.target.value) })}>
              {years.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </Field>
          <ChipGroup label="Pick the songs" options={["year", "ever"] as const} format={(r) => meta.rank_by[r]} value={form.rank_by!} onChange={(rank_by) => set({ rank_by })} />
        </div>
        <ChipGroup label="Playlist order" options={meta.discovery_orders} value={form.order!} onChange={(order) => set({ order })} />
      </>
      <>
        <Slider label="Min. plays" help="Drop songs you only heard once." min={1} max={10} value={form.min_plays} onChange={(min_plays) => set({ min_plays })} />
        <Slider label="Playlist length" min={10} max={100} step={5} value={form.size} format={songs} onChange={(size) => set({ size })} />
      </>
    </>
  );
}

function BingesForm({ meta, form, set }: FormProps) {
  const windows = meta.windows.map(String);
  return (
    <>
      <p className={styles.intro}>Songs you played on repeat in a short burst. Every binge is listed with its dates.</p>
      <>
        <ChipGroup label="Binge window" options={windows} format={(d) => (d === "1" ? "1 day" : `${d} days`)} value={String(form.window_days)} onChange={(d) => set({ window_days: Number(d) })} />
        <ChipGroup
          label="Playlist order"
          options={Object.keys(meta.binge_orders) as BingeOrder[]}
          format={(o) => meta.binge_orders[o]}
          value={form.binge_order!}
          onChange={(binge_order) => set({ binge_order })}
        />
      </>
      <>
        <RangeSlider label="Years" min={Number(meta.first.slice(0, 4))} max={Number(meta.last.slice(0, 4))} value={form.years!} onChange={(years) => set({ years })} />
        <Slider label="Min. plays in the window" help="A binge = at least this many plays of one song within the window." min={3} max={30} value={form.min_plays} onChange={(min_plays) => set({ min_plays })} />
        <Slider label="Playlist length" min={10} max={100} step={5} value={form.size} format={songs} onChange={(size) => set({ size })} />
      </>
    </>
  );
}

type Row = Record<string, string | number | null>;

/** `onReset` (the form recipes): a warning shows the No results state (7v2 2.10) with Reset filters. */
function Preview({ data, selection, onReset }: { data: PlaylistPreview; selection?: Selection; onReset?: () => void }) {
  const columns: Column<Row>[] = (data.columns ?? []).map((c) => ({
    key: c.key,
    label: c.label,
    help: c.help ?? undefined,
    kind: c.kind === "number" ? "number" : undefined,
    align: c.kind === "lift" ? "right" : undefined,
    render:
      c.kind === "lift"
        ? (r) => (r[c.key] === null ? "" : `${(r[c.key] as number).toFixed(1)}×`)
        : c.kind === "date"
          ? (r) => (r[c.key] === null ? "" : formatDayMonthYear(r[c.key] as string))
          : undefined,
  }));
  return (
    <div className={styles.stack}>
      {data.note && <Notice>{inline(data.note)}</Notice>}
      {!data.warning && <p className={styles.intro}>{data.title ? `${data.title} · ${data.caption}` : data.caption}</p>}
      {data.warning && onReset ? (
        <div className={styles.noResults} role="status">
          <strong>No songs match these filters</strong>
          <p>{data.warning}</p>
          <Button onClick={onReset}>Reset filters</Button>
        </div>
      ) : data.warning ? (
        <Notice tone="warning">{data.warning}</Notice>
      ) : (
        <>
          {data.info && <Notice>{inline(data.info)}</Notice>}
          {selection && <SelectionLine selection={selection} />}
          <DataTable rows={data.rows!} columns={columns} maxHeight={420} selection={selection} rowLabel={(r) => `${r.artist} – ${r.track}`} />
        </>
      )}
    </div>
  );
}

type CreateState =
  | { status: "idle" }
  | { status: "running"; fraction: number; message: string }
  | { status: "done"; event: Extract<CreateEvent, { event: "done" }> }
  | { status: "error"; message: string }
  | { status: "refused"; message: string };

function CreateOnSpotify({ request, preview }: { request: PlaylistRequest; preview: PlaylistPreview }) {
  // On the hosted site nobody can create a playlist, so there is no Spotify to check: the button explains it when clicked.
  const hosted = !useAuth().local;
  const spotify = useQuery({ queryKey: ["spotify-status"], queryFn: fetchSpotifyStatus, enabled: !hosted });
  const [name, setName] = useState(preview.name!);
  const [isPublic, setPublic] = useState(false);
  const [state, setState] = useState<CreateState>({ status: "idle" });

  // A new default name (another slot, year or span) replaces the typed one, as Streamlit's keyed input does.
  useEffect(() => setName(preview.name!), [preview.name]);

  const create = () => {
    setState({ status: "running", fraction: 0, message: "Matching tracks on Spotify…" });
    createPlaylist({ ...request, name, public: isPublic }, (e) => {
      if (e.event === "progress") setState({ status: "running", fraction: e.fraction, message: e.message });
      else if (e.event === "done") setState({ status: "done", event: e });
      else setState({ status: "error", message: e.message });
    }).catch((e: Error) => setState(e instanceof ApiError && e.kind === "refused" ? { status: "refused", message: e.message } : { status: "error", message: e.message }));
  };

  return (
    <div className={`${styles.stack} ${styles.section}`}>
      {spotify.error ? (
        <ErrorState error={spotify.error} />
      ) : !hosted && !spotify.data ? null : !hosted && !spotify.data?.connected ? (
        <Notice>
          Connect Spotify once from the terminal: add <code>SPOTIFY_CLIENT_ID</code> to <code>.env</code>, then run <code>uv run rain-in-my-head spotify-login</code>. See the
          README for creating the Spotify app.
        </Notice>
      ) : (
        <>
          <div className={styles.createBar}>
            <div className={styles.createTitle}>
              <strong>{preview.title}</strong>
              <span className="caption">{preview.rows?.length ?? 0} songs</span>
            </div>
            <input className={styles.input} aria-label="Playlist name" value={name} onChange={(e) => setName(e.target.value)} />
            <label className={styles.toggle}>
              <input type="checkbox" role="switch" checked={isPublic} onChange={(e) => setPublic(e.target.checked)} />
              Public playlist
            </label>
            <Button variant="primary" onClick={create} disabled={state.status === "running" || !name.trim()}>
              Create on Spotify
            </Button>
          </div>
          {state.status === "running" && (
            <div className={styles.progress} role="progressbar" aria-valuenow={Math.round(state.fraction * 100)} aria-valuemin={0} aria-valuemax={100}>
              <span className="caption">{state.message}</span>
              <div className={styles.bar}>
                <span style={{ width: `${state.fraction * 100}%` }} />
              </div>
            </div>
          )}
          {state.status === "refused" && <Notice>{state.message}</Notice>}
          {state.status === "error" && <Notice tone="error">{state.message}</Notice>}
          {state.status === "done" && (
            <>
              <Notice tone="success">
                Created <strong>{state.event.name}</strong> with {state.event.count} tracks:{" "}
                <a href={state.event.url} target="_blank" rel="noreferrer">
                  open in Spotify
                </a>
              </Notice>
              {state.event.misses.length > 0 && (
                <details className={styles.expander}>
                  <summary>{state.event.misses.length} tracks had no Spotify match and were skipped</summary>
                  <DataTable
                    rows={state.event.misses}
                    columns={[
                      { key: "artist", label: "artist" },
                      { key: "track", label: "track" },
                    ]}
                    maxHeight={300}
                  />
                </details>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
