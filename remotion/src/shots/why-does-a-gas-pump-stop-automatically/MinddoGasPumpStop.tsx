// why-does-a-gas-pump-stop-automatically — "How does a gas pump know your tank is full?"
// One persistent canvas: a dot-eyed gas nozzle character is the recurring object, tracked
// from the hook through the payoff. Dark character-led 2D per brand baseline.
// All pixels are original TSX/SVG — no external assets. Timing follows the measured
// narration (35.06s mp3; composition padded to 38s with a silent visual tail).
import React from 'react';
import { useCurrentFrame, AbsoluteFill } from 'remotion';
import { BigTitle, Captions, Kicker, ProgressBar, Stamp, prog } from '../../lib/shorts';
import { LayeredStage, Eyes, InfoCard, RingPulse } from '../../lib/everyday';
import { FONT_BODY, FONT_DISPLAY } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'why-does-a-gas-pump-stop-automatically',
  durationInSeconds: 38,
  fps: 30,
  width: 1080,
  height: 1920,
};

const F = (s: number) => Math.round(s * 30);
// Beat in-points follow the measured VO line starts (vo.gen.ts), not the pre-TTS estimates.
const HOLE_IN = F(9.7), MECH_IN = F(15.7), VAC_IN = F(20.9), AIR_IN = F(23.9),
      PAY_IN = F(30.2), LOOP_IN = F(36.4);
const END_IN = F(37.4);

const AMBER = '#f5d76e', TEAL = '#4dd0e1', RED = '#ff5a5a', PINK = '#e8879f',
      GREEN = '#4ecdc4', INDIGO = '#6366F1', WHITE = '#f5f2e8', INK = '#141c2a';

// =============================================================================
// NOZZLE CHARACTER — rounded body + dot eyes + trigger lever, centered at origin.
// The persistent object of the video.
// =============================================================================
const Nozzle: React.FC<{
  frame: number;
  eyes?: 'open' | 'wide' | 'closed';
  triggerSqueeze?: number; // 0..1
}> = ({ frame, eyes = 'open', triggerSqueeze = 0 }) => {
  const bob = Math.sin(frame * 0.03) * 3;
  return (
    <g transform={`translate(0 ${bob})`}>
      {/* handle / body */}
      <path d="M-120 -40 Q-140 -150 -40 -170 L60 -170 Q110 -160 110 -110 L110 -10 L-110 -10 Z" fill="#26323f" stroke="#5b6b7a" strokeWidth="6" />
      <path d="M-96 -30 Q-108 -130 -20 -148 L44 -148" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="10" strokeLinecap="round" />
      {/* spout (tip pointing down-left) */}
      <path d="M-102 -26 L-174 74 L-222 135 Q-231 148 -220 157 L-211 164 Q-199 170 -190 158 L-142 95 L-92 4 Z" fill="#31404f" stroke="#5b6b7a" strokeWidth="6" />
      <path d="M-214 148 L-185 108 L-132 34" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="7" strokeLinecap="round" />
      {/* trigger lever */}
      <g transform={`rotate(${-18 * triggerSqueeze} 76 -8)`}>
        <path d="M76 -8 L144 34 Q160 44 150 59 L140 72 Q128 86 113 72 L54 18 Z" fill="#3c4a5a" stroke="#5b6b7a" strokeWidth="5" />
        <circle cx={140} cy={54} r={10} fill={AMBER} opacity={0.9} />
      </g>
      {/* face on the body */}
      {eyes === 'closed' ? (
        <g>
          <path d="M-56 -84 q14 12 28 0" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <path d="M4 -84 q14 12 28 0" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <path d="M-24 -52 q14 10 32 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        </g>
      ) : (
        <>
          <Eyes x={-18} y={-84} gap={eyes === 'wide' ? 96 : 64} size={eyes === 'wide' ? 13 : 10} color={INK} blinkEvery={eyes === 'wide' ? 90 : 126} />
          <path d="M-34 -46 q18 10 36 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" opacity={triggerSqueeze > 0.4 ? 0.4 : 1} />
        </>
      )}
    </g>
  );
};

