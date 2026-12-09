import React from 'react';
import { Img, staticFile } from 'remotion';

/**
 * MẮT KỂ brand watermark — shared across Breaking, Explainer, Data and Social.
 *
 * Uses the original asset copied verbatim to public/brand/mat-ke-logo.png
 * (source: assets/logo/logo.png, 2048x2048 RGBA, untouched). The logo keeps its
 * native 1:1 ratio; the small wordmark sits directly underneath it.
 *
 * Placement: top-right, safe margin 76px on a 1080x1920 canvas, lowered by a
 * small `topOffset` (20px ≈ 1% of canvas height) versus the old position. The
 * component is intentionally narrow (100px) so it never covers a headline,
 * category badge, map, chart or any other primary content.
 */

export type BrandWatermarkProps = {
  /** Text colour for the small wordmark under the logo. */
  color?: string;
  /** Overall opacity; 1 by default. */
  opacity?: number;
  /** Distance from the top/right edges of the canvas, in px (design at 1080x1920). */
  edgeMargin?: number;
  /** Logo width in px. Clamped to 85–115 on the 1080-wide design. */
  width?: number;
  /** Extra downward shift from the top edge, px at 1080x1920 (default 20). */
  topOffset?: number;
};

export const BrandWatermark: React.FC<BrandWatermarkProps> = ({
  color = '#FFFFFF',
  opacity = 1,
  edgeMargin = 76,
  width = 100,
  topOffset = 20,
}) => {
  const safeWidth = Math.max(85, Math.min(115, width));
  return (
    <div
      style={{
        position: 'absolute',
        top: edgeMargin + topOffset,
        right: edgeMargin,
        width: safeWidth,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
        opacity,
        zIndex: 20,
        pointerEvents: 'none',
      }}
    >
      {/* Source is square (2048x2048). Setting width only preserves the ratio. */}
      <Img
        src={staticFile('brand/mat-ke-logo.png')}
        style={{ width: safeWidth, height: safeWidth, objectFit: 'contain', display: 'block' }}
      />
      <div
        style={{
          fontSize: 20,
          lineHeight: 1,
          fontWeight: 800,
          letterSpacing: 1,
          color,
          textAlign: 'center',
          whiteSpace: 'nowrap',
        }}
      >
        mắt kể
      </div>
    </div>
  );
};
