import type { ReactNode } from "react";
import { range } from "./parts";

/*
 * 허먼밀러 뉴 에어론(Aeron Chair Remastered, 사이즈 B, 그래파이트)을 앞 왼쪽 3/4에서 본 모습. 앞(좌판 앞단)이 왼쪽을 향한다.
 * 윤곽은 제품 사진을 좌표 그대로 옮겼다. 사진은 680×810 픽셀이라 아래 좌표도 그 픽셀이고,
 * 맨 아래 그룹의 변환이 200 판(다른 상품 그림과 같은 틀)으로 줄여 가운데에 놓는다.
 * - 등받이: 위가 넓고 허리가 잘록한 종 모양. 얇고 매끈한 검은 틀 안에 8Z Pellicle 메시를 세로 올로 짠다.
 *   빛이 비치는 올, 위쪽 밝은 구역, 아래쪽 어두운 구역, 틀 안쪽 가장자리의 밝은 비침을 올마다 굵기·투명도를 달리해 그린다.
 *   허리에는 양 날개 모양의 PostureFit SL 요추 패드가 더 짙게 비친다.
 * - 좌판: 얇고 휜 폭포형 메시 좌판과 둥근 테두리. 오른쪽에서 테두리가 위로 솟아 틸트 피벗 고리로 이어진다.
 * - 팔걸이: 길쭉한 패드, 휘어 내려오는 지지대, 등받이 옆 기둥과 높이 조절 레버.
 * - 아래: 납작한 틸트 덩어리와 왼쪽으로 튀어나온 장력 손잡이, 검은 가스 리프트, 두께가 있는 5발 베이스와 이중 캐스터.
 * 그라데이션·clipPath id를 쓰지 않고 면과 선을 겹쳐 그린다(같은 그림이 한 화면에 여러 번 나와도 id가 겹치지 않게).
 * 로고와 상표 문양은 그리지 않는다.
 */

const FRAME = "#26282c";
const FRAME_LIGHT = "#5a5e66";
const FRAME_EDGE = "#7a808a";
const FRAME_DARK = "#121315";
const MESH = "#4b4e53";
const MESH_THREAD = "#9ea3ac";
const PAD = "#1a1b1e";

type Pt = readonly [number, number];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 세 점을 지나는 2차 곡선 위의 점(t는 0~1) */
function quad(p0: Pt, p1: Pt, p2: Pt, t: number): Pt {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
}

/** 꺾은선 위에서 x에 해당하는 y */
function poly(pts: readonly Pt[], x: number): number {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    if (a && b && x <= b[0]) return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0]));
  }
  return pts[pts.length - 1]?.[1] ?? 0;
}

const f1 = (n: number) => n.toFixed(1);

/**
 * 메시 올: at(u, v)가 알려 주는 면 위 점을 따라 위(v0)에서 아래(v1)로 선을 긋는다(u는 왼쪽 0 ~ 오른쪽 1).
 * 빛이 비치는 올은 일부만 밝게 다시 긋는다.
 */
function Threads({
  at,
  count,
  v0 = 0,
  v1 = 1,
  base,
  thread,
  baseWidth,
  threadWidth,
  threadOpacity = 0.5,
  litEvery = 2,
}: {
  at: (u: number, v: number) => Pt;
  count: number;
  v0?: number;
  v1?: number;
  base: string;
  thread: string;
  baseWidth: number;
  threadWidth: number;
  threadOpacity?: number;
  litEvery?: number;
}): ReactNode {
  // 올 전체를 경로 하나로 묶는다(상대 좌표, 정수). 밝은 올은 투명도 3단계 경로 세 개로 묶는다.
  const tiers = [1, 0.6, 0.3];
  const base_: string[] = [];
  const lit: string[][] = [[], [], []];
  range(count).forEach((i) => {
    const u = (i + 0.5) / count;
    const a = at(u, v0);
    const b = at(u, v1);
    const d = `M${Math.round(a[0])} ${Math.round(a[1])}l${Math.round(b[0]) - Math.round(a[0])} ${Math.round(b[1]) - Math.round(a[1])}`;
    base_.push(d);
    if ((i * 3) % litEvery === 0) lit[i % 3]?.push(d);
  });
  return (
    <g fill="none">
      <path d={base_.join("")} stroke={base} strokeWidth={baseWidth} />
      {lit.map((ds, k) => (
        <path key={k} d={ds.join("")} stroke={thread} strokeWidth={threadWidth} opacity={+(threadOpacity * (tiers[k] ?? 1)).toFixed(2)} />
      ))}
    </g>
  );
}