// =============================================================================
// BEAT 1 — HOOK: nozzle mid-dispense, trigger squeeze, CLICK stop.
// =============================================================================
const Hook: React.FC<{ frame: number; p: number; loopP: number }> = ({ frame, p, loopP }) => {
  const click = prog(frame, F(1.55), F(1.75));
  const stop = prog(frame, F(1.8), F(2.1));
  const squeeze = prog(frame, F(0.35), F(1.0)) * (1 - loopP);
  const fuelOn = 1 - stop;
  return (
    <div style={{ opacity: Math.min(1, p + loopP * 0.0) }}>
      <div style={{ opacity: Math.min(1, p) }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 128, textAlign: 'center', fontFamily: FONT_BODY, fontWeight: 600, fontSize: 26, letterSpacing: 8, textTransform: 'uppercase', color: 'rgba(77,208,225,0.9)' }}>
          the pump just clicked off
        </div>
        <BigTitle lines={[{ text: 'HOW DOES IT' }, { text: 'KNOW?', color: AMBER }]} y={176} size={84} warm />
      </div>

      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
        {/* fuel stream out of the spout tip */}
        <g opacity={fuelOn}>
          <path d="M320 1160 q-10 70 -6 130 q2 50 -8 100" fill="none" stroke={AMBER} strokeWidth="14" strokeLinecap="round" opacity="0.95" />
          <path d="M340 1154 q-12 90 -4 170" fill="none" stroke={AMBER} strokeWidth="7" strokeLinecap="round" opacity="0.55" />
          {[0, 1, 2, 3].map((i) => {
            const y = 1180 + ((frame * 3.4 + i * 70) % 240);
            return <circle key={i} cx={316 + i * 14} cy={y} r={5 + i} fill={AMBER} opacity={0.7 - i * 0.12} />;
          })}
        </g>
        <g transform="translate(540, 1020)">
          <Nozzle frame={frame} eyes="wide" triggerSqueeze={squeeze} />
        </g>
        {/* click flash ring at the spout mouth */}
        {click > 0 && click < 1 ? (
          <g>
            <circle cx={320} cy={1160} r={26 + 90 * click} fill="none" stroke={AMBER} strokeWidth={9 * (1 - click)} opacity={0.95 * (1 - click)} />
            <circle cx={320} cy={1160} r={26 + 50 * click} fill="none" stroke={WHITE} strokeWidth={5 * (1 - click)} opacity={0.8 * (1 - click)} />
          </g>
        ) : null}
      </svg>
      <Stamp text="CLICK" at={F(1.55)} until={F(3.0)} color={AMBER} x={320} y={1160} size={54} rotate={-6} />
    </div>
  );
};

// =============================================================================
// BEAT 2 — MYTH NEGATION: camera + sensor icons crossed out.
// =============================================================================
const Myth: React.FC<{ frame: number; p: number }> = ({ frame, p }) => {
  const camIn = prog(frame, F(6.3), F(6.9));
  const camX = prog(frame, F(6.9), F(7.3));
  const senIn = prog(frame, F(7.5), F(8.1));
  const senX = prog(frame, F(8.1), F(8.5));
  const Icon: React.FC<{
    x: number; y: number; kind: 'camera' | 'sensor'; inP: number; xP: number; label: string;
  }> = ({ x, y, kind, inP, xP, label }) => {
    if (inP <= 0.01) return null;
    return (
      <g opacity={inP} transform={`translate(${x} ${y}) scale(${0.9 + 0.1 * inP})`}>
        <rect x={-86} y={-64} width={172} height={128} rx={20} fill="rgba(13,17,23,0.92)" stroke={`${PINK}88`} strokeWidth={4} />
        {kind === 'camera' ? (
          <g>
            <rect x={-52} y={-28} width={72} height={48} rx={10} fill="none" stroke={PINK} strokeWidth={6} />
            <circle cx={22} cy={-4} r={17} fill="none" stroke={PINK} strokeWidth={6} />
            <rect x={-58} y={-44} width={30} height={16} rx={6} fill={PINK} opacity={0.8} />
          </g>
        ) : (
          <g>
            <rect x={-42} y={-42} width={84} height={84} rx={12} fill="none" stroke={PINK} strokeWidth={6} />
            {[-26, 0, 26].map((o) => (
              <g key={o}>
                <line x1={o} y1={-56} x2={o} y2={-42} stroke={PINK} strokeWidth={6} />
                <line x1={o} y1={42} x2={o} y2={56} stroke={PINK} strokeWidth={6} />
              </g>
            ))}
            <text x={0} y={9} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={26} fill={PINK}>IC</text>
          </g>
        )}
        <text x={0} y={98} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize={24} letterSpacing={4} fill={WHITE} opacity={inP}>{label}</text>
        {xP > 0 ? (
          <g opacity={xP} stroke={RED} strokeWidth={14} strokeLinecap="round">
            <line x1={-72 * xP} y1={-72 * xP} x2={72 * xP} y2={72 * xP} />
            <line x1={72 * xP} y1={-72 * xP} x2={-72 * xP} y2={72 * xP} />
          </g>
        ) : null}
      </g>
    );
  };
  return (
    <div style={{ opacity: p }}>
      <Kicker text="It is not magic" color={PINK} y={150} at={F(4.6)} until={F(9.2)} />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
        <g transform={`translate(540, 880) scale(0.9)`}>
          <Nozzle frame={frame} eyes="open" />
        </g>
        <Icon x={260} y={700} kind="camera" inP={camIn} xP={camX} label="CAMERA" />
        <Icon x={820} y={700} kind="sensor" inP={senIn} xP={senX} label="SENSOR" />
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1360, textAlign: 'center', opacity: prog(frame, F(7.6), F(8.2)), fontFamily: FONT_BODY, fontWeight: 600, fontSize: 30, letterSpacing: 3, color: PINK }}>
        no sensor. no camera.
      </div>
    </div>
  );
};

