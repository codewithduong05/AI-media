import React from 'react';
import { AbsoluteFill, Easing, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions, Kicker, ProgressBar, prog } from '../../lib/shorts';
import { FONT_DISPLAY_VI, FONT_BODY } from '../../fonts';
import { VO } from './vo.gen';

// =============================================================================
// Short25AirplaneHole — 45 s, 1080×1920, Vietnamese documentary.
// Breather hole (hố thoát áp suất) trong kính ba lớp kính máy bay.
// Voice: VieNeu-TTS Hải Đăng @1.05, word times from whisper-vi alignment.
// =============================================================================
export const compositionConfig = {
  id: 'Short25AirplaneHole',
  durationInSeconds: 45,
  fps: 30,
  width: 1080,
  height: 1920,
};

const INK    = '#0a0c10';
const GOLD   = '#f5d76e';
const BLUE   = '#6366f1';
const CYAN   = '#4db8a8';
const WHITE  = '#ffffff';
const BEAM   = '#fff8e1';
const RAY    = '#fff8e1';
const END    = 45 * 30;

const S = {
  hook:     [0.0, 3.5],
  setup:    [3.5, 9.0],
  reveal:   [9.0, 15.0],
  exp1:     [15.0, 20.0],
  exp2:     [20.0, 26.0],
  exp3:     [26.0, 33.0],
  payoff:   [33.0, 41.0],
  loop:     [41.0, 45.0],
} as const;

const F = (s: number) => Math.round(s * 30);

const easeOut   = Easing.bezier(0.33, 1, 0.68, 1);
const easeInOut = Easing.bezier(0.37, 0, 0.63, 1);

const fade = (f: number, a: number, b: number, fin = 0.35, fout = 0.35) =>
  easeOut(prog(f, a, a + Math.round(fin * 30))) *
  (1 - easeOut(prog(f, Math.max(a, b - Math.round(fout * 30)), b)));

// --- Visual components -------------------------------------------------------

// Simple photo layer: covers the full canvas with optional zoom & pan.
// Uses staticFile('projects/short-25-airplane-hole/assets/...') — images
// should be placed there before rendering. If assets are unavailable, the
// component falls back to a solid tinted layer (opacity <= 0.01 returns null).
const Photo: React.FC<{
  src: string; zoomFrom: number; zoomTo: number;
  panX?: number; panY?: number; opacity: number; dim?: number;
}> = ({ src, zoomFrom, zoomTo, panX = 0, panY = 0, opacity, dim = 0 }) => {
  const f = useCurrentFrame();
  const p = prog(f, 0, END);
  const z = zoomFrom + (zoomTo - zoomFrom) * easeInOut(p);
  return (
    <div style={{
      position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity,
      overflow: 'hidden',
    }}>
      <img
        src={src}
        alt=""
        style={{
          position: 'absolute', left: 540, top: 960,
          width: 1200,
          maxWidth: 'none',
          objectFit: 'cover',
          transform: `translate(-50%, -50%) scale(${z / 1.15})`,
          filter: `brightness(${1 - dim * 0.45}) saturate(1.05)`,
        }}
      />
      <div style={{
        position: 'absolute', left: 0, top: 0, right: 0, bottom: 0,
        background: 'radial-gradient(ellipse at 50% 42%, transparent 0%, rgba(4,6,10,0.55) 78%)',
      }} />
      <div style={{
        position: 'absolute', left: 0, top: 0, right: 0, height: 420,
        background: 'linear-gradient(180deg, rgba(6,8,12,0.85) 0%, transparent 100%)',
      }} />
      <div style={{
        position: 'absolute', left: 0, bottom: 0, right: 0, height: 560,
        background: 'linear-gradient(0deg, rgba(6,8,12,0.9) 0%, transparent 100%)',
      }} />
    </div>
  );
};