/** 바닥 그림자 */
function Floor(): ReactNode {
  return (
    <g>
      <ellipse cx={340} cy={712} rx={230} ry={22} fill="#000" opacity={0.07} />
      <ellipse cx={340} cy={706} rx={150} ry={12} fill="#000" opacity={0.08} />
      {[169, 256, 352, 446, 528].map((x, i) => (
        <ellipse key={x} cx={x + 4} cy={[716, 692, 734, 692, 716][i] ?? 716} rx={16} ry={4} fill="#000" opacity={0.18} />
      ))}
    </g>
  );
}

/** 캐스터: 검은 이중 바퀴, 회색 테두리 고리, 위의 검은 포크 */
function Caster({ x, y }: { x: number; y: number }): ReactNode {
  return (
    <g>
      <rect x={x - 9} y={y - 24} width={18} height={14} rx={4} fill={FRAME_DARK} />
      <ellipse cx={x - 6} cy={y} rx={9} ry={14} fill="#0b0c0e" />
      <ellipse cx={x + 7} cy={y + 1} rx={9} ry={14} fill="#1a1b1e" />
      <ellipse cx={x + 5} cy={y - 1} rx={4.5} ry={8} fill="#5d6168" opacity={0.75} />
      <ellipse cx={x + 5} cy={y - 1} rx={2.2} ry={4} fill="#2a2c30" />
      <path
        d={`M${x - 12} ${y - 6} C ${x - 13} ${y - 1}, ${x - 12} ${y + 5}, ${x - 9} ${y + 9}`}
        stroke="#4a4e55"
        strokeWidth={1.4}
        fill="none"
        opacity={0.7}
      />
    </g>
  );
}

const HUB: Pt = [337, 618];

/** 다리 한 개: 허브에서 끝으로 가며 가늘어지는 납작한 날개. 아래에 두께 면, 위에 빛 선을 더한다. */
function Leg({ end, w0 = 30, w1 = 12, depth = 6 }: { end: Pt; w0?: number; w1?: number; depth?: number }): ReactNode {
  const dx = end[0] - HUB[0];
  const dy = end[1] - HUB[1];
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const p = (c: Pt, w: number, s: number, down = 0) => `${f1(c[0] + (nx * w * s) / 2)} ${f1(c[1] + (ny * w * s) / 2 + down)}`;
  const face = (down: number) => `M${p(HUB, w0, 1, down)} L${p(end, w1, 1, down)} L${p(end, w1, -1, down)} L${p(HUB, w0, -1, down)} Z`;
  return (
    <g>
      <path d={face(depth)} fill={FRAME_DARK} stroke={FRAME_DARK} strokeWidth={1.5} strokeLinejoin="round" />
      <path d={face(0)} fill={FRAME} stroke={FRAME} strokeWidth={1.5} strokeLinejoin="round" />
      <path d={`M${p(HUB, w0, -0.75)} L${p(end, w1, -0.75)}`} stroke={FRAME_LIGHT} strokeWidth={1.2} opacity={0.35} strokeLinecap="round" />
      <path d={`M${p(HUB, w0, 0.6)} L${p(end, w1, 0.6)}`} stroke="#000" strokeWidth={2} opacity={0.35} strokeLinecap="round" />
    </g>
  );
}

