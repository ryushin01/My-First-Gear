import type { ReactNode } from "react";

/*
 * 삼성 오디세이 OLED G9(49인치 32:9, 1800R)를 정면에서 약간 위에서 본 모습. 좌표는 제품 사진과 같은 500×500이다.
 * 삼성 뉴스룸 보도 사진(책상 위 정면 컷)의 윤곽·비율을 좌표로 옮겼다. 사진에서 화면 너비 : 높이는 약 3.5 : 1이다.
 * - 곡면: 위·아래 가장자리가 가운데에서 처지고 양 끝이 올라간다(위 13, 아래 15만큼). 가장자리는 가로 위치의 2차식이라 곡선(Q) 하나로 정확히 그린다.
 *   양 끝은 어두운 그늘과 단면(밝은 왼쪽, 어두운 오른쪽)으로 앞으로 굽어 보이게 한다.
 * - 본체: 은빛 라벤더색 얇은 테두리(옆·위 5, 아래 턱 약 9)와 그 안쪽의 검은 유리. 아래 턱 가운데에 작은 조작 점이 있다.
 * - 화면: OLED라 바탕이 깊은 검정이다. 왼쪽 소용돌이 성운은 굽이치는 곡선 띠(금빛·주황·붉은색, 어두운 먼지 띠)와 방사형 번짐으로,
 *   오른쪽 행성은 푸른 대기광 테두리와 구름 띠로, 가운데 우주선은 동체·주익·꼬리날개·패널 선으로 그린다(사진의 게임 장면).
 *   장면은 유리 모양으로 잘라(clipPath) 가장자리를 넘지 않게 한다.
 * - 스탠드: 남색에 가까운 어두운 목(왼쪽 면이 밝고 위는 화면 그림자)과 은색 사다리꼴 받침(위에 목의 반사).
 * 뒷면의 흰 판과 Core Sync 원형 조명은 앞에서 보이지 않아 그리지 않았다. 로고와 상표 문양도 그리지 않는다.
 * 그라데이션·clipPath id는 모두 "g9-" 접두사를 쓴다(같은 그림이 여러 번 나와도 정의가 같다). 블러 필터는 쓰지 않는다.
 * 파일이 커지지 않게 곡선·덩어리는 함수로 만들고 좌표는 정수로 반올림한다.
 */

const LEFT = 6;
const RIGHT = 494;
const MID = 250;

const bulge = (x: number) => 1 - ((x - MID) / ((RIGHT - LEFT) / 2)) ** 2;
/** 유리 위·아래 가장자리 y. 가운데가 처진다. */
const edgeTop = (x: number) => 144 + 13 * bulge(x);
const edgeBottom = (x: number) => 272 + 15 * bulge(x);
/** 화면 안 높이 비율 t(위 0 ~ 아래 1)의 선 */
const level = (t: number) => (x: number) => edgeTop(x) + t * (edgeBottom(x) - edgeTop(x));

const n = (v: number) => Math.round(v * 10) / 10;

/** x0~x1 구간에서 위쪽 선(fa+da)과 아래쪽 선(fb+db) 사이 모양. 가장자리가 2차식이라 곡선 하나가 정확하다. */
const shape = (x0: number, x1: number, fa: (x: number) => number, da: number, fb: (x: number) => number, db: number): string => {
  const m = (x0 + x1) / 2;
  const q = (f: (x: number) => number, d: number) => ({ y0: f(x0) + d, y1: f(x1) + d, c: 2 * (f(m) + d) - (f(x0) + f(x1) + 2 * d) / 2 });
  const a = q(fa, da);
  const b = q(fb, db);
  return `M${n(x0)} ${n(a.y0)}Q${n(m)} ${n(a.c)} ${n(x1)} ${n(a.y1)}L${n(x1)} ${n(b.y1)}Q${n(m)} ${n(b.c)} ${n(x0)} ${n(b.y0)}Z`;
};
/** 위 가장자리에서 d0~d1 떨어진 띠 */
const stripTop = (d0: number, d1: number, inset = 4) => shape(LEFT + inset, RIGHT - inset, edgeTop, d0, edgeTop, d1);
/** 아래 가장자리에서 d0~d1 떨어진 띠 */
const stripBottom = (d0: number, d1: number, inset = 4) => shape(LEFT + inset, RIGHT - inset, edgeBottom, d0, edgeBottom, d1);
/** 화면 안 가로 a~b, 높이 비율 t0~t1 띠 */
const band = (a: number, b: number, t0: number, t1: number) => shape(a, b, level(t0), 0, level(t1), 0);
/** 비스듬한 반사 띠: 위 가로 a0~a1, 아래 가로 b0~b1 */
const slant = (a0: number, a1: number, b0: number, b1: number) => {
  const pt = (x: number, t: number) => `${n(x)} ${n(level(t)(x))}`;
  return `M${pt(a0, 0)}L${pt(a1, 0)}L${pt(b1, 1)}L${pt(b0, 1)}Z`;
};