// =============================================================================
// BEAT 3 — SENSING HOLE: push into the spout tip; amber ring on the tiny port.
// =============================================================================
const Hole: React.FC<{ frame: number; p: number }> = ({ frame, p }) => {
  const scale = 1 + 0.34 * p; // slow push-in toward the tip
  const ringP = prog(frame, F(10.4), F(11.2));
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.12);
  const channel = prog(frame, F(12.6), F(13.6));
  const hx = 390, hy = 1092; // the small sensing port on the spout side wall
  return (
    <div style={{ opacity: p }}>
      <Kicker text="The tiny hole" color={AMBER} y={150} at={HOLE_IN} until={F(15.3)} />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
        <g transform={`translate(540 1000) scale(${scale}) translate(-540 -1000)`}>
          <g transform="translate(540, 1020)">
            <Nozzle frame={frame} eyes="open" />
          </g>
          {/* sensing port */}
          <circle cx={hx} cy={hy} r={9 + 3 * pulse * ringP} fill={AMBER} opacity={0.5 + 0.5 * pulse} />
          {ringP > 0 && ringP < 1 ? (
            <circle cx={hx} cy={hy} r={14 + 70 * ringP} fill="none" stroke={AMBER} strokeWidth={7 * (1 - ringP)} opacity={0.9 * (1 - ringP)} />
          ) : null}
          {/* thin channel tracing back into the nozzle body */}
          {channel > 0 ? (
            <path d={`M${hx} ${hy} q-24 -190 150 -288`} fill="none" stroke={AMBER} strokeWidth={5} strokeDasharray="420" strokeDashoffset={420 * (1 - channel)} opacity={0.9} />
          ) : null}
          <text x={hx + 46} y={hy - 44} fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={34} letterSpacing={2} fill={AMBER} opacity={ringP}>TINY HOLE</text>
        </g>
      </svg>
    </div>
  );
};

