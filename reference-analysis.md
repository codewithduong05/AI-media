# reference-analysis.md — competitor research for an original 2D animated storytelling studio

Research date: 2026-11-27.
Method: YouTube MCP only (`get_channel_videos`, `get_video_info`, `get_transcript`,
`search_transcript`, `get_comments`). Three videos per channel were inspected. Where a
tool returned no data, this document says so. **No video frames were downloaded**, so all
VISUAL claims below are *interpretations* inferred from titles, descriptions, chapter
structures, transcript stage directions and audience comments — not verified frame
observations. They are never treated as facts about proprietary artwork.

These channels are **creative references only**. No characters, scripts, logos, artwork,
narrator voices, catchphrases or exact joke structures are copied. The studio built from
this analysis has its own cast, rigs and visual language (`style-bible.md`).

---

## Phase 0 — current animation limitations of this repository

Documented before any new work (evidence from repository inspection):

| Finding | Evidence |
|---|---|
| The automated long-form factory is a **still-image Ken Burns slideshow**, not animation. | `longform-studio/src/types.ts:53-62` has no actor/pose/scene fields; `remotion/src/lib/longform.tsx:85-137` offers only `push-in / pull-out / pan-left / pan-right / drift-up / drift-down / parallax / still` over a single `<Img>`. |
| Four "different" long-form compositions are byte-identical templates. | `remotion/src/shots/longform-1…4/Longform4.tsx:62-95`. |
| One story short is nine AI stills crossfaded with **zero** `useCurrentFrame`. | `remotion/src/shots/short-7/Short7Kids.tsx:24-53`; `remotion/src/lib/story.tsx:21-49` (`KenBurnsImage` only scales 1.12→1.22 and translates ≤2%). |
| A near-universal dark stage + same gradient/vignette recipe drives sameness. | `remotion/src/lib/shorts.tsx:405-419` (`ShortsBackdrop`, `#0f1216`) mounted in 21 shots; same `#050607` base in all longforms; one four-colour accent palette repeated everywhere (`remotion/src/brand.ts:5-24`). |
| No `spring()` call exists anywhere; animation is frame-pure `interpolate` and seeded sine motion. | Grep over `remotion/src`; stated design rule in `remotion/src/lib/longform.tsx:1-4`. |
| Two serious 2D-animation precedents exist but **were never shipped**. | `projects/the-spoon-that-lies/src/SpoonThatLies.tsx:4-13` renders only "SMOKE TEST · frame N" although `production/*` and `src/components/CharacterRig.tsx:1-170` exist. `shorts/poc-01-gas-tide/` has a full acting/camera/animatic plan but no `beats.json` and no composition. |
| The shipped rig seed is face + breathing + 2-bone IK arm only; no walk/run/jump/prop/second-character system. | `projects/the-spoon-that-lies/src/components/CharacterRig.tsx:7-170` (`CharacterBody`, `ArmReach`, `ik`). |
| Vietnamese TTS is fully local, but machine-bound to out-of-repo paths. | `tools/voice_config.py:12-19` points at `/Users/duongdev/Desktop/2026/yt/a.py` and `/Users/duongdev/.pyenv/versions/tts-env/bin/python`. |
| SFX library is reusable (33 local clips) but auto-cueing is topic-regex based, not action-based. | `media/library/sfx/catalog.json`; `tools/auto_sfx.py:29-63,107-191`. |

**Consequence:** the new studio must be a separate track with its own rig, scene engine and
style bible. It must not modify or replace the existing Shorts workflow or any completed
video.

---

## Research corpus

### Good Enough — `@GoodEnoughAnimation`

| Video | ID | Published | Duration | Views / likes at retrieval |
|---|---|---|---|---|
| The Rarest Things in the Universe | `GGmVPLldvXY` | 2026-09-13 | 11:37 | 3,976,389 / 39,441 |
| The 5 Times the World Ended | `6B54ulc94-4` | 2026-03-15 | 11:34 | 7,236,538 / 59,823 |
| The Most Deformed Animals Humans Have Made | `J-S6d0ECOrU` | 2026-07-04 | 25:18 | 2,321,259 / 50,556 |
| (extra, comments only) The War Ended… But They Never Got the Message | `kR5NQCtES6E` | n/a | 16:39 | 322,000 |

### Historically — `@HeyHistorically`

