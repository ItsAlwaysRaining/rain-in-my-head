// Not found (Figma 7v2 5.04, openspec design-account-pages): an upturned umbrella, washed away.
import { Link } from "react-router";
import ui from "../components/ui.module.css";
import styles from "./NotFound.module.css";

export default function NotFound() {
  return (
    <div className={styles.page}>
      <svg className={styles.umbrella} viewBox="0 0 120 90" aria-hidden>
        <path d="M8 34 C 30 78, 92 84, 112 46 L 104 50 L 98 44 L 90 52 L 82 46 L 74 54 L 66 48 L 58 56 L 50 50 L 42 56 L 34 48 L 26 52 L 18 42 Z" fill="var(--dusk)" />
        <path d="M60 52 L 74 10 Q 76 4 82 6" fill="none" stroke="var(--text)" strokeWidth="2" strokeLinecap="round" />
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
