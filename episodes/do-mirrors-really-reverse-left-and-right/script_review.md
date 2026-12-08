# Script Review Report: do-mirrors-really-reverse-left-and-right

**Reviewed:** 2026-12-08 (v2, post-rework)  
**Stage:** script_review  
**Episode:** Do Mirrors Really Reverse Left and Right? The Physics of Mirror Images Explained  
**Target runtime:** 40 s (acceptable 30–60 s)  
**Language:** en-US (American English)

## Verdict: PASS (with one TTS verification note)

## Review Checklist

### 1. Hook quality (first 1–2 s)
- **PASS.** "Your mirror doesn't reverse left and right" is a direct, surprising statement. No "have you ever wondered," no generic intro, no slow greeting.
- The hook creates a concrete curiosity gap: most viewers believe the mirror *does* reverse left/right; the opening denies that.

### 2. Structure (hook → setup → mechanism → reveal → payoff)
- **PASS (v2).** Reconstructed beat order:
  - Hook (beats 1–3): claim + curiosity gap. Beat 3 now only states the *perceived* symptom ("it just looks like left and right got swapped"), not the cause. No spoil.
  - Setup (beats 4–5): the letter test and why it's misleading — the card was facing the viewer first, now faces the mirror; the front-back axis is what changed (C5).
  - Mechanism (beats 6–8): mirror flips depth; nose alignment; arms stay put.
  - Payoff proof (beats 9–11): lying on the floor — the mirror flips whatever points at it, up-down included (C4). This proves the mechanism and is the most surprising beat.
  - Reveal (beats 12–14): brain inference — "it swaps left and right in your head. The mirror never did that. You did." The cause lands only here, not in the hook.
  - Loop (beat 15): axis diagram reappears, frame returns to beat 1 composition.
- Each beat adds new information. No repeated facts. The "you did it" idea is stated exactly once (beat 14).

### 3. Word count and estimated runtime
- **101 spoken words.** Within the 75–115 target.
- Estimated VO duration at ~150 wpm: ~26 s. With natural pauses between 15 beats (~0.5 s each ≈ 7.5 s) plus a ~2 s loop tail, total ≈ 36–42 s. **Within the 35–45 s target.**
- **Note:** The TTS stage must verify actual duration. If total exceeds 45 s, trim beat 5 (the "when you first saw it" clause) or combine beats 11 and 12.

### 4. American English and pronounceability
- **PASS on language.** All phrasing is natural American English. No British spellings, no slang, no unexplained jargon.
- "Reflection's" (beat 10) is a possessive; stress on the first syllable: re-FLec-tion's. No ambiguity.
- "Feet toward the mirror" (beat 9) — verify TTS reads "feet" with a long i, not "feat." Minor.
- The "2D sticker" token was removed in the rework; no numeric abbreviation remains in the script.

### 5. Factual accuracy
- **PASS (v2).** All claims are grounded in the episode research.md ledger (C1–C5). No new facts introduced.
  - C1 (mirror reverses only the normal axis): UNSW Physclips; Wikipedia "Mirror image." — beats 1–2, 6–8.
  - C2 (perceived left-right reversal is a mental inference): Corballis 2000; Takano 1998; Wikipedia. — beats 12–14.
  - C3 (left-right is relational): Baez; Wikipedia. — beats 3, 12–13.
  - C4 (mirror can reverse any axis): Baez; Purdue demo 7A-03. — beats 9–11.
  - C5 (letter test is misleading because the card's front-back axis is what flipped, not the mirror): Purdue demo 7A-03; Wikipedia. — beats 4–5.
- Beat 5 now reads "the letter was facing you when you first saw it. Now it faces the mirror," which matches C5: the reversal is the card's own front-back flip, not a 180° rotation. The v1 "turned it around" wording has been removed.
- The reveal line (beat 12) keeps "your brain *guesses*," preserving the nuance that the perception is an inference, not a physical process. This aligns with the research.md caveat that the exact cognitive mechanism is debated.

### 6. Visual cue mapping
- **PASS.** Every VO line has a concrete visual action in the storyboard. No static slides. The sticker metaphor, axis diagrams, and brain-swap beat are all animation-friendly.
- On-screen text is max 2 words per label, Space Grotesk 600, bottom-third or center, safe margin 80 px. Mobile-readable.

### 7. Originality (no competitor borrowing)
- **PASS.** The script uses original phrasing and a sticker metaphor that is not a signature of any competitor. No distinctive sentence rhythms borrowed. The "lying on the floor" payoff is a well-known physics demo (Purdue) but is presented in original wording and visual treatment.

### 8. Loop / ending
- **PASS.** Beat 18 ("It always does the same thing") returns to the mirror character smiling with the axis diagram, matching beat 1's composition. Allows a seamless replay.

## Issues / Notes (v1, resolved in v2)
| Severity | Item | Status |
|---|---|---|
| Major | Beat 3 spoils the reveal; beats 12–14 restate the same idea | Fixed — beat 3 now states the symptom only; cause lands at beat 14 |
| Major | Beats 4–5 factually imprecise ("turned it around to face the glass") | Fixed — beat 5 now: "the letter was facing you when you first saw it. Now it faces the mirror" (C5) |
| Major | Sticker metaphor duplicated the depth-flip mechanism | Removed |
| Minor | 122 words over target | Fixed — 101 words |
| Minor | Beat 8 label "L stays L, R stays R" exceeded 2-word cap | Fixed — "Stays put" |

## Remaining Notes (v2)
| Severity | Item | Recommendation |
|---|---|---|
| Minor | "feet toward the mirror" TTS ambiguity | Verify TTS reads "feet" clearly (long i), not "feat." |
| Minor | 101 words leaves ~4 s of headroom under the 45 s cap | Acceptable; TTS stage verifies. If over 45 s, trim beat 5 clause. |

## Stage Transition
- **script_review → completed** (v2, post-rework)
- Next stage: **visual_direction** (storyboard.md is re-drafted to match the revised 15-beat structure; the visual-direction stage refines it into production-ready storyboards).

## Files Updated
- `episodes/do-mirrors-really-reverse-left-and-right/research.md` — populated with claim ledger C1–C6 and sources.
- `episodes/do-mirrors-really-reverse-left-and-right/script.md` — revised 15-beat voiceover (101 words), beat timing, pronunciation notes, visual cues, factual claim references.
- `episodes/do-mirrors-really-reverse-left-and-right/storyboard.md` — re-drafted beat map and technical notes matching the revised 15-beat structure.
- `episodes/do-mirrors-really-reverse-left-and-right/script_review.md` — this report (v2).
