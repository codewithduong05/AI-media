# Research: Why Does a Gas Pump Stop Automatically?

## Topic
How does a gas pump know your tank is full without looking inside?

## Central Claim
The gas pump nozzle uses a **Venturi-effect air-bleed system**, not any sensor that "looks inside" the tank. Fuel flowing through the nozzle creates a small vacuum at a throat. Air is continuously drawn from a tiny sensing port near the spout tip, through the diaphragm chamber, and out into the fuel stream. When the tank's fuel level rises and covers that port, air can no longer enter; the vacuum in the chamber spikes; a flexible diaphragm is pulled; and a mechanical latch is released. A spring then snaps the main valve shut. No electricity or electronics are involved in the shutoff itself.

---

## Confirmed Facts

### 1. The sensing port and air-bleed mechanism
- **What:** A small hole ("aspirator hole" or "sensing port") is located on the side wall of the nozzle spout, roughly 17 mm from the tip. A thin tube runs from that hole up into the nozzle body and into a diaphragm chamber.
- **Source:** US EPA, "Don't Top Off Your Gas Tank" news release, 2004 — https://epa.gov/archive/epapages/newsroom_archive/newsreleases/714cf2672631269e852570d60070fe91.html
  > "There is a sensing hole located at the tip of the nozzle. When that hole is covered with gas, the pump shuts off."
- **Source:** 40 CFR Part 1090.1555 (marine nozzle spec) — https://govinfo.gov/content/pkg/CFR-2024-title40-vol37/xhtml/CFR-2024-title40-vol37-part1090-subpartP-subjectgroup-id630.html
  > "The spout must include an aspirator hole for automatic shutoff positioned with a center that is 17.0 ± 1.3 mm from the terminal end of the spout."
- **Source:** US Patent 2,582,195 (Duerr, 1952) — https://patents.google.com/patent/US2582195A/en
  > Opening 40 extends through the side wall of the nozzle, "removed from the flow stream through the nozzle."

### 2. The Venturi effect creates the vacuum
- **What:** Fuel flowing through the main valve passes through a narrowed throat (Venturi). Per Bernoulli's principle, the increased velocity at the throat causes a pressure drop. That pressure drop is transmitted to the diaphragm chamber.
- **Source:** US Patent 2,582,195 (Duerr, 1952) — https://patents.google.com/patent/US2582195A/en
  > "The flow passageway of the valve is designed to provide a Venturi effect on the diaphragm."
- **Source:** OPW/Dover Corporation, "Through the Years with OPW Fueling-Nozzle Innovations" — https://dovercorporation.com/news/in-the-news/post/2025/02/10/through-the-years-with-opw-fueling-nozzle-innovations
  > "The Model 210 nozzle used the fuel's change of speed as it flowed through the nozzle to create a pressure vacuum that caused a diaphragm to activate."
- **Source:** Wikipedia, "Venturi effect" — https://en.wikipedia.org/wiki/Venturi_effect
  > Pressure drop at constriction: Δp = ρ/2 × (v₂² − v₁²), where ρ is fluid density.

### 3. The diaphragm trips the latch; a spring closes the valve
- **What:** The diaphragm does not directly close the valve. It carries a pin that holds balls in place; when the diaphragm moves, the balls are released, a spring-loaded plunger drops, and the hand-lever's fulcrum is disengaged. The main spring then pushes the valve back onto its seat.
- **Source:** US Patent 2,582,195 (Duerr, 1952) — https://patents.google.com/patent/US2582195A/en
  > "When opening 40 is submerged, air is evacuated from the diaphragm chamber whereby the differential pressure acting thereon causes the diaphragm to move upwardly… the balls are released… the main valve is automatically closed."
- **Source:** OPW/Dover Corporation (2011 blog) — https://opwglobal.com/news/opw-blogs/blog/opw-blogs/2011/06/27/evolution-of-the-fuel-nozzle
  > "Duerr's 3-ball mechanism has remained the basic technology in automatic shut-off nozzles" for over 60 years.