const BEZEL_LIGHT = "#e6e8f0";
const BEZEL_DARK = "#8b8fa3";
const NECK = "#2c3045";

type Stop = [offset: number, color: string, opacity?: number];
const stops = (list: Stop[]): ReactNode => list.map(([o, c, a = 1]) => <stop key={`${o}-${c}`} offset={o} stopColor={c} stopOpacity={a} />);

/** 방사형(가운데 색에서 바깥 투명으로) 그라데이션 id와 색 */
const GLOWS: [string, string][] = [
  ["nv", "#06164a"],
  ["b0", "#0a4cc0"],
  ["b1", "#2394f0"],
  ["b2", "#7cbcf2"],
  ["b3", "#d8e5fb"],
  ["wh", "#ffffff"],
];

/** 곡선 하나를 만들 때 쓰는 단순한 결정적 값(같은 그림이 늘 같게) */
const pick = (i: number, mod: number, mul: number) => (i * mul) % mod;

function Defs(): ReactNode {
  return (
    <defs>
      <clipPath id="g9-glass">
        <path d={band(LEFT + 6, RIGHT - 6, 0, 1)} />
      </clipPath>
      {GLOWS.map(([id, color]) => (
        <radialGradient key={id} id={`g9-${id}`}>
          {stops([
            [0, color, 1],
            [1, color, 0],
          ])}
        </radialGradient>
      ))}
      <radialGradient id="g9-disc">
        {stops([
          [0, "#ffffff"],
          [0.2, "#fff6d8"],
          [0.38, "#ffd070"],
          [0.6, "#f77a24", 0.85],
          [0.84, "#9a3412", 0.45],
          [1, "#4a1408", 0],
        ])}
      </radialGradient>
      <linearGradient id="g9-sheen">
        {stops([
          [0, "#fff", 0],
          [0.5, "#fff", 1],
          [1, "#fff", 0],
        ])}
      </linearGradient>
      <linearGradient id="g9-neck">
        {stops([
          [0, "#4f5578"],
          [0.22, "#363b57"],
          [0.7, "#262a40"],
          [1, "#161828"],
        ])}
      </linearGradient>
      <linearGradient id="g9-edge-l">
        {stops([
          [0, "#fff", 0.7],
          [1, "#fff", 0],
        ])}
      </linearGradient>
      <linearGradient id="g9-edge-r">
        {stops([
          [0, "#000", 0],
          [1, "#000", 0.6],
        ])}
      </linearGradient>
      <linearGradient id="g9-fade" x2="0" y2="1">
        {stops([
          [0, "#fff", 0.22],
          [1, "#fff", 0],
        ])}
      </linearGradient>
      <linearGradient id="g9-shade" x2="0" y2="1">
        {stops([
          [0, "#000", 0.55],
          [0.3, "#000", 0],
          [0.78, "#000", 0],
          [1, "#000", 0.55],
        ])}
      </linearGradient>
      <linearGradient id="g9-chin" x2="0" y2="1">
        {stops([
          [0, "#d9dce8"],
          [0.5, "#b4b8c9"],
          [1, "#8e92a6"],
        ])}
      </linearGradient>
      <linearGradient id="g9-plate" x2="0" y2="1">
        {stops([
          [0, "#e9ebf2"],
          [1, "#a3a6b6"],
        ])}
      </linearGradient>
    </defs>
  );
}