| Video | ID | Published | Duration | Views / likes at retrieval |
|---|---|---|---|---|
| The ENTIRE History of ROME [No AI] | `EHLI2WZUtXs` | 2026-04-19 | 38:29 | 11,055,039 / 186,505 |
| How WW2 Began [No AI] | `uuXVRRPaGfc` | 2026-06-30 | 18:57 | 4,650,212 / 65,790 |
| My Favorite Greek Myths [No AI] | `0YzfXACnnuc` | 2026-10-06 | 21:38 | 2,891,717 / 54,607 |

### Vui Vẻ — `@VuiVe`

| Video | ID | Published | Duration | Views / likes at retrieval |
|---|---|---|---|---|
| Những hội kín bí ẩn và quyền lực nhất thế giới | `w2zd5C0hnug` | 2026-11-11 | 40:05 | 1,005,914 / 14,990 |
| Những cái chết đần độn nhất trong lịch sử (phần 2) | `RKyadQXiMuA` | 2026-10-31 | 33:28 | 895,271 / 7,072 |
| Những phương pháp chữa bệnh kinh dị nhất thế giới | `OJQ2ctU7hjE` | 2026-11-15 | 25:34 | 392,309 / 3,693 |

Numbers are MCP snapshots, not stable metrics. Not available via MCP: exact thumbnail
design, frame-level animation density, camera moves, exact background colours, precise
audio bed levels, total comment counts. Claims about these are marked *interpretation*.

---

## A. CONTENT

### Good Enough — actual observations
- Titles are `The <superlative> <plural noun>` or `How to Survive Every <category>`: "The
  Rarest Things in the Universe", "The Most Deformed Animals Humans Have Made", "The 5
  Times the World Ended".
- Both inspected ranked videos count **downward** with explicit chapter labels: `7 -
  Magnetars` … `1 - Technological Life`; `5 - End-Ordovician` … `1 - Cretaceous-Paleogene`.
- Cold open is a promise of order plus a status joke, not a question: "Let's start with
  the rare and work our way towards things so rare they might as well not exist"
  (`GGmVPLldvXY`, 0:00); "Scientists say that it's impossible to know how many of each thing
  there is… So, I made this video to clear everything up. Hope this helps." (0:07–0:14).
- Each item follows a fixed beat: number → phenomenon → scale comparison → aside joke →
  "the scary part is…" → next number. Examples: "only around 30" magnetars observed
  (1:05); ORCs span 500,000–1,000,000 light-years vs Milky Way 100,000 (1:49–1:56);
  Oumuamua "missing us by a quarter of an inch" (3:56–3:59); comet speed compared to
  "the fastest car on Earth… YangWang U9 Extreme" (4:33–4:45).
- Self-referential narrator: "I know what you're thinking. There is no way he can possibly
  talk about rocks and make it interesting." (3:12) → `>> [music]` → "Relax. I've never let
  you down. Until now." (3:17).
- Anti-authority asides: "since 33 of my tax dollars go to NASA every year, I do expect a
  real answer. So, hurry up." (2:45–2:50); "If they wanted a real artist's interpretation,
  they could have just asked. Now, they'll have to pay for it." (2:19–2:23).
- Ending is a reveal that reframes the list: "the rarest thing in the universe all along
  was us" (9:15), then Fermi paradox and "where is everybody?" (11:25), then a deadpan
  `>> Oh. … Oh.` (11:30–11:34). Extinction video ends on scale contrast: humans ~300,000
  years vs dinosaurs 164 million (11:16–11:22).
- Top pinned comment is personal ("I became a father…"), with a joke chain from viewers
  ("What happens if it is not the right fit?"). A viewer comment cites a specific visual
  detail at 11:13 and 15:07, showing the audience inspects drawings closely.

### Historically — actual observations
- Titles are `The ENTIRE History of X [No AI]`, `How X Began [No AI]`, or personal framing
  "My Favorite Greek Myths [No AI]". The `[No AI]` tag is part of the title contract.
- Descriptions state duration and chapter map, sponsorship, membership, and — for
  `uuXVRRPaGfc` — a joke "Source? It appeared in my dream (Downloads .PDF)" plus a real
  fact sheet link. Greek myths description lists actual primary sources (Apollodorus,
  Diodorus Siculus, Plutarch, Ovid) and explicitly says "we took some creative liberty".
- The Rome creator comment says the video's topic and length were **community-voted** and
  that it "took 45 days to make, which means each day we pumped out 51.2 seconds".
