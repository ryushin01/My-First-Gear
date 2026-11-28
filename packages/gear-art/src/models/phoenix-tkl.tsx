import type { ReactNode } from "react";

/*
 * 케이블카 디자인(Cable Car Designs) 피닉스 TKL(F13 텐키리스, 샌드위치 개스킷)을 왼쪽 앞 위에서 본 모습.
 * 제품 사진(실버 알루미늄 케이스에 빨간 하판, 아이보리·베이지 PBT 키캡)을 보고 아래 특징을 옮겼다.
 * - 케이스: 실버 알루미늄 상판. 얇은 테두리(세미 심리스)와 윗가장자리 모따기, 옆면이 곡선으로 말려 들어가는 빨간 하판.
 * - 키보드는 6.5도 기울어 앞이 낮고 뒤가 높다. 키캡은 줄마다 높이가 달라 계단처럼 보이고, 윗면이 살짝 오목하다.
 * - 배열은 F13이 들어간 88키(Esc 빨간색, F13 빨간색). 키캡 글자와 로고, 상표 문양은 그리지 않는다.
 * 좌표는 3차원(x 오른쪽, y 뒤, z 위, 1단위=키 1칸)으로 짜고, 작은 카메라 투영으로 500×500에 맞춘다.
 * 그라데이션 id를 쓰지 않으려고 면을 얇게 겹쳐 명암을 만든다.
 */

type P2 = readonly [number, number];
type P3 = readonly [number, number, number];

const W = 18.25; // 배열 가로(키 칸)
const D = 6.25; // 배열 세로
const HALF = W / 2;
const CASE_X = HALF + 0.55; // 케이스 가로 반
const CASE_D = 7.35; // 케이스 앞뒤 길이
const KEY_Y0 = 0.62; // 맨 앞줄 키캡이 시작하는 y
const TOP = 1.3; // 케이스 윗면 높이
const PLATE = 1.17; // 키캡이 서는 플레이트 높이

const SILVER = "#c3c7cd";
const SILVER_DARK = "#7f848c";
const RED = "#b3151f";
const RED_DARK = "#5e0a10";
const PLATE_COLOR = "#2b2d33";

/* ───────────── 카메라 ───────────── */

const TYPING = (6.5 * Math.PI) / 180;
const YAW = (36 * Math.PI) / 180;
const PITCH = (35 * Math.PI) / 180;
const CAM = 34;

/** 투영 전 좌표(배율·위치 보정 전) */
function rawProject([x, y, z]: P3): P2 {
  const ty = y * Math.cos(TYPING) - z * Math.sin(TYPING);
  const tz = y * Math.sin(TYPING) + z * Math.cos(TYPING);
  const x1 = x * Math.cos(YAW) - ty * Math.sin(YAW);
  const y1 = x * Math.sin(YAW) + ty * Math.cos(YAW);
  const depth = CAM + y1 * Math.cos(PITCH) - tz * Math.sin(PITCH);
  const up = y1 * Math.sin(PITCH) + tz * Math.cos(PITCH);
  return [x1 / depth, -up / depth];
}

// 케이스 전체가 500×500 안에 들어가도록 배율과 위치를 한 번만 구한다.
const FIT = (() => {
  const pts = [-CASE_X, CASE_X].flatMap((x) => [0, CASE_D].flatMap((y) => [0, TOP].map((z) => rawProject([x, y, z]))));
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const scale = 450 / (maxX - minX);
  return { scale, ox: 250 - ((minX + maxX) / 2) * scale, oy: 262 - ((minY + maxY) / 2) * scale };
})();

function project(p: P3): P2 {
  const [x, y] = rawProject(p);
  return [FIT.ox + x * FIT.scale, FIT.oy + y * FIT.scale];
}

/* ───────────── 도형 도구 ───────────── */

const f = (n: number) => Math.round(n * 10) / 10;
const path = (pts: readonly P2[]) => `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(" L")} Z`;
const area = (pts: readonly P2[]) => pts.reduce((s, [x, y], i) => s + x * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * y, 0);

const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
/** 두 색을 t(0~1) 비율로 섞는다 */
function mix(a: string, b: string, t: number): string {
  const c = (i: number) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t);
  return `#${[0, 1, 2].map((i) => c(i).toString(16).padStart(2, "0")).join("")}`;
}

/** 볼록 다각형을 반평면(dot ≥ limit)으로 자른다 */
function clip(pts: readonly P2[], dir: P2, limit: number): P2[] {
  const out: P2[] = [];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length];
    const da = a[0] * dir[0] + a[1] * dir[1] - limit;
    const db = b[0] * dir[0] + b[1] * dir[1] - limit;
    if (da >= 0) out.push(a);
    if (da * db < 0) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  });
  return out;
}