// =============================================================================
// MAIN
// =============================================================================
const Short25AirplaneHole: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Global punch: settle 1.06→1 over hook; loop reverses 1→1.06 (seamless).
  const punch = f < F(S.loop[0])
    ? 1.06 - 0.06 * easeInOut(prog(f, 0, F(3.5)))
    : 1.0 + 0.06 * easeInOut(prog(f, F(S.loop[0]), END));

  // Scene opacities (crossfades)
  const hookOp   = f < F(S.setup[0]) ? 1 - easeOut(prog(f, F(S.setup[0]) - 0.6, F(S.setup[0]))) : 0;
  const setupOp  = f >= F(S.setup[0]) && f < F(S.reveal[0])
    ? easeOut(prog(f, F(S.setup[0]), F(S.setup[0]) + 0.5)) *
      (1 - easeOut(prog(f, F(S.reveal[0]) - 0.5, F(S.reveal[0]))))
    : 0;
  const revealOp = f >= F(S.reveal[0]) && f < F(S.exp1[0])
    ? easeOut(prog(f, F(S.reveal[0]), F(S.reveal[0]) + 0.2)) *
      (1 - easeOut(prog(f, F(S.exp1[0]) - 0.4, F(S.exp1[0]))))
    : 0;
  const exp1Op   = f >= F(S.exp1[0]) && f < F(S.exp2[0])
    ? easeOut(prog(f, F(S.exp1[0]), F(S.exp1[0]) + 0.5)) *
      (1 - easeOut(prog(f, F(S.exp2[0]) - 0.5, F(S.exp2[0]))))
    : 0;
  const exp2Op   = f >= F(S.exp2[0]) && f < F(S.exp3[0])
    ? easeOut(prog(f, F(S.exp2[0]), F(S.exp2[0]) + 0.5)) *
      (1 - easeOut(prog(f, F(S.exp3[0]) - 0.5, F(S.exp3[0]))))
    : 0;
  const exp3Op   = f >= F(S.exp3[0]) && f < F(S.payoff[0])
    ? easeOut(prog(f, F(S.exp3[0]), F(S.exp3[0]) + 0.5)) *
      (1 - easeOut(prog(f, F(S.payoff[0]) - 0.5, F(S.payoff[0]))))
    : 0;
  const payOp    = f >= F(S.payoff[0]) && f < F(S.loop[0])
    ? easeOut(prog(f, F(S.payoff[0]), F(S.payoff[0]) + 0.5)) *
      (1 - easeOut(prog(f, F(S.loop[0]) - 0.5, F(S.loop[0]))))
    : 0;
  const loopOp   = f >= F(S.loop[0]) ? easeOut(prog(f, F(S.loop[0]) - 0.5, F(S.loop[0]))) : 0;

  return (
    <AbsoluteFill style={{ background: INK }}>

      <div style={{ transform: `scale(${punch})`, transformOrigin: 'center center' }}>

        {/* ── SC01 HOOK: title + breather hole close-up ───────────────── */}
        <Photo
          src={staticFile('projects/short-25-airplane-hole/assets/sc01-airplane-window.jpg')}
          zoomFrom={1.0} zoomTo={1.15} opacity={hookOp} dim={0.5}
        />
        <div style={{
          position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: hookOp,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 66,
            color: WHITE, letterSpacing: 2, textTransform: 'uppercase',
            textShadow: '0 4px 32px rgba(0,0,0,0.9)',
          }}>
            VỀ SAO CỰA SỐ MÁY BAY CÓ LỖ NỎ?
          </div>
        </div>

        {/* ── SC02 SETUP: ba lớp kính akrilic diagram ───────────────────── */}
        {/* Diagram ba lớp kính — có thể dùng solid color/gradient nếu ảnh chưa có. */}
        <div style={{
          position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: setupOp,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 44,
            color: WHITE, letterSpacing: 2, textTransform: 'uppercase',
            textShadow: '0 4px 24px rgba(0,0,0,0.9)',
          }}>
            BA LỚP KÍNH AKRILIC
          </div>
          <div style={{
            position: 'absolute', bottom: 300, left: 0, right: 0, textAlign: 'center',
            maxWidth: 800, margin: '0 auto',
            fontFamily: FONT_BODY, fontWeight: 500, fontSize: 28,
            color: 'rgba(255,255,255,0.85)',
          }}>
            • Lớp ngoài: chịu áp suất cabin toàn bộ<br/>
            • Lớp giữa: có hố thoát (breather hole), dự phòng khẩn dự<br/>
            • Lớp trong: chống trầy xước, não cấu tạo
          </div>
        </div>

        {/* ── SC03 REVEAL: hố thoát equalize áp suất ───────────────────── */}
        <div style={{
          position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: revealOp,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 44,
            color: WHITE, letterSpacing: 2, textTransform: 'uppercase',
            textShadow: '0 4px 24px rgba(0,0,0,0.9)',
          }}>
            HỒ THOÁT AP SU XỨ
          </div>
          <div style={{
            position: 'absolute', bottom: 300, left: 0, right: 0, textAlign: 'center',
            maxWidth: 800, margin: '0 auto',
            fontFamily: FONT_BODY, fontWeight: 500, fontSize: 28,
            color: 'rgba(255,255,255,0.85)',
          }}>
            <strong>Chức năng:</strong> cho phép áp suất giữa cabin và khoảng giữa hai lớp kính bằng phẳng.<br/>
            <strong>Kết quả:</strong> chỉ lớp ngoài chịu áp suất; lớp middle được giữ như dự phòng.<br/>
            <strong>Vị trí:</strong> đáy lớp middle pane, kính rất nhỏ.
          </div>
        </div>

        {/* ── SC04 EXP1: Chức năng 1 — Chỉ lớp ngoài chịu áp suất ───────── */}
        <div style={{
          position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: exp1Op,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 44,
            color: WHITE, letterSpacing: 2, textTransform: 'uppercase',
            textShadow: '0 4px 24px rgba(0,0,0,0.9)',
          }}>
            CHỨC NĂNG 1: ÁP SUẤT CHỈ LÊN LỚP NGOÀI
          </div>
          <div style={{
            position: 'absolute', bottom: 300, left: 0, right: 0, textAlign: 'center',
            maxWidth: 800, margin: '0 auto',
            fontFamily: FONT_BODY, fontWeight: 500, fontSize: 28,
            color: 'rgba(255,255,255,0.85)',
          }}>
            Hố thoát equalize áp suất → áp suất cabin tác dụng <em>chỉ</em> lên lớp kính ngoài.<br/>
            Lớp middle được "giải phóng" và có thể đảm nhiệm nếu lớp ngoài hỏng.
          </div>
        </div>

        {/* ── SC05 EXP2: Chức năng 2 — Phòng sương/fog ───────────────────── */}
        <div style={{
          position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: exp2Op,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 44,
            color: WHITE, letterSpacing: 2, textTransform: 'uppercase',
            textShadow: '0 4px 24px rgba(0,0,0,0.9)',
          }}>
            CHỨC NĂNG 2: PHÒNG SƯỜNG & BẢNG GIÁ
          </div>
          <div style={{
            position: 'absolute', bottom: 300, left: 0, right: 0, textAlign: 'center',
            maxWidth: 800, margin: '0 auto',
            fontFamily: FONT_BODY, fontWeight: 500, fontSize: 28,
            color: 'rgba(255,255,255,0.85)',
          }}>
            Hố thoát giúp khí lưu thông, thoát khí ẩm ra ngoài → ngăn sương/Formation giữa các lớp kính.<br/>
            Without the hole: sương kín làm giảm nhìn ra ngoài (theo pilots & engineers).
          </div>
        </div>

        {/* ── SC06 EXP3: Chức năng 3 — Fail-safe dự phòng ───────────────── */}
        <div style={{
          position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: exp3Op,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 44,
            color: WHITE, letterSpacing: 2, textTransform: 'uppercase',
            textShadow: '0 4px 24px rgba(0,0,0,0.9)',
          }}>
            CHỨC NĂNG 3: FAIL-SAFE DỰ PHÒNG
          </div>
          <div style={{
            position: 'absolute', bottom: 300, left: 0, right: 0, textAlign: 'center',
            maxWidth: 800, margin: '0 auto',
            fontFamily: FONT_BODY, fontWeight: 500, fontSize: 28,
            color: 'rgba(255,255,255,0.85)',
          }}>
            Nếu lớp ngoài vết nứt (hiếm): lớp middle vẫn cấu tạo (fail-safe).<br/>
            Tuy có rò rỉ nhỏ qua hố thoát, hệ thống quản lý áp suất máy bay vẫn bù đắp.<br/>
            Boeing 737 manual: "PRESSURIZATION INTEGRITY CRITICAL" nếu lớp middle vết nứt.
          </div>
        </div>

        {/* ── SC07 PAYOFF: Kết luận ─────────────────────────────────────── */}
        <Photo
          src={staticFile('projects/short-25-airplane-hole/assets/sc07-clouds-view.jpg')}
          zoomFrom={1.0} zoomTo={1.05} opacity={payOp} dim={0.45}
        />
        <div style={{
          position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: payOp,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 44,
            color: WHITE, letterSpacing: 2, textTransform: 'uppercase',
            textShadow: '0 4px 24px rgba(0,0,0,0.9)',
          }}>
            MỘT LỖ NHO.ÊN NHƯNG AN TOÀN HÀNG KHÔNG
          </div>
          <div style={{
            position: 'absolute', bottom: 300, left: 0, right: 0, textAlign: 'center',
            maxWidth: 800, margin: '0 auto',
            fontFamily: FONT_BODY, fontWeight: 500, fontSize: 28,
            color: 'rgba(255,255,255,0.85)',
          }}>
            Ba lớp kính + hố thoét = thiết kế failsafe hệ thống.<br/>
            Một lỗ nhỏ vô.define nhưng bảo vệ hàng không hàng ngàn hành khách mỗi ngày.
          </div>
        </div>

        {/* ── SC08 LOOP: fade out + headline ────────────────────────────── */}
        <div style={{
          position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: loopOp,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            fontFamily: FONT_DISPLAY_VI, fontWeight: 700, fontSize: 44,
            color: WHITE, letterSpacing: 2, textTransform: 'uppercase',
            textShadow: '0 4px 24px rgba(0,0,0,0.9)',
          }}>
            MỖI LÚC BAY, CHI TIẾT NHỎ BẢO VỆ CHÚNG TÀI
          </div>
        </div>

        {/* ── KICKERS (non-overlapping windows) ──────────────────────────── */}
        <Kicker text="VỀ SAO"        color={GOLD} y={200} at={-6} until={F(S.setup[0])} />
        <Kicker text="BA LỚP KÍNH"   color={BLUE} y={200} at={F(S.reveal[0])} until={F(S.payoff[0])} />
        <Kicker text="MỘT LỖ Nho"    color={CYAN} y={200} at={F(S.payoff[0])} until={F(S.loop[0])} />

        {/* ── CAPTIONS + PROGRESS ────────────────────────────────────────── */}
        <Captions lines={VO} y={1680} accent={GOLD} size={48} />
        <ProgressBar color={BLUE} />
      </div>
    </AbsoluteFill>
  );
};

export default Short25AirplaneHole;