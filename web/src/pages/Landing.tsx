// Home (Figma 7v2 prototype_product, frame 0.1 · Home; openspec home-page). The hero is the 7v2 "RainyGirl"
// export (neon wordmark, cloud, figure, rain), inlined so CSS can swap which raindrops are lit, with the
// Lightning Bolt on top opening Storm. Below it, How to use walks through the four top-bar steps.
import { Link } from "react-router";
import rainyGirl from "../assets/landing/rainy-girl.svg?raw";
import styles from "./Landing.module.css";

const STEPS = [
  {
    to: "/browse",
    name: "Browse",
    title: "Browse",
    text: "Start with your charts. Click any bar, artist or genre to drill down, then add those songs to your in-app playlist.",
  },
  {
    to: "/recipes",
    name: "Recipes",
    title: "Want a ready-made mix? Try Recipes",
    text: "Time slots, your year's finds, old obsessions and AI picks, each with sliders.",
  },
  {
    to: "/dig-deep",
    name: "Dig Deep",
    title: "Need something exact? Dig Deep with SQL",
    text: "Write or pick a query over your scrobbles. Any result with artist and track can be added.",
  },
  {
    to: "/generate",
    name: "Generate Playlist",
    title: "Review your playlist",
    text: "Everything you added, in one list. Remove what you don't want, then send it to Spotify.",
  },
] as const;

export default function Landing() {
  return (
    <div className={styles.landing}>
      <h1 className={styles.visuallyHidden}>Rain in My Head</h1>
      <div className={styles.hero}>
        <div
          className={styles.art}
          role="img"
          aria-label="Rain in My Head: a storm cloud with lightning over a girl, with rain falling"
          dangerouslySetInnerHTML={{ __html: rainyGirl }}
        />
        <Link to="/storm" viewTransition className={styles.bolt} aria-label="Storm mode" title="Storm mode">
          <img src="/landing/bolt.svg" alt="" width={134} height={155} />
        </Link>
      </div>

      <section className={styles.howTo} aria-labelledby="how-to">
        <h2 id="how-to">How to use Rain in My Head</h2>
        <ol className={styles.steps}>
          {STEPS.map((s, i) => (
            <li key={s.to}>
              <Link to={s.to} className={styles.step}>
                <span className={styles.titleBar}>
                  <span className={styles.stepName}>{s.name}</span>
                  <span className={styles.stepNumber}>Step {i + 1}</span>
                </span>
                <span className={styles.body}>
                  <span className={styles.stepTitle}>
                    {i + 1} · {s.title}
                  </span>
                  <span className={styles.stepText}>{s.text}</span>
                  <span className={styles.go}>Go to {s.name} →</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
