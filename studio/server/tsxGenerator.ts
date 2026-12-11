import { promises as fs, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import type { Storyboard } from "./types.js";
import { refreshRemotionRegistry } from "./remotionRoutes.js";

function pascalCompId(slug: string): string {
  const clean = slug
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("");
  return clean ? `Auto${clean}` : "AutoShort";
}

/** Chọn motif RIÊNG cho từng cảnh — KHÔNG dùng một template chung cho mọi scene. */
function pickMotif(text: string, index: number, total: number): string {
  // Storyboard 6 cảnh (dạng giải thích khoa học): mỗi cảnh một loại minh họa.
  if (total >= 5) {
    const six = ["mesh", "wave", "zoom", "conductor", "light", "compare"];
    return six[index % six.length];
  }
  const t = text.toLowerCase();
  if (/xoáy|chảy|đáy cốc|ly tâm|cà phê/.test(t)) return "vortex";
  if (/khói|phát hiện|cảm biến|hạt/.test(t)) return "particle";
  if (/bước sóng|vi ba|dao động|tần số/.test(t)) return "wave";
  if (/lưới|kim loại|lỗ/.test(t)) return "mesh";
  if (/ánh sáng|nhìn thấy|lọt qua/.test(t)) return "light";
  if (index === total - 1) return "compare";
  return ["diagram", "zoom", "conductor", "particle"][index % 4];
}

function shortTitle(title: string): string {
  return title.replace(/^\[[^\]]+\]\s*/, "").replace(/[\[\]|]/g, "").trim().slice(0, 42);
}

function cleanNarration(text: string): string {
  // Chỉ giữ lời dẫn sạch; không đưa metadata storyboard vào video.
  return text
    .replace(/\[[^\]]*\]/g, "")            // mọi nhãn [0–5s | HOOK], [15–28s | ...]
    .replace(/\[[^\]]*$/g, "")            // nhãn bị cắt
    .replace(/minh họa 2d cho:/gi, "")
    .replace(/mô tả cảnh|ghi chú nội bộ|storyboard/gi, "")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 260);
}

/** Đọc word timestamps của TTS để subtitle khớp chính xác giọng đọc. */
function loadWordCues(projectDir: string, sceneIndex: number, fps: number, sceneStartFrame: number, fallback: Array<{ text: string; startFrame: number; endFrame: number }>) {
  const voiceDir = path.join(projectDir, "voice");
  let files: string[] = [];
  try {
    files = readdirSync(voiceDir).filter((f) => new RegExp(`^line-${String(sceneIndex).padStart(2, "0")}-.*\\.words\\.json$`).test(f)).sort();
  } catch { return fallback; }
  if (!files.length) return fallback;
  try {
    const words = JSON.parse(readFileSync(path.join(voiceDir, files[0]), "utf8")) as Array<{ w: string; start: number; end: number }>;
    // TTS cũ có thể đã đọc metadata dạng [0–5s | HOOK] bị tách thành nhiều token.
    // Bỏ mọi token nằm giữa dấu [ và ], kể cả dấu mở/tách/kết.
    const clean: Array<{ w: string; start: number; end: number }> = [];
    let insideMeta = false;
    for (const x of words) {
      const w = String(x?.w ?? "").trim();
      if (w.includes("[")) { insideMeta = true; continue; }
      if (insideMeta) { if (w.includes("]")) insideMeta = false; continue; }
      if (!w || w === "|" || x.end <= x.start) continue;
      clean.push({ w, start: x.start, end: x.end });
    }
    if (!clean.length) return fallback;
    const cues: Array<{ text: string; startFrame: number; endFrame: number }> = [];
    let buf = "";
    let bufStart = clean[0].start;
    let prevEnd = clean[0].end;
    for (const word of clean) {
      if (word.start - prevEnd > 0.35 && buf.trim()) {
        cues.push({ text: buf.trim(), startFrame: Math.round((bufStart + offset) * fps), endFrame: Math.round((prevEnd + offset) * fps) });
        buf = "";
      }
      if (!buf) bufStart = word.start;
      buf += (buf ? " " : "") + word.w.replace(/[\[\]|]/g, "").trim();
      prevEnd = word.end;
    }
    if (buf.trim()) cues.push({ text: buf.trim(), startFrame: Math.round((bufStart + offset) * fps), endFrame: Math.round((prevEnd + offset) * fps) });
    return cues.length ? cues : fallback;
  } catch { return fallback; }
}