/** 목과 은색 받침, 바닥 그림자 */
function Stand(): ReactNode {
  return (
    <g>
      <ellipse cx={MID} cy={362} rx={168} ry={9} fill="#000" opacity={0.22} />
      <ellipse cx={MID} cy={360} rx={140} ry={6} fill="#000" opacity={0.3} />
      <ellipse cx={MID} cy={358} rx={112} ry={3.6} fill="#000" opacity={0.4} />
      <path d="M184 354H316L315 359H185Z" fill={BEZEL_DARK} />
      <path d="M184 354H316L315 356H185Z" fill="#c8cad6" />
      <path d="M209 339H291L316 354H184Z" fill="url(#g9-plate)" />
      <path d="M209 339H291M209 339L184 354M291 339L316 354" stroke="#fff" strokeWidth={1} opacity={0.6} />
      <path d="M222 340H278L284 352H216Z" fill={NECK} opacity={0.14} />
      <path d="M219 284H281L284 341H216Z" fill="url(#g9-neck)" />
      <path d="M219 284H222L219.5 341H216Z" fill="#7a82ac" opacity={0.55} />
      <path d="M257 284H262L264 341H259Z" fill="#fff" opacity={0.045} />
      <path d="M219 284H281L281.4 300H218.6Z" fill="#000" opacity={0.22} />
      <path d="M216 341H284L285 344H215Z" fill="#1c1f2f" />
      <path d="M209 339H291L316 354H184Z" fill="url(#g9-sheen)" opacity={0.18} />
      <ellipse cx={MID} cy={343} rx={38} ry={2.6} fill="#000" opacity={0.45} />
    </g>
  );
}

/** 은색 본체: 베젤 단면, 모서리 빛, 아래 턱 */
function Body(): ReactNode {
  const l = LEFT;
  const r = RIGHT;
  const side = (x: number, dx: number, fill: string) => (
    <path
      d={`M${x} ${n(edgeTop(x) - 5)}L${x + dx} ${n(edgeTop(x) - 3.6)}L${x + dx} ${n(edgeBottom(x) + 5)}L${x} ${n(edgeBottom(x) + 6)}Z`}
      fill={fill}
    />
  );
  return (
    <g>
      <path d={shape(LEFT + 5, RIGHT - 5, edgeTop, 1, edgeBottom, 11)} fill={BEZEL_DARK} opacity={0.8} />
      <path d={shape(LEFT, RIGHT, edgeTop, -5, edgeBottom, 6)} fill="url(#g9-chin)" />
      <path d={stripTop(-4, -3, 2)} fill={BEZEL_LIGHT} opacity={0.95} />
      <path d={stripTop(-2.4, -1.6, 3)} fill="#000" opacity={0.35} />
      <path d={stripBottom(4.4, 5, 3)} fill="#000" opacity={0.3} />
      <path d={stripBottom(6.2, 6.8, 2)} fill={BEZEL_LIGHT} opacity={0.5} />
      {side(l, 3, "url(#g9-edge-l)")}
      {side(r, -3, "url(#g9-edge-r)")}
      {/* 양 끝에서 베젤이 안쪽으로 휘어 멀어지며 어두워진다 */}
      <path d={shape(RIGHT - 70, RIGHT, edgeTop, -5, edgeBottom, 6)} fill="url(#g9-edge-r)" opacity={0.45} />
      <path d={shape(LEFT, LEFT + 40, edgeTop, -5, edgeBottom, 6)} fill="url(#g9-edge-l)" opacity={0.3} />
      <path d={stripTop(-4.9, -4.3, 12)} fill="#fff" opacity={0.7} />
      <path d={`M${l} ${n(edgeTop(l) - 5)}V${n(edgeBottom(l) + 6)}`} stroke="#f4f5fa" strokeWidth={1.2} />
      <path d={`M${r} ${n(edgeTop(r) - 5)}V${n(edgeBottom(r) + 6)}`} stroke="#6c7086" strokeWidth={1.2} />
      <ellipse cx={MID} cy={n(edgeBottom(MID) + 3.6)} rx={3.2} ry={1.3} fill="#3a3d4d" />
      <ellipse cx={MID - 0.8} cy={n(edgeBottom(MID) + 3.2)} rx={1.2} ry={0.4} fill="#9a9db0" />
    </g>
  );
}