### 4. The shutoff is entirely mechanical — no electronics
- **What:** The automatic shutoff in the nozzle body is a pneumatic/mechanical system. The electronic "head" in the pump handles metering, pricing, and display. The nozzle shutoff itself requires no electricity.
- **Source:** US Patent 2,582,195 (Duerr, 1952) — https://patents.google.com/patent/US2582195A/en
- **Source:** US Patent 3,542,092 (1971 improvement) — https://patents.google.com/patent/US3542092A/en
  > "The automatic shutoff means comprise an internal venturi throat… The low pressure or slight vacuum condition created at this venturi throat draws air and/or gasoline vapors from an opening located near the outlet end of the main discharge pipe of the nozzle."

### 5. History: when automatic shutoff was invented
- **What:** Leonard H. Duerr, an engineer at OPW, invented the 3-ball mechanism in 1949. The OPW 1811 "Fil-O-Matic" nozzle, first released around 1949, was the first production nozzle with automatic shut-off. Duerr's patent (US 2,582,195) was filed in 1950 and granted on January 8, 1952.
- **Source:** OPW/Dover Corporation — https://dovercorporation.com/news/in-the-news/post/2025/02/10/through-the-years-with-opw-fueling-nozzle-innovations
  > "Until the early 1950s there were no automatic fuel nozzles in use at gas stations."
- **Source:** OPW 2011 blog — https://opwglobal.com/news/opw-blogs/blog/opw-blogs/2011/06/27/evolution-of-the-fuel-nozzle
  > "In 1949 Leonard H. Duerr… invented a 3-ball mechanism… the OPW 1811 'Fil-O-Matic' nozzle… was first released in 1949."
- **Source:** The Ordinary Oddities — https://theordinaryoddities.com/how-does-a-gas-pump-know-when-your-tank-is-full
  > "Amos O. Payne of Wichita, Kansas, applies for a patent on a 'filler spout' with a diaphragm chamber, a small pipe open near the end of the spout, a Venturi and a latch. It is granted on 25 August 1925." (US 1,550,738)

### 6. Why the pump sometimes stops early (premature shutoff)
- **What:** The nozzle cannot distinguish a full tank from anything else that blocks the sensing port. Common causes of premature shutoff:
  - **Foam/splash-back:** Agitated fuel (especially diesel, or gasoline in warm weather) creates foam that temporarily covers the port.
  - **Splash from filler neck geometry:** Fuel hitting the bottom of the filler neck bounces back up and covers the port.
  - **Restricted EVAP vent system:** If the vehicle's vent (charcoal canister, vent valve, or vent hose) is blocked, air cannot escape the tank fast enough. Back-pressure pushes fuel up the filler neck, causing premature shutoff.
- **Source:** The Morning Call, "How does a gas pump nozzle shut off?" (Nov 2, 2010, by mechanical engineer Ed Sokalski) — https://mcall.com/2010/11/02/how-does-a-gas-pump-nozzle-shut-off
  > "If the gasoline is foaming or if there is a lot of splashing, this hole can become covered and prematurely trigger the nozzle to shut off."
- **Source:** Engineer Fix — https://engineerfix.com/why-does-the-gas-pump-shut-off-before-the-tank-is-full
  > "Fuel splash-back… an excessive amount of foam… a restriction in the vehicle's vapor vent line [EVAP system]."
- **Source:** The Ordinary Oddities — https://theordinaryoddities.com/how-does-a-gas-pump-know-when-your-tank-is-full
  > "It can't tell a full tank from anything else that blocks its air supply."

### 7. Gasoline density (for Bernoulli calculation context)
- **What:** Gasoline density at 15 °C is approximately 720–775 kg/m³ (EN 228 / ASTM D4814). A typical working value is ~740 kg/m³.
- **Source:** Engineering Toolbox — https://www.engineeringtoolbox.com/fuels-densities-specific-volumes-d_166.html
  > "Gasoline: 715–780 kg/m³"
- **Source:** IEA-AMF fuel properties — https://iea-amf.org/content/fuel_information/diesel_gasoline/fuel_properties
  > "Density at 15 °C: 720–775 kg/m³"
