// Storm: full-window rain with optional sound (Figma 7v2 frame 0.2 · Rain sounds · Storm; specs/007-storm-mode,
// openspec storm-page). Escape goes back. The rain is the two exported "Storm / Rain" layers looping in CSS. Rain and
// Thunder are separate switches, each with its own volume, and both are off whenever the page opens,
// so nothing plays until someone chooses it.
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { createStorm, type Storm as StormSound } from "../storm/sound";
import styles from "./Storm.module.css";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const between = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

interface ControlProps {
  name: "Rain" | "Thunder";
  on: boolean;
  volume: number;
  onToggle: () => void;
  onVolume: (v: number) => void;
}

function SoundControl({ name, on, volume, onToggle, onVolume }: ControlProps) {
  const label = name === "Rain" ? "Rain sound" : "Thunder";
  return (
    <div className={styles.sound}>
      <button type="button" className={on ? styles.toggleOn : styles.toggleOff} aria-pressed={on} onClick={onToggle}>
        <span className={styles.dot} aria-hidden />
        {label}: {on ? "On" : "Off"}
      </button>
      <label className={on ? styles.volume : `${styles.volume} ${styles.asleep}`}>
        Volume<span className={styles.visuallyHidden}> for {name}</span>
        <input
          type="range"
          min={0}
          max={100}
          value={volume}
          disabled={!on}
          title={on ? undefined : `Turn on ${label} to change its volume`}
          onChange={(e) => onVolume(Number(e.target.value))}
        />
        <span className={styles.value} aria-hidden>
          {volume}
        </span>
      </label>
    </div>
  );
}

export default function Storm() {
  const [rain, setRain] = useState(false);
  const [thunder, setThunder] = useState(false);
  const [rainVolume, setRainVolume] = useState(60);
  const [thunderVolume, setThunderVolume] = useState(60);
  const [strike, setStrike] = useState(0);
  const sound = useRef<StormSound | null>(null);

  // Audio starts from the click itself (browsers only allow audio after a gesture) and closes once
  // both switches are off or the page is left.
  const toggle = (which: "rain" | "thunder") => {
    const nextRain = which === "rain" ? !rain : rain;
    const nextThunder = which === "thunder" ? !thunder : thunder;
    if (nextRain || nextThunder) {
      sound.current ??= createStorm();
    } else {
      sound.current?.close();
      sound.current = null;
    }
    setRain(nextRain);
    setThunder(nextThunder);
  };
  useEffect(() => () => sound.current?.close(), []);

  // Escape goes back where the visitor came from, or home if Storm was opened directly. Leaving the page
  // unmounts it, which closes the audio.
  const navigate = useNavigate();
  const { key } = useLocation();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (key === "default") navigate("/", { viewTransition: true });
      else navigate(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [key, navigate]);
  useEffect(() => {
    sound.current?.setRain(rain ? rainVolume / 100 : 0);
  }, [rain, rainVolume]);
  useEffect(() => {
    sound.current?.setThunder(thunder ? thunderVolume / 100 : 0);
  }, [thunder, thunderVolume]);

  // Lightning every 6–14 s while Thunder is on, then thunder a moment later.
  useEffect(() => {
    if (!thunder) return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(() => {
        if (!reducedMotion()) setStrike((n) => n + 1);
        timer = setTimeout(() => {
          sound.current?.thunder();
          schedule();
        }, between(400, 1500));
      }, between(6000, 14000));
    };
    schedule();
    return () => clearTimeout(timer);
  }, [thunder]);

  return (
    <>
      <h1 className={styles.visuallyHidden}>Storm</h1>
      <div className={styles.rain} aria-hidden>
        <div className={styles.far} />
        <div className={styles.near} />
        {strike > 0 && <div key={strike} className={styles.flash} data-testid="flash" />}
      </div>

      <div className={styles.controls}>
        <div className={styles.sounds}>
          <SoundControl name="Rain" on={rain} volume={rainVolume} onToggle={() => toggle("rain")} onVolume={setRainVolume} />
          <SoundControl name="Thunder" on={thunder} volume={thunderVolume} onToggle={() => toggle("thunder")} onVolume={setThunderVolume} />
        </div>
        <p className={styles.hint}>Press Esc or click the cloud to go back</p>
      </div>
    </>
  );
}
