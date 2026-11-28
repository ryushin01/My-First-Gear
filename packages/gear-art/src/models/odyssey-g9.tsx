import type { ReactNode } from "react";

/*
 * 삼성 오디세이 OLED G9(49인치 32:9, 1800R)를 정면에서 약간 위에서 본 모습. 좌표는 제품 사진과 같은 500×500이다.
 * 삼성 뉴스룸 보도 사진(책상 위 정면 컷)의 윤곽·비율을 좌표로 옮겼다. 사진에서 화면 너비 : 높이는 약 3.5 : 1이다.
 * - 곡면: 위에서 내려다보면 위·아래 가장자리가 가운데에서 처지고 양 끝이 올라간다(위 11, 아래 13만큼). 양 끝은 베젤 단면(밝은 왼쪽 모서리, 어두운 오른쪽 모서리)과
 *   유리 가장자리 반사로 앞으로 굽어 보이게 하고, 아래 턱은 가운데로 갈수록 두껍게 처진다.
 * - 본체: 은빛 라벤더색 얇은 테두리(옆·위 5, 아래 턱 약 9)와 그 안쪽의 검은 유리. 아래 턱 가운데에 작은 조작 점이 있다.
 * - 화면: OLED라 바탕이 깊은 검정이고, 왼쪽은 주황·붉은 성운(보라 번짐), 오른쪽은 청록 대기광이 번지는 행성, 가운데는 은색 우주선이다(사진의 게임 장면).
 *   색 번짐은 방사형 그라데이션 덩어리를 겹쳐 낸다. 위에 비스듬한 유리 반사광을 얹는다.
 * - 스탠드: 남색에 가까운 어두운 목(왼쪽 면이 밝고 위는 화면 그림자)과 은색 사다리꼴 받침. 받침은 앞쪽이 얇은 판이고 위에 목의 반사가 비친다.
 * 뒷면의 흰 판과 Core Sync 원형 조명은 앞에서 보이지 않아 그리지 않았다. 로고와 상표 문양도 그리지 않는다.
 * 그라데이션 id는 모두 "g9-" 접두사를 쓴다(같은 그림이 한 화면에 여러 번 나와도 정의가 같아 겹쳐도 같은 모양이다). 블러 필터는 쓰지 않는다.
 */

const LEFT = 6;
const RIGHT = 494;
const MID = 250;

/** 가로 위치 x에서 곡면 정도(가운데 1, 양 끝 0) */
const bulge = (x: number) => 1 - ((x - MID) / ((RIGHT - LEFT) / 2)) ** 2;
/** 유리 위·아래 가장자리 y. 가운데가 처진다. */
const edgeTop = (x: number) => 146 + 11 * bulge(x);
const edgeBottom = (x: number) => 270 + 13 * bulge(x);

/** 화면 안 좌표(x, t=위 0 ~ 아래 1)를 그림 좌표로 바꾼다. */
const at = (px: number, pt: number): [number, number] => {
  const x = Math.min(RIGHT - 6, Math.max(LEFT + 6, px));
  const t = Math.min(1, Math.max(0, pt));
  const top = edgeTop(x);
  return [x, top + t * (edgeBottom(x) - top)];
};

/** 화면 안 좌표로 적은 다각형 */
const poly = (points: [number, number][]): string =>
  `M${points
    .map(([x, t]) =>
      at(x, t)
        .map((v) => v.toFixed(0))
        .join(" "),
    )
    .join(" L")} Z`;

/** x 구간 [a, b]에서 위 t0, 아래 t1 사이 띠(곡선 따라 휘어짐) */
const band = (a: number, b: number, t0: number, t1: number, steps = 14): string => {
  const xs = Array.from({ length: steps + 1 }, (_, i) => a + ((b - a) * i) / steps);
  return poly([...xs.map((x): [number, number] => [x, t0]), ...[...xs].reverse().map((x): [number, number] => [x, t1])]);
};

