// Not found (Figma 7v2 5.04, openspec design-account-pages): an upturned umbrella, washed away.
import { Link } from "react-router";
import ui from "../components/ui.module.css";
import styles from "./NotFound.module.css";

export default function NotFound() {
  return (
    <div className={styles.page}>
      <svg className={styles.umbrella} viewBox="0 0 120 104" aria-hidden>
        {/* canopy, upside down: a bowl with a scalloped rim on top */}
        <path d="M10 44 Q 22 50 35 44 Q 47 50 60 44 Q 72 50 85 44 Q 97 50 110 44 C 108 72, 84 84, 60 84 C 36 84, 12 72, 10 44 Z" fill="var(--dusk)" />
        {/* ribs */}
        <path d="M60 84 L35 46 M60 84 L60 46 M60 84 L85 46" stroke="var(--surface, #fff)" strokeOpacity="0.35" strokeWidth="1.5" fill="none" />
        {/* shaft and hooked handle, pointing up */}
        <path d="M60 84 V 18 Q 60 8 69 8 Q 78 8 78 17" fill="none" stroke="var(--text)" strokeWidth="2.5" strokeLinecap="round" />
        {/* water */}
        <path d="M14 98 q 8 -5 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <h1 className={styles.title}>Not found</h1>
      <p className={styles.text}>404 · this page got washed away.</p>
      <div className={styles.actions}>
        <Link className={ui.primary} to="/">Go home</Link>
        <Link className={ui.secondary} to="/browse">Open Browse</Link>
      </div>
    </div>
  );
}