// =============================================================================
// BEAT 4 — VENTURI MECHANISM: cross-section; fuel stream, vacuum arrow, air path.
// =============================================================================
const Mechanism: React.FC<{ frame: number; p: number; vacP: number; airP: number }> = ({ frame, p, vacP, airP }) => {
  const throatP = prog(frame, F(15.7), F(17.2));
  const labels = [
    { t: 'VENTURI', at: F(16.1), out: F(20.6) },
    { t: 'AIR SIPS IN', at: F(24.0), out: F(25.4) },
    { t: 'VALVE OPEN', at: F(26.0), out: F(28.8) },
  ];
  return (
    <div style={{ opacity: p }}>
      <Kicker text="Inside the nozzle" color={INDIGO} y={150} at={MECH_IN} until={F(29.9)} />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <linearGradient id="venturiBody" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2a3644" />
            <stop offset="50%" stopColor="#1d2836" />
            <stop offset="100%" stopColor="#2a3644" />
          </linearGradient>
        </defs>
        {/* nozzle body cross-section */}
        <g>
          <rect x={120} y={760} width={840} height={300} rx={46} fill="url(#venturiBody)" stroke="#5b6b7a" strokeWidth={6} />
          {/* flow channel with venturi pinch */}
          <path d="M140 910 L390 868 L540 896 L690 868 L940 910" fill="none" stroke="#0f1722" strokeWidth={26} />
          {/* fuel stream accelerating through the throat */}
          {throatP > 0 ? (
            <g opacity={throatP}>
              <path d="M150 905 L390 866 L540 894 L690 866 L930 905" fill="none" stroke={AMBER} strokeWidth={16} strokeLinecap="round" opacity={0.95} />
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const x = 150 + ((frame * 5.2 + i * 132) % 780);
                const near = x > 390 && x < 690;
                const y = 905 - Math.max(0, Math.min(1, Math.abs(540 - x) / 150)) * 38 * (1 - Math.abs(540 - x) / 150);
                return <circle key={i} cx={x} cy={y} r={near ? 11 : 7} fill={AMBER} opacity={0.9} />;
              })}
            </g>
          ) : null}
          {/* vacuum arrow behind the throat */}
          {vacP > 0 ? (
            <g opacity={vacP}>
              <path d="M760 800 L600 872" fill="none" stroke={INDIGO} strokeWidth={10} strokeLinecap="round" />
              <polygon points="600,872 648,852 640,896" fill={INDIGO} />
              <path d="M480 800 L420 872" fill="none" stroke={INDIGO} strokeWidth={10} strokeLinecap="round" />
              <polygon points="420,872 472,852 464,896" fill={INDIGO} />
              <text x={590} y={790} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={30} letterSpacing={2} fill={INDIGO}>VACUUM</text>
            </g>
          ) : null}
          {/* sensing hole on the spout side wall + channel into the body */}
          <circle cx={250} cy={1052} r={10} fill={AMBER} opacity={0.6 + 0.4 * Math.sin(frame * 0.12)} />
          <path d="M250 1052 q-10 -110 140 -142" fill="none" stroke="rgba(245,215,110,0.85)" strokeWidth={5} strokeDasharray="6 8" />
          {/* air particles streaming into the hole through the channel */}
          {airP > 0 ? (
            <g opacity={airP}>
              {[0, 1, 2, 3, 4].map((i) => {
                const t = ((frame * 0.05 + i * 0.2) % 1);
                const x = 110 + t * 130;
                const y = 1120 - t * 150 + Math.sin(i * 2.1) * 14;
                return <circle key={i} cx={x} cy={y} r={5 + (i % 3)} fill={TEAL} opacity={(1 - t) * 0.9} />;
              })}
              <path d="M250 1052 q170 -30 300 30" fill="none" stroke={TEAL} strokeWidth={5} strokeDasharray="14 12" opacity={0.85} />
              <text x={520} y={1064} textAnchor="middle" fontFamily={FONT_BODY} fontWeight="600" fontSize={26} letterSpacing={2} fill={TEAL}>AIR BLEED</text>
            </g>
          ) : null}
        </g>
        {/* beat labels */}
        {labels.map((l) => {
          const on = prog(frame, l.at, l.at + 10) * (1 - prog(frame, l.out - 8, l.out));
          return on > 0.01 ? (
            <text key={l.t} x={540} y={1190} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={44} letterSpacing={3} fill={WHITE} opacity={on}>{l.t}</text>
          ) : null;
        })}
        {/* valve card */}
        <g opacity={prog(frame, F(26.0), F(26.8))} transform="translate(540, 1310)">
          <rect x={-220} y={-48} width={440} height={96} rx={18} fill="rgba(13,17,23,0.92)" stroke={`${GREEN}88`} strokeWidth={4} />
          <circle cx={-160} cy={0} r={14} fill={GREEN} />
          <text x={-124} y={14} fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={34} fill={WHITE}>VALVE OPEN</text>
          <text x={-124} y={-24} fontFamily={FONT_BODY} fontWeight="600" fontSize={20} letterSpacing={3} fill={GREEN}>AIR KEEPING IT BALANCED</text>
        </g>
      </svg>
    </div>
  );
};

