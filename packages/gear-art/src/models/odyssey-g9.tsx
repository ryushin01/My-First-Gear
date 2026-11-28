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
      {side(l, 3, "url(#g9-edge-l)")}
      {side(r, -3, "url(#g9-edge-r)")}
      {/* 양 끝에서 베젤이 안쪽으로 휘어 멀어지며 어두워진다 */}
      <path d={shape(RIGHT - 70, RIGHT, edgeTop, -5, edgeBottom, 8)} fill="url(#g9-edge-r)" opacity={0.45} />
      <path d={shape(LEFT, LEFT + 40, edgeTop, -5, edgeBottom, 8)} fill="url(#g9-edge-l)" opacity={0.3} />
      <path d={stripTop(-4.9, -4.3, 12)} fill="#fff" opacity={0.7} />
      <path d={`M${l} ${n(edgeTop(l) - 5)}V${n(edgeBottom(l) + 8)}`} stroke="#f4f5fa" strokeWidth={1.2} />
      <path d={`M${r} ${n(edgeTop(r) - 5)}V${n(edgeBottom(r) + 8)}`} stroke="#6c7086" strokeWidth={1.2} />
      <ellipse cx={MID} cy={n(edgeBottom(MID) + 4.6)} rx={3.2} ry={1.3} fill="#3a3d4d" />
      <ellipse cx={MID - 0.8} cy={n(edgeBottom(MID) + 4.2)} rx={1.2} ry={0.4} fill="#9a9db0" />
    </g>
  );
}

/** 블랙홀 중심(화면 중앙에서 황금비만큼 오른쪽)과 사건의 지평선 반지름 */
const HX = 292;
const HY = 222;
const HR = 36;

/** 부호 있는 호: 중심 기준 가로 폭 w, 세로 h의 반원 호(위쪽이면 up) */
const arch = (w: number, h: number, up: boolean, dy = 0) => `M${HX - w} ${HY + dy}A${w} ${h} 0 0 ${up ? 1 : 0} ${HX + w} ${HY + dy}`;

/** 별: 가로·세로·반지름·밝기. 블랙홀 가까이에는 두지 않는다. */
const STARS: [number, number, number, number][] = Array.from({ length: 34 }, (_, i): [number, number, number, number] => [
  16 + pick(i, 468, 131),
  152 + pick(i, 130, 47),
  0.45 + pick(i, 6, 5) / 10,
  0.3 + pick(i, 7, 3) / 10,
]).filter(([x, y]) => Math.hypot((x - HX) / 3, y - HY) > 52);