- Narration in `uuXVRRPaGfc` uses second-person and physical stage directions: ">> Ah. >>
  No, no, the one without the hat. That is Benito Mussolini." (2:35); "Watch your head."
  (9:34). It builds causal chains with domino metaphor (9:34) and analogy ("history is of
  like a domino chain").
- Dialogue is credited to voice actors in the Greek-myth video description (King Minos,
  Daedalus, Pasiphae, Theseus, Ariadne, Icarus & the Minotaur, King Aegeus), with links.
- Transcript search returned **no matches** for "joke funny laugh doodle" in the Rome
  video and no matches for "Minos Pasiphae Daedalus dialogue" in the Greek video, so
  dialogue frequency cannot be quantified from MCP. The VAs *are* documented.
- Comments are strongly engaged with the sponsorship and with jokes ("we all know the
  Roman Empire actually fell in 1806" → "actually fell in 2011 obviously").

### Vui Vẻ — actual observations
- Titles are Vietnamese superlative/curiosity lists: "Những hội kín bí ẩn và quyền lực nhất
  thế giới", "Những cái chết đần độn nhất trong lịch sử (phần 2)", "Những phương pháp chữa
  bệnh kinh dị nhất thế giới". `(phần 2)` and numbered parts are a retention device.
- Chapter maps are list items, often 15–30 entries with 60–120 s each (secret societies:
  10 chapters; stupid deaths: 30 chapters; horrific cures: 15 chapters).
- Cold open is conversational and personal: "Sau khi tìm hiểu để làm video ấy thì tôi thấy
  là thật cảm ơn bố mẹ vì đã sinh ra tôi ở thế kỳ này chứ không phải là 300 năm trước."
  (0:00–0:05); "Chuyện là hôm trước tôi lướt Facebook, tôi đọc được cái bài gì mà ngày xưa
  người ta dùng thủy ngân để trị giang mai…" (0:06–0:14).
- Explanations are plain-language and self-checking: "cũng hợp lý phết nếu như cái lý
  thuyết bốn loại dịch kia là đúng. Nhưng mà vấn đề ấy là…" (0:55–0:59); "theo tôi tìm hiểu
  thì nếu mà bệnh nhân bị chấn thương ở đầu… có thể cứu mạng. Nhưng mà…" (7:57–8:12).
- Humour is verbal and cultural, with wordplay explained: the Venus/Mercury "one night
  with Venus, a lifetime with mercury" pun is unpacked token by token (3:43–4:13);
  "blow smoke up somebody's ass" idiom origin (5:41–5:54); Tam Quốc / Hoa Đà / Tào Tháo
  reference (6:43–7:12); "fun fact" callback that the tooth-puller was the barber (9:31–9:44).
- Each item closes with a moral/callback: "Khổ nhất là ông Washington sống sót qua cả chiến
  tranh giành độc lập của Mỹ xong rồi bị bác sĩ trích máu đến chết." (2:11–2:18); "cứ tám
  người sống đã" (7:44–7:48); "thôi, tổn thương não, chảy máu hoặc là nhiễm trùng là có luôn
  ấy" (7:22–7:27).
- Comments show audience reward for script quality ("Bro nào viết quả script hài điêng"),
  for detailed jokes at exact timestamps, and for requests for part 3. Several comments
  say the opening was mistaken for another channel ("1p đầu tg lộn kênh", "Tôi xem mở đầu
  là đỉnh cao nhất") — an *observed* risk of a generic intro.

### Interpretations (not verified facts)
- All three channels run a **ranked countdown**; the ranking is the retention spine.
- Good Enough's joke register is deadpan and self-deprecating; Historically's is character
  play and fourth-wall prop comedy; Vui Vẻ's is conversational, idiomatic and explanatory.
- Historically appears to spend more production time per minute (creator-reported 45 days
  for 38:29) and uses credited dialogue VAs; the other two are single-narrator.
- Vui Vẻ's long intros are a signature but also a drop-off/brand-confusion risk.

---

## B. VISUALS

**What is actually known:** Historically labels videos `[No AI]` and credits voice actors;
viewers of Good Enough reference precise on-screen details ("the poop under the villager on
the right" at 11:13, "in the picture his hair is black" at 15:07) — evidence that small
drawn details are placed deliberately and inspected. Vui Vẻ viewers praise the intro as a
"phim" (film) opening. Nothing else about artwork, palette, rigs, camera or expression
count is verifiable with the available MCP tools.

**Interpretations / creative hypotheses to test — never to copy:**
- Hand-drawn stick-figure or doodle-like characters with thick, slightly wobbly line work
  and deliberately imperfect anatomy; recurring silhouette over exact model sheet.
- Characters act *through* props (holding, pointing, dropping, being hit) rather than stand
  beside captions; reaction shots carry the joke.
- Backgrounds change per story era (ship, battlefield, palace, lab, village) rather than
  one dark stage.
- Camera is used for reveals (cut to close-up of the object, pan across a crowd), not for
  decorative zoom.
- Running visual gag: the narrator character physically intrudes into the historical scene
  and is treated as part of it (fourth-wall break) — implement as an *original* device with
  our own character, never the reference's doodle.

**Do not copy:** the specific doodle cast, the blue/coloured narrator, any channel logo,
any thumbnail template, any exact recurring gag object, any named character.

---

## C. AUDIO

### Actual observations
- Transcripts mark non-narrator turns explicitly (`>> Ah.`, `>> [music]`, `>> Oh.`), so
  multiple voices are present at least in Good Enough and Historically.
- Good Enough narrates ~1.9–2.3 words/second in the inspected openings (0:00–0:14 = 26
  words; 1:49–1:56 = 22 words) with music inserted as a *joke beat* at 3:17.
- Historically's `uuXVRRPaGfc` includes short dialogue fragments at 2:35 and a physical
  warning at 9:34; `0YzfXACnnuc` credits seven voice actors.
- Vui Vẻ's Vietnamese transcript shows a single continuous first-person narrator with
  inserted `[âm nhạc]` markers (e.g. 2:17) and frequent rhetorical pauses ("thì", "ấy",
  "mà", "nói chung là"). Sentences are short and conversational.
- All three descriptions mention music/sound licensing (Historically: Envato Elements;
  Good Enough: brand/business contact; Vui Vẻ: copyright notice). Exact beds and mix levels
  are not retrievable.

### Interpretations
- Narrator is a *person*, not an announcer: contractions, asides, self-interruption.
- Silence after a punchline is a deliberate beat; the transcript `[music]` markers often
  land where a visual reaction would be held.
- Dialogue in dramatisations should be short, character-specific and spoken by distinct
  local voices where available — otherwise label it as dramatized text in the script.

---

## D. RETENTION

### Actual observations
- Countdown numbering is explicit in chapters and narration ("Number seven", "Number one").
- Curiosity loops are stated as promises: "work our way towards things so rare they might
  as well not exist"; "the scary part is…"; "but just when they began to get comfortable,
  you guessed it, everything changed" (extinction video 1:32).
- Reveals reframe the list (rarest thing = us; dinosaurs' 164 million years vs our 300,000).
- Vui Vẻ uses callbacks across items ("như tôi đã nói ở trên ấy", "nhắc lại không phải bác
  sĩ mà là thợ cắt tóc") and asks for part 2/3; comments confirm viewers request part 3.
- Historically uses community voting on topic and length, and membership early access —
  retention outside the video, not inside it.
- Good Enough's pinned creator comment becomes a joke thread, extending the video's joke
  into the comment section.

### Interpretations
- The payoff of each item must be *visual and behavioural*, not only a spoken fact:
  something happens on screen that the viewer could not predict from the narration.
- Running jokes should be seeded in item 1 and paid off in the final item or ending.
- Endings should be a callback + a final image, never a "subscribe" card (repo convention).

---

## Comparison table

| Dimension | Good Enough | Historically | Vui Vẻ |
|---|---|---|---|
| Core format | Ranked list of extreme facts | Long dramatized history / myth | Ranked list of strange history/knowledge |
| Runtime observed | 10:15–25:18 | 17:47–38:30 | 3:40–40:06 |
| Title grammar | `The <superlative> <plural>` / `How to Survive Every X` | `The ENTIRE History of X [No AI]` / `How X Began [No AI]` | `Những <superlative> <plural> nhất…` + `(phần N)` |
| Cold open | Promise of order + dry status joke | Direct entry into era + character voice | Personal discovery story ("hôm trước tôi lướt Facebook…") |
| Structure | Descending countdown, chapters per item | Chronological causality, chapters per era | Long intro then list, chapters per item |
| Narrator | One deadpan storyteller, self-interrupting | Narrator + credited character VAs | One colloquial Vietnamese first-person |
| Humour source | Scale absurdity, anti-authority asides, narrator vs topic | Character interaction, anachronistic props, fourth wall | Idioms, puns, everyday comparisons, self-mockery |
| Information density | High, one striking number per item | Very high, causal chain per era | High, plain-language mechanism + caveat per item |
| Ending | Reframe + unsettling question + deadpan tag | "It's dead guys" style closure | Callback line / moral + next-part tease |
| Verified visual evidence | Viewer references precise drawn background details | `[No AI]` label; 7 credited VAs | Viewer calls intro "phim"-like |
| Visual interpretation | Stick-figure doodles, dark-absurd props | Expressive recurring cast, multiple settings | Simple friendly diagrams + narrator |
| Audio verified | Music markers, multiple `>>` voices | Multiple voices, credited VAs | Single voice, `[âm nhạc]` markers |
| Retention device | Countdown + "scary part" + reveal | Community-voted topics + early access | Part numbering + callbacks + punchline timings |

---

## Transferable principles for `Original Vietnamese Cartoon Storytelling`

These are *principles*, not assets. They are the only things carried into the new studio.

1. **Ranking is a spine, not a cage.** Every episode needs an explicit promise of
   escalation (county → nation → empire, or 15 → 1). Use the repo's normal 9-beat story
   structure inside each ranked item.
2. **Cold open = question + attitude in ≤15 s.** Vietnamese narrator speaks to a friend;
   no generic "trước tiên hãy đăng ký kênh".
3. **One physical gag per item.** The viewer must see a character *do* something: pick up,
   drop, run from, hide behind, point at, or break the subject of the fact.
4. **Scale needs a body.** Contrast astronomical/historical numbers against the recurring
   character's body (a character held next to a planet, a character dwarfed by a wall).
5. **A recurring Cast of Three.** Narrator/host + 2 supporting characters who reappear in
   different roles each episode; audience recognition replaces re-explanation.
6. **Dialogue is dramatized, not quoted.** Any line not in a source ledger is marked
   `[dramatized]` in `dialogue.json`; documented quotations carry a source ID.
7. **Interrupt the narrator with action.** A reaction shot, a prop falling, or a second
   character entering is the visual equivalent of the reference channels' asides.
8. **Callbacks are planted early and paid late.** A prop or phrase from item 1 returns in
   the final 20 seconds.
9. **End on an image, not a CTA.** A final character beat + one line, matching repo rule.
10. **Own the visual language.** Clean slightly hand-drawn outlines, flat colour, warm and
    varied environments, original silhouettes. Never dark-by-default, never AI-generated
    image per beat, never a static picture with a zoom.
11. **Respect the audience's eye for detail.** Viewers notice a wrong hair colour or a
    stray object; continuity rules in `style-bible.md` are mandatory, not decorative.
12. **Measure before claiming.** Animation density and QA are verified by rendered frames
    (`animation-test-qa.md`), not by intention.

## What is explicitly rejected

- Copying any reference channel's art style, character designs, logo, thumbnail layout,
  narrator cadence, catchphrases or specific jokes.
- "No AI" branding as a marketing claim; our differentiator is *observable frame-by-frame
  acting*, not a label.
- Generic intro sequences that viewers mistake for another channel.
- Paid APIs for voice or imagery; the new studio uses local TTS and SVG rigs only.

## Source list (all retrieved via YouTube MCP)

- `https://www.youtube.com/watch?v=GGmVPLldvXY` — info, chapters, transcript (sampled 0:00–11:34), comments.
- `https://www.youtube.com/watch?v=6B54ulc94-4` — info, chapters, transcript (sampled 0:00–11:22).
- `https://www.youtube.com/watch?v=J-S6d0ECOrU` — info, chapters.
- `https://www.youtube.com/watch?v=kR5NQCtES6E` — info, comments (supporting sample).
- `https://www.youtube.com/watch?v=EHLI2WZUtXs` — info, chapters, comments.
- `https://www.youtube.com/watch?v=uuXVRRPaGfc` — info, chapters, targeted transcript passages.
- `https://www.youtube.com/watch?v=0YzfXACnnuc` — info, chapters, description (VA credits, sources).
- `https://www.youtube.com/watch?v=w2zd5C0hnug` — info, chapters, comments.
- `https://www.youtube.com/watch?v=RKyadQXiMuA` — info, chapters, comments.
- `https://www.youtube.com/watch?v=OJQ2ctU7hjE` — info, chapters, transcript (sampled 0:00–10:56).