export async function generateRemotionSceneFromStoryboard(params: {
  repoRoot: string;
  track: string;
  slug: string;
  projectDir: string;
  title: string;
  storyboard: Storyboard;
  beats: Record<string, any>;
  voiceFileRel?: string;
}): Promise<{ compositionId: string; tsxPath: string; totalDurationSec: number }> {
  const fps = 30;
  const rawScenes = params.storyboard.scenes.length > 0
    ? params.storyboard.scenes
    : [
        {
          id: "scene-1",
          title: params.title,
          startSec: 0,
          durationSec: Math.max(5, params.storyboard.targetRuntimeSec || 35),
          narration: params.title,
          onScreen: params.title,
          objective: "Giải thích chủ đề chính",
          visualDescription: "Sơ đồ 2D",
          visualType: "diagram" as const,
          motion: "reveal",
          assetPath: "",
          status: "draft" as const,
        },
      ];

  const totalDurationSec = Number(
    Math.max(
      5,
      rawScenes.reduce((max, s) => Math.max(max, s.startSec + s.durationSec), 0),
      Number(params.beats?.format?.durationSec ?? 0),
    ).toFixed(2),
  );

  const compId = pascalCompId(params.slug);
  const shotDir = path.join(params.repoRoot, "remotion", "src", "shots", params.slug);
  await fs.mkdir(shotDir, { recursive: true });
  const tsxPath = path.join(shotDir, `${compId}.tsx`);

  const vo = Array.isArray(params.beats?.vo) ? (params.beats.vo as Array<Record<string, any>>) : [];
  const sceneData = rawScenes.map((s, idx) => {
    const narration = cleanNarration(s.narration || "");
    const motif = pickMotif(`${s.title} ${narration}`, idx, rawScenes.length);
    let cues: Array<{ text: string; startFrame: number; endFrame: number }> = [];
    if (vo.length === rawScenes.length) {
      const text = cleanNarration(String(vo[idx]?.text ?? ""));
      const parts = text.split(/(?<=[.!?])\s+/).map((p) => p.trim()).filter(Boolean);
      const a = Math.max(0, Math.round(Number(vo[idx]?.start ?? s.startSec) * fps));
      const b = Math.round(Number(vo[idx]?.end ?? s.startSec + s.durationSec) * fps);
      const len = Math.max(1, Math.floor((b - a) / Math.max(1, parts.length)));
      const divided = parts.map((part, j) => ({ text: part, startFrame: a + j * len, endFrame: j === parts.length - 1 ? b : a + (j + 1) * len }));
      cues = loadWordCues(params.projectDir, idx, fps, divided);
    }
    return {
      id: s.id || `scene-${idx + 1}`,
      title: shortTitle(s.title || `Cảnh ${idx + 1}`),
      narration,
      motif,
      cues,
      from: Math.max(0, Math.round(s.startSec * fps)),
      durationInFrames: Math.max(15, Math.round(s.durationSec * fps)),
    };
  });

  const tsxSource = `// AUTO-GENERATED by ĐỦ THỨ HAY Studio — mỗi scene có SVG motif riêng, không dùng template chung.
import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const compositionConfig = {
  id: '${compId}',
  durationInSeconds: ${totalDurationSec},
  fps: ${fps},
  width: 1080,
  height: 1920,
  transparent: false,
};

interface SceneItem {
  id: string;
  title: string;
  narration: string;
  motif: string;
  cues: Array<{ text: string; startFrame: number; endFrame: number }>;
  from: number;
  durationInFrames: number;
}

const SCENES: SceneItem[] = ${JSON.stringify(sceneData, null, 2)};

const C = { bg: '#0a1120', ink: '#f8fafc', teal: '#2dd4bf', yellow: '#facc15', blue: '#60a5fa', muted: '#94a3b8', panel: 'rgba(15,23,42,.78)' };
const S = { W: 900, H: 720 };

/* ---------- Motif 1: lưới kim loại có lỗ ---------- */
const MeshMotif: React.FC<{ p: number }> = ({ p }) => {
  const holes = Array.from({ length: 7 }, (_, row) => Array.from({ length: 11 }, (_, col) => ({ x: 60 + col * 76, y: 70 + row * 88 }))).flat();
  return <svg viewBox={\`0 0 \${S.W} \${S.H}\`} width="100%" height="100%">
    <rect x="30" y="30" width={S.W - 60} height={S.H - 60} rx="26" fill={C.panel} stroke="rgba(45,212,191,.45)" strokeWidth="3" />
    {holes.map((h, i) => <circle key={i} cx={h.x} cy={h.y} r={15 + Math.sin(p * Math.PI * 2 + i * .2) * 2} fill="#0a1120" stroke={C.teal} strokeWidth="2.5" />)}
    <rect x={30 + p * (S.W - 60)} y="30" width="6" height={S.H - 60} fill={C.yellow} opacity=".55" />
  </svg>;
};

/* ---------- Motif 2: sóng có bước sóng (chu kỳ rõ ràng) ---------- */
const WaveMotif: React.FC<{ p: number }> = ({ p }) => {
  const path = Array.from({ length: 121 }, (_, i) => {
    const x = 30 + i * 7;
    const y = 360 + Math.sin(i * .19 - p * Math.PI * 3) * 150;
    return \`\${i ? 'L' : 'M'}\${x.toFixed(1)} \${y.toFixed(1)}\`;
  }).join(' ');
  return <svg viewBox={\`0 0 \${S.W} \${S.H}\`} width="100%" height="100%">
    <rect x="30" y="30" width={S.W - 60} height={S.H - 60} rx="26" fill={C.panel} stroke="rgba(96,165,250,.45)" strokeWidth="3" />
    <line x1="60" y1="360" x2={S.W - 60} y2="360" stroke={C.muted} strokeWidth="2" strokeDasharray="8 8" />
    <path d={path} fill="none" stroke={C.blue} strokeWidth="7" strokeLinecap="round" />
    <g stroke={C.yellow} strokeWidth="3">
      <line x1="130" y1="215" x2="130" y2="505" />
      <line x1="394" y1="215" x2="394" y2="505" />
      <line x1="130" y1="195" x2="394" y2="195" />
    </g>
    <text x="262" y="185" textAnchor="middle" fill={C.yellow} fontSize="34" fontWeight="700">1 bước sóng</text>
  </svg>;
};

/* ---------- Motif 3: phóng to so sánh kích thước ---------- */
const ZoomMotif: React.FC<{ p: number }> = ({ p }) => {
  const scale = 1 + p * 1.7;
  return <svg viewBox={\`0 0 \${S.W} \${S.H}\`} width="100%" height="100%">
    <rect x="30" y="30" width={S.W - 60} height={S.H - 60} rx="26" fill={C.panel} stroke="rgba(45,212,191,.45)" strokeWidth="3" />
    <circle cx="450" cy="360" r={120 * scale} fill="none" stroke={C.blue} strokeWidth="5" />
    <circle cx="450" cy="360" r={Math.max(18, 26 * scale)} fill={C.yellow} opacity=".85" />
    <line x1="450" y1="360" x2={450 + 120 * scale} y2="360" stroke={C.blue} strokeWidth="4" />
    <text x={450 + 60 * scale} y="330" textAnchor="middle" fill={C.blue} fontSize="30" fontWeight="700">sóng</text>
    <line x1="450" y1="360" x2={450 + 26 * scale} y2="360" stroke={C.yellow} strokeWidth="4" />
    <text x={450 + 26 * scale + 70} y="420" fill={C.yellow} fontSize="30" fontWeight="700">lỗ lưới</text>
  </svg>;
};

/* ---------- Motif 4: sóng bị lưới chắn / phản xạ ---------- */
const ConductorMotif: React.FC<{ p: number }> = ({ p }) => {
  return <svg viewBox={\`0 0 \${S.W} \${S.H}\`} width="100%" height="100%">
    <rect x="30" y="30" width={S.W - 60} height={S.H - 60} rx="26" fill={C.panel} stroke="rgba(250,204,21,.45)" strokeWidth="3" />
    <rect x="540" y="90" width="24" height="540" fill={C.teal} />
    <path d={\`M 60 360 Q 300 \${180 + p * 60} 540 360\`} fill="none" stroke={C.blue} strokeWidth="7" />
    <path d={\`M 540 360 Q 300 \${540 - p * 60} 60 360\`} fill="none" stroke={C.yellow} strokeWidth="7" strokeDasharray="12 10" />
    <text x="200" y="150" fill={C.blue} fontSize="32" fontWeight="700">sóng tới</text>
    <text x="200" y="620" fill={C.yellow} fontSize="32" fontWeight="700">phản xạ</text>
    <text x="660" y="380" fill={C.teal} fontSize="32" fontWeight="700">lưới dẫn</text>
  </svg>;
};

/* ---------- Motif 5: ánh sáng lọt qua lỗ ---------- */
const LightMotif: React.FC<{ p: number }> = ({ p }) => {
  const beams = Array.from({ length: 5 }, (_, i) => ({ y: 150 + i * 110 }));
  return <svg viewBox={\`0 0 \${S.W} \${S.H}\`} width="100%" height="100%">
    <rect x="30" y="30" width={S.W - 60} height={S.H - 60} rx="26" fill={C.panel} stroke="rgba(250,204,21,.5)" strokeWidth="3" />
    <rect x="430" y="90" width="20" height="540" fill={C.teal} />
    {beams.map((b, i) => <g key={i}>
      <line x1="60" y1={b.y} x2={430 + p * 420} y2={b.y} stroke={C.yellow} strokeWidth="4" opacity={.35 + p * .55} />
      <circle cx={430 + p * 420} cy={b.y} r="9" fill={C.yellow} />
    </g>)}
    <text x="120" y="660" fill={C.yellow} fontSize="30" fontWeight="700">ánh sáng đi qua</text>
  </svg>;
};

/* ---------- Motif 6: so sánh hai loại sóng ---------- */
const CompareMotif: React.FC<{ p: number }> = ({ p }) => {
  return <svg viewBox={\`0 0 \${S.W} \${S.H}\`} width="100%" height="100%">
    <rect x="30" y="30" width={S.W - 60} height={S.H - 60} rx="26" fill={C.panel} stroke="rgba(45,212,191,.45)" strokeWidth="3" />
    <rect x="60" y="120" width="360" height="480" rx="20" fill="rgba(96,165,250,.1)" stroke={C.blue} strokeWidth="3" />
    <rect x="480" y="120" width="360" height="480" rx="20" fill="rgba(250,204,21,.1)" stroke={C.yellow} strokeWidth="3" />
    <path d={Array.from({ length: 40 }, (_, i) => \`\${i ? 'L' : 'M'}\${80 + i * 8} \${360 + Math.sin(i * .45 - p * 4) * 90}\`).join(' ')} fill="none" stroke={C.blue} strokeWidth="5" />
    <path d={Array.from({ length: 40 }, (_, i) => \`\${i ? 'L' : 'M'}\${500 + i * 8} \${360 + Math.sin(i * 1.6 - p * 8) * 90}\`).join(' ')} fill="none" stroke={C.yellow} strokeWidth="5" />
    <text x="240" y="150" textAnchor="middle" fill={C.blue} fontSize="30" fontWeight="700">sóng vi ba</text>
    <text x="660" y="150" textAnchor="middle" fill={C.yellow} fontSize="30" fontWeight="700">ánh sáng</text>
    <text x="240" y="560" textAnchor="middle" fill={C.muted} fontSize="26">bị chắn</text>
    <text x="660" y="560" textAnchor="middle" fill={C.muted} fontSize="26">lọt qua</text>
  </svg>;
};

/* ---------- Motif 7: xoáy / chất lỏng ---------- */
const VortexMotif: React.FC<{ p: number }> = ({ p }) => {
  const rings = Array.from({ length: 5 }, (_, i) => {
    const r = 90 + i * 55;
    return <ellipse key={i} cx="450" cy="360" rx={r} ry={r * .42} fill="none" stroke={i % 2 ? C.blue : C.teal} strokeWidth="4" opacity={.9 - i * .1} strokeDasharray={String(Math.round(p * 40 + i * 10)) + ' 18'} />;
  });
  return <svg viewBox={\`0 0 \${S.W} \${S.H}\`} width="100%" height="100%">
    <rect x="30" y="30" width={S.W - 60} height={S.H - 60} rx="26" fill={C.panel} stroke="rgba(45,212,191,.45)" strokeWidth="3" />
    {rings}
    <path d={\`M 450 100 L 450 \${360 + p * 180}\`} stroke={C.yellow} strokeWidth="6" strokeLinecap="round" markerEnd="url(#arrow)" />
    <defs><marker id="arrow" markerWidth="12" markerHeight="12" refX="6" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill={C.yellow} /></marker></defs>
  </svg>;
};

/* ---------- Motif 8: hạt / cảm biến ---------- */
const ParticleMotif: React.FC<{ p: number }> = ({ p }) => {
  const dots = Array.from({ length: 14 }, (_, i) => ({ x: 90 + ((i * 137) % 720), y: 110 + ((i * 83) % 500), r: 6 + (i % 3) * 4 }));
  return <svg viewBox={\`0 0 \${S.W} \${S.H}\`} width="100%" height="100%">
    <rect x="30" y="30" width={S.W - 60} height={S.H - 60} rx="26" fill={C.panel} stroke="rgba(96,165,250,.45)" strokeWidth="3" />
    <circle cx="450" cy="360" r={70 + p * 60} fill="none" stroke={C.teal} strokeWidth="4" />
    {dots.map((d, i) => <circle key={i} cx={d.x + Math.sin(p * 6 + i) * 14} cy={d.y} r={d.r} fill={i % 2 ? C.blue : C.yellow} opacity=".8" />)}
  </svg>;
};

/* ---------- Motif fallback: sơ đồ khối có nhãn ngắn ---------- */
const DiagramMotif: React.FC<{ p: number; label: string }> = ({ p, label }) => {
  return <svg viewBox={\`0 0 \${S.W} \${S.H}\`} width="100%" height="100%">
    <rect x="30" y="30" width={S.W - 60} height={S.H - 60} rx="26" fill={C.panel} stroke="rgba(45,212,191,.45)" strokeWidth="3" />
    <rect x="90" y="250" width="230" height="150" rx="18" fill="rgba(96,165,250,.14)" stroke={C.blue} strokeWidth="4" />
    <rect x="580" y="250" width="230" height="150" rx="18" fill="rgba(250,204,21,.14)" stroke={C.yellow} strokeWidth="4" />
    <line x1="330" y1="325" x2={330 + p * 240} y2="325" stroke={C.teal} strokeWidth="7" />
    <text x="205" y="335" textAnchor="middle" fill={C.blue} fontSize="30" fontWeight="700">A</text>
    <text x="695" y="335" textAnchor="middle" fill={C.yellow} fontSize="30" fontWeight="700">B</text>
    <text x="450" y="600" textAnchor="middle" fill={C.muted} fontSize="26">{label}</text>
  </svg>;
};

const MOTIFS: Record<string, React.FC<{ p: number }>> = {
  mesh: MeshMotif, wave: WaveMotif, zoom: ZoomMotif, conductor: ConductorMotif,
  light: LightMotif, compare: CompareMotif, vortex: VortexMotif, particle: ParticleMotif,
};

/** Chia lời dẫn thành các câu ngắn để phụ đề hiện tuần tự, khớp nhịp voice. */
function splitCues(text: string): string[] {
  return text.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
}
/** Ngắt dòng theo vùng an toàn 9:16, KHÔNG cắt chữ bằng dấu ... */
function wrapLine(text: string, max = 24): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > max && line) { lines.push(line.trim()); line = w; }
    else line = (line + ' ' + w).trim();
  }
  if (line) lines.push(line.trim());
  return lines;
}

const SafeSubtitle: React.FC<{ text: string; cues: SceneItem['cues']; globalFrame: number; duration: number }> = ({ text, cues, globalFrame, duration }) => {
  let activeText = '';
  let fade = 1;
  if (cues.length) {
    const cue = cues.find((c) => globalFrame >= c.startFrame && globalFrame < c.endFrame);
    if (cue) {
      activeText = cue.text;
      const local = globalFrame - cue.startFrame;
      const len = Math.max(1, cue.endFrame - cue.startFrame);
      fade = Math.min(1, local / 6, (len - local) / 6);
    }
  }
  if (!activeText) {
    const parts = splitCues(text);
    const per = Math.max(1, Math.floor(duration / Math.max(1, parts.length)));
    const idx = Math.min(parts.length - 1, Math.floor((globalFrame % duration) / per));
    activeText = parts[idx] ?? '';
    const local = (globalFrame % duration) - idx * per;
    fade = Math.min(1, local / 6, (per - local) / 6);
  }
  const lines = wrapLine(activeText);
  return <div style={{
    position: 'absolute', left: 68, right: 68, bottom: 150,
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
    opacity: Math.max(0, fade), pointerEvents: 'none',
  }}>
    {lines.map((l, i) => <span key={i} style={{
      background: 'rgba(6,12,24,.88)', border: '1px solid rgba(45,212,191,.35)',
      borderRadius: 14, padding: '9px 18px', color: C.ink,
      fontSize: 40, fontWeight: 600, lineHeight: 1.25, maxWidth: '100%',
      whiteSpace: 'normal', textAlign: 'center',
    }}>{l}</span>)}
  </div>;
};

const SceneView: React.FC<{ scene: SceneItem; index: number; total: number }> = ({ scene, index, total }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = (frame % Math.max(1, Math.round(fps * 3))) / Math.max(1, Math.round(fps * 3));
  const Motif = MOTIFS[scene.motif] ?? DiagramMotif;
  const drift = interpolate(Math.min(frame, 10), [0, 10], [18, 0]);

  return <AbsoluteFill style={{ background: C.bg, color: C.ink, fontFamily: 'Inter, system-ui, sans-serif' }}>
    <div style={{ position: 'absolute', left: 72, top: 92, display: 'flex', gap: 16, alignItems: 'center' }}>
      <span style={{ padding: '8px 18px', borderRadius: 999, border: '1px solid rgba(45,212,191,.4)', color: C.teal, fontSize: 24, fontWeight: 700 }}>
        {index + 1}/{total}
      </span>
      <span style={{ color: C.muted, fontSize: 26, fontWeight: 600 }}>{scene.title}</span>
    </div>

    <div style={{ position: 'absolute', left: 72, right: 72, top: 190, bottom: 360, transform: \`translateY(\${drift}px)\` }}>
      <Motif p={p} />
    </div>

    <SafeSubtitle text={scene.narration} cues={scene.cues} globalFrame={scene.from + frame} duration={scene.durationInFrames} />
  </AbsoluteFill>;
};

export const ${compId}: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    {SCENES.map((scene, index) => (
      <Sequence key={scene.id} from={scene.from} durationInFrames={scene.durationInFrames}>
        <SceneView scene={scene} index={index} total={SCENES.length} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export default ${compId};
`;

  await fs.writeFile(tsxPath, tsxSource, "utf8");
  const reg = refreshRemotionRegistry(params.repoRoot);
  if (!reg.ok) {
    throw new Error(`gen-registry.mjs failed: ${reg.error ?? "unknown error"}`);
  }
  return {
    compositionId: compId,
    tsxPath: path.relative(params.repoRoot, tsxPath),
    totalDurationSec,
  };
}