/** 면 위에 방향을 따라 점점 진해지는 얇은 막을 겹쳐 그라데이션처럼 보이게 한다 */
function Sheen({ pts, dir, color, opacity, steps = 6 }: { pts: readonly P2[]; dir: P2; color: string; opacity: number; steps?: number }): ReactNode {
  const dots = pts.map(([x, y]) => x * dir[0] + y * dir[1]);
  const lo = Math.min(...dots);
  const hi = Math.max(...dots);
  return (
    <g>
      {Array.from({ length: steps }, (_, k) => {
        const part = clip(pts, dir, lo + ((hi - lo) * (k + 1)) / (steps + 1));
        return part.length > 2 ? <path key={k} d={path(part)} fill={color} opacity={opacity / steps} /> : null;
      })}
    </g>
  );
}

/** 모서리가 둥근 직사각형 둘레(반시계, 앞쪽 오른쪽 모서리부터). 모서리마다 같은 개수의 점을 둔다 */
function loop(x0: number, y0: number, x1: number, y1: number, r: number, n = 5): P2[] {
  const corners: [number, number, number][] = [
    [x1 - r, y0 + r, -90],
    [x1 - r, y1 - r, 0],
    [x0 + r, y1 - r, 90],
    [x0 + r, y0 + r, 180],
  ];
  return corners.flatMap(([cx, cy, from]) =>
    Array.from({ length: n + 1 }, (_, i): P2 => {
      const a = ((from + (90 * i) / n) * Math.PI) / 180;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    }),
  );
}

const lift = (pts: readonly P2[], z: number): P2[] => pts.map(([x, y]) => project([x, y, z]));

/** 케이스 둘레(inset만큼 안쪽) */
const caseLoop = (inset: number): P2[] => loop(-CASE_X + inset, inset, CASE_X - inset, CASE_D - inset, Math.max(0.55 - inset, 0.12));

/**
 * 둘레를 따라 세운 옆면 띠. 카메라 쪽을 보는 면만 그린다.
 * inner가 참이면 안쪽 벽(열린 구멍의 벽)이라 보는 쪽이 반대가 된다.
 */
function Wall({
  a,
  za,
  b,
  zb,
  tone,
  inner = false,
}: {
  a: readonly P2[];
  za: number;
  b: readonly P2[];
  zb: number;
  tone: (light: number) => string;
  inner?: boolean;
}): ReactNode {
  // 앞쪽 가운데 선분(마지막 점 → 첫 점)은 바깥에서 항상 보이므로 그 방향을 기준 삼는다.
  const ref = Math.sign(
    area([
      project([a[a.length - 1][0], a[a.length - 1][1], za]),
      project([a[0][0], a[0][1], za]),
      project([b[0][0], b[0][1], zb]),
      project([b[b.length - 1][0], b[b.length - 1][1], zb]),
    ]),
  );
  return (
    <g>
      {a.map((p, i) => {
        const j = (i + 1) % a.length;
        const quad: P2[] = [
          project([p[0], p[1], za]),
          project([a[j][0], a[j][1], za]),
          project([b[j][0], b[j][1], zb]),
          project([b[i][0], b[i][1], zb]),
        ];
        const seen = Math.sign(area(quad)) === (inner ? -ref : ref);
        if (!seen) return null;
        // 빛은 왼쪽 위 앞에서 온다. 바깥 법선(y가 앞쪽이 음수)과 내적해 밝기를 정한다.
        const dx = a[j][0] - p[0];
        const dy = a[j][1] - p[1];
        const len = Math.hypot(dx, dy) || 1;
        const nx = (inner ? -dy : dy) / len;
        const ny = (inner ? dx : -dx) / len;
        const light = Math.max(0, Math.min(1, 0.5 + 0.5 * (-0.75 * nx - 0.45 * ny)));
        const fill = tone(light);
        return <path key={i} d={path(quad)} fill={fill} stroke={fill} strokeWidth={0.5} />;
      })}
    </g>
  );
}

/* ───────────── 케이스 ───────────── */

/** 바닥 그림자: 키보드 둘레를 점점 크게, 점점 옅게 겹친다 */
function GroundShadow(): ReactNode {
  return (
    <g>
      {[1.06, 1.035, 1.015, 1].map((k, i) => {
        const pts = caseLoop(0).map(([x, y]): P2 => project([x * k + 0.35, (y - CASE_D / 2) * k + CASE_D / 2 + 0.15, 0]));
        return <path key={k} d={path(pts)} fill="#000" opacity={[0.07, 0.1, 0.14, 0.22][i]} />;
      })}
    </g>
  );
}