// =============================================================================
// BEAT 5 — SHUTOFF: tank filling, fuel submerges the hole, air stops, valve slams.
// =============================================================================
const Shutoff: React.FC<{ frame: number; p: number; submergeP: number; slamP: number }> = ({ frame, p, submergeP, slamP }) => {
  const rise = prog(frame, F(30.6), F(32.4)); // fuel level rises
  const airOff = 1 - prog(frame, F(33.2), F(33.8)); // air stream cuts off
  const flashP = prog(frame, F(34.9), F(35.6)) * (1 - prog(frame, F(35.6), F(36.2)));
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.12);
  return (
    <div style={{ opacity: p }}>
      <Kicker text="Tank nearly full" color={AMBER} y={150} at={PAY_IN} until={F(36.2)} />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
        {/* simplified car tank cross-section */}
        <g>
          <rect x={150} y={620} width={780} height={480} rx={90} fill="#151e29" stroke="#5b6b7a" strokeWidth={7} />
          <path d="M830 700 q110 -40 110 -140" fill="none" stroke="#5b6b7a" strokeWidth={26} />
          {/* fuel level rising */}
          <clipPath id="tankClip"><rect x={158} y={628} width={764} height={464} rx={82} /></clipPath>
          <g clipPath="url(#tankClip)">
            <rect x={150} y={1080 - 460 * rise} width={780} height={560} fill={AMBER} opacity={0.82} />
            <path d={`M150 ${1080 - 460 * rise} q195 ${-14 - 6 * pulse} 390 0 t390 0`} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={4} />
          </g>
          {/* submerged spout */}
          <g>
            <path d="M470 560 L560 1080 L640 1060 L560 560 Z" fill="#31404f" stroke="#5b6b7a" strokeWidth={6} />
            <circle cx={562} cy={1046} r={11} fill={submergeP > 0.5 ? '#3c4a5a' : AMBER} stroke={submergeP > 0.5 ? 'none' : AMBER} strokeWidth={4} />
            {/* air particles while exposed, cut off once submerged */}
            {airOff > 0.05 ? (
              <g opacity={airOff}>
                {[0, 1, 2].map((i) => {
                  const t = ((frame * 0.055 + i * 0.33) % 1);
                  return <circle key={i} cx={562 + 44 + t * 40} cy={1030 - t * 160} r={5 + i} fill={TEAL} opacity={(1 - t) * airOff} />;
                })}
                <path d="M600 1030 q60 -140 -20 -260" fill="none" stroke={TEAL} strokeWidth={5} strokeDasharray="12 10" opacity={0.8} />
              </g>
            ) : null}
            {/* fuel splash-back hint when rising */}
            {rise > 0.3 && rise < 0.95 ? (
              <g opacity={rise * (1 - rise) * 2.4}>
                {[0, 1, 2].map((i) => (
                  <circle key={i} cx={520 + i * 46} cy={1064 - 26 * Math.abs(Math.sin(frame * 0.14 + i))} r={5} fill={AMBER} opacity={0.8} />
                ))}
              </g>
            ) : null}
          </g>
          {/* state labels */}
          <text x={884} y={900} textAnchor="end" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={38} letterSpacing={2} fill={AMBER} opacity={rise * (1 - submergeP)}>{rise < 0.4 ? 'FUEL RISING' : 'COVERING HOLE'}</text>
          <text x={884} y={1000} textAnchor="end" fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={34} letterSpacing={2} fill={INDIGO} opacity={submergeP}>AIR STOPS · VACUUM SPIKES</text>
        </g>
        {/* valve-slam card */}
        <g transform="translate(540, 1310)">
          <rect x={-220} y={-48} width={440} height={96} rx={18} fill="rgba(13,17,23,0.92)" stroke={slamP > 0.5 ? RED : `${GREEN}88`} strokeWidth={4} />
          {slamP <= 0.5 ? (
            <>
              <circle cx={-160} cy={0} r={14} fill={GREEN} />
              <text x={-124} y={14} fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={34} fill={WHITE}>VALVE OPEN</text>
            </>
          ) : (
            <>
              <g stroke={RED} strokeWidth={9} strokeLinecap="round">
                <line x1={-174} y1={-16} x2={-146} y2={16} />
                <line x1={-146} y1={-16} x2={-174} y2={16} />
              </g>
              <text x={-124} y={14} fontFamily={FONT_DISPLAY} fontWeight="700" fontSize={34} fill={RED}>SLAM SHUT</text>
            </>
          )}
          <text x={-124} y={-24} fontFamily={FONT_BODY} fontWeight="600" fontSize={20} letterSpacing={3} fill={slamP > 0.5 ? RED : GREEN}>{slamP > 0.5 ? 'SPRING CLOSING' : 'AIR KEEPING IT BALANCED'}</text>
        </g>
        {/* mechanical click flash */}
        {flashP > 0 ? (
          <g>
            <rect x={0} y={0} width={1080} height={1920} fill={WHITE} opacity={0.16 * flashP} />
            <circle cx={540} cy={1310} r={30 + 240 * flashP} fill="none" stroke={RED} strokeWidth={12 * (1 - flashP)} opacity={flashP} />
          </g>
        ) : null}
        <g opacity={prog(frame, F(35.5), F(36.1))}>
          <Eyes x={540} y={486} gap={70} size={11} color={INK} blinkEvery={40} />
          <g transform="translate(540, 486)">
            <path d="M-34 20 q18 12 36 0 M-4 16 q10 8 20 0" fill="none" stroke={WHITE} strokeWidth={5} strokeLinecap="round" />
            <circle cx={-58} cy={-34} r={30} fill="#26323f" stroke="#5b6b7a" strokeWidth={5} />
            <circle cx={28} cy={-34} r={30} fill="#26323f" stroke="#5b6b7a" strokeWidth={5} />
            <path d="M-58 -34 q14 10 26 0 M28 -34 q14 10 26 0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          </g>
        </g>
      </svg>
      <Stamp text="CLICK" at={F(34.9)} until={F(36.2)} color={AMBER} x={540} y={1190} size={64} rotate={-7} />
    </div>
  );
};