/*
 * 바탕화면: 푸른 나선 은하. 좌표는 참고 사진 화면 부분을 가로 1800, 세로 460으로 편 값(px)이고,
 * P()가 유리 곡면의 그림 좌표로 바꾼다. 핵은 가로 44%·세로 76%, 소용돌이의 눈은 (780, 262)다.
 */
const SX = 0.2644;
const GX = (px: number) => LEFT + 6 + px * SX;
const GY = (px: number, py: number) => level(py / 460)(GX(px));
const P = (px: number, py: number): [number, number] => [Math.round(GX(px)), Math.round(GY(px, py))];

/** 같은 그림이 늘 같게 나오는 난수 */
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 타원 번짐(px 좌표) */
const glow = (px: number, py: number, rx: number, ry: number, id: string, o: number, key: string) => (
  <ellipse key={key} cx={n(GX(px))} cy={n(GY(px, py))} rx={n(rx * SX)} ry={n(ry * 0.278)} fill={`url(#g9-${id})`} opacity={o} />
);

const EYE_X = 780;
const EYE_Y = 262;

/** 팔 세 개의 중심선(굵은 붓으로 넓은 빛 띠를 낼 때 쓴다). 반지름 88에서 시작해 점 jmax개까지 */
const armSpirals = (jmax: number) =>
  [0, 1, 2]
    .map((arm) => {
      const pts = Array.from({ length: jmax + 1 }, (_, j) => {
        const r = 88 * 1.13 ** j;
        const phi = (arm * Math.PI * 2) / 3 + Math.log(r / 100) / 0.22 + 0.4;
        return P(EYE_X + r * 2.3 * Math.cos(phi), EYE_Y + r * 0.95 * Math.sin(phi)).join(" ");
      });
      return `M${pts[0]}Q${pts[1]} ${pts[2]}${pts
        .slice(3)
        .map((q) => `T${q}`)
        .join("")}`;
    })
    .join("");

/** 나선 팔의 섬유: 눈 둘레에서 바깥으로 감기는 납작한 로그 나선(팔 세 개)을 따라 흐르는 짧은 가닥들. 반지름이 클수록 어둡고 푸르다. */
function strands(count: number, rMin: number, rMax: number, seed: number, shift = 0, spreadPhi = 0.5): { r: number; d: string }[] {
  const rand = rng(seed);
  return Array.from({ length: count }, () => {
    const arm = Math.floor(rand() * 3);
    const lateral = (rand() - 0.5) * spreadPhi;
    const r0 = rMin + rand() ** 1.3 * (rMax - rMin);
    const grow = 1.1 + rand() * 0.2;
    const pts = Array.from({ length: 4 }, (_, j) => {
      const r = r0 * grow ** (j / 3) * (1 + (rand() - 0.5) * 0.035);
      const phi = (arm * Math.PI * 2) / 3 + Math.log(r / 100) / 0.22 + lateral + (rand() - 0.5) * 0.04 + 0.4 + shift;
      return P(EYE_X + r * 2.3 * Math.cos(phi), EYE_Y + r * 0.95 * Math.sin(phi)).join(" ");
    });
    return { r: r0, d: `M${pts[0]}Q${pts[1]} ${pts[2]}T${pts[3]}` };
  });
}

/** 섬유 묶음: [반지름 상한, 색] */
const ARM_COLORS: [number, string][] = [
  [100, "#e4f0ff"],
  [140, "#a5d2f8"],
  [185, "#5fb0f2"],
  [240, "#2a8cec"],
  [400, "#0f5cc4"],
];

