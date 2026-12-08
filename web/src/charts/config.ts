// Shared Vega-Lite config: the dark theme for every chart. .streamlit/config.toml and
// dashboard/views/overview.py mirror these colours (constitution VI).
import type { Config } from "vega-lite";

// Figma 7v2 chart colours (approved 2026-12-04). Every series is at least 3:1 on the card (#0C0E12).
export const RAIN = "#91B8EF";
export const RAIN_BRIGHT = "#B1D2FF"; // the selected bar
export const DUSK = "#B285BC";
export const MIST = "#E1E5EA"; // third genre line, drawn dashed
// Genre lines: Rain, Dusk, white dashed (Figma), then the earlier moss, ember and plum steps.
export const GENRE_COLORS = [RAIN, DUSK, MIST, "#2FA36B", "#D0662E", "#C25BB8"];
// Heatmap: Card to Rain bright in 10 steps (Streamlit needs exactly 10).
export const RAIN_RAMP = ["#1C2026", "#2D343E", "#3D4856", "#4E5B6E", "#5E6F86", "#6F839F", "#7F97B7", "#90AACF", "#A0BEE7", "#B1D2FF"];
export const RAIN_DIM = "#506A90"; // unselected bars while a period is selected (3.5:1 on the card)
// Kept for callers that name the old series; both now draw in the 7v2 colours.
export const NIGHT = DUSK;
export const BOLT = MIST;
export const PAGE = "#16181C";

const TEXT = "#E1E5EA";
const MUTED = "#A5ABB4";
const GRID = "#2A2E35";
const MONO = '"Atkinson Hyperlegible Mono", ui-monospace, monospace';
const FONT = '"Syne", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

export const chartConfig: Config = {
  background: "transparent",
  font: FONT,
  padding: { left: 0, right: 0, top: 4, bottom: 0 },
  view: { stroke: null },
  title: { color: TEXT, fontSize: 16, fontWeight: 600, anchor: "start", offset: 12, font: FONT },
  axis: {
    labelColor: MUTED,
    titleColor: MUTED,
    labelFontSize: 12,
    titleFontSize: 12,
    titleFontWeight: 400,
    gridColor: GRID,
    domainColor: GRID,
    tickColor: GRID,
    labelFont: FONT,
    titleFont: FONT,
  },
  // Figma 7v2 Chart pieces: x labels in Product/Mono small, caps.
  axisX: { grid: false, labelFont: MONO, labelFontSize: 11, labelFontWeight: 500 },
  legend: { labelColor: MUTED, titleColor: MUTED, labelFontSize: 12, titleFontSize: 12, titleFontWeight: 400 },
  range: { category: GENRE_COLORS, ramp: RAIN_RAMP },
  bar: { color: RAIN },
  line: { color: RAIN },
};