/** 화면 안 좌표 대신 가장자리에 붙여 그린 본체 윤곽: 위는 up, 아래는 down만큼 유리 가장자리 바깥, 옆은 inset만큼 안쪽 */
const outer = (inset: number, up: number, down: number): string => {
  const xs = Array.from({ length: 17 }, (_, i) => LEFT + inset + ((RIGHT - LEFT - 2 * inset) * i) / 16);
  const top = xs.map((x) => `${x.toFixed(0)} ${(edgeTop(x) - up).toFixed(0)}`);
  const bottom = [...xs].reverse().map((x) => `${x.toFixed(0)} ${(edgeBottom(x) + down).toFixed(0)}`);
  return `M${top.join(" L")} L${bottom.join(" L")} Z`;
};

const BEZEL = "#adb1c6";
const BEZEL_LIGHT = "#e6e8f0";
const BEZEL_DARK = "#8b8fa3";
const NECK = "#2c3045";
const NECK_DARK = "#1c1f2f";
const BASE_LIGHT = "#dcdee6";
const BASE_DARK = "#8a8d9b";

type Stop = [offset: number, color: string, opacity?: number];

const stops = (list: Stop[]): ReactNode =>
  list.map(([offset, color, opacity = 1]) => <stop key={`${offset}-${color}`} offset={offset} stopColor={color} stopOpacity={opacity} />);

/** 방사형: 가운데 색에서 바깥 투명으로 */
const glowDefs: [string, string][] = [
  ["or", "#f58a2a"],
  ["am", "#ffcb6e"],
  ["rd", "#9b2c0e"],
  ["mg", "#b04bb8"],
  ["pu", "#5a34a8"],
  ["tl", "#4cc4d6"],
  ["wh", "#ffffff"],
  ["dk", "#000000"],
];

/** 그라데이션 정의 모음 */
function Defs(): ReactNode {
  return (
    <defs>
      {glowDefs.map(([id, color]) => (
        <radialGradient key={id} id={`g9-${id}`}>
          {stops([
            [0, color, 1],
            [0.45, color, 0.55],
            [1, color, 0],
          ])}
        </radialGradient>
      ))}
      {/* 가로: 행성 가장자리 대기광, 비스듬한 반사 띠 */}
      <linearGradient id="g9-limb" x1="0" y1="0" x2="1" y2="0">
        {stops([
          [0, "#d6fbff", 1],
          [0.25, "#6fd5e6", 0.8],
          [1, "#1c6f86", 0],
        ])}
      </linearGradient>
      <linearGradient id="g9-sheen" x1="0" y1="0" x2="1" y2="0">
        {stops([
          [0, "#ffffff", 0],
          [0.5, "#ffffff", 1],
          [1, "#ffffff", 0],
        ])}
      </linearGradient>
      <linearGradient id="g9-neck" x1="0" y1="0" x2="1" y2="0">
        {stops([
          [0, "#4f5578"],
          [0.22, "#363b57"],
          [0.7, "#262a40"],
          [1, "#161828"],
        ])}
      </linearGradient>
      <linearGradient id="g9-edge-l" x1="0" y1="0" x2="1" y2="0">
        {stops([
          [0, "#ffffff", 0.7],
          [1, "#ffffff", 0],
        ])}
      </linearGradient>
      <linearGradient id="g9-edge-r" x1="0" y1="0" x2="1" y2="0">
        {stops([
          [0, "#000000", 0],
          [1, "#000000", 0.55],
        ])}
      </linearGradient>
      {/* 세로: 위가 밝고 아래로 사라지는 반사, 턱, 받침 윗면 */}
      <linearGradient id="g9-fade" x1="0" y1="0" x2="0" y2="1">
        {stops([
          [0, "#ffffff", 0.22],
          [1, "#ffffff", 0],
        ])}
      </linearGradient>
      <linearGradient id="g9-shade" x1="0" y1="0" x2="0" y2="1">
        {stops([
          [0, "#000000", 0.55],
          [0.3, "#000000", 0],
          [0.78, "#000000", 0],
          [1, "#000000", 0.55],
        ])}
      </linearGradient>
      <linearGradient id="g9-chin" x1="0" y1="0" x2="0" y2="1">
        {stops([
          [0, "#d9dce8"],
          [0.5, "#b4b8c9"],
          [1, "#8e92a6"],
        ])}
      </linearGradient>
      <linearGradient id="g9-plate" x1="0" y1="0" x2="0" y2="1">
        {stops([
          [0, "#e9ebf2"],
          [1, "#a3a6b6"],
        ])}
      </linearGradient>
    </defs>
  );
}

