import type { ReactNode } from "react";

/*
 * 삼성 오디세이 OLED G9(49인치 32:9, 1800R)를 정면에서 약간 위에서 본 모습. 좌표는 제품 사진과 같은 500×500이다.
 * 삼성 뉴스룸 보도 사진(책상 위 정면 컷)의 윤곽·비율을 좌표로 옮겼다. 사진에서 화면 너비 : 높이는 약 3.5 : 1이다.
 * - 곡면: 위에서 내려다보면 위·아래 가장자리가 가운데에서 처지고 양 끝이 올라간다(위 11, 아래 13만큼). 가장자리마다 휘어진 선으로 그린다.
 * - 본체: 은빛 라벤더색 얇은 테두리(옆·위 5, 아래 턱 약 9)와 그 안쪽의 검은 유리. 아래 턱 가운데에 작은 조작 점이 있다.
 * - 화면: OLED라 바탕이 깊은 검정이고, 왼쪽은 주황 성운, 오른쪽은 청록 빛, 가운데는 은색 우주선이다(사진의 게임 장면). 위에 비스듬한 유리 반사광을 얹는다.
 * - 스탠드: 남색에 가까운 어두운 목(아래로 살짝 넓어짐)과 은색 사다리꼴 받침. 받침은 앞쪽이 얇은 판 모양이다.
 * 뒷면의 흰 판과 Core Sync 원형 조명은 앞에서 보이지 않아 그리지 않았다. 로고와 상표 문양도 그리지 않는다.
 * 그라데이션·클립 없이 면을 겹친다(같은 그림이 한 화면에 여러 번 나와도 id가 겹치지 않게).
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
        .map((v) => v.toFixed(1))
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
  const xs = Array.from({ length: 25 }, (_, i) => LEFT + inset + ((RIGHT - LEFT - 2 * inset) * i) / 24);
  const top = xs.map((x) => `${x.toFixed(1)} ${(edgeTop(x) - up).toFixed(1)}`);
  const bottom = [...xs].reverse().map((x) => `${x.toFixed(1)} ${(edgeBottom(x) + down).toFixed(1)}`);
  return `M${top.join(" L")} L${bottom.join(" L")} Z`;
};

const BEZEL = "#b9bccb";
const BEZEL_LIGHT = "#e6e8f0";
const BEZEL_DARK = "#8b8fa3";
const NECK = "#2c3045";
const NECK_LIGHT = "#454a63";
const NECK_DARK = "#1c1f2f";
const BASE = "#b4b7c3";
const BASE_LIGHT = "#dcdee6";
const BASE_DARK = "#8a8d9b";

/** 화면 뒤에 숨는 목과 은색 받침 */
function Stand(): ReactNode {
  return (
    <g>
      <ellipse cx={MID} cy={362} rx={150} ry={7} fill="#000" opacity={0.4} />
      <ellipse cx={MID} cy={359} rx={120} ry={4} fill="#000" opacity={0.3} />
      {/* 받침: 윗면은 안쪽으로 좁은 사다리꼴, 앞 가장자리는 얇은 두께 */}
      <path d="M209 340 L291 340 L316 354 L184 354 Z" fill={BASE} />
      <path d="M209 340 L291 340 L296 344 L204 344 Z" fill={BASE_LIGHT} opacity={0.7} />
      <path d="M184 354 L316 354 L315 358 L185 358 Z" fill={BASE_DARK} />
      <path d="M184 354 L316 354" stroke={BASE_LIGHT} strokeWidth={1} />
      <path d="M316 354 L315 358 L303 358 Z" fill="#000" opacity={0.15} />
      {/* 목: 아래로 갈수록 살짝 넓고, 왼쪽 면이 밝다 */}
      <path d="M219 280 L281 280 L284 345 L216 345 Z" fill={NECK} />
      <path d="M219 280 L231 280 L230 345 L216 345 Z" fill={NECK_LIGHT} opacity={0.75} />
      <path d="M272 280 L281 280 L284 345 L275 345 Z" fill={NECK_DARK} opacity={0.8} />
      <path d="M216 345 L284 345 L286 347 L214 347 Z" fill={NECK_DARK} />
    </g>
  );
}

