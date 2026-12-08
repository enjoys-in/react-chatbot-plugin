import React, { useEffect, useRef } from 'react';

const Design = { Width: 1200, Height: 720 } as const;
const STRANDS = 90;
const SAMPLES = 180;
const HALF_WIDTH = 112;
const TWIST_TURNS = 1.6;
const TWIST_PHASE = 0.7;

type Point = readonly [number, number];
type Rgb = readonly [number, number, number];

const SPINE: readonly Point[] = [
  [-240, 600], [110, 700], [420, 650], [600, 470], [740, 345], [940, 330], [1130, 410], [1440, 270],
];

const RAMP: readonly Rgb[] = [
  [140, 22, 0], [224, 50, 0], [255, 84, 8], [255, 140, 38], [255, 198, 96], [255, 228, 154],
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function rampColor(s: number): string {
  const x = clamp01(s) * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(x));
  const f = x - i;
  const [r, g, b] = RAMP[i].map((c, k) => Math.round(c + (RAMP[i + 1][k] - c) * f));
  return `rgb(${r},${g},${b})`;
}

function spine(t: number): { x: number; y: number; tx: number; ty: number } {
  const segments = SPINE.length - 1;
  const at = Math.min(segments - 1e-6, t * segments);
  const i = Math.floor(at);
  const f = at - i;
  const f2 = f * f;
  const f3 = f2 * f;
  const [p0, p1, p2, p3] = [-1, 0, 1, 2].map((o) => SPINE[Math.min(segments, Math.max(0, i + o))]);
  const axis = (k: 0 | 1) => {
    const [a, b, c, d] = [p0[k], p1[k], p2[k], p3[k]];
    const pos = 0.5 * (2 * b + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f2 + (-a + 3 * b - 3 * c + d) * f3);
    const vel = 0.5 * (-a + c + 2 * (2 * a - 5 * b + 4 * c - d) * f + 3 * (-a + 3 * b - 3 * c + d) * f2);
    return [pos, vel] as const;
  };
  const [x, tx] = axis(0);
  const [y, ty] = axis(1);
  return { x, y, tx, ty };
}

function paintRibbon(ctx: CanvasRenderingContext2D) {
  const rows: Array<{ x: number; y: number; shade: number }[]> = [];

  for (let j = 0; j <= SAMPLES; j++) {
    const t = j / SAMPLES;
    const { x, y, tx, ty } = spine(t);
    const len = Math.hypot(tx, ty) || 1;
    const nx = -ty / len;
    const ny = tx / len;
    const theta = TWIST_TURNS * t * Math.PI * 2 + TWIST_PHASE;
    const facing = Math.cos(theta);
    const half = HALF_WIDTH * (0.42 + 0.58 * Math.abs(facing));

    const row = [];
    for (let k = 0; k <= STRANDS; k++) {
      const u = (k / STRANDS) * 2 - 1;
      const light = 0.5 + 0.5 * Math.sin(theta + u * 1.25);
      const strands = 0.07 * Math.sin(u * 46 + t * 7);
      const swell = 0.13 * Math.sin(t * 9 + u);
      const shade = (light + strands + swell) * (facing >= 0 ? 1 : 0.82);
      row.push({ x: x + nx * u * half, y: y + ny * u * half, shade });
    }
    rows.push(row);
  }

  for (let j = 0; j < SAMPLES; j++) {
    for (let k = 0; k < STRANDS; k++) {
      const a = rows[j][k];
      const b = rows[j + 1][k];
      const c = rows[j + 1][k + 1];
      const d = rows[j][k + 1];
      const color = rampColor((a.shade + b.shade + c.shade + d.shade) / 4);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineTo(c.x, c.y);
      ctx.lineTo(d.x, d.y);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 0.7;
      ctx.fill();
      ctx.stroke();
    }
  }
}

function draw(canvas: HTMLCanvasElement, width: number, height: number) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  const ctx = canvas.getContext('2d');
  const layer = document.createElement('canvas');
  layer.width = canvas.width;
  layer.height = canvas.height;
  const layerCtx = layer.getContext('2d');
  if (!ctx || !layerCtx) return;

  const scale = Math.max(width / Design.Width, height / Design.Height);
  const tx = (width - Design.Width * scale) / 2;
  const ty = height - Design.Height * scale;
  layerCtx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * tx, dpr * ty);
  paintRibbon(layerCtx);

  ctx.shadowColor = 'rgba(170, 40, 0, 0.3)';
  ctx.shadowBlur = 48 * dpr;
  ctx.shadowOffsetY = 34 * dpr;
  ctx.drawImage(layer, 0, 0);
}

export const RibbonCanvas: React.FC<{ className?: string }> = ({ className }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const paint = () => draw(canvas, host.clientWidth, host.clientHeight);
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
};