/** 5발 베이스: 뒤쪽 다리와 캐스터를 먼저, 앞쪽을 나중에 그린다. 재활용 소재의 매끈한 검은 마감. */
function Base(): ReactNode {
  const casters: Pt[] = [
    [169, 697],
    [256, 676],
    [352, 718],
    [446, 676],
    [528, 698],
  ];
  return (
    <g>
      {/* 바닥에 비친 캐스터: 거꾸로 된 흐린 실루엣 */}
      {casters.map(([x, y]) => (
        <g key={`r${x}`} opacity={0.09} transform={`translate(0 ${1.7 * (y + 14) + 6}) scale(1 -0.7)`}>
          <Caster x={x} y={y} />
        </g>
      ))}
      <Caster x={256} y={676} />
      <Caster x={446} y={676} />
      <Leg end={[258, 660]} w0={20} w1={9} />
      <Leg end={[446, 660]} w0={20} w1={9} />
      <Caster x={169} y={697} />
      <Caster x={528} y={698} />
      <Leg end={[152, 664]} w0={26} w1={12} depth={7} />
      <Leg end={[524, 672]} w0={26} w1={12} depth={7} />
      {/* 다리 끝의 세운 마감 덩어리 */}
      <path d="M145 660 L160 658 L160 688 L146 690 Z" fill={FRAME} />
      <path d="M146 660 L149 660 L149 689 L146 690 Z" fill={FRAME_LIGHT} opacity={0.25} />
      <path d="M516 668 L532 670 L531 692 L517 694 Z" fill={FRAME} />
      {/* 허브 옆면과 위 */}
      <path d="M318 606 L356 606 L354 628 C 346 634, 328 634, 320 628 Z" fill={FRAME_DARK} />
      <Caster x={352} y={718} />
      <Leg end={[338, 704]} w0={20} w1={16} depth={6} />
      <ellipse cx={HUB[0]} cy={607} rx={20} ry={8} fill="#33363b" />
      <ellipse cx={HUB[0]} cy={605} rx={14} ry={5} fill={FRAME_LIGHT} opacity={0.7} />
    </g>
  );
}

/** 가스 리프트: 검은 기둥과 광택 선 */
function GasLift(): ReactNode {
  return (
    <g>
      <rect x={329} y={536} width={16} height={74} fill={FRAME_DARK} />
      <rect x={331} y={536} width={3} height={74} fill="#6a6e76" opacity={0.8} />
      <rect x={342} y={536} width={3} height={74} fill="#000" opacity={0.5} />
    </g>
  );
}

/** 좌판 아래 틸트 덩어리, 왼쪽으로 튀어나온 장력 손잡이, 오른쪽 높이 조절 손잡이 */
function Mechanism(): ReactNode {
  return (
    <g>
      {/* 덩어리: 위 면이 밝고 아래로 어둡다 */}
      <path d="M236 510 C 236 498, 290 496, 340 497 L 390 506 C 394 520, 388 532, 374 536 L 262 540 C 244 540, 236 528, 236 510 Z" fill="#35373c" />
      <path d="M240 508 C 262 500, 320 498, 386 507" fill="none" stroke={FRAME_EDGE} strokeWidth={1.6} opacity={0.6} />
      <path d="M242 520 C 244 530, 252 536, 264 536 L 372 532" fill="none" stroke="#000" strokeWidth={4} opacity={0.4} />
      <path d="M266 504 L 266 536 M 300 502 L 300 537" stroke="#000" strokeWidth={1} opacity={0.4} />
      {/* 윗판의 홈과 높이 조절 둥근 손잡이, 케이블 */}
      <path d="M276 500 L 272 512 M 296 499 L 292 511 M 316 498 L 312 510 M 336 498 L 332 510" stroke="#000" strokeWidth={1.2} opacity={0.45} />
      <circle cx={345} cy={531} r={9} fill="#1b1c20" stroke="#6a6e76" strokeWidth={1} />
      <circle cx={345} cy={531} r={5} fill="none" stroke="#6a6e76" strokeWidth={0.8} opacity={0.7} />
      <path d="M284 468 C 276 486, 300 492, 330 486 C 350 482, 366 490, 378 502" fill="none" stroke="#0a0a0c" strokeWidth={2} />
      {/* 윗판과 볼트 */}
      <path d="M262 502 C 300 498, 350 498, 384 506 L 386 512 C 350 506, 300 506, 264 510 Z" fill="#4a4d53" opacity={0.8} />
      {[282, 318, 354].map((x) => (
        <circle key={x} cx={x} cy={520} r={2.4} fill="#14151a" stroke="#6a6e76" strokeWidth={0.7} />
      ))}
      {/* 장력 손잡이: 막대와 둥근 마개 */}
      <rect x={202} y={514} width={36} height={6} fill={FRAME_DARK} />
      <rect x={186} y={506} width={22} height={24} rx={6} fill="#17181b" />
      <rect x={189} y={508} width={5} height={20} rx={2} fill="#6a6e76" opacity={0.7} />
      <rect x={208} y={508} width={6} height={22} rx={2} fill="#26282c" />
      {/* 오른쪽 높이 조절 손잡이와 받침 */}
      <rect x={340} y={524} width={32} height={6} fill={FRAME_DARK} />
      <rect x={354} y={522} width={34} height={22} rx={10} fill="#181a1d" />
      <rect x={358} y={524} width={22} height={4} rx={2} fill="#6a6e76" opacity={0.7} />
    </g>
  );
}