/** 위 가장자리(edgeTop 기준 d0~d1)나 아래 가장자리(edgeBottom 기준, bottom=1)를 따라가는 가는 띠 */
const strip = (d0: number, d1: number, bottom: 0 | 1, inset = 4): string => {
  const xs = Array.from({ length: 25 }, (_, i) => LEFT + inset + ((RIGHT - LEFT - 2 * inset) * i) / 24);
  const edge = bottom ? edgeBottom : edgeTop;
  return `M${xs.map((x) => `${x.toFixed(1)} ${(edge(x) + d0).toFixed(1)}`).join(" L")} L${[...xs]
    .reverse()
    .map((x) => `${x.toFixed(1)} ${(edge(x) + d1).toFixed(1)}`)
    .join(" L")} Z`;
};

/** 은색 본체와 얇은 테두리 */
function Body(): ReactNode {
  return (
    <g>
      {/* 아래 두께: 화면 뒤 본체가 턱 아래로 살짝 보인다 */}
      <path d={outer(5, -1, 12)} fill={BEZEL_DARK} opacity={0.75} />
      <path d={outer(0, 5, 8)} fill={BEZEL} />
      {/* 위 가장자리 반사와 왼쪽 모서리 빛 */}
      <path d={strip(-5, -3.2, 0)} fill={BEZEL_LIGHT} opacity={0.9} />
      <path
        d={`M${LEFT} ${edgeTop(LEFT) - 5} L${LEFT + 2} ${edgeTop(LEFT) - 4} L${LEFT + 2} ${edgeBottom(LEFT) + 7} L${LEFT} ${edgeBottom(LEFT) + 7} Z`}
        fill={BEZEL_LIGHT}
        opacity={0.5}
      />
      {/* 아래 턱: 윗부분 어두운 선과 가운데 조작 점 */}
      <path d={strip(1, 2.6, 1)} fill={BEZEL_DARK} opacity={0.8} />
      <ellipse cx={MID} cy={edgeBottom(MID) + 4.8} rx={3} ry={1.2} fill="#4a4d5e" />
    </g>
  );
}

/** 화면 안 좌표의 타원 덩어리: 가장자리가 조금 일렁이게 */
const blob = (cx: number, ct: number, rx: number, rt: number, seed = 0): string =>
  poly(
    Array.from({ length: 64 }, (_, i): [number, number] => {
      const a = (Math.PI * 2 * i) / 64;
      const w = 1 + 0.1 * Math.sin(a * 3 + seed) + 0.05 * Math.sin(a * 7 + seed * 2);
      return [cx + rx * w * Math.cos(a), ct + rt * w * Math.sin(a)];
    }),
  );