- **Source:** AboutDarwin gasoline density chart — https://aboutdarwin.com/gasoline-density-chart
  > "Typical values around 730–750 kg/m³ depending on fuel grade and composition."

### 8. EPA flow-rate limit for motor-vehicle nozzles
- **What:** 40 CFR § 1090.1550(b) limits the dispensing flow rate to 10 US gallons (38 L) per minute for nozzles used with motor vehicles.
- **Source:** 40 CFR Part 1090.1550 — https://govinfo.gov/content/pkg/CFR-2024-title40-vol37/xhtml/CFR-2024-title40-vol37-part1090-subpartP-subjectgroup-id630.html

### 9. US patent context: Duerr 1952 and prior art
- **What:** Duerr's 1952 patent (US 2,582,195) explicitly cites Payne (US 1,550,738, 1925) and Davis (US 2,320,033, 1943) as prior art. The 1952 patent improved the mechanism to work at low flow rates (as low as 2–2.5 GPM) as well as high rates.
- **Source:** US Patent 2,582,195 — https://patents.google.com/patent/US2582195A/en
  > "This invention relates to automatically operating flow control valves… exemplified by such patents as Payne 1,550,738 and Davis 2,320,033."
  > "…ensure that sufficient suction will be developed at low rates of flow say 2 or 2.5 G.P.M. as well as at high rates say 12 to 15 G.P.M."

---

## Assumptions / Plausible Explanations (not fully verified)

### A. The 0.4 bar vacuum estimate in the formacion-industrial article
- **What:** The article "Venturi port: why the gas pump nozzle shuts off by itself" (formacion-industrial.com, Dec 2020) works a Bernoulli calculation with assumed nozzle dimensions (12 mm passage, 8 mm throat, 35 L/min, gasoline at 750 kg/m³) and arrives at ~0.4 bar vacuum at the throat, producing ~20 N of force on a 25 mm diaphragm.
- **Caveat:** These are **assumed** dimensions, not measured from an actual nozzle. Real nozzles vary by manufacturer. The calculation is illustrative, not authoritative.
- **Source:** https://formacion-industrial.com/en/2020-12-31/venturi-port-gas-pump-nozzle-shutoff

### B. The "click" sound
- **What:** The audible "click" or "thud" heard when the pump stops is the mechanical latch releasing and the spring-loaded valve closing. This is inferred from the mechanical description; no source explicitly measures the sound.
- **Confidence:** High — consistent with all mechanical descriptions.
- **Caveat:** The exact acoustic character varies by nozzle design.

### C. The pump does not "look inside" the tank
- **What:** The central framing — "the pump can't see your tank" — is a creative simplification that is physically accurate: the nozzle has no optical, electronic, or pressure sensor that reads the tank level. It only senses whether its own sensing port is exposed to air or submerged in liquid.
- **Confidence:** High. This is the correct framing for the video.

---

## Common Myths / Misconceptions

1. **"The pump has a sensor or camera that looks inside the tank."**
   - **Myth.** The mechanism is entirely mechanical and pneumatic. No sensor, camera, or electronic level-reading is involved in the shutoff.

2. **"Topping off is harmless."**
   - **Myth.** The EPA (2004) warns that continuing to click the nozzle after the first shutoff sends extra gasoline into the vapor recovery system, which can damage the vehicle's EVAP system and releases fuel vapors into the air.
   - **Source:** US EPA, "Don't Top Off Your Gas Tank" — https://epa.gov/archive/epapages/newsroom_archive/newsreleases/714cf2672631269e852570d60070fe91.html

3. **"If the pump stops early, the nozzle is broken."**
   - **Myth.** Premature shutoff is a known, expected behavior caused by foam, splash-back, or a restricted EVAP vent. The nozzle is not defective.
   - **Source:** The Morning Call (Sokalski, 2010) — https://mcall.com/2010/11/02/how-does-a-gas-pump-nozzle-shut-off

4. **"The pump is electronically controlled to stop at a set volume."**
   - **Myth.** The automatic shutoff at the nozzle is mechanical. The electronic head of the pump handles pricing, metering, and display. A remote shutoff valve (from US 3,542,092) can be added for metered sales, but the tank-full shutoff is not an electronic volume limit.

