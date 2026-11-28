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
  ["or", "#f58a2a"],
  ["am", "#ffcb6e"],
  ["rd", "#9b2c0e"],
  ["mg", "#b04bb8"],
  ["pu", "#5a34a8"],
  ["tl", "#4cc4d6"],
  ["dk", "#000000"],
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
      <path d="M219 296H281L281.6 312H218.4Z" fill="#000" opacity={0.18} />
      <path d="M216 341H284L285 344H215Z" fill="#1c1f2f" />
    </g>
  );
}

/** 은색 본체: 베젤 단면, 모서리 빛, 아래 턱 */
function Body(): ReactNode {
  const l = LEFT;
  const r = RIGHT;
  const side = (x: number, dx: number, fill: string) => (
    <path
      d={`M${x} ${n(edgeTop(x) - 5)}L${x + dx} ${n(edgeTop(x) - 3.6)}L${x + dx} ${n(edgeBottom(x) + 7)}L${x} ${n(edgeBottom(x) + 8)}Z`}
      fill={fill}
    />
  );
  return (
    <g>
      <path d={shape(LEFT + 5, RIGHT - 5, edgeTop, 1, edgeBottom, 14)} fill={BEZEL_DARK} opacity={0.8} />
      <path d={shape(LEFT, RIGHT, edgeTop, -5, edgeBottom, 8)} fill="url(#g9-chin)" />
      <path d={stripTop(-4, -3, 2)} fill={BEZEL_LIGHT} opacity={0.95} />
      <path d={stripTop(-2.4, -1.6, 3)} fill="#000" opacity={0.35} />
      <path d={stripBottom(6.4, 7.2, 3)} fill="#000" opacity={0.3} />
      <path d={stripBottom(8.4, 9.2, 2)} fill={BEZEL_LIGHT} opacity={0.5} />
      {side(l, 5, "url(#g9-edge-l)")}
      {side(r, -5, "url(#g9-edge-r)")}
      <path d={`M${l} ${n(edgeTop(l) - 5)}V${n(edgeBottom(l) + 8)}`} stroke="#f4f5fa" strokeWidth={1.2} />
      <path d={`M${r} ${n(edgeTop(r) - 5)}V${n(edgeBottom(r) + 8)}`} stroke="#6c7086" strokeWidth={1.2} />
      <ellipse cx={MID} cy={n(edgeBottom(MID) + 4.6)} rx={3.2} ry={1.3} fill="#3a3d4d" />
      <ellipse cx={MID - 0.8} cy={n(edgeBottom(MID) + 4.2)} rx={1.2} ry={0.4} fill="#9a9db0" />
    </g>
  );
}

/** 성운의 부드러운 번짐: [가로, 세로, 가로 반지름, 세로 반지름, 기울기, 그라데이션, 불투명도] */
const GAS: [number, number, number, number, number, string, number][] = [
  [110, 218, 150, 80, -14, "rd", 0.95],
  [100, 212, 112, 56, -14, "or", 0.9],
  [92, 206, 62, 32, -12, "am", 0.9],
  [215, 190, 70, 34, 20, "or", 0.55],
  [240, 262, 70, 24, 0, "mg", 0.6],
  [180, 150, 60, 24, 10, "mg", 0.4],
  [330, 252, 52, 22, -10, "tl", 0.45],
  [300, 280, 48, 14, 0, "pu", 0.6],
  [40, 255, 40, 30, 0, "or", 0.8],
  [150, 248, 40, 16, 20, "dk", 0.6],
  [70, 200, 40, 20, -12, "am", 0.8],
  [190, 176, 30, 14, -20, "dk", 0.6],
  [60, 170, 36, 16, 10, "dk", 0.55],
];

/** 소용돌이를 따라 굽이치는 곡선 띠. 색마다 한 묶음으로 묶어 글자 수를 줄인다. */
const FIBER_COLORS: [string, number, number][] = [
  ["#ffd98a", 0.9, 1.0],
  ["#ff9a3c", 1.1, 1.0],
  ["#d2481a", 1.4, 0.7],
  ["#a55ad0", 0.9, 0.35],
  ["#8fd8e8", 0.8, 0.25],
];