/** 화면 전체를 채우는 블랙홀 하나: 후광, 기울어진 강착원반, 중력 렌즈 호, 광자 고리, 지평선 */
function BlackHole(): ReactNode {
  return (
    <g>
      {STARS.map(([x, y, r, o]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" opacity={o} />
      ))}
      {/* 렌즈 효과로 늘어난 별빛 호 */}
      <path
        d={`${arch(86, 70, true, -4)}M${HX - 120} ${HY + 8}A130 92 0 0 0 ${HX - 60} ${HY + 58}M${HX + 96} ${HY - 60}A100 90 0 0 1 ${HX + 128} ${HY - 18}`}
        fill="none"
        stroke="#fff"
        strokeWidth={0.6}
        opacity={0.35}
      />
      <g transform={`rotate(-9 ${HX} ${HY})`}>
        {/* 주황 후광 */}
        <ellipse cx={HX} cy={HY} rx={250} ry={96} fill="url(#g9-or)" opacity={0.38} />
        <ellipse cx={HX} cy={HY} rx={170} ry={56} fill="url(#g9-or)" opacity={0.55} />
        {/* 강착원반: 안쪽은 황백색, 바깥으로 주황·붉은 갈색, 가장자리는 투명. 왼쪽이 더 밝다(도플러). */}
        <ellipse cx={HX} cy={HY} rx={176} ry={19} fill="url(#g9-disc)" />
        <ellipse cx={HX} cy={HY} rx={96} ry={11} fill="url(#g9-disc)" />
        <ellipse cx={HX} cy={HY} rx={64} ry={7} fill="url(#g9-disc)" />
        <ellipse cx={HX - 78} cy={HY} rx={96} ry={12} fill="url(#g9-am)" opacity={0.5} />
        <ellipse cx={HX + 100} cy={HY} rx={76} ry={14} fill="url(#g9-dk)" opacity={0.55} />
        {/* 원반의 가는 동심 줄무늬: 같은 중심의 납작한 호 */}
        <g fill="none" stroke="#ffe2b0" strokeWidth={0.5} opacity={0.4}>
          <ellipse cx={HX} cy={HY} rx={70} ry={7.6} strokeDasharray="60 8 30" />
          <ellipse cx={HX} cy={HY} rx={96} ry={10} strokeDasharray="90 12 40" />
          <ellipse cx={HX} cy={HY} rx={124} ry={13} strokeDasharray="120 16 50" />
          <ellipse cx={HX} cy={HY} rx={150} ry={16} strokeDasharray="70 20" />
        </g>
        {/* 지평선 둘레의 어두운 비네팅 */}
        <ellipse cx={HX} cy={HY} rx={80} ry={60} fill="url(#g9-dk)" opacity={0.35} />
        {/* 중력 렌즈: 원반 뒷면이 그림자 위로 휘어 오른 호와, 아래 얇은 호 */}
        <path d={arch(52, 50, true, 3)} fill="none" stroke="#ff9a3a" strokeWidth={7} opacity={0.22} />
        <path d={arch(52, 50, true, 3)} fill="none" stroke="#ffd48a" strokeWidth={3} opacity={0.6} />
        <path d={arch(52, 50, true, 3)} fill="none" stroke="#fff4d8" strokeWidth={1} opacity={0.9} />
        <path d={arch(48, 38, false, 2)} fill="none" stroke="#ffb860" strokeWidth={2.2} opacity={0.4} />
        <path d={arch(48, 38, false, 2)} fill="none" stroke="#ffe8c0" strokeWidth={0.7} opacity={0.6} />
        {/* 사건의 지평선: 완전한 검정 */}
        <circle cx={HX} cy={HY} r={HR} fill="#000" />
        {/* 광자 고리 */}
        <circle cx={HX} cy={HY} r={HR + 1} fill="none" stroke="#ff9a3a" strokeWidth={5} opacity={0.18} />
        <circle cx={HX} cy={HY} r={HR + 0.5} fill="none" stroke="#ffd070" strokeWidth={2.4} opacity={0.45} />
        <circle cx={HX} cy={HY} r={HR} fill="none" stroke="#fff" strokeWidth={0.9} opacity={0.9} />
        {/* 지평선 앞을 가로지르는 원반의 가까운 쪽 띠 */}
        <ellipse cx={HX} cy={HY + 4} rx={HR + 8} ry={3.6} fill="url(#g9-disc)" />
      </g>
    </g>
  );
}

function Screen(): ReactNode {
  return (
    <g>
      <path d={band(LEFT + 6, RIGHT - 6, 0, 1)} fill="#000" />
      <g clipPath="url(#g9-glass)">
        <BlackHole />
        <path d={band(0, 500, 0, 1)} fill="url(#g9-shade)" />
        <path d={slant(30, 130, 0, 90)} fill="url(#g9-sheen)" opacity={0.07} />
        <path d={slant(150, 176, 100, 130)} fill="url(#g9-sheen)" opacity={0.08} />
        <path d={slant(330, 372, 300, 344)} fill="url(#g9-sheen)" opacity={0.05} />
        <path d={band(0, 500, 0, 0.3)} fill="url(#g9-fade)" opacity={0.35} />
        <path d={band(0, 500, 0.93, 1)} fill="#ffd9a8" opacity={0.12} />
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