5. **"Diesel and gasoline nozzles work the same way."**
   - **Partially true.** Both use the Venturi/diaphragm principle, but diesel pumps typically dispense at higher flow rates and diesel foams more readily, making premature shutoff more common with diesel. The core mechanism is the same.

---

## Visual Opportunity Notes (for storyboard planning)

| Beat | Visual idea |
|---|---|
| **Hook** | Close-up of the nozzle tip, pointing at the tank. A tiny hole glows on the side. Question on screen: "How does it know?" |
| **Venturi setup** | Cross-section of the nozzle body: fuel stream, narrowing throat, vacuum arrow, thin tube running up to the diaphragm chamber. |
| **Air flowing** | Animated air particles entering the sensing port, flowing through the tube, out of the diaphragm chamber, into the fuel stream. Pressure balanced. |
| **Tank filling** | Side view of the tank: fuel level rising. The nozzle spout is submerged. Fuel covers the sensing port. |
| **Shutoff sequence** | Air stops → vacuum spikes → diaphragm snaps up → ball latch releases → spring pushes valve shut. Quick, punchy mechanical sequence. |
| **The "click"** | The valve slamming shut. Sound design: a clear mechanical click. |
| **Why it stops early** | Foam/splash animation: bubbles and liquid bouncing off the filler neck, temporarily covering the port. Nozzle clicks. Driver squeezes the trigger again; it works. |
| **History footnote** | 1949: Duerr's 3-ball mechanism → OPW 1811 Fil-O-Matic. "Same idea for 75+ years." |

---

## Source Ledger

| # | Claim | Source | URL | Confidence |
|---|---|---|---|---|
| 1 | Sensing port (aspirator hole) is on the spout side wall, ~17 mm from tip | US EPA 2004 news release; 40 CFR 1090.1555 | https://epa.gov/archive/epapages/newsroom_archive/newsreleases/714cf2672631269e852570d60070fe91.html; https://govinfo.gov/content/pkg/CFR-2024-title40-vol37/xhtml/CFR-2024-title40-vol37-part1090-subpartP-subjectgroup-id630.html | High (primary regulatory) |
| 2 | Venturi throat in valve body creates vacuum; diaphragm chamber is connected | US Patent 2,582,195 (Duerr, 1952) | https://patents.google.com/patent/US2582195A/en | High (primary patent) |
| 3 | Diaphragm moves → balls released → spring closes valve | US Patent 2,582,195 (Duerr, 1952) | https://patents.google.com/patent/US2582195A/en | High (primary patent) |
| 4 | 3-ball mechanism has been the basic technology since 1949/1952 | OPW/Dover Corporation | https://dovercorporation.com/news/in-the-news/post/2025/02/10/through-the-years-with-opw-fueling-nozzle-innovations | High (manufacturer) |
| 5 | First production automatic-shutoff nozzle: OPW 1811 Fil-O-Matic, 1949 | OPW 2011 blog; The Ordinary Oddities | https://opwglobal.com/news/opw-blogs/blog/opw-blogs/2011/06/27/evolution-of-the-fuel-nozzle; https://theordinaryoddities.com/how-does-a-gas-pump-know-when-your-tank-is-full | High |
| 6 | Premature shutoff caused by foam, splash-back, or restricted EVAP vent | The Morning Call (Sokalski, 2010); Engineer Fix; The Ordinary Oddities | https://mcall.com/2010/11/02/how-does-a-gas-pump-nozzle-shut-off; https://engineerfix.com/why-does-the-gas-pump-shut-off-before-the-tank-is-full; https://theordinaryoddities.com/how-does-a-gas-pump-know-when-your-tank-is-full | High |
| 7 | Topping off damages vehicle EVAP system; wastes fuel to vapor recovery | US EPA 2004 | https://epa.gov/archive/epapages/newsroom_archive/newsreleases/714cf2672631269e852570d60070fe91.html | High (primary government) |
| 8 | Max flow rate for motor-vehicle nozzles: 10 US gal/min | 40 CFR 1090.1550(b) | https://govinfo.gov/content/pkg/CFR-2024-title40-vol37/xhtml/CFR-2024-title40-vol37-part1090-subpartP-subjectgroup-id630.html | High (primary regulatory) |
| 9 | Gasoline density ~720–775 kg/m³ at 15 °C | Engineering Toolbox; IEA-AMF; AboutDarwin | https://www.engineeringtoolbox.com/fuels-densities-specific-volumes-d_166.html; https://iea-amf.org/content/fuel_information/diesel_gasoline/fuel_properties; https://aboutdarwin.com/gasoline-density-chart | High |
| 10 | Bernoulli equation: Δp = ½ρ(v₂²−v₁²) | Wikipedia "Venturi effect"; formacion-industrial worked example | https://en.wikipedia.org/wiki/Venturi_effect; https://formacion-industrial.com/en/2020/12/31/venturi-port-gas-pump-nozzle-shutoff | High (standard physics) |
| 11 | Payne 1925 patent (US 1,550,738) is earliest cited prior art for the diaphragm+Venturi shutoff | The Ordinary Oddities; US Patent 2,582,195 (Duerr cites Payne) | https://theordinaryoddities.com/how-does-a-gas-pump-know-when-your-tank-is-full; https://patents.google.com/patent/US2582195A/en | High |
| 12 | Improvement patent 1971 (US 3,542,092) adds remote valve for metered sales | US Patent 3,542,092 | https://patents.google.com/patent/US3542092A/en | High |
| 13 | "The pump can't tell a full tank from anything else that blocks its air supply" | The Ordinary Oddities (paraphrase of mechanism) | https://theordinaryoddities.com/how-does-a-gas-pump-know-when-your-tank-is-full | High (logical inference from confirmed facts) |