/** 좌판에서 틸트 덩어리로 내려오는 휜 링크와 피벗 고리 */
function Link(): ReactNode {
  return (
    <g>
      <path
        d="M455 436 C 454 466, 426 488, 392 498 C 380 504, 374 516, 374 530"
        fill="none"
        stroke={FRAME_DARK}
        strokeWidth={17}
        strokeLinecap="round"
      />
      <path d="M455 436 C 454 466, 426 488, 392 498" fill="none" stroke={FRAME} strokeWidth={11} strokeLinecap="round" />
      <path d="M448 440 C 446 464, 424 482, 394 491" fill="none" stroke={FRAME_LIGHT} strokeWidth={2} opacity={0.65} strokeLinecap="round" />
      <circle cx={456} cy={428} r={17} fill="#14151a" />
      <circle cx={456} cy={428} r={11} fill={FRAME} stroke={FRAME_EDGE} strokeWidth={1.4} />
      <circle cx={456} cy={428} r={4.5} fill="#0b0c0e" />
      <path d="M448 421 A 11 11 0 0 1 459 417" fill="none" stroke="#8a909a" strokeWidth={1.4} opacity={0.8} />
    </g>
  );
}

const SEAT_OUT =
  "M166 446 C 168 432, 190 420, 240 408 C 268 403, 292 410, 312 422 L 352 436 C 400 438, 436 422, 456 424 L 458 436 C 430 446, 400 450, 360 454 C 330 460, 300 468, 270 472 C 230 476, 190 472, 172 460 C 166 456, 165 451, 166 446 Z";
const SEAT_TOP: readonly Pt[] = [
  [186, 446],
  [214, 426],
  [250, 418],
  [290, 421],
  [316, 432],
];
const SEAT_BOTTOM: readonly Pt[] = [
  [186, 448],
  [210, 458],
  [250, 462],
  [290, 456],
  [316, 440],
];

/** 좌판 아래 검은 본체: 좌판 뒤쪽과 틸트 덩어리를 잇는 두툼한 틀 */
function UnderBody(): ReactNode {
  return (
    <g>
      <path d="M300 462 C 360 458, 420 450, 460 438 L 466 460 C 450 480, 420 494, 392 498 L 308 496 Z" fill="#1c1d21" />
      <path d="M332 466 L 440 450 L 446 460 L 336 478 Z" fill="#35373c" />
      <path d="M320 474 C 370 470, 420 462, 458 448" fill="none" stroke={FRAME_LIGHT} strokeWidth={1.4} opacity={0.5} />
    </g>
  );
}