/** 소용돌이를 따라 굽이치는 곡선 띠. 색마다 한 묶음으로 묶어 글자 수를 줄인다. count는 가장 많은 색의 개수 */
function fibers(cx: number, cy: number, count: number, spread: number): ReactNode {
  return FIBER_COLORS.flatMap(([color, w, share], k) =>
    // 굵기·투명도가 다른 두 묶음으로 나눠 띠마다 속성을 반복하지 않는다.
    [0, 1].map((part) => (
      <g
        key={`${color}-${part}`}
        stroke={color}
        strokeWidth={n(w * (part ? 1.3 : 0.6))}
        opacity={part ? 0.9 : 0.55}
        fill="none"
        strokeLinecap="round"
      >
        <path
          d={Array.from({ length: Math.round((count * share) / 2) }, (_, j) => {
            const i = j * 12 + k * 2 + part;
            // 중심과 납작한 정도, 기울기를 조금씩 달리해 동심원이 아니라 흐트러진 소용돌이로 만든다.
            const ox = cx + pick(i, 61, 17) - 30;
            const oy = cy + pick(i, 37, 23) - 18;
            const r = 12 + pick(i, spread, 29);
            const flat = 0.3 + pick(i, 5, 3) / 12;
            const a0 = (pick(i, 360, 67) * Math.PI) / 180;
            const a1 = a0 + ((24 + pick(i, 44, 13)) * Math.PI) / 180;
            const pt = (a: number) => `${Math.round(ox + r * Math.cos(a))} ${Math.round(oy + r * flat * Math.sin(a))}`;
            return `M${pt(a0)}A${Math.round(r)} ${Math.round(r * flat)} ${pick(i, 50, 9) - 25} 0 1 ${pt(a1)}`;
          }).join("")}
        />
      </g>
    )),
  );
}

const PCX = 672;
const PCY = 322;

/** 행성: 어두운 원반, 구름 띠, 아래 따뜻한 빛, 푸른 대기광 테두리 */
function Planet(): ReactNode {
  const bands = [
    [286, "#6fd5e6", 0.22, 5],
    [266, "#c8f4ff", 0.13, 3],
    [248, "#4cc4d6", 0.2, 8],
    [226, "#9fe6ee", 0.12, 4],
    [200, "#4cc4d6", 0.16, 10],
    [170, "#ffb070", 0.1, 6],
  ] as const;
  return (
    <g>
      <circle cx={PCX} cy={PCY} r={300} fill="#031017" />
      <ellipse cx={480} cy={276} rx={56} ry={26} fill="url(#g9-or)" opacity={0.7} />
      <ellipse cx={420} cy={250} rx={34} ry={16} fill="url(#g9-tl)" opacity={0.5} />
      {bands.map(([r, color, o, w]) => (
        <circle
          key={r}
          cx={PCX}
          cy={PCY}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={w}
          opacity={o}
          strokeDasharray={`${r / 2} ${r / 12} ${r / 5} ${r / 20}`}
        />
      ))}
      <circle cx={PCX} cy={PCY} r={290} fill="none" stroke="#2c9ab0" strokeWidth={18} opacity={0.35} />
      <circle cx={PCX} cy={PCY} r={296} fill="none" stroke="#6fd5e6" strokeWidth={7} opacity={0.7} />
      <circle cx={PCX} cy={PCY} r={298.5} fill="none" stroke="#d6fbff" strokeWidth={3.4} />
      <circle cx={PCX} cy={PCY} r={300} fill="none" stroke="#fff" strokeWidth={1.2} />
    </g>
  );
}

