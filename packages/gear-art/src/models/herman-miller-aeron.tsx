import type { ReactNode } from "react";
import { range } from "./parts";

/*
 * 허먼밀러 뉴 에어론(사이즈 B, 그래파이트)을 앞 왼쪽 3/4 위에서 본 모습. 앞(좌판 앞단)이 왼쪽 아래를 향한다.
 * 윤곽은 제품 사진을 좌표 그대로 옮겼다. 사진은 960×1280 픽셀이라 아래 좌표도 그 픽셀이고,
 * 맨 아래 그룹의 변환이 500×500 판(쿠거 CONQUER와 같은 틀)으로 줄여 가운데에 놓는다.
 * - 등받이: 위가 넓고 허리가 잘록한 종 모양. 얇은 알루미늄 틀 안에 펠리클 메시를 세로 올로 짜고,
 *   빛이 비치는 쪽은 올 사이가 밝게 보인다. 가운데 아래에는 더 짙고 촘촘한 PostureFit SL 요추 패드가 가로로 놓인다.
 * - 좌판: 앞단이 아래로 휘는(폭포 모양) 메시 좌판. 같은 메시 올이 앞뒤로 달린다.
 * - 팔걸이: 가죽 느낌의 길쭉한 패드가 알루미늄 기둥 위에 얹히고, 등받이 옆 틸트 링크에 걸린다.
 * - 아래: 틸트 메커니즘 덩어리와 앞으로 튀어나온 장력 손잡이, 광택 가스 리프트, 5발 베이스와 이중 캐스터.
 * 메시는 그라데이션·clipPath id를 쓰지 않고 올을 하나씩 선으로 그린다(같은 그림이 한 화면에 여러 번 나와도 id가 겹치지 않게).
 * 로고와 상표 문양은 그리지 않는다.
 */

const FRAME = "#383a3f";
const FRAME_LIGHT = "#555961";
const FRAME_EDGE = "#6b7078";
const FRAME_DARK = "#17181b";
const MESH = "#1b1d21";
const MESH_THREAD = "#7c828c";
const PAD = "#101113";
const CHROME = "#b9bec6";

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
  const lines = range(count).map((i) => {
    const u = (i + 0.5) / count;
    const a = at(u, v0);
    const b = at(u, v1);
    return { i, d: `M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}`, lit: (i * 3) % litEvery === 0 };
  });
  return (
    <g fill="none" strokeLinecap="butt">
      {lines.map(({ i, d }) => (
        <path key={`b${i}`} d={d} stroke={base} strokeWidth={baseWidth} />
      ))}
      {lines
        .filter(({ lit }) => lit)
        .map(({ i, d }) => (
          <path key={`t${i}`} d={d} stroke={thread} strokeWidth={threadWidth} opacity={threadOpacity} />
        ))}
    </g>
  );
}

/** 바닥 그림자 */
function Floor(): ReactNode {
  return (
    <g>
      <ellipse cx={480} cy={1130} rx={360} ry={58} fill="#000" opacity={0.12} />
      <ellipse cx={470} cy={1110} rx={250} ry={34} fill="#000" opacity={0.14} />
    </g>
  );
}

/** 캐스터: 검은 이중 바퀴 */
function Caster({ x, y }: { x: number; y: number }): ReactNode {
  return (
    <g>
      <rect x={x - 20} y={y - 44} width={40} height={34} rx={10} fill={FRAME_DARK} />
      <ellipse cx={x - 12} cy={y} rx={17} ry={28} fill="#0b0c0e" />
      <ellipse cx={x + 14} cy={y + 2} rx={17} ry={28} fill="#17181b" />
      <ellipse cx={x + 10} cy={y - 6} rx={6} ry={12} fill="#44474e" opacity={0.6} />
    </g>
  );
}

const HUB: Pt = [468, 940];

/** 허브에서 끝으로 가며 가늘어지는 다리(위 가장자리에 빛) */
function Leg({ end, w0 = 74, w1 = 38 }: { end: Pt; w0?: number; w1?: number }): ReactNode {
  const dx = end[0] - HUB[0];
  const dy = end[1] - HUB[1];
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const p = (c: Pt, w: number, s: number) => `${f1(c[0] + (nx * w * s) / 2)} ${f1(c[1] + (ny * w * s) / 2)}`;
  return (
    <g>
      <path
        d={`M${p(HUB, w0, 1)} L${p(end, w1, 1)} L${p(end, w1, -1)} L${p(HUB, w0, -1)} Z`}
        fill={FRAME}
        stroke={FRAME}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path d={`M${p(HUB, w0, -0.55)} L${p(end, w1, -0.7)}`} stroke={FRAME_LIGHT} strokeWidth={5} opacity={0.6} strokeLinecap="round" />
      <path d={`M${p(HUB, w0, 0.7)} L${p(end, w1, 0.8)}`} stroke={FRAME_DARK} strokeWidth={8} opacity={0.5} strokeLinecap="round" />
    </g>
  );
}

