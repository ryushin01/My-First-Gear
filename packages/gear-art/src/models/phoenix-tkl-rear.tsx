import type { ReactNode } from "react";

/*
 * 피닉스 TKL(검은 상판 + 빨간 하판)의 뒷면: 바닥면이 위로 오게 놓고 거의 바로 위에서 본 모습.
 * 판매처 사진(빨간 하판 바닥면 정면 사진, 부품 분해 사진, 하판 세 색 비교 사진)에서 확인되는 것만 옮겼다.
 * - 검은 케이스 테두리 안에 들어앉은 빨간 알루미늄 하판. 윗변이 살짝 휘고(쐐기 모양) 앞쪽 가장자리 아래로 검은 옆면 두께가 보인다.
 * - 가장자리 나사 여덟 개(위 네 개, 아래 네 개)와 모서리의 검은 고무발 네 개(슬롯에 박힘).
 * - 가운데 둥글게 파낸 자리. 그 안의 로고는 그리지 않는다.
 * 사진에서 확인되지 않은 것(뒤쪽 가장자리의 USB-C 포트 등)은 그리지 않았다.
 * 좌표는 사진(1100 기준)을 500×500에 맞춰 옮긴 것이다. 그라데이션은 id 접두사 phx-rear-를 쓴다.
 */

/** 사진(1600px) 좌표를 500×500에 맞춘다. 케이스 가로 약 1500px가 440이 되도록 줄이고 가운데에 둔다. */
const S = 0.312;
const px = (x: number) => Math.round((250 + (x - 797) * S) * 10) / 10;
const py = (y: number) => Math.round((258 + (y - 810) * S) * 10) / 10;

/** 사진 좌표의 점들을 변환한 정수 경로(첫 점만 절대, 나머지는 차이) */
function shape(pts: readonly Pt[]): string {
  const q = pts.map(([x, y]) => [Math.round(px(x)), Math.round(py(y))] as const);
  const d = q
    .slice(1)
    .map(([x, y], i) => `${x - q[i][0]} ${y - q[i][1]}`)
    .join(" ")
    .replaceAll(" -", "-");
  return `M${q[0][0]} ${q[0][1]}l${d}z`;
}

type Pt = readonly [number, number];
/** 점들을 닫힌 경로로(첫 점만 절대, 나머지는 차이). 각인은 사진 확대본(900×900 조각) 좌표 */
function poly(pts: readonly Pt[]): string {
  const d = pts
    .slice(1)
    .map(([x, y], i) => `${x - pts[i][0]} ${y - pts[i][1]}`)
    .join(" ")
    .replaceAll(" -", "-");
  return `M${pts[0][0]} ${pts[0][1]}l${d}z`;
}

/** 날개깃 윤곽: 세 번째 값이 1이면 뾰족한 모서리, 아니면 둥글게 이어진다(이차 곡선, 첫 점만 절대·나머지 차이) */
type Sp = readonly [number, number, number?];
function smooth(pts: readonly Sp[]): string {
  const mid = (a: Sp, b: Sp): Pt => [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)];
  const n = pts.length;
  let cur = mid(pts[n - 1], pts[0]);
  let d = `M${cur[0]} ${cur[1]}`;
  for (let i = 0; i < n; i++) {
    const c = pts[i];
    const e = c[2] ? c : mid(c, pts[(i + 1) % n]);
    const end: Pt = c[2] ? [c[0], c[1]] : [e[0], e[1]];
    d += `q${c[0] - cur[0]} ${c[1] - cur[1]} ${end[0] - cur[0]} ${end[1] - cur[1]}`.replaceAll(" -", "-");
    cur = end;
    if (c[2]) {
      // 뾰족한 점에서 다음 구간의 시작 중간점까지 직선
      const m = mid(c, pts[(i + 1) % n]);
      d += `l${m[0] - cur[0]} ${m[1] - cur[1]}`.replaceAll(" -", "-");
      cur = m;
    }
  }
  return `${d}z`;
}