/** 점 목록을 선(열린 경로)으로 */
const line = (points: [number, number][]): string =>
  `M${points
    .map(([x, t]) =>
      at(x, t)
        .map((v) => v.toFixed(0))
        .join(" "),
    )
    .join(" L")}`;

/** 화면 안 좌표의 덩어리: 가장자리가 일렁인다. wobble이 0이면 타원 */
const blob = (cx: number, ct: number, rx: number, rt: number, seed = 0, wobble = 1): string =>
  poly(
    Array.from({ length: 32 }, (_, i): [number, number] => {
      const a = (Math.PI * 2 * i) / 32;
      const w = 1 + wobble * (0.1 * Math.sin(a * 3 + seed) + 0.05 * Math.sin(a * 7 + seed * 2));
      return [cx + rx * w * Math.cos(a), ct + rt * w * Math.sin(a)];
    }),
  );

/** 위 가장자리(edgeTop 기준 d0~d1)나 아래 가장자리를 따라가는 가는 띠 */
const strip = (d0: number, d1: number, bottom: 0 | 1, inset = 4): string => {
  const xs = Array.from({ length: 17 }, (_, i) => LEFT + inset + ((RIGHT - LEFT - 2 * inset) * i) / 16);
  const edge = bottom ? edgeBottom : edgeTop;
  return `M${xs.map((x) => `${x.toFixed(0)} ${(edge(x) + d0).toFixed(0)}`).join(" L")} L${[...xs]
    .reverse()
    .map((x) => `${x.toFixed(0)} ${(edge(x) + d1).toFixed(0)}`)
    .join(" L")} Z`;
};

/** 화면 뒤에 숨는 목과 은색 받침 */
function Stand(): ReactNode {
  return (
    <g>
      {/* 바닥 그림자: 넓고 옅은 것부터 받침 아래 짙은 것까지 */}
      <ellipse cx={MID} cy={362} rx={168} ry={9} fill="#000" opacity={0.22} />
      <ellipse cx={MID} cy={360} rx={140} ry={6} fill="#000" opacity={0.3} />
      <ellipse cx={MID} cy={358} rx={112} ry={3.6} fill="#000" opacity={0.4} />
      {/* 받침 앞 두께와 윗면 */}
      <path d="M184 354 L316 354 L315 359 L185 359 Z" fill={BASE_DARK} />
      <path d="M184 354 L316 354 L315 356 L185 356 Z" fill="#c8cad6" />
      <path d="M209 339 L291 339 L316 354 L184 354 Z" fill="url(#g9-plate)" />
      <path d="M209 339 L291 339" stroke="#fff" strokeWidth={1.2} opacity={0.8} />
      <path d="M209 339 L184 354 M291 339 L316 354" stroke="#fff" strokeWidth={0.8} opacity={0.45} />
      {/* 받침에 비친 목 */}
      <path d="M222 340 L278 340 L284 352 L216 352 Z" fill={NECK} opacity={0.14} />
      {/* 목: 왼쪽 면이 밝고 오른쪽은 어둡다. 위는 화면 그림자 */}
      <path d="M219 280 L281 280 L284 341 L216 341 Z" fill="url(#g9-neck)" />
      <path d="M219 280 L222 280 L219.5 341 L216 341 Z" fill="#7a82ac" opacity={0.55} />
      <path d="M257 280 L262 280 L264 341 L259 341 Z" fill="#fff" opacity={0.045} />
      <path d="M219 280 L281 280 L281.6 296 L218.4 296 Z" fill="#000" opacity={0.4} />
      <path d="M216 341 L284 341 L285 344 L215 344 Z" fill={NECK_DARK} />
    </g>
  );
}

