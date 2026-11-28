import { Fragment, type ReactNode } from "react";

/*
 * 케이블카 디자인(Cable Car Designs) 피닉스 TKL(F13 텐키리스, 샌드위치 개스킷)의 "검은 상판 + 빨간 하판(빨간 알루미늄 플레이트)" 색상을
 * 왼쪽 앞 위에서 본 모습. 판매처 사진(검은 케이스에 흰 키캡 3/4 사진, 빨간 하판 사진)을 보고 아래 특징을 옮겼다.
 * - 케이스: 검은 무광 아노다이징 상판, 윗가장자리 모따기에 걸리는 빛, 바닥에 평평히 놓인 빨간 쐐기 하판(상판은 6.5도 기울어 뒤가 높다).
 * - 키: 흰·연회색 PBT 키캡. 줄마다 높이가 달라 계단처럼 보이고 윗면이 오목하다. 빨간 플레이트가 키 사이로 보인다.
 * - 배열은 F13이 들어간 88키. 각인은 글자가 아니라 짧은 획 자국만 두고, 로고와 상표 문양은 그리지 않는다.
 * 좌표는 3차원(x 오른쪽, y 뒤, z 위, 1단위=키 1칸)으로 짜고 작은 카메라 투영으로 500×500에 맞춘다.
 * 그라데이션은 id 접두사 phx-를 쓰고 bbox 기본값의 선형 그라데이션만 쓴다(필터·clipPath 없음).
 * 파일 크기를 줄이려고 좌표는 정수, 접촉 그림자·각인·하이라이트는 한 경로로 묶는다.
 */

type P2 = readonly [number, number];
type P3 = readonly [number, number, number];

const W = 18.25; // 배열 가로(키 칸)
const D = 6.25; // 배열 세로
const HALF = W / 2;
const CASE_X = HALF + 0.55; // 케이스 가로 반
const CASE_D = 7.35; // 케이스 앞뒤 길이
const KEY_Y0 = 0.62; // 맨 앞줄 키캡이 시작하는 y
const TOP = 1.5; // 케이스 윗면 높이
const PLATE = 1.37; // 키캡이 서는 플레이트 높이
const BASE_Z = 0.5; // 검은 상판 옆면이 시작하는 높이

const BLACK = "#17181b";
const RED_DARK = "#5e0a10";

/* ───────────── 카메라 ───────────── */

const TYPING = (6.5 * Math.PI) / 180;
const YAW = (50 * Math.PI) / 180;
const PITCH = (28 * Math.PI) / 180;
const CAM = 20;

/** 투영 전 좌표(배율·위치 보정 전). tilt가 거짓이면 6.5도 기울기를 빼고 바닥 기준으로 투영한다. */
function rawProject([x, y, z]: P3, tilt = true): P2 {
  const a = tilt ? TYPING : 0;
  const ty = y * Math.cos(a) - z * Math.sin(a);
  const tz = y * Math.sin(a) + z * Math.cos(a);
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
  const scale = Math.min(460 / (maxX - minX), 380 / (maxY - minY));
  return { scale, ox: 250 - ((minX + maxX) / 2) * scale, oy: 255 - ((minY + maxY) / 2) * scale };
})();

function project(p: P3, tilt = true): P2 {
  const [x, y] = rawProject(p, tilt);
  return [FIT.ox + x * FIT.scale, FIT.oy + y * FIT.scale];
}

/* ───────────── 도형 도구 ───────────── */

const r = (n: number) => Math.round(n);
/** 점들을 닫힌 다각형 경로로 만든다. 첫 점만 절대 좌표이고 나머지는 앞 점과의 차이(작은 수)라 파일이 작다. */
function path(pts: readonly P2[]): string {
  const q = pts.map(([x, y]) => [r(x), r(y)] as const);
  const deltas = q
    .slice(1)
    .map(([x, y], i) => `${x - q[i][0]} ${y - q[i][1]}`)
    .join(" ")
    .replaceAll(" -", "-");
  return `M${q[0][0]} ${q[0][1]}l${deltas}z`;
}
/** 선분 하나(앞 점 절대 좌표 + 차이) */
const seg = (a: P2, b: P2): string => `M${r(a[0])} ${r(a[1])}l${r(b[0]) - r(a[0])} ${r(b[1]) - r(a[1])}`.replace(" -", "-");
const area = (pts: readonly P2[]) => pts.reduce((s, [x, y], i) => s + x * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * y, 0);