/** 5발 베이스: 뒤쪽 다리와 캐스터를 먼저, 앞쪽을 나중에 그린다. */
function Base(): ReactNode {
  return (
    <g>
      <Caster x={225} y={1012} />
      <Caster x={758} y={1010} />
      <Leg end={[205, 968]} />
      <Leg end={[752, 972]} />
      <path d="M404 936 C 430 900, 506 900, 534 936 L 526 972 L 412 972 Z" fill={FRAME} />
      <Caster x={272} y={1140} />
      <Caster x={648} y={1146} />
      <Leg end={[252, 1100]} />
      <Leg end={[648, 1108]} />
      <Leg end={[462, 1046]} w0={64} w1={46} />
      <rect x={438} y={1020} width={50} height={52} rx={8} fill={FRAME_DARK} />
      <rect x={444} y={1022} width={7} height={46} fill="#5a5e66" opacity={0.6} />
      <ellipse cx={HUB[0]} cy={HUB[1] - 14} rx={42} ry={22} fill="#3a3d42" />
      <ellipse cx={HUB[0]} cy={HUB[1] - 18} rx={30} ry={13} fill={FRAME_LIGHT} opacity={0.7} />
    </g>
  );
}

/** 가스 리프트: 광택 기둥 */
function GasLift(): ReactNode {
  return (
    <g>
      <rect x={452} y={846} width={26} height={72} fill={CHROME} />
      <rect x={455} y={846} width={7} height={72} fill="#f1f3f6" opacity={0.85} />
      <rect x={470} y={846} width={8} height={72} fill="#737880" opacity={0.7} />
      <ellipse cx={465} cy={920} rx={32} ry={9} fill="#2a2c30" />
    </g>
  );
}

/** 좌판 아래 틸트 메커니즘 덩어리, 받침 팔, 장력 손잡이 */
function Mechanism(): ReactNode {
  return (
    <g transform="translate(0 -14)">
      {/* 큰 덩어리 */}
      <path
        d="M238 772 C 238 758, 270 758, 300 764 L 440 776 L 500 800 L 496 846 C 480 866, 440 862, 400 858 C 340 852, 300 842, 262 804 C 248 792, 238 782, 238 772 Z"
        fill={FRAME}
      />
      <path d="M246 770 C 270 762, 300 764, 340 770" fill="none" stroke={FRAME_LIGHT} strokeWidth={4} opacity={0.5} />
      <path d="M262 806 C 310 840, 380 858, 470 856" fill="none" stroke={FRAME_DARK} strokeWidth={10} opacity={0.55} />
      {/* 피벗 */}
      <circle cx={474} cy={826} r={30} fill="#26282c" />
      <circle cx={474} cy={826} r={16} fill={FRAME} stroke={FRAME_LIGHT} strokeWidth={2} opacity={0.9} />
      {/* 장력 손잡이와 막대 */}
      <path d="M512 796 L 580 806" stroke={FRAME_DARK} strokeWidth={12} strokeLinecap="round" />
      <rect x={572} y={790} width={62} height={36} rx={16} transform="rotate(12 603 808)" fill="#0f1012" />
      <path d="M582 798 L 626 808" stroke="#5a5e66" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
      {/* 좌판 뒤에서 내려오는 휜 받침 팔 */}
      <path
        d="M698 690 C 690 724, 640 742, 590 752 C 548 762, 520 780, 500 806"
        fill="none"
        stroke={FRAME_DARK}
        strokeWidth={38}
        strokeLinecap="round"
      />
      <path d="M696 684 C 688 716, 640 734, 592 744 C 552 754, 526 770, 506 794" fill="none" stroke={FRAME} strokeWidth={28} strokeLinecap="round" />
      <path d="M690 692 C 676 716, 640 728, 594 738" fill="none" stroke={FRAME_LIGHT} strokeWidth={4} opacity={0.65} strokeLinecap="round" />
      <circle cx={686} cy={652} r={26} fill="#222428" />
      <circle cx={686} cy={652} r={12} fill={FRAME_LIGHT} opacity={0.8} />
      {/* 요추 조절 레버 */}
      <path d="M660 728 L 676 754" stroke={FRAME_DARK} strokeWidth={9} strokeLinecap="round" />
    </g>
  );
}

