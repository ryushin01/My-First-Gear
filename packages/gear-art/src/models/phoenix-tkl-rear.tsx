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
        {/* 가운데 둥글게 파낸 자리(안의 로고는 그리지 않는다) */}
        <ellipse cx={px(550)} cy={py(545)} rx={px(112)} ry={px(100)} fill="#c01c26" opacity={0.55} />
        <ellipse cx={px(550)} cy={py(545)} rx={px(112)} ry={px(100)} fill="none" stroke="#6e0a12" strokeWidth={1.6} />
        <path
          d={`M${px(450)} ${py(600)} A${px(112)} ${px(100)} 0 0 0 ${px(650)} ${py(600)}`}
          fill="none"
          stroke="#ef5a62"
          strokeWidth={1.2}
          opacity={0.6}
        />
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