// =============================================================================
// BEAT 6 — PAYOFF / LOOP: summary card, then dissolve back to the hook frame.
// =============================================================================
const Payoff: React.FC<{ frame: number; p: number; loopP: number }> = ({ frame, p, loopP }) => (
  <div style={{ opacity: p * (1 - loopP) }}>
    <Kicker text="Since 1949" color={TEAL} y={150} at={F(35.6)} until={F(37.6)} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', opacity: prog(frame, F(36.0), F(36.8)) }}>
      <div style={{ display: 'inline-block', background: 'rgba(13,17,23,0.94)', border: `2px solid ${AMBER}66`, borderRadius: 20, padding: '22px 44px', boxShadow: '0 14px 50px rgba(0,0,0,0.5)' }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 26, letterSpacing: 4, color: AMBER }}>JUST AIR — OR THE LACK OF IT</div>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 44, color: WHITE, marginTop: 10 }}>Same trick for 75+ years</div>
      </div>
    </div>
  </div>
);

// =============================================================================
// MAIN
// =============================================================================
const MinddoGasPumpStop: React.FC = () => {
  const f = useCurrentFrame();
  // beat overlays: fade/rise in over ~7 frames, fade out into the next beat
  const hookP = 1 - prog(f, F(3.9), F(4.4));
  const mythP = prog(f, F(4.4), F(5.0)) * (1 - prog(f, F(9.3), F(9.9)));
  const holeP = prog(f, HOLE_IN, HOLE_IN + 7) * (1 - prog(f, MECH_IN - 4, MECH_IN));
  const mechP = prog(f, MECH_IN, MECH_IN + 7) * (1 - prog(f, PAY_IN - 4, PAY_IN));
  const shutoffP = prog(f, PAY_IN, PAY_IN + 7) * (1 - prog(f, F(36.2), F(36.7)));
  const payoffP = prog(f, LOOP_IN, LOOP_IN + 7);
  const loopP = prog(f, F(37.1), F(37.9));
  // mechanism sub-phases
  const vacP = prog(f, VAC_IN, VAC_IN + 8);
  const airP = prog(f, AIR_IN, AIR_IN + 8);
  const submergeP = prog(f, F(32.4), F(33.1));
  const slamP = prog(f, F(34.9), F(35.4));

  return (
    <AbsoluteFill style={{ background: '#0d1117' }}>
      <LayeredStage base="#0d1117" glow="#152238" accent={INDIGO} />
      <Hook frame={f} p={hookP} loopP={loopP} />
      <Myth frame={f} p={mythP} />
      <Hole frame={f} p={holeP} />
      <Mechanism frame={f} p={mechP} vacP={vacP} airP={airP} />
      <Shutoff frame={f} p={shutoffP} submergeP={submergeP} slamP={slamP} />
      <Payoff frame={f} p={payoffP} loopP={loopP} />

      {/* loop back to hook: the beat-1 composition returns for a seamless replay */}
      {loopP > 0 ? (
        <div style={{ opacity: loopP }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 128, textAlign: 'center', fontFamily: FONT_BODY, fontWeight: 600, fontSize: 26, letterSpacing: 8, textTransform: 'uppercase', color: 'rgba(77,208,225,0.9)' }}>
            the pump just clicked off
          </div>
          <BigTitle lines={[{ text: 'HOW DOES IT' }, { text: 'KNOW?', color: AMBER }]} y={176} size={84} warm />
          <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
            <g transform="translate(540, 1020)">
              <Nozzle frame={f} eyes="wide" />
            </g>
          </svg>
        </div>
      ) : null}

      <ProgressBar color={AMBER} />
      <Captions lines={VO} y={1660} size={46} accent={AMBER} plate />
    </AbsoluteFill>
  );
};

export default MinddoGasPumpStop;
