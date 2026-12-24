// Settings › Load your data (openspec design-settings-data): runs the CLI's fetch, build and enrich steps in the
// background on the owner's Mac, one at a time, with the latest log lines. Every page's data refreshes after a job.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { fetchDataStatus, startDataJob, type DataJobKind } from "../api";
import { Button, Card, ErrorState, Loading, Notice } from "../components/ui";
import { formatDateTime } from "../format";
import styles from "./SettingsData.module.css";

const JOBS: { kind: DataJobKind; label: string; help: string }[] = [
  { kind: "fetch", label: "Fetch new scrobbles", help: "Downloads plays since the last fetch from Last.fm." },
  { kind: "build", label: "Rebuild database", help: "Loads the downloaded plays into the database the pages read." },
  { kind: "enrich", label: "Enrich tags", help: "Looks up genres and details for up to 500 songs and artists." },
];
const LABEL: Record<string, string> = { ...Object.fromEntries(JOBS.map((j) => [j.kind, j.label])), listener: "Loading a listener" };
const when = (seconds: number | null) => (seconds ? formatDateTime(new Date(seconds * 1000).toISOString()) : "never");

export default function LoadData() {
  const client = useQueryClient();
  const status = useQuery({
    queryKey: ["data-status"],
    queryFn: fetchDataStatus,
    refetchInterval: (q) => (q.state.data?.job?.status === "running" ? 1000 : false),
  });
  const start = useMutation({ mutationFn: startDataJob, onSuccess: () => client.invalidateQueries({ queryKey: ["data-status"] }) });
  const job = status.data?.job;
  const running = job?.status === "running" || start.isPending;

  // When a job ends, refresh every page's data.
  const was = useRef(job?.status);
  useEffect(() => {
    if (was.current === "running" && job && job.status !== "running") void client.invalidateQueries();
    was.current = job?.status;
  }, [job, client]);

  if (status.error) return <ErrorState error={status.error} />;
  if (!status.data) return <Loading />;
  const d = status.data;
  return (
    <Card title="Load your data" range="Owner only" className={styles.card}>
      <div className={styles.stack}>
        <dl className={styles.facts}>
          <dt>Last scrobble</dt>
          <dd>{d.last_play ? formatDateTime(d.last_play) : "none yet"}</dd>
          <dt>Last fetched</dt>
          <dd>{when(d.fetched_at)}</dd>
          <dt>Database built</dt>
          <dd>{when(d.built_at)}</dd>
        </dl>
        <div className={styles.row}>
          {JOBS.map((j) => (
            <Button key={j.kind} variant={j.kind === "fetch" ? "primary" : undefined} disabled={running} title={j.help} onClick={() => start.mutate(j.kind)}>
              {j.label}
            </Button>
          ))}
        </div>
        <p className="caption">Fetch, then Rebuild, to see new plays. Enrich fills in genres; run it again for more. One job runs at a time.</p>
        {start.error && <ErrorState error={start.error} />}
        {job && (
          <div className={styles.stack} aria-live="polite">
            <p>
              <strong>{LABEL[job.kind]}</strong>:{" "}
              {job.status === "running" ? "running…" : job.status === "done" ? <span className={styles.ok}>{job.result}</span> : "failed"}
            </p>
            {job.status === "failed" && <Notice tone="error">{job.result}</Notice>}
            {job.lines.length > 0 && <pre className={styles.log}>{job.lines.join("\n")}</pre>}
          </div>
        )}
      </div>
    </Card>
  );
}