/** 좌판: 얇은 메시와 두께 있는 둥근 테두리 */
function Seat(): ReactNode {
  return (
    <g>
      {/* 아래 두께 */}
      <path
        d="M166 446 C 168 464, 190 480, 230 484 C 270 488, 310 476, 360 468 C 400 464, 436 454, 458 442 L 458 436 C 430 446, 400 450, 360 454 C 330 460, 300 468, 270 472 C 230 476, 190 472, 172 460 Z"
        fill={FRAME_DARK}
      />
      <path d={SEAT_OUT} fill={FRAME} />
      <path d="M170 444 C 174 432, 196 420, 244 410 C 270 405, 292 412, 310 423" fill="none" stroke={FRAME_EDGE} strokeWidth={1.8} opacity={0.7} />
      <path d="M176 460 C 196 470, 240 474, 276 470" fill="none" stroke={FRAME_LIGHT} strokeWidth={1.2} opacity={0.45} />
      {/* 오른쪽 테두리 윗면 빛 */}
      <path d="M316 426 C 360 438, 420 432, 456 422" fill="none" stroke={FRAME_EDGE} strokeWidth={1.6} opacity={0.5} />
      {/* 메시 */}
      <path
        d="M184 446 C 190 434, 212 424, 248 418 C 272 414, 292 420, 310 431 C 298 442, 278 454, 250 458 C 218 460, 192 454, 184 446 Z"
        fill={MESH}
      />
      <Threads
        at={(u, v) => {
          const x = lerp(188, 314, u);
          return [x + v * 8, lerp(poly(SEAT_TOP, x), poly(SEAT_BOTTOM, x), v)];
        }}
        count={64}
        base="#3f4247"
        thread={MESH_THREAD}
        baseWidth={1.7}
        threadWidth={0.6}
        threadOpacity={0.55}
        litEvery={2}
      />
      <path d="M172 452 C 176 440, 196 428, 226 420" fill="none" stroke="#c4c8ce" strokeWidth={3} strokeLinecap="round" opacity={0.3} />
      {/* 좌판 앞쪽 위 빛과 뒤쪽 그늘 */}
      <path d="M190 444 C 204 432, 232 424, 262 422 C 286 424, 300 430, 308 434 C 280 436, 236 438, 190 446 Z" fill="#c4c8ce" opacity={0.1} />
      <path d="M186 446 C 196 432, 222 424, 250 420" fill="none" stroke="#c4c8ce" strokeWidth={1.6} opacity={0.35} />
      <path d="M300 430 C 290 444, 268 454, 246 458 C 270 452, 290 442, 308 432 Z" fill="#000" opacity={0.25} />
    </g>
  );
}

/** 등받이 바깥 틀 */
const BACK_OUT =
  "M313 235 C 311 214, 320 199, 345 190 C 380 177, 450 171, 500 176 C 528 179, 537 195, 534 212 C 531 238, 520 268, 498 300 L 492 346 L 480 440 L 340 444 C 334 420, 322 330, 313 235 Z";

