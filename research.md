# research.md — pilot topic: "Bảy phát minh sinh ra từ một pha lỡ tay"

Status: source research complete for the **proof-of-concept pilot**, not for a full episode.
All factual claims below are backed by `source-ledger.json`. Claims that cannot be sourced
are marked `UNSOURCED — do not use`. Things characters say to each other are staged
dramatisations, never presented as historical quotations.

Language: Vietnamese narration, local VieNeu voice, 16:9, 30 fps, target 4–6 min for a full
episode. Phase 11 delivers only a 12–15 s animation proof.

## Research question

Which everyday inventions came from an accident, what exactly went wrong, and how did
someone notice that the "failure" was useful?

## Why this topic

- Ranked list + escalating reveal matches the strongest retention pattern observed in
  `reference-analysis.md` (Good Enough and Vui Vẻ).
- Every item has a **physical event** — a mould spot, a melted chocolate bar, a stuck
  refractometer, a cylinder that will not open, burrs on a dog's fur. This is ideal for a
  rig-driven animated scene instead of a slideshow.
- Primary/authoritative sources are plentiful (Nobel Prize, 3M, DuPont/Chemours, Library of
  Congress, Smithsonian, WIPO, MIT Lemelson, National Inventors Hall of Fame).
- No reference channel's topic, script, art or narrator is reused.

## Source-verified findings (rank order planned for the script)

**[S1] Penicillin — Fleming, 1928.** NobelPrize.org states that in 1928 Fleming found
bacteria on a culture plate killed near an area where a mould was *accidentally growing*;
he isolated it and named the substance penicillin after *Penicillium*. His 1929 paper is
titled “On the antibacterial action of cultures of a Penicillium…”. Fleming's own 1945
banquet speech calls it "an accidental contamination of a culture plate by a mould" and
says he followed the clue himself; Florey and Chain later built the team that concentrated
and stabilised it. Nobel Prize 1945 jointly to Fleming, Chain and Florey.

**[S2] X-rays — Röntgen, 8 November 1895.** Nobel biographical: on the evening of
8 November 1895 a barium-platinocyanide screen glowed even two metres from a sealed black
carton around the discharge tube. Röntgen later placed his wife's hand over a plate and
got an image of bones and a ring — the first "röntgenogram". He named them X-rays because
their nature was unknown; first Nobel Prize in Physics 1901. Nobel's speed-read calls it
"an illuminating accident" and notes he refused to patent it.

**[S3] Microwave oven — Spencer, 1945.** Nuclear Museum / Smithsonian / Library of
Congress: while working near a magnetron in the 1940s Spencer noticed a candy bar in his
pocket had melted; he tried popcorn kernels and an egg (which splattered a colleague).
He filed US Patent 2,495,429 "Method of Treating Foodstuffs" on 8 October 1945, granted
24 January 1950. Smithsonian notes first commercial Radarange ovens from 1947, ~6 ft tall,
~750 lb, up to $3,000. **Caution:** the National WWII Museum says "the common story told
claims…" — treat the candy-bar detail as widely reported but not mechanically documented.

**[S4] Superglue — Coover, 1942 / 1951.** MIT Lemelson: Coover's team tried cyanoacrylates
in 1942 for clear plastic gunsights; they were too sticky and were rejected. In 1951 at
Kodak's Kingsport plant he recognised the value of a glue needing no heat or pressure;
marketed as "Eastman 910" in 1958. NATO History adds a dramatizable incident: assistant
Fred Joyner accidentally glued a refractometer's lenses together in 1951. **Conflict:**
NATO says patent 1956, Lemelson gives patent no. 2,768,109 without a date in the excerpt;
do not state a patent year in the script.

**[S5] Teflon/PTFE — Plunkett, 6 April 1938.** Chemours/Teflon official history and APS:
a frozen compressed sample of tetrafluoroethylene had spontaneously polymerised into a
white waxy solid (PTFE) inside its cylinder; the valve would not release gas. Plunkett's
own Plastics Hall of Fame quote confirms the date and the white waxy solid. Trademark
registration is given as 1944 by one DuPont release and 1945 by teflon.com and APS —
**script uses "thập niên 1940"**, not a specific year.

**[S6] Post-it Notes — Silver 1968, Fry 1974, launch 1977/1980.** 3M: Spencer Silver made a
microsphere adhesive that stuck lightly and peeled off; Art Fry, singing in his church
choir, needed a bookmark that would not fall out of his hymnal; "Press 'n Peel" launched in
four cities; 1980 US nationwide launch; the canary-yellow colour came from scrap yellow
paper in the neighbouring lab. NIHF gives Silver's adhesive as 1968 and the hymnal problem
as 1974. **Conflict:** one NIHF page says 1970 for Silver's adhesive; 3M and NIHF induction
page say 1968 — script uses 1968 and does not mention the conflict on screen.

**[S7] Velcro — de Mestral, 1941, patent 1955.** Velcro's own history and WIPO: in 1941 de
Mestral returned from a Jura/Alps walk with burdock burrs on his trousers and dog's fur;
under a microscope the burrs showed tiny hooks; nylon solved the manufacturing problem;
Swiss patent filed 1951, granted 1954; US patent 1955. **Conflict:** Smithsonian's Lemelson
page dates the walk to 1948; the company and WIPO say 1941. Script says "đầu thập niên
1940" and does not assert a precise day.

**[S8] Credibility guard.** NobelPrize.org explicitly debunks a popular Fleming story
(the wealthy man whose son he saved) as false. This is a useful on-screen running joke:
the host presents a myth, the second character crosses it out with a red X.

## What is deliberately NOT claimed

- No exact spoken historical dialogue is asserted. All lines between the narrator, the
  assistant and the " inventor" characters are labelled `[dramatized]` in `dialogue.json`.
- No on-screen "first ever" claim beyond what the source says (e.g. Röntgen's photograph
  is described by Nobel as the first "röntgenogram" — that wording is safe).
- No statistics invented: only the sourced percentages/counts in the ledger appear.
- No claim that an accident alone created the invention; sources consistently credit the
  observer's follow-up (Fleming "did not neglect the observation"; Silver was "Mr.
  Persistent"; de Mestral spent ~8 years).

## Topic validation from YouTube MCP (qualitative only)

`reference-analysis.md` records a high view counts for ranked curiosity lists (Good Enough
3.9M/7.2M for two 11-minute ranked videos; Vui Vẻ ~1M for a 40-minute ranked list). This
is **topic-format validation, not a guarantee**. No claim is made about the new channel's
expected performance.

## Gaps to fill before a full episode

- Vietnamese-language primary sources are not required for facts but must be checked for
  pronunciation of names (Fleming, Röntgen, Plunkett, de Mestral, Coover) during TTS QA.
- If the pilot is extended past the proof, add ≥2 further sources per item from
  `topic-opportunities.md` and re-run the fact check.
- Source-conflict lines are a script responsibility, not an invention licence.