const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
/** 두 색을 t(0~1) 비율로 섞는다 */
function mix(a: string, b: string, t: number): string {
  const c = (i: number) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t);
  return `#${[0, 1, 2].map((i) => c(i).toString(16).padStart(2, "0")).join("")}`;
}

/** 모서리가 둥근 직사각형 둘레(반시계, 앞쪽 오른쪽 모서리부터). 모서리마다 같은 개수의 점을 둔다 */
function loop(x0: number, y0: number, x1: number, y1: number, rad: number, n = 3): P2[] {
  const corners: [number, number, number][] = [
    [x1 - rad, y0 + rad, -90],
    [x1 - rad, y1 - rad, 0],
    [x0 + rad, y1 - rad, 90],
    [x0 + rad, y0 + rad, 180],
  ];
  return corners.flatMap(([cx, cy, from]) =>
    Array.from({ length: n + 1 }, (_, i): P2 => {
      const a = ((from + (90 * i) / n) * Math.PI) / 180;
      return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
    }),
  );
}

const lift = (pts: readonly P2[], z: number): P2[] => pts.map(([x, y]) => project([x, y, z]));

/** 케이스 둘레(inset만큼 안쪽) */
const caseLoop = (inset: number): P2[] => loop(-CASE_X + inset, inset, CASE_X - inset, CASE_D - inset, Math.max(0.55 - inset, 0.12));

type Map2 = (p: P2) => P2;
const at =
  (z: number): Map2 =>
  ([x, y]) =>
    project([x, y, z]);

/**
 * 둘레를 따라 세운 옆면 띠(a 둘레를 fa로, b 둘레를 fb로 옮겨 잇는다). 카메라 쪽을 보는 면만 그린다.
 * inner가 참이면 안쪽 벽(열린 구멍의 벽)이라 보는 쪽이 반대가 된다. gloss가 참이면 긴 면에 위에서 아래로 가라앉는 반사를 덧씌운다.
 */
function Wall({
  a,
  fa,
  b,
  fb,
  tone,
  inner = false,
  gloss = false,
}: {
  a: readonly P2[];
  fa: Map2;
  b: readonly P2[];
  fb: Map2;
  tone: (light: number) => string;
  inner?: boolean;
  gloss?: boolean;
}): ReactNode {
  // 앞쪽 가운데 선분(마지막 점 → 첫 점)은 바깥에서 항상 보이므로 그 방향을 기준 삼는다.
  const last = a.length - 1;
  const ref = Math.sign(area([fa(a[last]), fa(a[0]), fb(b[0]), fb(b[last])]));
  return (
    <g>
      {a.map((p, i) => {
        const j = (i + 1) % a.length;
        const quad: P2[] = [fa(p), fa(a[j]), fb(b[j]), fb(b[i])];
        if (Math.sign(area(quad)) !== (inner ? -ref : ref)) return null;
        // 빛은 왼쪽 위 앞에서 온다. 바깥 법선(y가 앞쪽이 음수)과 내적해 밝기를 정한다.
        const dx = a[j][0] - p[0];
        const dy = a[j][1] - p[1];
        const len = Math.hypot(dx, dy) || 1;
        const nx = (inner ? -dy : dy) / len;
        const ny = (inner ? dx : -dx) / len;
        const light = Math.max(0, Math.min(1, 0.5 + 0.5 * (-0.75 * nx - 0.45 * ny)));
        const d = path(quad);
        const wide = Math.hypot(quad[1][0] - quad[0][0], quad[1][1] - quad[0][1]) > 30;
        return (
          <Fragment key={i}>
            <path d={d} fill={tone(light)} />
            {gloss && wide ? <path d={d} fill="url(#phx-gloss)" /> : null}
          </Fragment>
        );
      })}
    </g>
  );
}