/** 별 한 종류를 길이 0 선(둥근 끝)으로 한 경로에 모아 찍는다. */
function Stars(): ReactNode {
  const rand = rng(7);
  const classes: { r: number; o: number; d: string }[] = [
    { r: 0.38, o: 0.55, d: "" },
    { r: 0.6, o: 0.8, d: "" },
    { r: 0.95, o: 0.95, d: "" },
  ];
  const halos: [number, number, number][] = [];
  for (let i = 0; i < 1500; i++) {
    const px = rand() * 1780 + 10;
    const py = rand() * 450 + 5;
    const dx = (px - 800) / 760;
    const dy = (py - 270) / 250;
    // 은하 쪽은 촘촘하고 바깥은 듬성듬성
    const dens = 0.32 + 0.68 * Math.exp(-(dx * dx + dy * dy) * 0.9);
    if (rand() > dens) continue;
    const k = rand();
    const cls = k < 0.62 ? classes[0] : k < 0.92 ? classes[1] : classes[2];
    if (cls) {
      const [x, y] = [GX(px), GY(px, py)];
      cls.d += cls === classes[2] ? `M${n(x)} ${n(y)}h0` : `M${Math.round(x)} ${Math.round(y)}h0`;
      if (cls === classes[2] && rand() < 0.2 && halos.length < 12) halos.push([n(x), n(y), 3 + rand() * 3]);
    }
  }
  return (
    <g strokeLinecap="round" stroke="#fff">
      {classes.map((c) => (
        <path key={c.r} d={c.d} strokeWidth={c.r * 2} opacity={c.o} />
      ))}
      {halos.map(([x, y, r]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={r} ry={r} fill="url(#g9-b2)" stroke="none" opacity={0.8} />
      ))}
    </g>
  );
}

function Galaxy(): ReactNode {
  const arms = strands(260, 70, 250, 3);
  const dust = strands(46, 80, 250, 11, 1.05, 0.3);
  return (
    <g>
      {glow(900, 240, 950, 330, "nv", 0.9, "a")}
      {glow(770, 250, 700, 340, "b0", 0.95, "b")}
      {glow(800, 230, 760, 270, "b1", 0.75, "b2")}
      {glow(1250, 230, 440, 260, "b0", 0.7, "c")}
      {glow(1010, 70, 520, 100, "b1", 0.5, "d")}
      {glow(470, 240, 220, 270, "b1", 0.45, "e")}
      {glow(780, 250, 470, 250, "b1", 0.95, "f")}
      {glow(1230, 200, 380, 200, "b1", 0.85, "g")}
      {glow(1150, 150, 320, 90, "b1", 0.7, "g4")}
      {glow(1350, 260, 280, 130, "b0", 0.9, "g5")}
      {glow(1480, 300, 280, 200, "b0", 0.7, "g2")}
      {glow(360, 240, 260, 250, "b1", 0.55, "g3")}
      {glow(760, 235, 300, 185, "b2", 0.8, "h")}
      {glow(770, 240, 210, 130, "b2", 0.75, "i")}
      {glow(780, 268, 120, 82, "b2", 0.55, "j")}
      {glow(950, 405, 190, 70, "b1", 0.6, "k")}
      {glow(800, 355, 130, 85, "b2", 0.9, "l")}
      {/* 팔을 따라 넓고 부드러운 빛 띠: 굵기를 조금씩 줄이며 같은 선을 겹쳐 가장자리를 번지게 한다 */}
      {/* 굵은 층은 짧게, 얇은 층은 길게 그려 팔 끝이 서서히 가늘어지게 한다 */}
      <path id="g9-arms-a" d={armSpirals(6)} fill="none" />
      <path id="g9-arms-b" d={armSpirals(8)} fill="none" />
      <path id="g9-arms-c" d={armSpirals(9)} fill="none" />
      {[
        ["#1a87eb", 64, 0.11, "a"],
        ["#1a87eb", 54, 0.11, "a"],
        ["#2a8cec", 45, 0.11, "a"],
        ["#2a8cec", 37, 0.11, "b"],
        ["#4a9ef0", 30, 0.11, "b"],
        ["#5fb0f2", 24, 0.11, "b"],
        ["#7cbcf2", 18, 0.12, "b"],
        ["#a5d2f8", 13, 0.09, "c"],
        ["#bcdcfa", 9, 0.1, "c"],
        ["#d4e8ff", 5.5, 0.12, "c"],
        ["#eef6ff", 2.4, 0.18, "c"],
      ].map(([color, w, o, id]) => (
        <use key={Number(w)} href={`#g9-arms-${id}`} stroke={String(color)} strokeWidth={Number(w)} opacity={Number(o)} strokeLinecap="round" />
      ))}
      {ARM_COLORS.map(([max, color], k) => {
        const lo = k ? (ARM_COLORS[k - 1]?.[0] ?? 0) : 0;
        const mine = arms.filter((a) => a.r >= lo && a.r < max);
        return [0, 1].map((part) => (
          <path
            key={`${color}-${part}`}
            d={mine
              .filter((_, i) => i % 2 === part)
              .map((a) => a.d)
              .join("")}
            fill="none"
            stroke={color}
            strokeWidth={part ? 0.8 : 0.4}
            opacity={part ? 0.7 : 0.5}
            strokeLinecap="round"
          />
        ));
      })}
      <path id="g9-dust" d={dust.map((a) => a.d).join("")} fill="none" />
      {[10, 6, 3].map((w) => (
        <use key={w} href="#g9-dust" stroke="#020a34" strokeWidth={w} opacity={0.09} strokeLinecap="round" />
      ))}
      {glow(780, 365, 190, 80, "b2", 0.8, "m1")}
      {glow(810, 365, 150, 62, "b3", 0.85, "m0")}
      {glow(805, 358, 62, 36, "b3", 0.9, "m")}
      {glow(808, 362, 26, 16, "wh", 0.95, "n")}
      <Stars />
      {/* 오른쪽 아래의 렌즈 플레어가 있는 밝은 별 */}
      {glow(1035, 392, 70, 70, "b2", 0.5, "s1")}
      {glow(1035, 392, 34, 34, "wh", 1, "s2")}
      <circle cx={n(GX(1035))} cy={n(GY(1035, 392))} r={1.5} fill="#fff" />
      <path
        d={`M${n(GX(1035) - 9)} ${n(GY(1035, 392))}h18M${n(GX(1035))} ${n(GY(1035, 392) - 6)}v12`}
        stroke="#fff"
        strokeWidth={0.5}
        opacity={0.6}
      />
    </g>
  );
}

