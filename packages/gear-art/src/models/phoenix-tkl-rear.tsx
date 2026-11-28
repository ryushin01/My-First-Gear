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

const k = 500 / 1100;
const px = (x: number) => Math.round(x * k * 10) / 10;
const py = (y: number) => Math.round(((y - 380) * k + 172) * 10) / 10;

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
  [
    [262, 268, 1],
    [236, 312],
    [228, 330, 1],
    [250, 342, 1],
    [222, 372, 1],
    [250, 412],
    [300, 455, 1],
    [297, 405],
    [284, 330],
  ],
  [
    [178, 357, 1],
    [166, 400],
    [190, 430, 1],
    [164, 440, 1],
    [182, 480],
    [226, 512],
    [290, 520, 1],
    [297, 482],
    [232, 420],
  ],
  [
    [145, 512, 1],
    [165, 556],
    [220, 588],
    [305, 607],
    [345, 590, 1],
    [300, 552],
    [235, 527],
  ],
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
/** 꼬리깃(왼쪽 절반): 줄기 양옆으로 \/ 모양 곁가지 두 쌍이 갈라지고 끝은 화살촉 */
const TAIL_HALF: Pt[] = [
  [443, 664],
  [348, 689],
  [373, 716],
  [401, 700],
  [362, 745],
  [387, 773],
  [420, 737],
  [419, 806],
  [443, 830],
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
    [252, 300],
    [258, 350],
    [282, 410],
    [304, 452],
  ],
  [
    [184, 366],
    [205, 415],
    [245, 455],
    [290, 500],
  ],
  [
    [160, 522],
    [215, 545],
    [290, 556],
    [335, 550],
  ],
  [
    [280, 636],
    [330, 624],
    [385, 616],
  ],
  [
    [318, 505],
    [345, 560],
    [395, 592],
    [430, 603],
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

const SCREWS: [number, number][] = [
  [105, 383],
  [490, 383],
  [670, 383],
  [985, 383],
  [60, 690],
  [480, 690],
  [680, 690],
  [1030, 690],
];
const FEET: [number, number][] = [
  [85, 455],
  [955, 455],
  [55, 657],
  [980, 657],
];

/** 상품 카드용 피닉스 TKL 뒷면 */
export function phoenixTklRear(): ReactNode {
  return (
    <g>
      <defs>
        <linearGradient id="phx-rear-red" x1="0" y1="0" x2="1" y2="0.5">
          <stop offset="0" stopColor="#c0182a" />
          <stop offset="0.45" stopColor="#f0505a" />
          <stop offset="1" stopColor="#b01a24" />
        </linearGradient>
        <linearGradient id="phx-rear-sheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id="phx-rear-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3d44" />
          <stop offset="0.25" stopColor="#1a1b1f" />
          <stop offset="1" stopColor="#0b0b0d" />
        </linearGradient>
        <linearGradient id="phx-rear-face" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4646c" />
          <stop offset="1" stopColor="#b01c27" />
        </linearGradient>
        <linearGradient id="phx-rear-face-m" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4646c" />
          <stop offset="1" stopColor="#b01c27" />
        </linearGradient>
        <g id="phx-rear-art">
          {LEFT.map((pts) => (
            <path key={pts[0].join()} d={smooth(pts)} />
          ))}
          <path d="M308 497Q312 596 421 612L443 586L465 612Q574 596 578 497Q538 546 443 546Q348 546 308 497Z" />
          <path
            d={poly([
              [443, 617],
              [454, 641],
              [443, 664],
              [432, 641],
            ])}
          />
          <path d={poly(TAIL)} />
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
        {/* 바닥 그림자 */}
        <ellipse cx={250} cy={py(728)} rx={240} ry={12} fill="#000" opacity={0.4} />
        {/* 검은 케이스: 위로 솟은 뒤쪽 가장자리와 앞쪽 옆면 두께 */}
        <path d={`M${px(42)} ${py(694)} L${px(90)} ${py(374)} L${px(1000)} ${py(374)} L${px(1052)} ${py(694)} Z`} fill="#141518" />
        <path
          d={`M${px(42)} ${py(690)} L${px(1052)} ${py(690)} L${px(1048)} ${py(724)} Q${px(550)} ${py(730)} ${px(46)} ${py(724)} Z`}
          fill="url(#phx-rear-wall)"
        />
        {/* 빨간 하판: 윗변이 살짝 휜 사다리꼴 */}
        <path
          d={`M${px(98)} ${py(384)} Q${px(550)} ${py(374)} ${px(992)} ${py(384)} L${px(1042)} ${py(690)} L${px(52)} ${py(690)} Z`}
          fill="url(#phx-rear-red)"
        />
        <path
          d={`M${px(98)} ${py(384)} Q${px(550)} ${py(374)} ${px(992)} ${py(384)} L${px(1042)} ${py(690)} L${px(52)} ${py(690)} Z`}
          fill="url(#phx-rear-sheen)"
        />
        {/* 가운데 둥글게 파낸 자리와 불사조 새김(사진을 확대해 윤곽을 옮김, 글자는 없음) */}
        <g transform={`translate(${px(550)} ${py(565)}) scale(0.1389) translate(-443 -515)`}>
          <ellipse cx={443} cy={515} rx={365} ry={330} fill="none" stroke="#6a0b13" strokeWidth={6} />
          <ellipse cx={450} cy={522} rx={353} ry={318} fill="none" stroke="#ff8d93" strokeWidth={3} opacity={0.4} />
          <path d="M808 515A365 330 0 0 1 318 825" fill="none" stroke="#ff9aa0" strokeWidth={4} opacity={0.5} transform="translate(5 5)" />
          {/* 새김 면: 위(오른쪽 위에서 빛) 가장자리는 밝게, 아래·왼쪽에는 그림자가 진다. 면 뒤에 어긋나게 깔아 가장자리로만 보이게 한다 */}
          <use href="#phx-rear-art" fill="#4a060c" opacity={0.65} transform="translate(-5 5)" />
          <use href="#phx-rear-art" fill="#4a060c" opacity={0.65} transform="translate(881 5) scale(-1 1)" />
          <use href="#phx-rear-art" fill="#ffa0a6" opacity={0.6} transform="translate(4 -4)" />
          <use href="#phx-rear-art" fill="#ffa0a6" opacity={0.6} transform="translate(890 -4) scale(-1 1)" />
          <use href="#phx-rear-art" fill="url(#phx-rear-face)" stroke="#7a0d16" strokeWidth={2} />
          <use href="#phx-rear-art" fill="url(#phx-rear-face-m)" stroke="#7a0d16" strokeWidth={2} transform="translate(886 0) scale(-1 1)" />
          {/* 깃털 사이 홈과 결: 어두운 선 옆에 밝은 선을 한 겹 더 */}
          <use href="#phx-rear-lines" fill="none" stroke="#ffa0a6" strokeWidth={2} opacity={0.3} transform="translate(2 -2)" />
          <use href="#phx-rear-lines" fill="none" stroke="#ffa0a6" strokeWidth={2} opacity={0.3} transform="translate(888 -2) scale(-1 1)" />
          <use href="#phx-rear-lines" fill="none" stroke="#6a0b13" strokeWidth={2.4} />
          <use href="#phx-rear-lines" fill="none" stroke="#6a0b13" strokeWidth={2.4} transform="translate(886 0) scale(-1 1)" />
        </g>
        {/* 고무발: 슬롯에 박힌 검은 막대 */}
        {FEET.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <rect x={px(x)} y={py(y)} width={px(58)} height={px(13)} rx={2.4} fill="#121215" />
            <rect x={px(x) + 1.5} y={py(y) + 0.8} width={px(58) - 3} height={1} rx={0.5} fill="#4a4c52" />
          </g>
        ))}
        {/* 나사 */}
        {SCREWS.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={px(x)} cy={py(y)} r={2.4} fill="#16171a" />
            <circle cx={px(x) - 0.5} cy={py(y) - 0.6} r={0.9} fill="#8b8f97" />
          </g>
        ))}
      </g>
    </g>
  );
}
