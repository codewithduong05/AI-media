# Script: Why Does a Gas Pump Stop Automatically?

## Status
- Stage: `script_review`
- Topic: How does a gas pump know your tank is full without looking inside?
- Language: American English
- Target runtime: 35–45 seconds (episode target ~40s)
- Word count: 108 spoken words
- Estimated runtime at TTS: ~39–44 seconds (pre-TTS estimate; actual audio duration will control scene timing)
- Beat structure: 5 beats (hook → promise → setup → escalating mechanism → payoff)
- Research basis: `research.md` source ledger #1–#4 and summary framing line

---

## Voiceover (Final)
1. You squeeze the trigger. Then— click. The pump just stopped itself.
2. It has no idea how full your tank is. No sensor. No camera.
3. The trick is a tiny hole on the side of the nozzle spout, just above the tip.
4. When you start pumping, fuel rushes through a narrow pinch inside the nozzle, called a venturi. That pressure drop sips air through the little hole. As long as air keeps flowing in, a spring-loaded valve stays open.
5. When the tank is nearly full, fuel rises and covers that hole. Air stops, pressure spikes, the valve slams shut. That's the click. Just air, or the lack of it.

---

## Word Count
108 spoken words. Within the 75–115 target for a 35–45-second Short. Count is on clean spoken lines only, excluding beat labels, stage directions, punctuation-only tokens, and em/en dashes.

---

## Estimated Beat Timing (pre-TTS)

| Beat | Function | Est. seconds | Cumulative |
|---|---|---:|---|
| 1 | Hook | ~4s | 0–4s |
| 2 | Promise / central question | ~4.5s | 4–8.5s |
| 3 | Setup (where the answer lives) | ~5.5s | 8.5–14s |
| 4 | Escalating mechanism | ~14s | 14–28s |
| 5 | Payoff / reveal | ~10s | 28–38s |

Total estimated: **~38 seconds** (within 35–45s target). Actual TTS duration is authoritative; re-time beats after audio generation.

---

## Visual cues per beat (handoff to storyboard/visual direction)

| Beat | Visual suggestion (for next stage) |
|---|---|
| 1 | Close-up of a gas nozzle mid-dispense; a "CLICK" sound-effect cue and a quick visual snap as the nozzle stops. Concrete, physical action in frame one. |
| 2 | A "X" over any imagined sensor/camera icon floating near the nozzle — visually negating the myth. |
| 3 | Zoom into the spout tip; a tiny sensing hole on the side wall glows, with a small annotation. |
| 4 | Cross-section of the nozzle body: fuel stream accelerating through the venturi pinch, a vacuum arrow, air particles sipping in through the sensing hole and out into the flow; spring-loaded valve held open. |
| 5 | Side view of the car's tank filling; fuel level rises past the submerged spout, covers the hole; air flow stops, pressure spike, diaphragm/ball latch releases, spring slams the valve shut; the "click" lands on the frame where the valve closes. |

---

## Pronunciation notes

| Term | Note |
|---|---|
| **venturi** | ven-TOO-ree (3 syllables, stress on "too"); avoid saying it like a proper name "VEH-nur-ee" |
| **diaphragm** | DIE-fraghm (2 syllables, stress on first) — not used in final narration but available for storyboard labels |
| **trigger** | plain American /ˈtrɪɡ.ɚ/; no special note |
| **spring-loaded** | compound, single stress on "spring" |
| **click** | sharp, single-syllable; TTS engines usually handle well — audition for crispness |

---

## Factual claims → research.md source references

All claims in the narration are drawn from `episodes/why-does-a-gas-pump-stop-automatically/research.md` source ledger; no new facts were introduced.

| Narration claim | Source (research.md ledger #) |
|---|---|
| No sensor, no camera | Ledger #2, #4 (US Patent 2,582,195; mechanical/pneumatic system, no electronics) |
| Sensing hole on the side wall of the nozzle spout, near the tip | Ledger #1 (US EPA 2004; 40 CFR 1090.1555; ~17 mm from tip) |
| Fuel rushing through a narrow pinch (venturi) creates a pressure drop | Ledger #2, #10 (US Patent 2,582,195; Bernoulli Δp = ½ρ(v₂²−v₁²)) |
| Air sips in through the hole as long as it's exposed; valve stays open | Ledger #2 (diaphragm chamber near atmospheric pressure while air-bleed is active) |
| When fuel covers the hole, air flow stops, valve slams shut; "that's the click" | Ledger #2, #3 (diaphragm moves → ball latch releases → spring closes valve); Assumption B (click = mechanical valve closure) |
| "Just air, or the lack of it" | Ledger #4 (shutoff is entirely mechanical, no electronics); Summary framing line in research.md ("The pump never looks inside your tank… It only knows whether the tiny hole… is touching air or touching fuel.") |

**Caveats preserved from research:**
- Diaphragm trip time is not quantified in sources — narration avoids inventing a number, consistent with research caveat #3 ("say 'in a fraction of a second' — do not invent a number"). No specific trip time is stated here.
- The "click" is a safe universal reference (research caveat #5); exact acoustic character varies by nozzle, but the video can safely anchor on "that's the click."
- Premature-shutoff content (foam/splash/EVAP vent) from research is **not** included in this version of the narration to stay within the word budget; it's available as optional cutaway/extension material for the visual direction stage if pacing allows.

---

## Word Count Verification

Clean spoken text (identical to `## Voiceover (Final)`):

```
You squeeze the trigger. Then— click. The pump just stopped itself.
It has no idea how full your tank is. No sensor. No camera.
The trick is a tiny hole on the side of the nozzle spout, just above the tip.
When you start pumping, fuel rushes through a narrow pinch inside the nozzle, called a venturi. That pressure drop sips air through the little hole. As long as air keeps flowing in, a spring-loaded valve stays open.
When the tank is nearly full, fuel rises and covers that hole. Air stops, pressure spikes, the valve slams shut. That's the click. Just air, or the lack of it.
```

**Count: 108 spoken words** (beat breakdown: 11 + 13 + 17 + 37 + 30). Within the 75–115 target for a 35–45-second Short.