/* ───────────── 케이스 ───────────── */

/** 그라데이션 정의: 모두 id 접두사 phx-, bbox 기본값의 선형 */
function Defs(): ReactNode {
  return (
    <defs>
      {/* 옆면 반사: 위쪽에 하늘빛이 비치고 아래로 갈수록 가라앉는다 */}
      <linearGradient id="phx-gloss" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
        <stop offset="0.3" stopColor="#fff" stopOpacity="0.04" />
        <stop offset="0.6" stopColor="#000" stopOpacity="0.1" />
        <stop offset="1" stopColor="#000" stopOpacity="0.42" />
      </linearGradient>
      {/* 검은 상판 윗면: 왼쪽 위로 빛이 길게 스친다 */}
      <linearGradient id="phx-top" x1="0" y1="0" x2="1" y2="0.6">
        <stop offset="0" stopColor="#3a3c42" />
        <stop offset="0.5" stopColor="#1b1c20" />
        <stop offset="1" stopColor="#0f1012" />
      </linearGradient>
      {/* 빨간 알루미늄 플레이트: 앞쪽이 밝고 뒤쪽이 어둡다 */}
      <linearGradient id="phx-plate" x1="0" y1="1" x2="0.4" y2="0">
        <stop offset="0" stopColor="#a3141e" />
        <stop offset="1" stopColor="#3a070c" />
      </linearGradient>
      {/* 바닥에 번지는 빨간 반사 */}
      <linearGradient id="phx-glow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e0242f" stopOpacity="0.34" />
        <stop offset="1" stopColor="#e0242f" stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

/** 바닥: 키보드 아래로 빨간 빛이 번지고, 둘레에 접촉 그림자가 짙다 */
function Ground(): ReactNode {
  const shift = (k: number, dx: number, dy: number): P2[] =>
    caseLoop(0).map(([x, y]): P2 => project([x * k + dx, (y - CASE_D / 2) * k + CASE_D / 2 + dy, 0], false));
  const glow = shift(1, 0, 0).map(([x, y]): P2 => [x, y + (y - FIT.oy) * 0.12 + 8]);
  return (
    <g>
      <path d={path(glow)} fill="url(#phx-glow)" />
      <path d={path(shift(1.05, 0.3, 0.2))} fill="#000" opacity={0.16} />
      <path d={path(shift(1.015, 0.15, 0.08))} fill="#000" opacity={0.4} />
    </g>
  );
}

/**
 * 빨간 하판: 바닥에 평평하게 놓인 쐐기. 위로 갈수록 바깥으로 살짝 불룩하다가 상판 아래에서 말려 들어가는 곡선 옆선.
 * 상판은 6.5도 기울어 있으므로 뒤쪽일수록 하판이 높다.
 */
function RedBase(): ReactNode {
  const STEPS = 5;
  const inset = (k: number) => 0.18 * Math.pow(1 - k / STEPS, 2.4) + 0.02 * Math.sin((k / STEPS) * Math.PI);
  const blend =
    (t: number): Map2 =>
    ([x, y]) => {
      const g = project([x, y, 0], false);
      const s = project([x, y, BASE_Z]);
      return [g[0] + (s[0] - g[0]) * t, g[1] + (s[1] - g[1]) * t];
    };
  return (
    <g>
      {Array.from({ length: STEPS }, (_, k) => (
        <Wall
          key={k}
          a={caseLoop(inset(k))}
          fa={blend(k / STEPS)}
          b={caseLoop(inset(k + 1))}
          fb={blend((k + 1) / STEPS)}
          tone={(light) => mix(RED_DARK, "#e0434c", Math.min(1, light * 0.8 + 0.1 + (k / STEPS) * 0.18))}
          gloss
        />
      ))}
    </g>
  );
}

/** 검은 아노다이징 알루미늄 상판: 옆면, 윗가장자리 모따기, 윗면, 빨간 플레이트가 보이는 구멍 */
function BlackTop(): ReactNode {
  const bevel = 0.05;
  const hole = loop(-HALF - 0.2, 0.38, HALF + 0.2, CASE_D - 0.32, 0.16);
  return (
    <g>
      <Wall a={caseLoop(0)} fa={at(BASE_Z)} b={caseLoop(0)} fb={at(TOP - bevel)} tone={(light) => mix("#0d0e10", "#3a3d43", light)} gloss />
      {/* 윗가장자리 모따기: 가장 밝은 하이라이트 */}
      <Wall a={caseLoop(0)} fa={at(TOP - bevel)} b={caseLoop(bevel)} fb={at(TOP)} tone={(light) => mix("#2a2c31", "#9a9ea6", light)} />
      {/* 하판과 만나는 가는 이음매 */}
      <Wall a={caseLoop(0.025)} fa={at(BASE_Z - 0.03)} b={caseLoop(0)} fb={at(BASE_Z)} tone={() => "#050506"} />
      <path d={path(lift(caseLoop(bevel), TOP))} fill="url(#phx-top)" />
      <path d={path(lift(hole, TOP))} fill="url(#phx-plate)" />
      <Wall a={hole} fa={at(PLATE)} b={hole} fb={at(TOP)} tone={(light) => mix("#0c0d0f", "#43464d", light)} inner />
    </g>
  );
}

/* ───────────── 키캡 ───────────── */

type Tone = "alpha" | "mod";
type Key = { x: number; v: number; w: number; tone: Tone };

const BASE: Record<Tone, string> = { alpha: "#f3f3f1", mod: "#d3d4d6" };
/** 줄 높이(키캡 높이): 뒤쪽 줄이 높아 계단처럼 보인다 */
const ROW_HEIGHT = [0.6, 0.66, 0.62, 0.58, 0.58, 0.54];
const ROW_OF: Record<number, number> = { 0: 0, 1.25: 1, 2.25: 2, 3.25: 3, 4.25: 4, 5.25: 5 };

const keys: Key[] = [];
function add(v: number, x: number, widths: readonly number[], tone: (i: number) => Tone): void {
  let at0 = x;
  widths.forEach((w, i) => {
    keys.push({ x: at0, v, w, tone: tone(i) });
    at0 += w;
  });
}
const ones = (n: number): number[] => Array.from({ length: n }, () => 1);
const mods = (): Tone => "mod";

// 맨 윗줄: Esc, F1~F4, F5~F8, F9~F12, F13, 인쇄·스크롤·일시정지
add(0, 0, [1], mods);
add(0, 1.25, ones(4), mods);
add(0, 5.5, ones(4), mods);
add(0, 9.75, ones(4), mods);
add(0, 14, [1], mods);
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

const depth = (k: Key) => (k.x + k.w / 2 - HALF) * Math.sin(YAW) + (D - k.v - 0.5) * Math.cos(YAW);
const DEPTHS = keys.map(depth);
const NEAR = Math.min(...DEPTHS);
const FAR = Math.max(...DEPTHS);
/** 뒤쪽 줄부터 멀리 있는 키캡부터 그려 앞 키캡이 뒤를 가린다 */
const ordered = [...keys].sort((a, b) => depth(b) - depth(a));

type Cap = { side: P2[]; top: P2[]; dish: P2[]; ink: string; rim: string; shadow: P2[]; fill: string; sideFill: string };

/** 키캡 한 개의 기하: 옆면 여섯모, 윗면, 오목한 안쪽, 각인 자국, 뒤쪽 모서리 하이라이트, 바닥 접촉 그림자 */
function cap(k: Key): Cap {
  const height = ROW_HEIGHT[ROW_OF[k.v]];
  const x0 = k.x + 0.06 - HALF;
  const x1 = k.x + k.w - 0.06 - HALF;
  const yf = KEY_Y0 + (D - 1 - k.v) + 0.06;
  const yb = yf + 0.88;
  const t = { x0: x0 + 0.16, x1: x1 - 0.16, yf: yf + 0.1, yb: yb - 0.2, zf: PLATE + height - 0.07, zb: PLATE + height + 0.03 };
  const top: P2[] = [project([t.x0, t.yf, t.zf]), project([t.x1, t.yf, t.zf]), project([t.x1, t.yb, t.zb]), project([t.x0, t.yb, t.zb])];
  const mx = (t.x0 + t.x1) / 2;
  const my = (t.yf + t.yb) / 2;
  const mz = (t.zf + t.zb) / 2 - 0.035;
  const hx = (t.x1 - t.x0) * 0.39;
  const hy = (t.yb - t.yf) * 0.39;
  const dish: P2[] = [
    project([mx - hx, my - hy, mz]),
    project([mx + hx, my - hy, mz]),
    project([mx + hx, my + hy, mz]),
    project([mx - hx, my + hy, mz]),
  ];
  // 옆면: 왼쪽 뒤 아래 → 왼쪽 앞 아래 → 오른쪽 앞 아래 → 윗면 오른쪽 앞 → 왼쪽 앞 → 왼쪽 뒤
  const side: P2[] = [project([x0, yb, PLATE]), project([x0, yf, PLATE]), project([x1, yf, PLATE]), top[1], top[0], top[3]];
  // 각인 자국: 글자가 아닌 짧은 획(키마다 모양이 달라 보이게 세 가지)
  const lx = t.x0 + 0.1;
  const ly = t.yb - 0.3;
  const lz = t.zb - 0.01;
  const kind = Math.floor(k.x * 4 + k.v * 3) % 3;
  const stroke = (ax: number, ay: number, bx: number, by: number) => {
    const a = project([lx + ax, ly + ay, lz]);
    return seg(a, project([lx + bx, ly + by, lz]));
  };
  const ink =
    k.tone === "alpha"
      ? kind === 0
        ? stroke(0, 0, 0, 0.16) + stroke(0, 0, 0.13, 0)
        : kind === 1
          ? stroke(0, 0.16, 0.14, 0.16) + stroke(0.07, 0.16, 0.07, 0)
          : stroke(0, 0.08, 0.14, 0.08)
      : stroke(0, 0.08, 0.1, 0.08);
  const rim = seg(top[3], top[2]);
  const sx0 = k.x - 0.02 - HALF;
  const sx1 = k.x + k.w + 0.12 - HALF;
  const sy0 = KEY_Y0 + (D - 1 - k.v) - 0.04;
  const shadow: P2[] = [project([sx0, sy0, PLATE]), project([sx1, sy0, PLATE]), project([sx1, sy0 + 1.1, PLATE]), project([sx0, sy0 + 1.1, PLATE])];
  // 멀리 있는 키캡은 빛이 덜 닿아 살짝 회색으로 가라앉는다.
  const c = mix(BASE[k.tone], "#8d929a", ((depth(k) - NEAR) / (FAR - NEAR)) * 0.18);
  return { side, top, dish, ink, rim, shadow, fill: mix(c, "#ffffff", 0.12), sideFill: mix(c, "#7d838c", 0.4) };
}

const caps = ordered.map(cap);

/** 상품 카드용 피닉스 TKL(검은 상판, 빨간 하판) */
export function phoenixTkl(): ReactNode {
  return (
    <g transform="scale(0.4)">
      <Defs />
      <Ground />
      <RedBase />
      <BlackTop />
      <path d={caps.map((c) => path(c.shadow)).join("")} fill="#000" opacity={0.45} />
      {caps.map((c, i) => (
        <Fragment key={i}>
          <path d={path(c.side)} fill={c.sideFill} />
          <path d={path(c.top)} fill={c.fill} />
        </Fragment>
      ))}
      {/* 윗면 오목: 모든 키캡을 한 경로로 묶어 옅게 덮는다 */}
      <path d={caps.map((c) => path(c.dish)).join("")} fill="#000" opacity={0.08} />
      <path d={caps.map((c) => c.rim).join("")} stroke="#fff" strokeWidth={2} opacity={0.4} />
      <path d={caps.map((c) => c.ink).join("")} stroke="#26272b" strokeWidth={1.6} opacity={0.6} />
    </g>
  );
}