const SEAT_OUT =
  "M114 654 C 116 622, 160 598, 230 576 C 284 560, 342 562, 396 586 L 556 640 C 620 650, 690 640, 724 650 L 726 698 C 690 708, 640 704, 562 722 C 520 730, 490 742, 440 752 C 380 764, 320 764, 262 752 C 200 740, 146 700, 114 654 Z";
const SEAT_TOP: readonly Pt[] = [
  [150, 650],
  [200, 614],
  [260, 598],
  [330, 598],
  [400, 622],
  [540, 664],
  [700, 668],
];
const SEAT_BOTTOM: readonly Pt[] = [
  [150, 664],
  [190, 702],
  [250, 728],
  [320, 738],
  [400, 733],
  [480, 714],
  [560, 700],
  [700, 684],
];

/** 좌판: 알루미늄 테두리와 메시 */
function Seat(): ReactNode {
  return (
    <g>
      {/* 아래로 휜 앞단의 두께 */}
      <path
        d="M114 654 C 146 706, 200 744, 262 758 C 320 770, 380 770, 440 758 C 490 748, 520 738, 562 728 C 640 710, 690 714, 726 704 L 726 698 C 690 708, 640 704, 562 722 C 520 730, 490 742, 440 752 C 380 764, 320 764, 262 752 C 200 740, 146 700, 114 654 Z"
        fill={FRAME_DARK}
      />
      <path d={SEAT_OUT} fill={FRAME} />
      <path d="M118 650 C 130 616, 180 590, 240 574 C 290 562, 340 566, 392 590" fill="none" stroke={FRAME_EDGE} strokeWidth={4} opacity={0.6} />
      <path d="M130 676 C 160 712, 210 738, 262 744" fill="none" stroke={FRAME_LIGHT} strokeWidth={3} opacity={0.4} />
      {/* 메시 면 */}
      <path
        d="M146 652 C 152 630, 196 608, 250 596 C 300 590, 350 600, 400 620 L 540 662 C 600 672, 660 668, 702 666 L 702 684 C 640 696, 570 704, 500 714 C 440 728, 380 740, 320 741 C 250 738, 196 712, 160 684 Z"
        fill={MESH}
      />
      <Threads
        at={(u, v) => {
          const x = lerp(152, 700, u);
          return [x + v * 16, lerp(poly(SEAT_TOP, x), poly(SEAT_BOTTOM, x), v)];
        }}
        count={100}
        base="#1c1e21"
        thread={MESH_THREAD}
        baseWidth={3.4}
        threadWidth={1}
        threadOpacity={0.3}
        litEvery={3}
      />
    </g>
  );
}

/** 등받이 바깥 틀 */
const BACK_OUT =
  "M392 300 C 390 240, 395 200, 420 172 C 450 146, 520 128, 600 122 C 680 118, 740 122, 775 135 C 808 150, 820 185, 812 215 C 800 270, 770 340, 745 395 C 735 420, 728 450, 726 500 L 722 650 L 402 640 C 398 540, 394 400, 392 300 Z";

