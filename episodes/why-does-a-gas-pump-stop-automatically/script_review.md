# Script Review: Why Does a Gas Pump Stop Automatically?

**Stage:** script_review
**Result:** PASS with corrections
**Files updated:**
- `episodes/why-does-a-gas-pump-stop-automatically/script.md`
- `episodes/why-does-a-gas-pump-stop-automatically/episode.json`
- `episodes/why-does-a-gas-pump-stop-automatically/script_review.md`

## Scope

Reviewed `script.md` against `AGENTS.md`, `docs/channel-bible.md`, and the episode's `research.md` source ledger. The goal was to keep the story tight, factual, TTS-friendly, and within the 35–45 second target, while giving the TTS stage a single unambiguous source for spoken lines.

## Corrections Made

- **Dedicated TTS section:** Replaced the prose `## Narration` block with a clean `## Voiceover (Final)` section that contains only the five spoken lines (no beat labels in the spoken text, no stage directions, no word counts inline). TTS can extract this section without parsing tables or metadata.
- **Word-count correction:** The pre-review draft claimed 95 spoken words, but a clean recount of the same text came out at 120 (the draft undercounted by ~25 words, likely from treating multi-word tokens as one). The script had to be trimmed to fit the 75–115 target.
- **Narration trims (v2):**
  - Beat 1: dropped "the gas hisses" (−2 words); the visual/SFX cue already provides the hiss, and "You squeeze the trigger. Then— click." is punchier and lands in under 2 seconds.
  - Beat 2: dropped "Here's the thing:" (−3 words); the assertion alone is stronger and avoids a filler hedge.
  - Beat 3: "The whole trick" → "The trick" (−2 words); no meaning lost.
  - Beat 4: "That drop in pressure" → "That pressure drop" (−1 word); tighter, same meaning.
  - Beat 5: dropped "No electronics, no tank-level sensor." (−5 words) because the same idea is already stated in beat 2 ("No sensor. No camera.") and the closing "Just air, or the lack of it." already signals the mechanical-only mechanism. This eliminates a repeated fact, per the channel rule "Avoid repeated facts."
  - Net: 120 → 108 spoken words.
- **Metadata sync:** `Word count` updated from the stale 95 to the verified 108. `Estimated runtime` refreshed to ~38s with a note that actual TTS duration is authoritative. The beat-timing table now matches the new spoken lines.
- **Claim-map refresh:** The "Factual claims" table now references only the lines that remain in `## Voiceover (Final)`; the "No electronics…" row was collapsed into "Just air, or the lack of it" since the explicit sentence was cut.
- **Stage metadata:** Updated `Status` in `script.md` from the implicit `script_writing` state to `script_review`. Marked `script_review` complete in `episode.json`.

## Compliance Checks

- **Hook (first 1–2 s):** PASS. Beat 1 is a concrete physical action (squeeze → click) plus a surprising statement ("The pump just stopped itself"). No "have you ever wondered" or generic intro.
- **Language:** PASS. Natural American English, short sentences, concrete imagery. No slang, no unexplained jargon ("venturi" is introduced on first use in beat 4).
- **Length:** PASS. 108 spoken words, within the 75–115 target for a 35–45-second Short.
- **Structure:** PASS. Hook → promise → setup → escalating mechanism → payoff. One clear visual idea per beat; no repeated facts after the v2 trims.
- **Research integrity:** PASS. Every retained claim maps to the `research.md` source ledger (#1–#4, #10) and the summary framing line. No new facts were introduced.
- **Caveat preservation:** PASS. No diaphragm trip time is quantified (research caveat #3). The "click" is used as a safe universal reference (research caveat #5). Premature-shutoff content (foam/splash/EVAP) is intentionally excluded to stay within the word budget and flagged as optional visual-direction material.
- **Originality:** PASS. Wording is original; no competitor scripts, shot-for-shot sequences, or signature metaphors were borrowed.
- **TTS readiness:** PASS. `## Voiceover (Final)` contains only the five spoken lines. No timestamps, labels, or stage directions inside the spoken block. The `Then— click.` em-dash is a natural pause marker that TTS engines handle well; if any engine stumbles, the pronunciation note recommends reading "then" with a short beat before "click."

## Remaining Risk / Next Stage Notes

- **Actual TTS duration is the authoritative timing source.** The 108-word count estimates ~38 s at a natural Shorts pace. If the generated audio exceeds 45 s, trim beat 4 first (the longest beat, 37 words); if under 35 s, the storyboard can add a 1–2 s visual tail without changing the script.
- **Venturi pronunciation.** The most error-prone word in the script. TTS should render it as "ven-TOO-ree." If the engine produces "VEH-nur-ee," swap to "ven-tri" or re-record just beat 4.
- **The "click" SFX.** The visual cue in beat 1 explicitly calls for a CLICK SFX. The SFX stage should pick a crisp, short mechanical click that matches the mechanical latch release described in `research.md` Assumption B.
- **Visual-direction handoff.** `storyboard.md` is currently a stub. The v2 visual cues in `script.md` (beats 1–5) are the reference for the next stage; the storyboard should map each spoken line to one clear visual action with phone-readable on-screen text (max 2 words per label, 80 px safe margin).

## Files Updated
- `episodes/why-does-a-gas-pump-stop-automatically/script.md` — v2 with dedicated `## Voiceover (Final)` section, 108-word narration, refreshed metadata, timing table, and claim map.
- `episodes/why-does-a-gas-pump-stop-automatically/episode.json` — `script_review` → `completed`.
- `episodes/why-does-a-gas-pump-stop-automatically/script_review.md` — this report.