function Screen(): ReactNode {
  return (
    <g>
      <path d={band(LEFT + 6, RIGHT - 6, 0, 1)} fill="#030917" />
      <g clipPath="url(#g9-glass)">
        <Galaxy />
        <path d={band(0, 500, 0, 1)} fill="url(#g9-shade)" />
        <path d={slant(30, 130, 0, 90)} fill="url(#g9-sheen)" opacity={0.07} />
        <path d={slant(150, 176, 100, 130)} fill="url(#g9-sheen)" opacity={0.08} />
        <path d={slant(330, 372, 300, 344)} fill="url(#g9-sheen)" opacity={0.05} />
        <path d={band(0, 500, 0, 0.3)} fill="url(#g9-fade)" opacity={0.35} />
        <path d={band(0, 500, 0.93, 1)} fill="#ffd9a8" opacity={0.05} />
        <path d={stripTop(0, 1, 6)} fill="#fff" opacity={0.35} />
        {/* 양 끝은 안쪽으로 휘어 앞으로 다가오므로 그늘이 지고, 왼쪽 끝은 빛을 받는다 */}
        <rect x={LEFT} y={130} width={26} height={170} fill="url(#g9-edge-l)" opacity={0.14} />
        <rect x={RIGHT - 60} y={130} width={54} height={170} fill="url(#g9-edge-r)" opacity={0.65} />
      </g>
    </g>
  );
}

/** 상품 카드용 삼성 오디세이 OLED G9 */
export function samsungOdysseyOledG9(): ReactNode {
  return (
    <g transform="translate(2.5 3) scale(0.39)">
      <Defs />
      <Stand />
      <Body />
      <Screen />
    </g>
  );
}