/** 등받이: 메시와 PostureFit SL 요추 패드 */
function Back(): ReactNode {
  const leftEdge = [
    [424, 215],
    [420, 400],
    [428, 610],
  ] as const;
  const rightEdge = [
    [782, 192],
    [722, 410],
    [696, 610],
  ] as const;
  const at = (u: number, v: number): Pt => {
    const l = quad(leftEdge[0], leftEdge[1], leftEdge[2], v);
    const r = quad(rightEdge[0], rightEdge[1], rightEdge[2], v);
    return [lerp(l[0], r[0], u), lerp(l[1], r[1], u) - 44 * 4 * u * (1 - u) * (1 - v) ** 1.5];
  };
  return (
    <g>
      <path d={BACK_OUT} fill={FRAME} />
      <path
        d="M394 300 C 392 240, 398 204, 424 176 C 454 150, 524 132, 602 126 C 680 122, 738 126, 772 138"
        fill="none"
        stroke={FRAME_EDGE}
        strokeWidth={4}
        opacity={0.6}
      />
      {/* 안쪽 메시 면 */}
      <path
        d="M418 236 C 418 192, 450 158, 520 148 C 600 140, 700 140, 760 152 C 792 166, 790 202, 780 232 C 766 292, 738 362, 720 432 L 692 620 L 424 620 Z"
        fill={MESH}
      />
      <Threads at={at} count={110} base="#212328" thread={MESH_THREAD} baseWidth={3.6} threadWidth={1.3} threadOpacity={0.55} litEvery={2} />
      {/* 허리 아래 쪽은 빛이 더 비쳐 올 사이가 밝다 */}
      <Threads at={at} count={110} v0={0.45} base="transparent" thread="#c9ced6" baseWidth={0} threadWidth={1.5} threadOpacity={0.22} litEvery={2} />
      <Threads at={at} count={110} v0={0.64} base="transparent" thread="#d6dae0" baseWidth={0} threadWidth={1.6} threadOpacity={0.3} litEvery={2} />
      <Threads at={at} count={110} v0={0.8} base="transparent" thread="#e2e5ea" baseWidth={0} threadWidth={1.7} threadOpacity={0.3} litEvery={2} />
      {/* 위 왼쪽의 어두운 V자 그늘 */}
      <path d="M430 250 C 470 300, 520 360, 560 420 C 500 400, 450 380, 428 330 Z" fill="#000" opacity={0.16} />
      {/* PostureFit SL 요추 패드: 가로로 긴 짙은 덩어리 */}
      <path
        d="M452 474 C 466 440, 530 420, 592 418 C 652 418, 700 432, 724 458 L 724 500 C 700 520, 640 516, 580 522 C 520 528, 468 512, 452 480 Z"
        fill={PAD}
      />
      <path d="M460 462 C 490 436, 550 424, 600 424" fill="none" stroke={FRAME_LIGHT} strokeWidth={2} opacity={0.45} />
      {range(26).map((i) => {
        const x = 466 + i * 9.6;
        const top = 436 + Math.abs(i - 12) * 1.4;
        return <path key={`p${i}`} d={`M${f1(x)} ${f1(top + 6)} L${f1(x + 2)} ${f1(510)}`} stroke="#4a4e56" strokeWidth={1} opacity={0.5} />;
      })}
    </g>
  );
}

/** 팔걸이: 알루미늄 기둥과 길쭉한 패드 */
function Arm({ side }: { side: "left" | "right" }): ReactNode {
  if (side === "left") {
    return (
      <g>
        <path d="M318 506 C 330 540, 350 566, 396 580" stroke={FRAME_DARK} strokeWidth={34} fill="none" strokeLinecap="round" />
        <path d="M316 508 C 328 538, 346 560, 388 574" stroke={FRAME} strokeWidth={24} fill="none" strokeLinecap="round" />
        <rect x={380} y={548} width={30} height={48} rx={6} fill="#26282c" />
        <path
          d="M143 480 C 146 464, 190 454, 240 456 C 300 458, 346 468, 354 488 C 352 500, 320 504, 280 502 C 230 502, 160 506, 146 494 Z"
          fill={PAD}
        />
        <path d="M156 474 C 190 462, 260 460, 336 474" fill="none" stroke="#7a8089" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      </g>
    );
  }
  return (
    <g>
      <path d="M706 514 L 718 600" stroke={FRAME_DARK} strokeWidth={40} fill="none" strokeLinecap="round" />
      <path d="M714 520 L 770 530 L 768 610 L 740 606 Z" fill="#26282c" />
      <path d="M730 540 L 760 548" stroke={FRAME_LIGHT} strokeWidth={4} opacity={0.6} />
      <path
        d="M582 486 C 590 470, 640 462, 700 462 C 750 462, 776 466, 778 486 C 776 504, 740 510, 690 512 C 640 514, 596 506, 582 486 Z"
        fill={PAD}
      />
      <path d="M600 478 C 640 468, 720 466, 764 474" fill="none" stroke="#7a8089" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    </g>
  );
}

/** 상품 카드용 허먼밀러 뉴 에어론 */
export function hermanMillerAeron(): ReactNode {
  return (
    <g transform="translate(21 -11) scale(0.17)">
      <Floor />
      <Base />
      <GasLift />
      <Mechanism />
      <Back />
      <Arm side="right" />
      <Seat />
      <Arm side="left" />
    </g>
  );
}
