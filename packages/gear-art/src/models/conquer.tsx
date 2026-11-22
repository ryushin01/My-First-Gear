import type { ReactNode } from "react";
import { range } from "./parts";

/*
 * 쿠거 CONQUER(2017, 첫 모델)를 왼쪽 강화유리 쪽에서 본 모습. 좌표는 500×500이고 앞이 오른쪽이다.
 * 제품 사진의 윤곽을 그대로 옮겼다.
 * - 왼쪽: 왼쪽 끝이 뾰족한 육각형 투명 강화유리. 귀퉁이를 검은 나사로 띄워 달고, 아래쪽은 반투명하게 흐리다.
 * - 유리 안: 짙은 회색 메인보드 트레이. 큰 CPU 구멍, 삼각 구멍, 대각선을 따라 내려가는 긴 구멍들, 왼쪽 아래 비스듬한 확장 슬롯.
 * - 위·앞: 검은 알루미늄 날개가 위를 덮고 오른쪽으로 꺾여 내려온다. 위 가운데 삼각 구멍으로 주황 팬 빛이 보이고,
 *   앞 기둥에는 삼각 절개부가 줄지어 있다.
 * - 오른쪽 가운데: 대각선으로 잘린 큰 주황 알루미늄 판과 각진 구멍 세 개.
 * - 아래: 앞뒤의 검은 사다리꼴 다리.
 * 로고와 상표 문양은 그리지 않는다.
 */

const BLACK = "#1c1d21";
const BLACK_EDGE = "#3d4047";
const BLACK_LIGHT = "#5e626b";
const TRAY = "#2a2c31";
const HOLE = "#0d0e11";
const ORANGE = "#ff7518";
const ORANGE_LIGHT = "#ffa25c";
const ORANGE_DARK = "#d4560a";

/** 유리 뒤: 위 팬 빛, 메인보드 트레이와 구멍, 확장 슬롯 */
function ConquerTray(): ReactNode {
  return (
    <g>
      {/* 위 팬(주황 날개)의 빛: 유리 위 가장자리와 검은 날개 사이로 보인다 */}
      <path d="M150 84 L300 84 L300 128 L160 112 Z" fill="#7a2a12" />
      {[178, 222, 266].map((cx) => (
        <ellipse key={cx} cx={cx} cy={102} rx={20} ry={10} fill={ORANGE} opacity={0.55} />
      ))}

      {/* 메인보드 트레이: 오른쪽은 주황 판 쪽으로 대각선 */}
      <path d="M112 104 L258 100 L272 150 L352 332 L338 372 L300 398 L104 398 L98 270 L104 150 Z" fill={TRAY} />
      <path d="M112 104 L258 100 L262 112 L116 116 Z" fill={BLACK_LIGHT} opacity={0.6} />
      {/* 큰 CPU 구멍 */}
      <path d="M146 166 L246 176 L238 280 L132 268 Z" fill={HOLE} />
      {/* 위 삼각 구멍과 작은 구멍 */}
      <path d="M150 126 L204 126 L162 160 Z" fill={HOLE} />
      <path d="M212 128 L246 130 L240 160 L214 152 Z" fill={HOLE} />
      <path d="M112 132 L136 130 L118 158 Z" fill={HOLE} />
      {/* 대각선을 따라 내려가는 긴 구멍 */}
      <path d="M218 186 L242 188 L268 240 L246 240 Z" fill={HOLE} />
      <path d="M254 238 L278 240 L306 292 L282 290 Z" fill={HOLE} />
      <path d="M290 292 L314 294 L338 336 L316 336 Z" fill={HOLE} />
      <path d="M186 186 L208 188 L224 226 L200 226 Z" fill={HOLE} />
      {/* 아래쪽 구멍 */}
      <path d="M196 330 L246 330 L236 356 L206 356 Z" fill={HOLE} />
      <path d="M120 300 L160 300 L150 332 L120 332 Z" fill={HOLE} />
      {/* 케이블 구멍 점 */}
      {range(5).map((i) => range(3).map((j) => <circle key={`${i}-${j}`} cx={170 + i * 16 + j * 4} cy={292 + j * 12} r={2.2} fill={HOLE} />))}
      {/* 왼쪽 아래 비스듬한 확장 슬롯 7개 */}
      <path d="M76 276 L100 270 L122 356 L98 362 Z" fill="#2a2c31" stroke={BLACK_LIGHT} strokeWidth={1.2} />
      {range(7).map((i) => (
        <path key={i} d={`M${80 + i * 3} ${284 + i * 11} L${102 + i * 3} ${279 + i * 11}`} stroke="#8a8f98" strokeWidth={2} />
      ))}
    </g>
  );
}

