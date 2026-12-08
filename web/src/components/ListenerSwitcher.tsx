// "Listening as" in the header (Figma 7v2 6.01, openspec design-listeners): shown on the owner's Mac once another
// listener is loaded. Choosing one sets the listener cookie and refetches every page's data.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchListeners, setListenerCookie } from "../api";
import { useAuth } from "../auth";
import styles from "./ListenerSwitcher.module.css";

export function ListenerSwitcher() {
  const auth = useAuth();
  const client = useQueryClient();
  const list = useQuery({ queryKey: ["listeners"], queryFn: fetchListeners, enabled: auth.local });
  const ready = list.data?.listeners.filter((l) => l.ready) ?? [];
  if (!auth.local || ready.length === 0) return null;
  return (
    <label className={styles.switcher}>
      <span className={styles.label}>Listening as</span>
      <select
        className={styles.select}
        value={list.data?.current ?? ""}
        onChange={(e) => {
          setListenerCookie(e.target.value || null);
          void client.resetQueries();
        }}
      >
        <option value="">You</option>
        {ready.map((l) => (
          <option key={l.name} value={l.name}>
            {l.display}
          </option>
        ))}
      </select>
    </label>
  );
}
