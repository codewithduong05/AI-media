import type { CSSProperties } from 'react';

export const colors = {
  ink: '#24232B',
  muted: '#6B6B76',
  paper: '#FFFDF8',
  line: '#DCD9D0',
  accent: '#F06A5C',
  teal: '#2EA9A1',
  gold: '#F2B544',
};

const font = "'Segoe UI', Arial, sans-serif";

export const s: Record<string, CSSProperties> = {
  app: { height: '100%', display: 'flex', flexDirection: 'column', fontFamily: font, color: colors.ink },
  header: { display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px', background: colors.ink, color: '#FFFDF8', flexShrink: 0 },
  headerTitle: { fontSize: 19, fontWeight: 800, letterSpacing: 0.2 },
  headerSub: { fontSize: 12, opacity: 0.7, marginLeft: 'auto' },
  body: { flex: 1, display: 'flex', minHeight: 0 },
  stageWrap: { flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, padding: 18, gap: 12 },
  stageBox: { flex: 1, minHeight: 0, border: `2px solid ${colors.line}`, borderRadius: 16, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  stageLabel: { fontSize: 13, color: colors.muted, display: 'flex', justifyContent: 'space-between' },
  status: { fontSize: 13, background: colors.paper, border: `1px solid ${colors.line}`, borderRadius: 10, padding: '8px 12px', display: 'flex', flexWrap: 'wrap', gap: 14 },
  statusItem: { color: colors.muted },
  statusValue: { color: colors.ink, fontWeight: 700 },
  panelCol: { width: 430, flexShrink: 0, overflowY: 'auto', borderLeft: `2px solid ${colors.line}`, background: '#F7F5EF', padding: 14 },
  panel: { background: colors.paper, border: `1px solid ${colors.line}`, borderRadius: 12, padding: 12, marginBottom: 12 },
  panelTitle: { fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1, color: colors.muted, margin: '0 0 10px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 6 },
  gridWide: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 6 },
  button: { fontFamily: font, fontSize: 12, padding: '7px 6px', border: `1px solid ${colors.line}`, background: '#FFFFFF', borderRadius: 7, cursor: 'pointer', color: colors.ink, textAlign: 'center' as const },
  buttonActive: { fontFamily: font, fontSize: 12, padding: '7px 6px', border: `1px solid ${colors.teal}`, background: colors.teal, color: '#FFFFFF', borderRadius: 7, cursor: 'pointer', fontWeight: 700, textAlign: 'center' as const },
  bigButton: { fontFamily: font, fontSize: 13, fontWeight: 700, padding: '9px 12px', border: `1px solid ${colors.line}`, background: '#FFFFFF', borderRadius: 8, cursor: 'pointer', color: colors.ink, flex: 1 },
  row: { display: 'flex', gap: 8, alignItems: 'center' },
  slider: { width: '100%' },
  note: { fontSize: 11, color: colors.muted, marginTop: 8, lineHeight: 1.45 },
  seqButton: { fontFamily: font, fontSize: 12, fontWeight: 700, padding: '8px', border: `1px solid ${colors.line}`, borderRadius: 8, background: colors.gold, color: colors.ink, cursor: 'pointer', textAlign: 'left' as const },
};