/** 빨간 하판: 위에서 아래로 갈수록 안쪽으로 말려 들어가는 곡선 옆선, 아래에서 빛이 번진 빨간 반사 */
function RedBase(): ReactNode {
  const STEPS = 7;
  const HEIGHT = 0.6;
  const inset = (k: number) => 0.015 + 0.16 * Math.pow(1 - k / STEPS, 2);
  return (
    <g>
      <path d={path(lift(caseLoop(0.34), 0))} fill={RED_DARK} />
      {Array.from({ length: STEPS }, (_, k) => (
        <Wall
          key={k}
          a={caseLoop(inset(k))}
          za={(HEIGHT * k) / STEPS}
          b={caseLoop(inset(k + 1))}
          zb={(HEIGHT * (k + 1)) / STEPS}
          tone={(light) => mix(RED_DARK, "#e0434c", light * 0.85 + 0.12 + (k / STEPS) * 0.1)}
        />
      ))}
    </g>
  );
}

/** 실버 알루미늄 윗부분: 옆면, 윗가장자리 모따기, 윗면, 열린 플레이트 구멍 */
function SilverTop(): ReactNode {
  const base = 0.6;
  const bevel = 0.07;
  const topFace = lift(caseLoop(bevel), TOP);
  const hole = loop(-HALF - 0.2, 0.38, HALF + 0.2, CASE_D - 0.32, 0.16);
  const holeTop = lift(hole, TOP);
  return (
    <g>
      <Wall a={caseLoop(0)} za={base} b={caseLoop(0)} zb={TOP - bevel} tone={(light) => mix("#8d929a", "#d6d9de", light)} />
      <Wall a={caseLoop(0)} za={TOP - bevel} b={caseLoop(bevel)} zb={TOP} tone={(light) => mix("#aeb2b9", "#ffffff", light)} />
      {/* 하판과 만나는 가는 어두운 줄 */}
      <Wall a={caseLoop(0.02)} za={base - 0.02} b={caseLoop(0)} zb={base} tone={() => "#3c3f45"} />
      <path d={path(topFace)} fill={SILVER} />
      {/* 솔질한 알루미늄 윗면: 왼쪽 앞이 어둡고 오른쪽 뒤가 밝다 */}
      <Sheen pts={topFace} dir={[0.8, -0.6]} color="#ffffff" opacity={0.3} />
      <Sheen pts={topFace} dir={[-0.5, 0.85]} color="#5a5f68" opacity={0.18} />
      <path d={path(holeTop)} fill={PLATE_COLOR} />
      <Wall a={hole} za={PLATE} b={hole} zb={TOP} tone={(light) => mix("#6d7179", "#c4c8ce", light)} inner />
      <path d={path(holeTop)} fill="none" stroke="#e8eaed" strokeWidth={0.7} opacity={0.55} />
    </g>
  );
}

/* ───────────── 키캡 ───────────── */

type Tone = "alpha" | "mod" | "accent";
type Key = { x: number; v: number; w: number; tone: Tone };

const BASE: Record<Tone, string> = { alpha: "#e3dfd2", mod: "#bdb8a9", accent: "#c4222c" };
/** 줄 높이(키캡 높이): 뒤쪽 줄이 높아 계단처럼 보인다 */
const ROW_HEIGHT = [0.56, 0.62, 0.58, 0.54, 0.54, 0.5];

const keys: Key[] = [];
function add(v: number, x: number, widths: readonly number[], tone: (i: number) => Tone): void {
  let at = x;
  widths.forEach((w, i) => {
    keys.push({ x: at, v, w, tone: tone(i) });
    at += w;
  });
}
const ones = (n: number): number[] => Array.from({ length: n }, () => 1);
const mods = (): Tone => "mod";

// 맨 윗줄: Esc, F1~F4, F5~F8, F9~F12, F13(빨강), 인쇄·스크롤·일시정지
add(0, 0, [1], () => "accent");
add(0, 1.25, ones(4), mods);
add(0, 5.5, ones(4), mods);
add(0, 9.75, ones(4), mods);
add(0, 14, [1], () => "accent");
add(0, 15.25, ones(3), mods);
// 글자 줄들
add(1.25, 0, [...ones(13), 2], (i) => (i < 13 ? "alpha" : "mod"));
add(2.25, 0, [1.5, ...ones(12), 1.5], (i) => (i === 0 || i === 13 ? "mod" : "alpha"));
add(3.25, 0, [1.75, ...ones(11), 2.25], (i) => (i === 0 || i === 12 ? "mod" : "alpha"));
add(4.25, 0, [2.25, ...ones(10), 2.75], (i) => (i === 0 || i === 11 ? "mod" : "alpha"));
add(5.25, 0, [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25], (i) => (i === 3 ? "alpha" : "mod"));
// 편집키·방향키
add(1.25, 15.25, ones(3), mods);
add(2.25, 15.25, ones(3), mods);
add(4.25, 16.25, [1], mods);
add(5.25, 15.25, ones(3), mods);