/** 왼쪽 날개깃 네 장(오른쪽은 가운데 축 x=443을 기준으로 뒤집어 그린다) */
const LEFT: Sp[][] = [
  // (a) 위로 솟는 불꽃 깃: 끝이 안쪽으로 휘고 왼쪽 가장자리에 홈이 파였다
  [
    [263, 267, 1],
    [229, 306, 1],
    [243, 344, 1],
    [219, 335, 1],
    [222, 369],
    [241, 397],
    [272, 428],
    [302, 461, 1],
    [310, 436],
    [309, 402],
    [298, 360],
    [284, 322],
    [272, 292],
  ],
  // (b) 중간 깃: 끝이 위로 말리며 갈라진다
  [
    [179, 353, 1],
    [168, 389],
    [162, 428, 1],
    [188, 450, 1],
    [164, 447, 1],
    [169, 483],
    [194, 508],
    [241, 519],
    [286, 517, 1],
    [290, 495],
    [282, 470],
    [262, 448],
    [236, 420],
    [210, 392],
    [190, 368],
  ],
  // (c) 가장 아래 길고 넓은 깃: 가로로 쓸리며 끝이 위로 살짝 말린다
  [
    [141, 508, 1],
    [147, 547],
    [163, 583],
    [197, 605],
    [241, 612],
    [297, 599],
    [344, 588, 1],
    [300, 560],
    [240, 537],
    [185, 521],
  ],
  // 몸 쪽 작은 깃
  [
    [268, 640, 1],
    [300, 622],
    [350, 608],
    [402, 625, 1],
    [395, 648],
    [340, 666],
    [298, 660],
  ],
];
/** 꼬리 줄기(왼쪽 절반): 가운데 줄기와 아래로 뾰족한 끝 */
const TAIL_HALF: Pt[] = [
  [443, 735],
  [421, 737],
  [419, 806],
  [443, 830],
];
/** 꼬리 쉐브론(\/ 겹) 두 단: 줄기에서 떨어져 양옆으로 쌓인다(왼쪽, 오른쪽은 뒤집어 그림) */
const CHEVRONS: Pt[][] = [
  [
    [349, 689],
    [374, 716],
    [402, 700],
    [404, 681],
    [376, 697],
    [356, 674],
  ],
  [
    [362, 745],
    [387, 773],
    [421, 737],
    [422, 718],
    [388, 754],
    [368, 727],
  ],
];
/** 꼬리깃: 왼쪽 절반과 그 좌우 반사를 이어 한 도형으로 */
const TAIL: Pt[] = [
  ...TAIL_HALF,
  ...TAIL_HALF.slice(1, -1)
    .reverse()
    .map(([x, y]): Pt => [886 - x, y]),
];

/** 열린 곡선(깃털 사이 홈, 결): 점들을 이차 곡선으로 매끈하게 잇는다(첫 점만 절대·나머지 차이) */
function curve(pts: readonly Pt[]): string {
  const n = pts.length;
  let cur: Pt = pts[0];
  let d = `M${cur[0]} ${cur[1]}`;
  for (let i = 1; i < n - 1; i++) {
    const e: Pt = i === n - 2 ? pts[n - 1] : [Math.round((pts[i][0] + pts[i + 1][0]) / 2), Math.round((pts[i][1] + pts[i + 1][1]) / 2)];
    d += `q${pts[i][0] - cur[0]} ${pts[i][1] - cur[1]} ${e[0] - cur[0]} ${e[1] - cur[1]}`.replaceAll(" -", "-");
    cur = e;
  }
  return d;
}

/** 깃털 안쪽의 가는 홈·결(왼쪽 절반) */
const GROOVES: Pt[][] = [
  [
    [268, 296],
    [280, 350],
    [300, 410],
    [304, 452],
  ],
  [
    [186, 376],
    [208, 418],
    [240, 452],
    [268, 480],
  ],
  [
    [282, 640],
    [330, 628],
    [385, 620],
  ],
  [
    [443, 668],
    [421, 706],
  ],
];
/** 가운데 축 위의 홈: 부리, 목, 꼬리 중심 */
const SPINE: Pt[][] = [
  [
    [428, 604],
    [443, 617],
    [458, 604],
  ],
  [
    [443, 592],
    [443, 606],
  ],
  [
    [443, 690],
    [443, 822],
  ],
];

/** 위쪽 나사(검은 구멍)와 아래쪽 나사(은색 머리), 사진 좌표 */
const HOLES: Pt[] = [
  [155, 557],
  [712, 558],
  [975, 558],
  [1437, 560],
];
const SCREWS: Pt[] = [
  [83, 1002],
  [701, 1002],
  [992, 1004],
  [1504, 1004],
];
/** 알약 모양 고무발(왼쪽 위 x, y, 폭, 높이), 사진 좌표 */
const FEET: [number, number, number, number][] = [
  [123, 665, 82, 21],
  [1388, 667, 82, 21],
  [78, 960, 88, 21],
  [1424, 960, 85, 21],
];

/** 빨간 하판 윤곽: 윗변이 살짝 휘고 왼쪽 변은 바깥으로 불룩하며 모서리가 둥글다 */
const PLATE_D = `M${px(134)} ${py(556)}Q${px(800)} ${py(544)} ${px(1462)} ${py(558)}L${px(1530)} ${py(996)}Q${px(1532)} ${py(1013)} ${px(1514)} ${py(1013)}L${px(78)} ${py(1013)}Q${px(60)} ${py(1013)} ${px(62)} ${py(996)}Q${px(74)} ${py(780)} ${px(134)} ${py(556)}Z`;

