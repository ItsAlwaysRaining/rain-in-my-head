// Settings › Listeners (Figma 7v2 6.01, openspec design-listeners): load another Last.fm user's plays on the owner's
// Mac, then pick them in the header's "Listening as" menu. Their data stays in a git-ignored folder on this Mac.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { addListener, fetchDataStatus, fetchListeners, removeListener } from "../api";
import { Button, Card, ErrorState, Loading, Notice } from "../components/ui";
import { formatDateTime } from "../format";
import styles from "./Listeners.module.css";

export default function Listeners() {
  const client = useQueryClient();
  const list = useQuery({ queryKey: ["listeners"], queryFn: fetchListeners });
  const status = useQuery({
    queryKey: ["data-status"],
    queryFn: fetchDataStatus,
    refetchInterval: (q) => (q.state.data?.job?.status === "running" ? 1000 : false),
  });
  const [name, setName] = useState("");
  const [display, setDisplay] = useState("");
  const [scope, setScope] = useState<"year" | "full">("year");
  const [confirm, setConfirm] = useState<string | null>(null);
  const add = useMutation({ mutationFn: addListener, onSuccess: () => client.invalidateQueries({ queryKey: ["data-status"] }) });
  const remove = useMutation({
    mutationFn: removeListener,
    onSuccess: () => {
      setConfirm(null);
      void client.invalidateQueries({ queryKey: ["listeners"] });
    },
  });
  const job = status.data?.job;
  const busy = job?.status === "running" || add.isPending;
  const pulling = job?.kind === "listener" ? job : null;

  // When a pull ends, the new listener appears in the list and the switcher.
  const was = useRef(job?.status);
  useEffect(() => {
    if (was.current === "running" && job && job.status !== "running") void client.invalidateQueries({ queryKey: ["listeners"] });
    was.current = job?.status;
  }, [job, client]);

  if (list.error) return <ErrorState error={list.error} />;
  if (!list.data) return <Loading />;
  const current = list.data.listeners.find((l) => l.name === list.data.current);
  const pct = pulling && pulling.total ? Math.min(100, Math.round((pulling.done / pulling.total) * 100)) : 0;

  return (
    <div className={styles.stack}>
      <Card title="Listeners" range="Owner only" className={styles.card}>
        <form
          className={styles.stack}
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) add.mutate({ name: name.trim(), display, scope });
          }}
        >
          <p className={styles.as}>Listening as: {current ? current.display : "You"}</p>
          <label className={styles.field}>
            <span className={styles.label}>Last.fm username</span>
            <input className={styles.input} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. rainyday" autoComplete="off" aria-describedby="name-hint" />
            <span id="name-hint" className="caption">Their public Last.fm name.</span>
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Display name</span>
            <input className={styles.input} value={display} onChange={(e) => setDisplay(e.target.value)} placeholder="Give it a name" aria-describedby="display-hint" />
            <span id="display-hint" className="caption">Shown in the listener switcher in the header.</span>
          </label>
          <div className={styles.choices} role="radiogroup" aria-label="How much history">
            {(
              [
                ["year", "Pull the last 1 year (default)"],
                ["full", "Full listening history (owner only, can take hours)"],
              ] as const
            ).map(([value, label]) => (
              <label key={value} className={scope === value ? styles.choiceOn : styles.choice}>
                <input type="radio" name="scope" value={value} checked={scope === value} onChange={() => setScope(value)} />
                {label}
              </label>
            ))}
          </div>
          <div>
            <Button type="submit" variant="primary" disabled={busy || !name.trim()}>
              {busy ? "Working…" : "Start pulling"}
            </Button>
          </div>
          {add.error && <ErrorState error={add.error} />}
          {pulling && (
            <div className={styles.progress} aria-live="polite">
              <div className={styles.progressHead}>
                <span>{pulling.status === "running" ? `Pulling scrobbles for ${pulling.listener}` : pulling.status === "done" ? pulling.result : "Pull failed"}</span>
                <span className={styles.count}>
                  {pulling.done.toLocaleString("en-GB")} / {pulling.total.toLocaleString("en-GB")}
                </span>
              </div>
              <div className={styles.bar} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                <div style={{ width: `${pulling.status === "done" ? 100 : pct}%` }} />
              </div>
              {pulling.status === "failed" && <Notice tone="error">{pulling.result}</Notice>}
            </div>
          )}
          <p className="caption">
            After it loads, a listener switcher appears in the header. Every page then shows that listener's data. Their plays stay on this Mac and are never
            published.
          </p>
        </form>
      </Card>

      {list.data.listeners.length > 0 && (
        <Card title="Loaded listeners" range={`${list.data.listeners.length}`} className={styles.card}>
          <ul className={styles.list}>
            {list.data.listeners.map((l) => (
              <li key={l.name} className={styles.item}>
                <div>
                  <strong>{l.display}</strong> <span className="caption">({l.name})</span>
                  <div className="caption">
                    {l.ready ? `Last play ${l.last_play ? formatDateTime(l.last_play) : "none"}` : "Not loaded yet"} · {l.scope === "year" ? "Last year" : "Full history"}
                  </div>
                </div>
                <div className={styles.actions}>
                  <Button disabled={busy} onClick={() => add.mutate({ name: l.name, display: l.display, scope: l.scope })}>
                    Update
                  </Button>
                  {confirm === l.name ? (
                    <>
                      <Button variant="primary" disabled={remove.isPending} onClick={() => remove.mutate(l.name)}>
                        Delete their data
                      </Button>
                      <Button onClick={() => setConfirm(null)}>Cancel</Button>
                    </>
                  ) : (
                    <Button disabled={busy && job?.listener === l.name} onClick={() => setConfirm(l.name)}>
                      Remove
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {remove.error && <ErrorState error={remove.error} />}
        </Card>
      )}
    </div>
  );
}