/** 등받이: 8Z Pellicle 메시와 PostureFit SL 요추 패드 */
function Back(): ReactNode {
  const leftEdge = [
    [324, 216],
    [327, 330],
    [342, 436],
  ] as const;
  const rightEdge = [
    [525, 203],
    [490, 306],
    [474, 436],
  ] as const;
  const at = (u: number, v: number): Pt => {
    const l = quad(leftEdge[0], leftEdge[1], leftEdge[2], v);
    const r = quad(rightEdge[0], rightEdge[1], rightEdge[2], v);
    return [lerp(l[0], r[0], u), lerp(l[1], r[1], u) - 26 * 4 * u * (1 - u) * (1 - v) ** 1.5];
  };
  return (
    <g>
      <linearGradient id="aeron-sheen" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#d6dae0" stopOpacity={0.12} />
        <stop offset="0.5" stopColor="#000" stopOpacity={0} />
        <stop offset="1" stopColor="#000" stopOpacity={0.3} />
      </linearGradient>
      <path d={BACK_OUT} fill={FRAME_DARK} />
      <path d="M315 240 C 313 216, 322 201, 346 192 C 380 180, 450 174, 500 179" fill="none" stroke={FRAME_EDGE} strokeWidth={1.6} opacity={0.6} />
      {/* 메시 바탕과 올 */}
      <path
        d="M321 238 C 320 218, 329 205, 350 197 C 382 185, 450 181, 498 185 C 520 188, 527 198, 525 211 C 522 233, 512 262, 492 298 L 486 350 L 474 436 L 342 438 C 336 404, 328 330, 321 238 Z"
        fill={MESH}
      />
      {/* 8Z Pellicle: 어깨는 성기고 투명하게, 허리는 촘촘하게, 엉덩이 쪽은 다시 성기게 */}
      <Threads at={at} count={120} v1={0.46} base="#484b52" thread={MESH_THREAD} baseWidth={1.9} threadWidth={0.7} threadOpacity={0.4} litEvery={2} />
      <Threads
        at={at}
        count={200}
        v0={0.4}
        v1={0.78}
        base="#484b52"
        thread={MESH_THREAD}
        baseWidth={1.3}
        threadWidth={0.5}
        threadOpacity={0.32}
        litEvery={2}
      />
      <Threads at={at} count={140} v0={0.7} base="#484b52" thread={MESH_THREAD} baseWidth={1.8} threadWidth={0.7} threadOpacity={0.4} litEvery={2} />
      {/* 가는 가로 올: 메시가 짜인 느낌 */}
      <path
        d={range(26)
          .map((i) => `M${f1(lerp(330, 340, i / 25))} ${200 + i * 9} H${f1(lerp(516, 478, i / 25))}`)
          .join(" ")}
        stroke="#000"
        strokeWidth={0.5}
        opacity={0.18}
      />
      {/* 빛 방향: 왼쪽 위에서 오른쪽 아래로 어두워지는 면 */}
      <path
        d="M321 238 C 320 218, 329 205, 350 197 C 382 185, 450 181, 498 185 C 520 188, 527 198, 525 211 C 522 233, 512 262, 492 298 L 486 350 L 474 436 L 342 438 C 336 404, 328 330, 321 238 Z"
        fill="url(#aeron-sheen)"
      />
      {/* 위쪽 밝은 구역(빛을 받는 종 모양) */}
      <path
        d="M336 206 C 360 196, 430 191, 502 200 C 512 214, 508 232, 496 252 C 470 276, 440 290, 420 292 C 392 286, 354 262, 338 226 Z"
        fill="#aab0b8"
        opacity={0.1}
      />
      {/* 틀 안쪽 가장자리의 밝은 비침 */}
      <path d="M323 240 C 322 224, 330 210, 352 200" fill="none" stroke="#d3d7dd" strokeWidth={1.4} opacity={0.4} />
      <path d="M500 188 C 520 190, 526 200, 524 212 C 522 232, 512 262, 492 298" fill="none" stroke="#c4c8ce" strokeWidth={1.2} opacity={0.35} />
      <path d="M326 300 C 328 350, 336 400, 344 434" fill="none" stroke="#d3d7dd" strokeWidth={1} opacity={0.22} />
      {/* PostureFit SL: 위 둥근 머리, 좁은 목, 넓게 퍼지는 어깨, 잘록한 허리, 아래로 다시 퍼지는 나비 모양 요추 패드 */}
      <path
        d="M406 300 C 418 300, 424 308, 424 318 C 424 326, 421 331, 426 337 C 441 334, 458 339, 462 352 C 465 366, 451 380, 441 392 C 453 402, 463 414, 460 424 L 352 424 C 349 414, 359 402, 371 392 C 361 380, 347 366, 350 352 C 354 339, 371 334, 386 337 C 391 331, 388 326, 388 318 C 388 308, 394 300, 406 300 Z"
        fill="#000"
        opacity={0.24}
      />
      <path d="M392 312 C 394 304, 400 302, 406 302" fill="none" stroke="#b0b5bd" strokeWidth={1} opacity={0.3} />
      <path d="M406 304 L 406 420" stroke="#000" strokeWidth={1.2} opacity={0.3} />
    </g>
  );
}