/** 왼쪽 끝이 뾰족한 육각 강화유리와 귀퉁이 나사 */
function ConquerGlass(): ReactNode {
  return (
    <g>
      <path
        d="M100 88 L252 94 L330 122 L392 300 L348 412 L68 412 L14 240 Z"
        fill="#cfd9e4"
        fillOpacity={0.06}
        stroke="#dfe7ef"
        strokeOpacity={0.7}
        strokeWidth={2}
      />
      {/* 반투명하게 흐린 아래쪽 */}
      <path d="M42 330 L372 352 L348 412 L68 412 Z" fill="#ffffff" opacity={0.08} />
      {/* 빛 반사 */}
      <path d="M100 88 L130 89 L44 330 L30 290 Z" fill="#ffffff" opacity={0.08} />
      <path d="M14 240 L100 88" stroke="#ffffff" strokeWidth={2.5} opacity={0.5} />
      {[
        [106, 100],
        [24, 244],
        [72, 404],
        [190, 298],
        [302, 384],
        [372, 294],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r={8} fill="#111215" />
          <circle cx={cx} cy={cy} r={8} fill="none" stroke="#4a4d55" strokeWidth={1.2} />
          <circle cx={(cx ?? 0) - 2} cy={(cy ?? 0) - 2} r={2.5} fill="#5a5e66" />
        </g>
      ))}
    </g>
  );
}

/** 검은 알루미늄 날개: 위를 덮고 앞으로 꺾여 내려오는 판, 앞 기둥의 삼각 절개부 */
function ConquerShell(): ReactNode {
  return (
    <g>
      <path
        d="M90 58 L246 44 L418 56 L436 138 L472 204 L476 300 L450 344 L436 400 L404 400 L420 360 L446 350 L424 140 L264 150 L256 96 L160 86 Z"
        fill={BLACK}
        stroke={BLACK_EDGE}
        strokeWidth={1.5}
      />
      {/* 위 면의 빛과 꺾인 모서리 */}
      <path d="M90 58 L246 44 L418 56 L414 66 L246 54 L100 66 Z" fill={BLACK_LIGHT} opacity={0.7} />
      <path d="M418 56 L436 138 L472 204" fill="none" stroke="#8d929b" strokeWidth={1.6} />
      <path d="M90 58 L246 44 L418 56" fill="none" stroke="#9ba0a8" strokeWidth={1.6} />
      {/* 위 가운데 삼각 구멍: 안쪽 주황 팬 빛 */}
      <path d="M232 104 L288 102 L262 128 Z" fill="#2a0e06" />
      <path d="M240 107 L280 106 L262 124 Z" fill={ORANGE} opacity={0.8} />
      {/* 앞 기둥의 삼각 절개부 */}
      <path d="M442 186 L458 204 L442 226 Z" fill={HOLE} />
      <path d="M446 232 L466 250 L446 276 Z" fill={HOLE} />
      <path d="M446 284 L466 300 L450 330 Z" fill={HOLE} />
      <path d="M432 150 L446 170 L434 182 Z" fill={HOLE} />
      {[
        [410, 140],
        [430, 384],
      ].map(([cx, cy]) => (
        <circle key={cx} cx={cx} cy={cy} r={5} fill="#0e0f11" stroke={BLACK_LIGHT} strokeWidth={1} />
      ))}
    </g>
  );
}

/** 오른쪽 가운데의 큰 주황 알루미늄 판: 왼쪽 아래가 대각선으로 잘리고 각진 구멍 세 개 */
function ConquerOrangePanel(): ReactNode {
  return (
    <g>
      <path d="M262 148 L422 136 L446 352 L424 368 L396 366 L330 296 L300 236 Z" fill={ORANGE} />
      <path d="M262 148 L422 136 L426 170 L272 172 Z" fill={ORANGE_LIGHT} opacity={0.55} />
      <path d="M422 136 L446 352 L424 368 Z" fill={ORANGE_DARK} opacity={0.75} />
      <path d="M262 148 L300 236 L330 296 L396 366" fill="none" stroke="#ffd0a8" strokeWidth={1.6} opacity={0.8} />
      {/* 각진 구멍 */}
      <path d="M290 160 L346 156 L336 180 L300 184 Z" fill={HOLE} />
      <path d="M356 192 L416 168 L420 212 L370 214 Z" fill={HOLE} />
      <path d="M396 222 L420 218 L412 242 Z" fill={HOLE} />
      <circle cx={410} cy={150} r={5} fill="#1a1b1e" />
    </g>
  );
}

/** 앞뒤의 검은 사다리꼴 다리 */
function ConquerFeet(): ReactNode {
  return (
    <g>
      <path d="M94 404 L170 404 L184 440 L60 440 Z" fill={BLACK} stroke={BLACK_EDGE} strokeWidth={1.2} />
      <path d="M332 404 L404 404 L428 440 L318 440 Z" fill={BLACK} stroke={BLACK_EDGE} strokeWidth={1.2} />
      <path d="M94 404 L170 404 L172 410 L92 410 Z" fill={BLACK_LIGHT} opacity={0.7} />
      <path d="M332 404 L404 404 L407 410 L330 410 Z" fill={BLACK_LIGHT} opacity={0.7} />
    </g>
  );
}

/** 상품 카드용 쿠거 CONQUER */
export function cougarConquer(): ReactNode {
  return (
    <g transform="translate(4 4) scale(0.4)">
      <ellipse cx={250} cy={446} rx={220} ry={8} fill="#000" opacity={0.45} />
      <ConquerTray />
      <ConquerGlass />
      <ConquerShell />
      <ConquerOrangePanel />
      <ConquerFeet />
    </g>
  );
}
