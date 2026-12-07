// Pages from the Figma prototype that aren't built yet. Each shows what's planned and links to the
// GitHub issue that tracks it (specs/005-prototype-redesign, data-model.md).
import { ComingSoon } from "../components/ComingSoon";
import { Link } from "react-router";
import { Notice, PageHeader } from "../components/ui";

/** The AI playlist's Coming soon card, shown on the AI page and on the Playlist Generator's AI tab. */
export function AiPlaylistComingSoon() {
  return (
    <ComingSoon title="Describe a playlist in your own words" issue={32}>
      Ask for a mood, a time or a memory, like “songs I binged at the end of 2023 but haven't played since”, and get a playlist built only from your
      own listening history, with a reason for every track.
    </ComingSoon>
  );
}

/** Generate Playlist (Figma 7v2, 4.01–4.10): the list you build from Browse and Recipes. Until #99 lands,
 *  recipes still preview and send from the Recipes page. */
export function Generate() {
  return (
    <>
      <PageHeader title="Generate Playlist" />
      <div style={{ marginBottom: "var(--space-5)" }}>
        <Notice>Each song is in your playlist once. Adding a song that's already here skips it, so there are no repeats.</Notice>
      </div>
      <ComingSoon title="Build one playlist from everywhere" issue={99}>
        Add songs from any Browse page or recipe, review them here, remove what doesn't fit, and send up to 200 tracks to Spotify in one go. For now, make
        a playlist from <Link to="/recipes">Recipes</Link>.
      </ComingSoon>
    </>
  );
}