/** 오른쪽 팔걸이 기둥과 높이 조절 레버(등받이 옆) */
function ArmColumn(): ReactNode {
  return (
    <g>
      <path d="M466 366 L 496 362 C 499 380, 500 410, 498 434 L 484 450 L 468 444 Z" fill="#202226" />
      <path d="M468 372 L 468 442" stroke="#6a6e76" strokeWidth={1.6} opacity={0.55} />
      <path d="M486 372 C 488 392, 489 414, 488 438" stroke="#000" strokeWidth={3} opacity={0.4} fill="none" />
      <path d="M497 424 C 503 428, 505 436, 503 444" stroke={FRAME_DARK} strokeWidth={8} strokeLinecap="round" fill="none" />
      <circle cx={504} cy={445} r={4.5} fill="#2c2e33" />
      <rect x={474} y={376} width={10} height={20} rx={2} fill="#14151a" />
      <path d="M476 382 L 482 382 M 476 388 L 482 388" stroke="#6a6e76" strokeWidth={1} opacity={0.7} />
    </g>
  );
}

function RightPad(): ReactNode {
  return (
    <g>
      <path
        d="M394 346 C 400 338, 420 335, 450 334 C 480 333, 504 336, 511 345 C 514 356, 500 362, 476 363 C 450 364, 412 362, 400 358 C 394 354, 392 350, 394 346 Z"
        fill="#17181b"
      />
      <path d="M404 343 C 430 337, 480 336, 506 343" fill="none" stroke="#c6cad2" strokeWidth={2.6} strokeLinecap="round" opacity={0.8} />
      <path d="M402 356 C 430 361, 470 362, 500 358" fill="none" stroke="#000" strokeWidth={2} opacity={0.4} />
    </g>
  );
}

/** 왼쪽 팔걸이: 패드, 패드를 받치는 고리, 휘어 내려오는 지지대, 등받이 쪽 브래킷 */
function LeftArm(): ReactNode {
  return (
    <g>
      <rect x={303} y={400} width={18} height={34} rx={3} fill="#17181b" />
      <rect x={306} y={404} width={4} height={26} fill="#5a5e66" opacity={0.55} />
      <path
        d="M239 360 C 252 366, 258 384, 264 394 C 276 404, 296 406, 318 406"
        stroke={FRAME_DARK}
        strokeWidth={16}
        fill="none"
        strokeLinecap="round"
      />
      <path d="M244 364 C 254 372, 258 386, 266 396 C 278 404, 296 404, 312 404" stroke={FRAME} strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d="M240 368 C 250 372, 254 384, 260 392" stroke={FRAME_LIGHT} strokeWidth={1.6} fill="none" opacity={0.6} strokeLinecap="round" />
      <path d="M210 354 L 258 354 L 262 362 L 216 364 Z" fill="#202226" />
      <path
        d="M168 343 C 172 335, 188 331, 214 331 C 244 331, 276 334, 290 342 C 292 350, 280 356, 262 357 C 232 359, 190 358, 174 354 C 168 351, 167 346, 168 343 Z"
        fill="#17181b"
      />
      <path d="M176 340 C 200 334, 252 333, 284 341" fill="none" stroke="#c6cad2" strokeWidth={2.6} strokeLinecap="round" opacity={0.8} />
      <path d="M176 352 C 200 357, 240 358, 270 355" fill="none" stroke="#000" strokeWidth={2} opacity={0.4} />
    </g>
  );
}

/** 상품 카드용 허먼밀러 뉴 에어론 */
export function hermanMillerAeron(): ReactNode {
  return (
    <g transform="translate(-8 -41) scale(0.31)">
      <Floor />
      <Base />
      <GasLift />
      <Mechanism />
      <Back />
      <ArmColumn />
      <UnderBody />
      <Seat />
      <Link />
      <RightPad />
      <LeftArm />
    </g>
  );
}