const ROW_OF: Record<number, number> = { 0: 0, 1.25: 1, 2.25: 2, 3.25: 3, 4.25: 4, 5.25: 5 };

/** 키캡 한 개: 앞면·왼쪽 면·오목한 윗면 */
function Keycap({ k }: { k: Key }): ReactNode {
  const height = ROW_HEIGHT[ROW_OF[k.v]];
  const x0 = k.x + 0.035 - HALF;
  const x1 = k.x + k.w - 0.035 - HALF;
  const yf = KEY_Y0 + (D - 1 - k.v) + 0.035;
  const yb = yf + 0.93;
  const top = { x0: x0 + 0.16, x1: x1 - 0.16, yf: yf + 0.1, yb: yb - 0.2, zf: PLATE + height - 0.07, zb: PLATE + height + 0.03 };
  const c = BASE[k.tone];
  const topFace: P2[] = [
    project([top.x0, top.yf, top.zf]),
    project([top.x1, top.yf, top.zf]),
    project([top.x1, top.yb, top.zb]),
    project([top.x0, top.yb, top.zb]),
  ];
  const front: P2[] = [project([x0, yf, PLATE]), project([x1, yf, PLATE]), topFace[1], topFace[0]];
  const left: P2[] = [project([x0, yb, PLATE]), project([x0, yf, PLATE]), topFace[0], topFace[3]];
  // 오목한 윗면: 안쪽 사각형을 조금 어둡게, 오른쪽 안쪽 경사는 빛을 받아 밝게
  const dish = (s: number): P2[] => {
    const mx = (top.x0 + top.x1) / 2;
    const my = (top.yf + top.yb) / 2;
    const mz = (top.zf + top.zb) / 2 - 0.035;
    const hx = ((top.x1 - top.x0) / 2) * s;
    const hy = ((top.yb - top.yf) / 2) * s;
    return [project([mx - hx, my - hy, mz]), project([mx + hx, my - hy, mz]), project([mx + hx, my + hy, mz]), project([mx - hx, my + hy, mz])];
  };
  const inner = dish(0.78);
  return (
    <g>
      <path d={path(left)} fill={mix(c, "#ffffff", 0.08)} stroke={mix(c, "#ffffff", 0.08)} strokeWidth={0.4} />
      <path d={path(front)} fill={mix(c, "#000000", 0.3)} stroke={mix(c, "#000000", 0.3)} strokeWidth={0.4} />
      <path d={path(topFace)} fill={mix(c, "#ffffff", 0.1)} />
      <Sheen pts={topFace} dir={[0.6, -0.8]} color="#000000" opacity={0.12} steps={3} />
      <path d={path(inner)} fill={mix(c, "#000000", 0.1)} opacity={0.75} />
      <path d={`M${f(inner[1][0])} ${f(inner[1][1])} L${f(inner[2][0])} ${f(inner[2][1])}`} stroke="#ffffff" strokeWidth={0.7} opacity={0.35} />
      <path
        d={`M${f(topFace[3][0])} ${f(topFace[3][1])} L${f(topFace[2][0])} ${f(topFace[2][1])}`}
        stroke="#ffffff"
        strokeWidth={0.8}
        opacity={0.4}
      />
    </g>
  );
}

/** 키캡 밑의 접촉 그림자(플레이트 위) */
function KeyShadows(): ReactNode {
  return (
    <g>
      {keys.map((k) => {
        const x0 = k.x - 0.02 - HALF;
        const x1 = k.x + k.w + 0.12 - HALF;
        const y0 = KEY_Y0 + (D - 1 - k.v) - 0.04;
        const y1 = y0 + 1.1;
        return (
          <path
            key={`${k.v}-${k.x}`}
            d={path([project([x0, y0, PLATE]), project([x1, y0, PLATE]), project([x1, y1, PLATE]), project([x0, y1, PLATE])])}
            fill="#000"
            opacity={0.45}
          />
        );
      })}
    </g>
  );
}

/** 뒤쪽 줄부터, 줄 안에서는 멀리 있는 오른쪽부터 그려 앞 키캡이 뒤를 가린다 */
const ordered = [...keys].sort((a, b) => a.v - b.v || b.x - a.x);

/** 상품 카드용 피닉스 TKL */
export function phoenixTkl(): ReactNode {
  return (
    <g transform="scale(0.4)">
      <GroundShadow />
      <RedBase />
      <SilverTop />
      <KeyShadows />
      {ordered.map((k) => (
        <Keycap key={`${k.v}-${k.x}`} k={k} />
      ))}
    </g>
  );
}