/** 은색 본체: 베젤 단면, 모서리 빛, 아래 턱 */
function Body(): ReactNode {
  const l = LEFT;
  const r = RIGHT;
  return (
    <g>
      {/* 화면 뒤 본체가 턱 아래로 보이는 두께: 가운데로 갈수록 처진다 */}
      <path d={outer(5, -1, 13)} fill={BEZEL_DARK} opacity={0.8} />
      <path d={outer(0, 5, 8)} fill="url(#g9-chin)" />
      {/* 베젤 안쪽 단: 한 겹 안쪽에 밝은 선과 검은 선 */}
      <path d={strip(-4, -3, 0, 2)} fill={BEZEL_LIGHT} opacity={0.95} />
      <path d={strip(-2.4, -1.6, 0, 3)} fill="#000" opacity={0.35} />
      <path d={strip(6.4, 7.2, 1, 3)} fill="#000" opacity={0.3} />
      <path d={strip(8.4, 9.2, 1, 2)} fill={BEZEL_LIGHT} opacity={0.5} />
      {/* 양 끝: 왼쪽은 빛을 받아 밝고 오른쪽은 그늘진 단면 */}
      <path
        d={`M${l} ${edgeTop(l) - 5} L${l + 4.5} ${edgeTop(l) - 3.6} L${l + 5} ${edgeBottom(l) + 7} L${l} ${edgeBottom(l) + 8} Z`}
        fill="url(#g9-edge-l)"
      />
      <path
        d={`M${r} ${edgeTop(r) - 5} L${r - 4.5} ${edgeTop(r) - 3.6} L${r - 5} ${edgeBottom(r) + 7} L${r} ${edgeBottom(r) + 8} Z`}
        fill="url(#g9-edge-r)"
      />
      <path d={`M${r} ${edgeTop(r) - 5} L${r} ${edgeBottom(r) + 8}`} stroke="#6c7086" strokeWidth={1.2} />
      <path d={`M${l} ${edgeTop(l) - 5} L${l} ${edgeBottom(l) + 8}`} stroke="#f4f5fa" strokeWidth={1.2} />
      {/* 아래 턱 가운데의 조작 점과 홈 */}
      <ellipse cx={MID} cy={edgeBottom(MID) + 4.6} rx={3.2} ry={1.3} fill="#3a3d4d" />
      <ellipse cx={MID - 0.8} cy={edgeBottom(MID) + 4.2} rx={1.2} ry={0.4} fill="#9a9db0" />
      <path d={strip(10.4, 11.2, 1, 3)} fill="#000" opacity={0.2} />
    </g>
  );
}

/** 구름 덩어리: [가로, 세로, 가로 반지름, 세로 반지름, 그라데이션, 불투명도] */
const CLOUDS: [number, number, number, number, string, number][] = [
  [250, 0.5, 300, 0.95, "pu", 0.12],
  [110, 0.5, 240, 0.98, "rd", 0.95],
  [96, 0.45, 190, 0.85, "or", 0.9],
  [60, 0.45, 110, 0.6, "am", 0.95],
  [30, 0.8, 80, 0.4, "or", 0.8],
  [150, 0.12, 100, 0.3, "mg", 0.45],
  [210, 0.92, 100, 0.35, "mg", 0.6],
  [168, 0.26, 52, 0.22, "dk", 0.7],
  [188, 0.8, 60, 0.2, "dk", 0.6],
  [70, 0.15, 60, 0.18, "am", 0.5],
  [120, 0.62, 56, 0.16, "am", 0.55],
  [210, 0.5, 44, 0.2, "or", 0.7],
  [250, 0.7, 60, 0.2, "rd", 0.7],
  [34, 0.3, 40, 0.2, "dk", 0.55],
  [140, 0.9, 70, 0.14, "or", 0.7],
  [236, 0.2, 54, 0.14, "or", 0.55],
];

/** 행성 가장자리: 원의 왼쪽 호를 따라 안쪽으로 번지는 초승달 */
function limbPath(shift: number, scale: number): string {
  const cx = 668;
  const ct = 1.08;
  const rx = 306;
  const rt = 1.55;
  const arc = (k: number, dx: number) =>
    Array.from({ length: 22 }, (_, i): [number, number] => {
      const a = (Math.PI / 180) * (160 + (80 * i) / 21);
      return [cx + dx + rx * k * Math.cos(a), ct + rt * k * Math.sin(a)];
    });
  return poly([...arc(1, 0), ...arc(scale, shift).reverse()]);
}