/** 상품 카드용 피닉스 TKL 뒷면 */
export function phoenixTklRear(): ReactNode {
  return (
    <g>
      <defs>
        <linearGradient id="phx-rear-red" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c02a30" />
          <stop offset="0.25" stopColor="#dc3a3d" />
          <stop offset="0.5" stopColor="#f04a47" />
          <stop offset="0.78" stopColor="#de3a40" />
          <stop offset="1" stopColor="#ae2229" />
        </linearGradient>
        <linearGradient id="phx-rear-sheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a0a10" stopOpacity="0.2" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0.0" />
          <stop offset="0.8" stopColor="#fff" stopOpacity="0.04" />
          <stop offset="1" stopColor="#600" stopOpacity="0.12" />
        </linearGradient>
        <radialGradient id="phx-rear-glow" cx="0.5" cy="0.65" r="0.55">
          <stop offset="0" stopColor="#fff" stopOpacity="0.04" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="phx-rear-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#34373d" />
          <stop offset="0.18" stopColor="#1b1c20" />
          <stop offset="1" stopColor="#09090b" />
        </linearGradient>
        <linearGradient id="phx-rear-face" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fd6461" />
          <stop offset="1" stopColor="#ea4d4f" />
        </linearGradient>
        <linearGradient id="phx-rear-face-m" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fd6461" />
          <stop offset="1" stopColor="#ea4d4f" />
        </linearGradient>
        <g id="phx-rear-art">
          {LEFT.map((pts) => (
            <path key={pts[0].join()} d={smooth(pts)} />
          ))}
          <path d="M308 497Q312 596 421 612L443 586L465 612Q574 596 578 497Q530 560 443 560Q356 560 308 497Z" />
          <path
            d={poly([
              [443, 617],
              [454, 641],
              [443, 664],
              [432, 641],
            ])}
          />
          <path d={poly(TAIL)} />
          {CHEVRONS.map((pts) => (
            <path key={pts[0].join()} d={poly(pts)} />
          ))}
        </g>
        <g id="phx-rear-lines">
          {GROOVES.map((pts) => (
            <path key={pts[0].join()} d={curve(pts)} />
          ))}
          {SPINE.map((pts) => (
            <path key={pts[0].join()} d={curve(pts)} />
          ))}
        </g>
      </defs>
      <g transform="scale(0.4)">
        {/* 바닥 그림자: 판 아래에 부드럽게 번지는 세 겹 */}
        {[
          [770, 34, 0.1],
          [745, 24, 0.16],
          [722, 15, 0.26],
        ].map(([rx, ry, o]) => (
          <ellipse key={rx} cx={px(797)} cy={py(1064)} rx={Math.round(rx * S)} ry={Math.round(ry * S)} fill="#000" opacity={o} />
        ))}
        {/* 검은 케이스: 판 둘레의 얇은 가장자리와 아래쪽 두께 */}
        <path
          d={`M${px(128)} ${py(549)}L${px(1467)} ${py(553)}L${px(1536)} ${py(1000)}Q${px(1544)} ${py(1058)} ${px(1528)} ${py(1060)}L${px(66)} ${py(1060)}Q${px(52)} ${py(1058)} ${px(55)} ${py(1000)}Q${px(60)} ${py(780)} ${px(128)} ${py(549)}Z`}
          fill="#121316"
        />
        {/* 케이스 아래쪽 면: 위쪽 모따기에 빛이 걸리고 아래로 어두워진다 */}
        <path
          d={`M${px(48)} ${py(1010)}L${px(1546)} ${py(1010)}Q${px(1552)} ${py(1058)} ${px(1534)} ${py(1060)}L${px(60)} ${py(1060)}Q${px(44)} ${py(1058)} ${px(48)} ${py(1010)}Z`}
          fill="url(#phx-rear-wall)"
        />
        {/* 빨간 하판: 무광 아노다이징, 가운데가 밝고 가장자리가 어둡다 */}
        <path d={PLATE_D} fill="url(#phx-rear-red)" />
        <path d={PLATE_D} fill="url(#phx-rear-sheen)" />
        <path d={PLATE_D} fill="url(#phx-rear-glow)" />
        {/* 미세한 가로·세로 결 */}
        <path
          d={
            [620, 700, 780, 860, 940].map((y) => `M${px(170)} ${py(y)}h${Math.round(1270 * S)}`).join("") +
            [300, 560, 800, 1040, 1280].map((x) => `M${px(x)} ${py(580)}v${Math.round(410 * S)}`).join("")
          }
          stroke="#fff"
          strokeWidth={0.4}
          opacity={0.025}
        />
        {/* 케이스 아래쪽 면 윗가장자리의 모따기 하이라이트 */}
        <path d={`M${px(70)} ${py(1017)}L${px(1526)} ${py(1017)}`} fill="none" stroke="#6a6d75" strokeWidth={0.6} opacity={0.5} />
        {/* 판 가장자리: 윗변 하이라이트와 아랫변 그림자 */}
        <path
          d={`M${px(134)} ${py(556)}Q${px(800)} ${py(544)} ${px(1462)} ${py(558)}`}
          fill="none"
          stroke="#ffb0aa"
          strokeWidth={0.7}
          opacity={0.5}
        />
        <path d={`M${px(80)} ${py(1012)}L${px(1514)} ${py(1012)}`} fill="none" stroke="#3b0508" strokeWidth={1} opacity={0.6} />
        {/* 가운데 둥글게 파낸 자리와 불사조 새김(사진을 확대해 윤곽을 옮김, 글자는 없음) */}
        <g transform={`translate(${px(797)} ${py(823)}) scale(0.1384) translate(-443 -515)`}>
          <ellipse cx={443} cy={515} rx={365} ry={330} fill="none" stroke="#6a0b13" strokeWidth={4.5} />
          <ellipse cx={450} cy={522} rx={353} ry={318} fill="none" stroke="#ff8d93" strokeWidth={2} opacity={0.15} />
          <path d="M808 515A365 330 0 0 1 318 825" fill="none" stroke="#ff9aa0" strokeWidth={3} opacity={0.3} transform="translate(5 5)" />
          <use href="#phx-rear-art" fill="#4a060c" opacity={0.5} transform="translate(-4 4)" />
          <use href="#phx-rear-art" fill="#4a060c" opacity={0.5} transform="translate(882 4) scale(-1 1)" />
          <use href="#phx-rear-art" fill="#ffc0bc" opacity={0.5} transform="translate(3 -3)" />
          <use href="#phx-rear-art" fill="#ffc0bc" opacity={0.5} transform="translate(889 -3) scale(-1 1)" />
          <use href="#phx-rear-art" fill="url(#phx-rear-face)" stroke="#6a0b13" strokeWidth={1.6} />
          <use href="#phx-rear-art" fill="url(#phx-rear-face-m)" stroke="#6a0b13" strokeWidth={1.6} transform="translate(886 0) scale(-1 1)" />
          <use href="#phx-rear-lines" fill="none" stroke="#ffc0bc" strokeWidth={2} opacity={0.3} transform="translate(2 -2)" />
          <use href="#phx-rear-lines" fill="none" stroke="#ffc0bc" strokeWidth={2} opacity={0.3} transform="translate(888 -2) scale(-1 1)" />
          <use href="#phx-rear-lines" fill="none" stroke="#6a0b13" strokeWidth={2.4} />
          <use href="#phx-rear-lines" fill="none" stroke="#6a0b13" strokeWidth={2.4} transform="translate(886 0) scale(-1 1)" />
        </g>
        {/* 고무발: 알약 모양 검은 슬롯, 위쪽 가장자리에 빛이 걸린다 */}
        {FEET.map(([x, y, w, h]) => (
          <g key={`${x}-${y}`}>
            <rect x={px(x)} y={py(y)} width={Math.round(w * S * 10) / 10} height={Math.round(h * S * 10) / 10} rx={3.1} fill="#0e0e10" />
            <rect x={px(x) + 2} y={py(y) + 0.6} width={Math.round(w * S * 10) / 10 - 4} height={0.9} rx={0.45} fill="#4a4c52" />
          </g>
        ))}
        {/* 위쪽 나사 자리(검은 구멍) */}
        {HOLES.map(([x, y]) => (
          <ellipse key={x} cx={px(x)} cy={py(y)} rx={2.2} ry={1.8} fill="#160707" />
        ))}
        {/* 아래쪽 나사: 어두운 테두리, 은색 머리, 홈, 하이라이트 점 */}
        {SCREWS.map(([x, y]) => (
          <g key={x}>
            <circle cx={px(x)} cy={py(y)} r={2.3} fill="#1a1a1d" />
            <circle cx={px(x)} cy={py(y)} r={1.6} fill="#b9bcc2" />
            <path d={`M${px(x) - 1.2} ${py(y)}h2.4`} stroke="#5c5f66" strokeWidth={0.4} />
            <circle cx={px(x) - 0.5} cy={py(y) - 0.6} r={0.45} fill="#fff" />
          </g>
        ))}
      </g>
    </g>
  );
}
