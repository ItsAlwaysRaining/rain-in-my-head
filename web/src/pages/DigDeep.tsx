// Dig Deep (Figma 7v2 3.01–3.06, openspec design-dig-deep), formerly Analyst: the schema beside a Write SQL card,
// then Results with add-to-playlist when the rows are songs. Errors are explained in plain words. Queries run
// read-only through /api/sql; on the hosted site only the pre-defined queries run, by name.
import { useMutation, useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { fetchSchema, fetchSqlMeta, runSql, runSqlExample, type SqlCell, type SqlResult } from "../api";
import { AddBar, SelectionLine, toSongs, useAddToPlaylist, useSelection } from "../components/AddBar";
import { DataTable, type Column } from "../components/DataTable";
import { Button, Card, ErrorState, Loading, PageHeader } from "../components/ui";
import ui from "../components/ui.module.css";
import { formatCount } from "../format";
import styles from "./DigDeep.module.css";
import Schema from "./Schema";

export default function DigDeep() {
  const [params] = useSearchParams();
  const meta = useQuery({ queryKey: ["sql-meta"], queryFn: fetchSqlMeta });
  const [sql, setSql] = useState("");
  const [example, setExample] = useState("");
  const typed = useMutation({ mutationFn: runSql });
  const named = useMutation({ mutationFn: runSqlExample });
  const hosted = meta.data?.hosted ?? false;
  const run = hosted ? named : typed;
  const names = Object.keys(meta.data?.examples ?? {});
  const chosen = hosted ? example || names[0] || "" : example;

  const submit = () => {
    if (hosted) named.mutate(chosen);
    else if (sql.trim()) typed.mutate(sql);
  };
  const failed = run.data && "error" in run.data ? run.data : null;

  return (
    <>
      <PageHeader title="Dig Deep">Explore your listening with SQL.</PageHeader>
      <div className={styles.top}>
        <SchemaCard />
        <Card title="Write SQL" range={hosted ? "Pre-defined queries" : "SQL query"} className={styles.write}>
          {meta.error ? (
            <ErrorState error={meta.error} />
          ) : !meta.data ? (
            <Loading />
          ) : (
            <div className={styles.stack}>
              <div className={ui.field}>
                <div className={ui.fieldLabel} id="sql-examples">Examples</div>
                <div className={ui.chips} role="radiogroup" aria-labelledby="sql-examples">
                  {names.map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={n === chosen}
                      className={n === chosen ? ui.chipOn : ui.chip}
                      onClick={() => {
                        setExample(n);
                        if (!hosted) setSql(meta.data.examples[n]);
                        run.reset();
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              {hosted ? (
                <>
                  <pre className={styles.editor} aria-label="SQL for the chosen query">{meta.data.examples[chosen]}</pre>
                  <span className="caption">On this site you can run these queries but not write your own.</span>
                </>
              ) : (
                <>
                  <textarea
                    className={`${styles.editor} ${failed ? styles.editorError : ""}`}
                    aria-label="SQL query"
                    aria-invalid={failed ? true : undefined}
                    value={sql}
                    spellCheck={false}
                    placeholder="SELECT artist_name, track_name, COUNT(*) AS plays FROM v_plays GROUP BY track_key ORDER BY plays DESC LIMIT 25"
                    onChange={(e) => {
                      setSql(e.target.value);
                      if (example && e.target.value !== meta.data.examples[example]) setExample("");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                        e.preventDefault();
                        submit();
                      }
                    }}
                  />
                  {failed ? <span className={styles.hint}>{hint(failed)}</span> : <span className="caption">Read-only. Run with the button or ⌘/Ctrl + Enter.</span>}
                </>
              )}
              <div className={styles.actions}>
                <Button variant="primary" onClick={submit} disabled={run.isPending || (hosted ? !chosen : !sql.trim())}>
                  Run query
                </Button>
                {!hosted && (
                  <Button
                    onClick={() => {
                      setSql("");
                      setExample("");
                      run.reset();
                    }}
                  >
                    Clear
                  </Button>
                )}
              </div>
            </div>
          )}
        </Card>
      </div>
      <MapCard initiallyOpen={params.get("schema") === "open"} />
      {(run.isPending || run.data || run.error) && (
        <Results
          pending={run.isPending}
          error={run.error}
          data={run.data}
          handOff={hosted ? { example: named.variables ?? chosen } : { sql: typed.variables ?? sql }}
        />
      )}
    </>
  );
}

/** The schema list (3.01). */
function SchemaCard() {
  const schema = useQuery({ queryKey: ["schema-list"], queryFn: fetchSchema });
  return (
    <Card title="Database schema" range="Read only" className={styles.schema}>
      {schema.error ? (
        <ErrorState error={schema.error} />
      ) : !schema.data ? (
        <Loading />
      ) : (
        <ul className={styles.objects}>
          {[...schema.data.objects].sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "table" ? -1 : 1)).map((o) => (
            <li key={o.name}>
              <code className={styles.object}>{o.name}</code>
              {o.kind === "view" && <span className={styles.view}> view</span>}
              <div className={styles.columns}>{o.columns.map((c) => c.name).join(" · ")}</div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** The draggable schema map in its own card, collapsed until its header is clicked (3.01b; owner request). */
function MapCard({ initiallyOpen }: { initiallyOpen: boolean }) {
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <section className={`${ui.card} ${styles.mapCard}`}>
      <button type="button" className={styles.mapHeader} aria-expanded={open} aria-controls="schema-map" onClick={() => setOpen(!open)}>
        <span className={ui.cardTitle}>
          <h3>Schema map</h3>
          <span className={ui.range}>{open ? "Drag a card by its header to move it" : "Every table and how they link"}</span>
        </span>
        <svg className={`${styles.chevron} ${open ? styles.chevronOpen : ""}`} viewBox="0 0 24 24" aria-hidden>
          <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div id="schema-map" className={styles.map}>
          <Schema />
        </div>
      )}
    </section>
  );
}

type Failure = Extract<SqlResult, { error: string }>;

const TITLES: Record<string, string> = {
  syntax: "Syntax error",
  timeout: "Query timeout",
  unknown_column: "Unknown column",
  missing_from: "Missing FROM",
};

/** The one line under the editor. */
function hint(f: Failure): string {
  if (f.kind === "syntax") return f.near ? `Syntax error near "${f.near}" on line ${f.line}.` : `The query ends too early (line ${f.line}).`;
  if (f.kind === "timeout") return "The query took more than 10 seconds.";
  if (f.kind === "unknown_column") return `There's no column called ${f.column}.`;
  if (f.kind === "missing_from") return "Add FROM and a table, such as FROM scrobbles.";
  return f.error;
}

/** The sentence in the Results card. */
function explain(f: Failure): string {
  if (f.kind === "syntax") return `Check line ${f.line} for a missing comma or a typo, then run the query again.`;
  if (f.kind === "timeout") return "It was stopped after 10 seconds. Add a LIMIT or a WHERE to narrow it, then run it again.";
  if (f.kind === "unknown_column") return `${f.column} isn't a column in these tables. Check the spelling against the schema on the left.`;
  if (f.kind === "missing_from") return "The query names columns but no table. Add FROM and a table from the schema, such as FROM scrobbles.";
  return f.error;
}

type HandOff = { sql: string } | { example: string };

/** A cell as pandas prints it: floats keep their ".0" (JSON drops it). */
const show = (value: SqlCell, isFloat: boolean) =>
  value === null ? "" : isFloat && typeof value === "number" && Number.isInteger(value) ? value.toFixed(1) : String(value);

function Results({ pending, error, data, handOff }: { pending: boolean; error: unknown; data: SqlResult | undefined; handOff: HandOff }) {
  if (pending) return <Card title="Results" range="Running" className={styles.results}><Loading text="Running the query…" /></Card>;
  if (error) return <Card title="Results" className={styles.results}><ErrorState error={error} /></Card>;
  if (!data) return null;
  if ("error" in data)
    return (
      <Card title="Results" range="Error" className={styles.results}>
        <div className={styles.failure} role="alert">
          <h2>{TITLES[data.kind ?? "other"] ?? "The query failed"}</h2>
          <p>{explain(data)}</p>
          {data.kind && data.kind !== "other" && <p className="caption">{data.error}</p>}
        </div>
      </Card>
    );
  return <Rows data={data} handOff={handOff} />;
}

function Rows({ data, handOff }: { data: Exclude<SqlResult, { error: string }>; handOff: HandOff }) {
  const navigate = useNavigate();
  const floats = new Set(data.float_columns);
  const records = useMemo(() => data.rows.map((row) => Object.fromEntries(row.map((v, i) => [String(i), v]))), [data.rows]);
  const selection = useSelection(data.rows.length, data.rows);
  const { add, dialog } = useAddToPlaylist();
  const songs = data.songs;
  const pickedSongs = songs ? selection.picked(songs).filter((s): s is NonNullable<typeof s> => s !== null) : [];
  const columns: Column<Record<string, SqlCell>>[] = data.columns.map((label, i) => {
    const numeric = data.rows.length > 0 && data.rows.every((r) => r[i] === null || typeof r[i] === "number");
    return { key: String(i), label, render: (r) => (r[i] === null ? <span className={styles.null}>None</span> : show(r[i], floats.has(i))), align: numeric ? "right" : undefined };
  });
  return (
    <>
      <Card title="Results" range={`${formatCount(data.row_count)} rows · ${data.seconds} s`} className={styles.results}>
        {songs && <SelectionLine selection={selection} />}
        <DataTable rows={records} columns={columns} maxHeight={480} sortable={!songs} selection={songs ? selection : undefined} />
        {!songs && <p className={styles.hint}>Add artist_name and track_name to SELECT so songs can go in your playlist.</p>}
        <div className={styles.actions}>
          <Button onClick={() => navigate(`/recipes?${new URLSearchParams({ type: "sql", ...handOff })}`)}>Use in Recipes</Button>
        </div>
      </Card>
      {songs && (
        <AddBar
          title={`Add ${pickedSongs.length} ${pickedSongs.length === 1 ? "song" : "songs"} to your in-app playlist: this query`}
          count={pickedSongs.length}
          onAdd={() => add(toSongs(pickedSongs, undefined, "this query").map((s) => ({ ...s, area: "Dig Deep" as const })))}
        />
      )}
      {dialog}
    </>
  );
}