/** OLED 화면: 깊은 검정 바탕과 장면, 유리 반사 */
function Screen(): ReactNode {
  const glass = band(LEFT + 6, RIGHT - 6, 0, 1, 24);
  return (
    <g>
      {/* 검은 유리 */}
      <path d={glass} fill="#020306" />
      {/* 왼쪽 주황 성운: 바깥은 붉고 안쪽으로 갈수록 노랗게 */}
      <path d={blob(110, 0.55, 190, 0.9, 1)} fill="#4a1a0a" opacity={0.9} />
      <path d={blob(100, 0.5, 150, 0.78, 2)} fill="#8f3510" opacity={0.85} />
      <path d={blob(86, 0.46, 112, 0.62, 3)} fill="#c4601f" opacity={0.85} />
      <path d={blob(70, 0.44, 78, 0.46, 4)} fill="#e08a30" opacity={0.85} />
      <path d={blob(56, 0.4, 44, 0.3, 5)} fill="#f6c768" opacity={0.8} />
      {/* 성운 속 어두운 먼지 */}
      <path d={blob(150, 0.2, 30, 0.14, 6)} fill="#2a0e06" opacity={0.7} />
      <path d={blob(175, 0.78, 36, 0.16, 7)} fill="#2a0e06" opacity={0.6} />
      {/* 오른쪽 행성: 왼쪽 둥근 가장자리가 청록으로 빛난다 */}
      <path d={blob(640, 0.9, 285, 1.45, 8)} fill="#aee8ef" opacity={0.55} />
      <path d={blob(650, 0.9, 270, 1.4, 8)} fill="#2c9ab0" opacity={0.9} />
      <path d={blob(664, 0.9, 252, 1.34, 8)} fill="#145568" opacity={0.95} />
      <path d={blob(690, 0.9, 232, 1.28, 8)} fill="#07202c" opacity={0.95} />
      {/* 성운의 얼룩과 우주선 주변 빛줄기 */}
      {[
        [40, 0.7, 26, 0.12, "#f0a040", 0.5],
        [118, 0.3, 28, 0.1, "#f2b45a", 0.45],
        [130, 0.62, 30, 0.1, "#7a2a0c", 0.6],
        [92, 0.86, 40, 0.08, "#2a0e06", 0.55],
        [190, 0.36, 24, 0.12, "#a8480f", 0.6],
        [214, 0.62, 22, 0.1, "#f0a040", 0.5],
        [236, 0.22, 20, 0.1, "#d06a22", 0.55],
        [378, 0.68, 30, 0.12, "#6fd0dc", 0.4],
      ].map(([cx, ct, rx, rt, fill, o], i) => (
        <path key={`m${i}`} d={blob(Number(cx), Number(ct), Number(rx), Number(rt), i)} fill={String(fill)} opacity={Number(o)} />
      ))}
      {[
        [
          [60, 0.9],
          [230, 0.7],
          [236, 0.72],
          [66, 0.93],
        ],
        [
          [150, 0.95],
          [330, 0.56],
          [334, 0.58],
          [156, 0.97],
        ],
        [
          [260, 0.9],
          [400, 0.5],
          [404, 0.52],
          [266, 0.92],
        ],
        [
          [300, 0.2],
          [420, 0.1],
          [424, 0.12],
          [304, 0.22],
        ],
      ].map((pts, i) => (
        <path key={`s${i}`} d={poly(pts.map(([x, t]): [number, number] => [x ?? 0, t ?? 0]))} fill="#8fdcf0" opacity={0.45} />
      ))}
      {/* 은색 우주선: 왼쪽 아래에서 오른쪽 위로 뻗은 얇은 쐐기 */}
      <path
        d={poly([
          [112, 0.8],
          [200, 0.68],
          [310, 0.44],
          [410, 0.2],
          [336, 0.46],
          [260, 0.62],
          [160, 0.82],
        ])}
        fill="#dfe2ea"
      />
      <path
        d={poly([
          [200, 0.68],
          [310, 0.44],
          [330, 0.5],
          [250, 0.7],
        ])}
        fill="#8e92a3"
        opacity={0.85}
      />
      <path
        d={poly([
          [236, 0.6],
          [292, 0.4],
          [300, 0.43],
          [262, 0.62],
        ])}
        fill="#aeb2c0"
      />
      <path
        d={poly([
          [160, 0.74],
          [300, 0.45],
          [310, 0.47],
          [170, 0.78],
        ])}
        fill="#ffffff"
        opacity={0.7}
      />
      {/* 우주선 꼬리의 푸른 불빛 */}
      <path d={blob(124, 0.8, 14, 0.07, 9)} fill="#9fe6ff" opacity={0.75} />
      {/* 별 */}
      {[
        [210, 0.14],
        [250, 0.3],
        [276, 0.1],
        [318, 0.18],
        [236, 0.82],
        [300, 0.86],
        [350, 0.7],
        [196, 0.46],
      ].map(([x, t]) => {
        const [cx, cy] = at(x ?? 0, t ?? 0);
        return <circle key={`${x}-${t}`} cx={cx} cy={cy} r={0.9} fill="#fff" opacity={0.8} />;
      })}
      {/* 아래·위 가장자리를 어둡게 */}
      <path d={band(LEFT + 6, RIGHT - 6, 0.88, 1, 24)} fill="#000" opacity={0.45} />
      <path d={band(LEFT + 6, RIGHT - 6, 0, 0.06, 24)} fill="#000" opacity={0.35} />
      {/* 유리 반사광: 비스듬한 흰 띠와 위쪽 번짐 */}
      <path
        d={poly([
          [60, 0],
          [140, 0],
          [100, 1],
          [20, 1],
        ])}
        fill="#fff"
        opacity={0.055}
      />
      <path
        d={poly([
          [160, 0],
          [186, 0],
          [146, 1],
          [120, 1],
        ])}
        fill="#fff"
        opacity={0.045}
      />
      <path
        d={poly([
          [330, 0],
          [352, 0],
          [312, 1],
          [290, 1],
        ])}
        fill="#fff"
        opacity={0.03}
      />
      <path d={band(LEFT + 6, RIGHT - 6, 0, 0.07, 24)} fill="#fff" opacity={0.06} />
      {/* 유리 안쪽 윗가장자리의 가는 빛 */}
      <path d={strip(0, 0.9, 0, 6)} fill="#fff" opacity={0.28} />
    </g>
  );
}

/** 상품 카드용 삼성 오디세이 OLED G9 */
export function samsungOdysseyOledG9(): ReactNode {
  return (
    <g transform="translate(2.5 3) scale(0.39)">
      <Stand />
      <Body />
      <Screen />
    </g>
  );
}