/** 우주선: 동체, 주익, 꼬리날개, 패널 선, 조종석, 엔진 불빛 (코가 오른쪽 위) */
function Ship(): ReactNode {
  return (
    <g>
      <ellipse cx={122} cy={256} rx={26} ry={9} fill="url(#g9-tl)" opacity={0.9} />
      {/* 꼬리날개와 위쪽 주익(뒤쪽 면이라 어둡다) */}
      <path d="M150 244L138 218L172 236Z" fill="#6d7284" />
      <path d="M318 206L338 180L290 210Z" fill="#6d7284" />
      <path d="M318 206L338 180L328 204Z" fill="#9aa0b2" />
      {/* 아래쪽 주익 */}
      <path d="M290 218L262 252L222 244L254 228Z" fill="#9aa0b2" />
      <path d="M290 218L262 252L270 250L296 222Z" fill="#555a6c" />
      <path d="M254 228L290 218L236 238Z" fill="#dfe2ea" />
      {/* 동체: 아랫면(그늘), 윗면(빛), 코 */}
      <path d="M112 254L180 236L300 208L410 184L334 216L222 242L124 264Z" fill="#7d8295" />
      <path d="M112 254L180 232L300 204L410 184L320 206L220 226L126 250Z" fill="#e3e6ee" />
      <path d="M180 232L300 204L410 184L330 202L236 220Z" fill="#f6f7fb" opacity={0.85} />
      <path d="M380 190L410 184L384 200Z" fill="#aeb3c3" />
      {/* 조종석 */}
      <path d="M232 226L262 218L270 223L240 231Z" fill="#262a3a" />
      <path d="M236 227L258 221" stroke="#6f86a8" strokeWidth={0.8} />
      {/* 패널 선과 그림자 선 */}
      <path
        d="M140 250L330 208M190 233L194 244M250 219L254 232M300 208L304 220M350 198L352 207M214 238L340 212"
        stroke="#5c6174"
        strokeWidth={0.55}
        opacity={0.85}
      />
      <path d="M120 252L408 185" stroke="#fff" strokeWidth={0.7} opacity={0.85} />
    </g>
  );
}

function Screen(): ReactNode {
  return (
    <g>
      <path d={band(LEFT + 6, RIGHT - 6, 0, 1)} fill="#020306" />
      <g clipPath="url(#g9-glass)">
        {GAS.map(([cx, cy, rx, ry, rot, id, o], i) => (
          <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${rot} ${cx} ${cy})`} fill={`url(#g9-${id})`} opacity={o} />
        ))}
        <g transform="rotate(-12 110 215)">{fibers(110, 215, 46, 170)}</g>
        <g transform="rotate(10 235 195)">{fibers(235, 195, 12, 60)}</g>
        <Planet />
        <path d="M70 288L238 238M150 292L336 226M262 290L404 236M300 168L424 158" stroke="#bff0ff" strokeWidth={0.7} opacity={0.45} />
        <Ship />
        {[
          [214, 168],
          [252, 190],
          [278, 160],
          [318, 172],
          [238, 262],
          [300, 270],
          [352, 244],
          [196, 205],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={0.8} fill="#fff" opacity={0.85} />
        ))}
        <path d={band(0, 500, 0, 1)} fill="url(#g9-shade)" />
        <path d={slant(40, 150, 0, 110)} fill="url(#g9-sheen)" opacity={0.1} />
        <path d={slant(170, 198, 130, 158)} fill="url(#g9-sheen)" opacity={0.09} />
        <path d={slant(320, 360, 290, 330)} fill="url(#g9-sheen)" opacity={0.05} />
        <path d={band(0, 500, 0, 0.3)} fill="url(#g9-fade)" opacity={0.5} />
        <path d={band(0, 500, 0.93, 1)} fill="#ffd9a8" opacity={0.12} />
        <path d={stripTop(0, 1, 6)} fill="#fff" opacity={0.35} />
        {/* 양 끝은 앞으로 굽어 그늘이 지고, 왼쪽 끝은 빛을 받는다 */}
        <rect x={LEFT} y={130} width={26} height={170} fill="url(#g9-edge-l)" opacity={0.3} />
        <rect x={RIGHT - 60} y={130} width={54} height={170} fill="url(#g9-edge-r)" opacity={0.65} />
        <rect x={LEFT + 6} y={130} width={40} height={170} fill="url(#g9-edge-r)" opacity={0.0} />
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
