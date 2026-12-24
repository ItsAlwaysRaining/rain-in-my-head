// Settings › Last.fm API (openspec design-settings-data): whether the key and user are set, and a live check.
// The key is never sent to the page; it is set in .env on the owner's Mac.
import { useMutation, useQuery } from "@tanstack/react-query";
import { checkLastfm, fetchLastfmStatus } from "../api";
import { Button, Card, ErrorState, Loading, Notice } from "../components/ui";
import styles from "./SettingsData.module.css";

export default function LastfmSettings() {
  const status = useQuery({ queryKey: ["lastfm-status"], queryFn: fetchLastfmStatus });
  const check = useMutation({ mutationFn: checkLastfm });
  if (status.error) return <ErrorState error={status.error} />;
  if (!status.data) return <Loading />;
  const { key_set, user } = status.data;
  const ready = key_set && !!user;
  return (
    <Card title="Last.fm API" range="Owner only" className={styles.card}>
      <div className={styles.stack}>
        <dl className={styles.facts}>
          <dt>API key</dt>
          <dd>{key_set ? "Set (hidden)" : "Missing"}</dd>
          <dt>Last.fm user</dt>
          <dd>{user ?? "Missing"}</dd>
        </dl>
        {!ready && (
          <Notice>
            Add <code>LASTFM_API_KEY</code> and <code>LASTFM_USER</code> to <code>.env</code> in the project folder (see <code>.env.example</code>), then
            restart the app. Get a key at last.fm/api/account/create.
          </Notice>
        )}
        <div className={styles.row}>
          <Button variant="primary" disabled={!ready || check.isPending} onClick={() => check.mutate()}>
            {check.isPending ? "Checking…" : "Check connection"}
          </Button>
        </div>
        {check.error && <ErrorState error={check.error} />}
        {check.data &&
          (check.data.ok ? (
            <p className={styles.ok} role="status">
              Connected as {check.data.user}: {check.data.playcount.toLocaleString("en-GB")} scrobbles on Last.fm.
            </p>
          ) : (
            <Notice tone="error">{check.data.error}</Notice>
          ))}
      </div>
    </Card>
  );
}