/** OLED 화면: 깊은 검정 바탕과 장면, 유리 반사 */
function Screen(): ReactNode {
  const glass = band(LEFT + 6, RIGHT - 6, 0, 1, 16);
  const full = (t0: number, t1: number) => band(LEFT + 6, RIGHT - 6, t0, t1, 16);
  return (
    <g>
      <path d={glass} fill="#020306" />
      {/* 성운: 방사형 덩어리를 겹쳐 색을 번지게 */}
      {CLOUDS.map(([cx, ct, rx, rt, id, o], i) => (
        <path key={`c${i}`} d={blob(cx, ct, rx, rt, i * 1.7)} fill={`url(#g9-${id})`} opacity={o} />
      ))}
      {/* 성운의 얼룩: 작은 밝은·어두운 덩어리를 흩뿌려 불꽃 같은 결을 낸다 */}
      {Array.from({ length: 34 }, (_, i) => {
        const x = 16 + ((i * 61) % 262);
        const t = 0.08 + ((i * 47) % 86) / 100;
        const rx = 14 + ((i * 17) % 22);
        const id = i % 5 === 0 || i % 5 === 4 ? "dk" : i % 5 === 1 ? "am" : i % 5 === 2 ? "or" : "rd";
        return <path key={`f${i}`} d={blob(x, t, rx, rx / 330, i)} fill={`url(#g9-${id})`} opacity={id === "dk" ? 0.85 : 0.8} />;
      })}
      {/* 성운과 행성 사이 청록·보랏빛 가스 */}
      <path d={blob(330, 0.78, 70, 0.26, 4)} fill="url(#g9-tl)" opacity={0.42} />
      <path d={blob(290, 0.92, 60, 0.18, 6)} fill="url(#g9-pu)" opacity={0.55} />
      <path d={blob(360, 0.34, 50, 0.2, 2)} fill="url(#g9-mg)" opacity={0.3} />
      {/* 행성: 어두운 원반, 아래쪽 따뜻한 구름빛, 푸른 대기광 */}
      <path d={blob(668, 1.08, 306, 1.55, 0, 0)} fill="#031017" />
      <path d={blob(446, 1.0, 90, 0.34, 3)} fill="url(#g9-or)" opacity={0.75} />
      <path d={blob(414, 0.82, 56, 0.22, 5)} fill="url(#g9-tl)" opacity={0.5} />
      <path d={limbPath(56, 0.86)} fill="url(#g9-tl)" opacity={0.5} />
      <path d={blob(470, 0.96, 60, 0.36, 8)} fill="url(#g9-or)" opacity={0.6} />
      <path d={limbPath(96, 0.8)} fill="url(#g9-pu)" opacity={0.3} />
      <path d={limbPath(22, 0.95)} fill="url(#g9-limb)" opacity={0.8} />
      <path d={limbPath(8, 0.985)} fill="url(#g9-limb)" />
      <path d={limbPath(3, 0.995)} fill="#e8fdff" opacity={0.9} />
      {/* 빛줄기와 별 */}
      {[
        [
          [70, 0.92],
          [236, 0.72],
        ],
        [
          [150, 0.97],
          [336, 0.56],
        ],
        [
          [262, 0.94],
          [404, 0.52],
        ],
        [
          [300, 0.2],
          [424, 0.1],
        ],
      ].map((pts, i) => (
        <path key={`s${i}`} d={line(pts.map(([x, t]): [number, number] => [x ?? 0, t ?? 0]))} stroke="#bff0ff" strokeWidth={0.7} opacity={0.5} />
      ))}
      {[
        [214, 0.14],
        [252, 0.3],
        [278, 0.1],
        [318, 0.18],
        [238, 0.84],
        [300, 0.88],
        [352, 0.72],
        [196, 0.46],
        [330, 0.1],
      ].map(([x, t]) => {
        const [cx, cy] = at(x ?? 0, t ?? 0);
        return <circle key={`${x}-${t}`} cx={cx} cy={cy} r={0.8} fill="#fff" opacity={0.85} />;
      })}
      {/* 은색 우주선: 선체 아랫면, 윗면, 날개, 패널 선, 조종석, 엔진 불빛 */}
      <path d={blob(122, 0.8, 26, 0.1, 9, 0)} fill="url(#g9-tl)" opacity={0.9} />
      <path
        d={poly([
          [300, 0.4],
          [360, 0.12],
          [372, 0.14],
          [330, 0.46],
        ])}
        fill="#6d7284"
      />
      <path
        d={poly([
          [210, 0.66],
          [262, 0.5],
          [300, 0.58],
          [236, 0.76],
        ])}
        fill="#585d6e"
      />
      <path
        d={poly([
          [112, 0.8],
          [200, 0.68],
          [310, 0.44],
          [414, 0.2],
          [340, 0.47],
          [262, 0.64],
          [166, 0.84],
        ])}
        fill="#8d92a3"
      />
      <path
        d={poly([
          [112, 0.8],
          [200, 0.66],
          [310, 0.42],
          [414, 0.2],
          [330, 0.4],
          [250, 0.55],
          [170, 0.7],
        ])}
        fill="#e3e6ee"
      />
      <path
        d={poly([
          [170, 0.7],
          [250, 0.55],
          [330, 0.4],
          [414, 0.2],
          [340, 0.34],
          [262, 0.5],
          [190, 0.65],
        ])}
        fill="#f6f7fb"
        opacity={0.85}
      />
      <path
        d={poly([
          [330, 0.4],
          [414, 0.2],
          [380, 0.34],
          [346, 0.44],
        ])}
        fill="#b3b8c7"
      />
      <path
        d={poly([
          [210, 0.6],
          [248, 0.52],
          [262, 0.56],
          [226, 0.64],
        ])}
        fill="#2a2e3e"
      />
      <path
        d={`${line([
          [150, 0.76],
          [330, 0.44],
        ])} ${line([
          [226, 0.66],
          [374, 0.34],
        ])} ${line([
          [190, 0.69],
          [196, 0.77],
        ])} ${line([
          [240, 0.6],
          [246, 0.69],
        ])} ${line([
          [286, 0.52],
          [292, 0.6],
        ])} ${line([
          [330, 0.42],
          [334, 0.5],
        ])}`}
        stroke="#5c6174"
        strokeWidth={0.55}
        fill="none"
        opacity={0.85}
      />
      <path
        d={line([
          [120, 0.79],
          [410, 0.21],
        ])}
        stroke="#fff"
        strokeWidth={0.6}
        fill="none"
        opacity={0.8}
      />
      {/* 아래·위 가장자리 어둡게 */}
      <path d={full(0, 1)} fill="url(#g9-shade)" />
      {/* 유리 반사: 비스듬한 띠, 위쪽 번짐, 아래 책상 불빛, 가장자리 빛 */}
      <path
        d={poly([
          [40, 0],
          [150, 0],
          [110, 1],
          [0, 1],
        ])}
        fill="url(#g9-sheen)"
        opacity={0.1}
      />
      <path
        d={poly([
          [170, 0],
          [198, 0],
          [158, 1],
          [130, 1],
        ])}
        fill="url(#g9-sheen)"
        opacity={0.09}
      />
      <path
        d={poly([
          [320, 0],
          [360, 0],
          [330, 1],
          [290, 1],
        ])}
        fill="url(#g9-sheen)"
        opacity={0.05}
      />
      <path d={full(0, 0.3)} fill="url(#g9-fade)" opacity={0.5} />
      <path d={full(0.93, 1)} fill="#ffd9a8" opacity={0.12} />
      <path d={strip(0, 1, 0, 6)} fill="#fff" opacity={0.35} />
      <path
        d={poly([
          [0, 0],
          [14, 0],
          [14, 1],
          [0, 1],
        ])}
        fill="url(#g9-edge-l)"
        opacity={0.28}
      />
      <path
        d={poly([
          [486, 0],
          [472, 0],
          [472, 1],
          [486, 1],
        ])}
        fill="url(#g9-edge-r)"
        opacity={0.5}
      />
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