---

## Unresolved Questions / Caveats for Scripting

1. **Which nozzle designs are most common in the US today?** The 3-ball Duerr mechanism is confirmed as the basic technology, but modern nozzles from various manufacturers (OPW, Gilbarco Veeder-Root, Schutte, etc.) may have slightly different internal geometries. The core Venturi/diaphragm principle is consistent across all of them. **For the video, describe the principle generically rather than attributing a specific brand.**

2. **Does the sensing port always face the side of the spout?** The 40 CFR marine spec says the aspirator hole is "on the side" of the spout. For standard motor-vehicle nozzles, the 1952 patent says "opening 40 extends through the side wall of the nozzle." The side orientation is confirmed, but exact angular position may vary by nozzle model.

3. **How fast does the diaphragm trip?** No source gives a precise trip time. The mechanism is described as "rapid" or "instant." **For the video, say "in a fraction of a second" — do not invent a number.**

4. **Does the shutoff work identically for diesel?** The core mechanism is the same (Venturi + diaphragm), but diesel nozzles are often rated for higher flow rates and diesel foams more readily, making premature shutoff more common. **For the video, note that the principle is the same across fuel types, but don't get into diesel-specific flow rates.**

5. **Is the "click" the same in every nozzle?** The acoustic character varies. **For the video, the "click" is a safe, universally recognized reference — use it as a beat anchor without specifying decibels or frequency.**

6. **EPA's "don't top off" advice:** The EPA 2004 release is from the mid-Atlantic region. The advice is broadly applied, but it is technically about the specific vapor recovery systems in that region. **For the video, frame it as "the EPA says topping off can damage your car's vapor recovery system" without specifying a region, since the physics applies universally.**

---

## Summary for Scripting

**Central mechanism (confirmed, all primary sources agree):**
Fuel flows → Venturi throat creates vacuum → air is drawn through sensing port at spout tip → diaphragm chamber stays near atmospheric pressure → tank fills, fuel covers port → air bleed stops → vacuum spikes → diaphragm moves → ball latch releases → spring closes valve → "click."

**Key framing line for the video:**
The pump never looks inside your tank. It only knows whether the tiny hole on the side of the spout is touching air or touching fuel. That's all it needs.

**Strongest visual payoff:**
The cross-section of the nozzle body showing the Venturi throat, the thin air tube, the diaphragm chamber, and the ball-latch mechanism — animated in sequence as the tank fills and the shutoff fires.
