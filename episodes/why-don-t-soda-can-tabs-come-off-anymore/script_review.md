# Script Review: Why Don't Soda Can Tabs Come Off Anymore?

**Stage:** script_review  
**Result:** PASS with corrections  
**Files updated:**
- `episodes/why-don-t-soda-can-tabs-come-off-anymore/script.md`
- `episodes/why-don-t-soda-can-tabs-come-off-anymore/episode.json`
- `episodes/why-don-t-soda-can-tabs-come-off-anymore/script_review.md`

## Scope
Reviewed `script.md` against `AGENTS.md`, `docs/channel-bible.md`, and the episode's `research.md` ledger. The goal was to keep the story tight, factual, TTS-friendly, and within the 35–45 second target.

## Corrections Made
- **Dedicated TTS section:** Added `## Voiceover (Final)` containing only spoken lines. Removed the old prose `## Narration` block so TTS extraction has a single unambiguous source.
- **Metadata accuracy:** Corrected the spoken word count from 91 to 106 and updated beat word counts to match the final narration.
- **Stage metadata:** Updated `Status` from `script_writing` to `script_review` in the script file, and marked `script_review` complete in `episode.json`.
- **Factual alignment:** Confirmed the script uses only claims already verified in `research.md` (C1, C2, C3, C5, C7). No new facts were introduced.
- **Caveat preservation:** Kept “can dip” rather than “always dips” for the ending, matching the research's design trade-off language.
- **Clarity and pacing:** Kept the 4-beat structure because it still satisfies the channel's hook → setup → mechanism → payoff requirements without padding.

## Compliance Checks
- **Hook:** The first line names the surprising historical behavior directly in the first 1–2 seconds. No generic intro.
- **Language:** Natural American English, short sentences, concrete imagery.
- **Length:** 106 spoken words, within the 75–115 target for a 35–45 second Short.
- **Research integrity:** Every retained claim maps to the `research.md` ledger. The injury/litter language is broad but supported by C2 and C3.
- **Originality:** No competitor wording, shot-for-shot copying, or distinctive signature metaphor was detected.
- **TTS readiness:** The `Voiceover (Final)` section contains only spoken lines with no labels, timestamps, or stage directions.

## Remaining Risk / Next Stage Notes
- Actual TTS duration will be the authoritative timing source. If the final audio falls outside 35–45 seconds, the storyboard/scene stage should retime rather than re-extracting new facts.
- The “beaches / cutting bare feet / confusing animals” line is the most emotionally loaded beat. It is supported by C2, but the storyboard should keep the visual tone clean and avoid graphic depictions.
- If the TTS engine renders “1960s” awkwardly, the pronunciation note recommends “Nineteen sixties.”