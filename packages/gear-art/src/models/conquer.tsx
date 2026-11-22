import type { ReactNode } from "react";
import { range } from "./parts";

/*
 * 쿠거 CONQUER(2017, 첫 모델)를 왼쪽 강화유리 쪽에서 본 모습. 좌표는 제품 사진과 같은 500×500이고 앞이 오른쪽이다.
 * 사진의 윤곽을 좌표 그대로 옮겼다.
 * - 위: 왼쪽 끝(84,52)이 하늘로 솟은 검은 알루미늄 날개. 윗면은 회색으로 보이고, 오른쪽에서 꺾여 앞 기둥으로 내려온다.
 *   날개 아래 틈과 가운데 삼각 구멍 두 개로 위 팬의 빨간 빛이 보인다.
 * - 왼쪽: 왼쪽 끝이 뾰족한 투명 강화유리. 왼쪽과 아래쪽은 뿌옇게 흐리고, 귀퉁이를 검은 나사로 단다.
 * - 유리 안: 검은 메인보드 트레이. 비스듬한 큰 CPU 구멍, 삼각 구멍, 대각선으로 줄지은 긴 구멍, 왼쪽 아래 확장 슬롯.
 * - 오른쪽: 왼쪽 아래가 계단처럼 잘린 큰 주황 판과 각진 구멍 세 개, 그 오른쪽에 삼각 격자가 뚫린 검은 앞 기둥.
 * - 아래: 유리를 잡는 회색 받침과 얇은 검은 다리 두 개.
 * 로고와 상표 문양은 그리지 않는다.
 */

const BLACK = "#18191c";
const BLACK_EDGE = "#34373d";
const WING_TOP = "#74777d";
const WING_TOP_DARK = "#55585e";
const SEE = "#d3d6db";
const ORANGE = "#ff6a0d";
const ORANGE_LIGHT = "#ff8c2a";
const ORANGE_DEEP = "#f25500";
const FAN = "#e0401c";

/** 유리 바깥 윤곽 */
const GLASS = "M104 92 L258 150 L318 250 L331 268 L357 276 L386 289 L432 380 L410 427 L114 424 L75 370 L83 340 L78 326 L5 215 Z";

/** 날개 아래 틈으로 보이는 위 팬의 빨간 빛 */
function TopFans(): ReactNode {
  return (
    <g>
      <path d="M118 94 L240 126 L300 122 L372 146 L426 166 L428 188 L268 150 L126 116 Z" fill="#2a0c06" />
      {[
        [166, 112],
        [214, 126],
        [318, 140],
        [372, 156],
      ].map(([cx, cy]) => (
        <ellipse key={cx} cx={cx} cy={cy} rx={22} ry={4} fill={FAN} opacity={0.55} transform={`rotate(16 ${cx} ${cy})`} />
      ))}
    </g>
  );
}

/** 유리 뒤의 검은 메인보드 트레이와 구멍 */
function Tray(): ReactNode {
  return (
    <g>
      <path d="M70 140 L104 100 L130 112 L268 148 L330 244 L352 274 L385 281 L432 382 L412 420 L112 416 L52 262 Z" fill={BLACK} />
      {/* 왼쪽 위 받침살 사이 구멍 */}
      <path d="M82 142 L112 134 L110 178 L84 184 Z" fill={SEE} />
      <path d="M52 192 L84 190 L74 204 L46 206 Z" fill={SEE} />
      {/* 위 삼각 구멍 */}
      <path d="M129 136 L166 138 L131 164 Z" fill={SEE} />
      {/* 비스듬한 큰 CPU 구멍 */}
      <path d="M70 222 L174 166 L222 236 L118 300 Z" fill={SEE} />
      {/* 대각선으로 줄지은 긴 구멍 */}
      <path d="M208 186 L222 182 L250 222 L238 236 Z" fill={SEE} />
      <path d="M250 242 L266 238 L292 276 L280 290 Z" fill={SEE} />
      <path d="M283 302 L298 296 L324 336 L312 350 Z" fill={SEE} />
      {/* 가는 구멍 */}
      {[
        [252, 186, 262, 200],
        [270, 216, 280, 232],
        [298, 254, 308, 268],
        [318, 288, 330, 302],
        [190, 300, 196, 312],
      ].map(([x1, y1, x2, y2]) => (
        <path key={`${x1}-${y1}`} d={`M${x1} ${y1} L${x2} ${y2}`} stroke={SEE} strokeWidth={4} strokeLinecap="round" />
      ))}
      {/* 아래쪽 마름모 구멍과 작은 구멍 */}
      <path d="M354 362 L396 336 L412 370 L388 393 Z" fill={SEE} />
      <path d="M326 388 L344 370 L370 391 Z" fill={SEE} />
      <path d="M210 372 L240 352 L247 378 L216 378 Z" fill={SEE} />
      <rect x={247} y={340} width={13} height={60} fill="#0c0d0f" />
      {/* 케이블 구멍 점 */}
      {[
        [175, 300],
        [186, 296],
        [176, 322],
        [190, 332],
        [205, 318],
        [215, 330],
        [222, 342],
        [140, 328],
        [150, 345],
        [158, 360],
        [232, 300],
        [262, 318],
        [272, 336],
        [292, 300],
      ].map(([cx, cy]) => (
        <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx={1.6} ry={2.6} fill={SEE} opacity={0.85} transform={`rotate(-30 ${cx} ${cy})`} />
      ))}
      {/* 왼쪽 아래 확장 슬롯: 물결 모양 받침과 슬롯 덮개 */}
      <path d="M78 318 L96 312 L142 397 L126 402 Z" fill="#9a9ea5" opacity={0.55} />
      {range(8).map((i) => (
        <rect
          key={i}
          x={98 + i * 5.4}
          y={326 + i * 9.6}
          width={7}
          height={3.2}
          fill={SEE}
          transform={`rotate(58 ${101 + i * 5.4} ${328 + i * 9.6})`}
        />
      ))}
      {range(5).map((i) => (
        <circle key={i} cx={86 + i * 4.6} cy={334 + i * 12} r={2} fill="#6c7077" />
      ))}
    </g>
  );
}

/** 투명 강화유리: 왼쪽과 아래쪽이 뿌옇고, 오른쪽 가장자리는 흰 선 */
function Glass(): ReactNode {
  return (
    <g>
      <path d={GLASS} fill="#ffffff" opacity={0.05} />
      {/* 뿌연 부분: 왼쪽 끝과 아래쪽에서 가장 진하고 오른쪽 위로 갈수록 맑아진다. 얇은 막을 겹쳐 번지게 한다 */}
      {[
        "M104 92 L190 124 L140 300 L210 372 L436 372 L410 427 L114 424 L75 370 L83 340 L78 326 L5 215 Z",
        "M104 92 L168 116 L120 300 L180 384 L430 386 L410 427 L114 424 L75 370 L83 340 L78 326 L5 215 Z",
        "M104 92 L146 108 L102 296 L156 396 L424 398 L410 427 L114 424 L75 370 L83 340 L78 326 L5 215 Z",
        "M104 92 L126 100 L84 290 L134 406 L418 410 L410 427 L114 424 L75 370 L83 340 L78 326 L5 215 Z",
        "M104 92 L110 96 L64 282 L116 414 L410 427 L114 424 L75 370 L83 340 L78 326 L5 215 Z",
        "M96 104 L46 270 L100 420 L114 424 L75 370 L83 340 L78 326 L5 215 Z",
      ].map((d) => (
        <path key={d} d={d} fill="#f2f3f5" opacity={0.08} />
      ))}
      <path d={GLASS} fill="none" stroke="#a2a7af" strokeWidth={1.6} />
      <path d="M258 150 L318 250 L331 268 L357 276 L386 289 L432 380" fill="none" stroke="#eef0f3" strokeWidth={1.8} />
      <path d="M118 96 L258 150" stroke="#eef0f3" strokeWidth={1.8} />
      {[
        [109, 104],
        [21, 214],
        [372, 295],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r={8} fill="#2a2c30" />
          <circle cx={cx} cy={cy} r={8} fill="none" stroke="#5c6068" strokeWidth={1.2} />
          <path d={`M${(cx ?? 0) - 5} ${cy} L${(cx ?? 0) + 5} ${cy}`} stroke="#0c0d0f" strokeWidth={1.6} />
        </g>
      ))}
    </g>
  );
}

/** 검은 알루미늄 날개와 앞 기둥 */
function Shell(): ReactNode {
  return (
    <g>
      {/* 날개: 왼쪽 끝이 하늘로 솟고 오른쪽에서 꺾여 앞 기둥으로 내려온다 */}
      <path
        d="M84 52 L163 60 L178 68 L384 88 L412 127 L424 134 L464 164 L474 240 L490 402 L469 399 L438 240 L428 183 L420 166 L370 150 L300 127 L240 130 L146 99 L100 74 Z"
        fill={BLACK}
        stroke={BLACK_EDGE}
        strokeWidth={1.2}
      />
      {/* 회색으로 보이는 윗면 */}
      <path d="M84 52 L163 60 L178 68 L384 88 L412 127 L404 128 L386 101 L240 100 L100 74 Z" fill={WING_TOP} />
      <path d="M84 52 L163 60 L178 68 L384 88" fill="none" stroke="#b9bcc1" strokeWidth={1.4} />
      <path d="M100 74 L240 100 L386 101 L404 128" fill="none" stroke={WING_TOP_DARK} strokeWidth={1.4} />
      <path d="M412 127 L424 134 L464 164" fill="none" stroke="#6d7077" strokeWidth={1.4} />
      {/* 가운데 삼각 구멍 두 개: 안쪽 팬 빛 */}
      <path d="M228 106 L252 104 L250 125 Z" fill={FAN} />
      <path d="M258 108 L283 118 L262 127 Z" fill={FAN} />
      <path d="M228 106 L252 104 L250 125 Z M258 108 L283 118 L262 127 Z" fill="none" stroke="#3a3c42" strokeWidth={1.6} />
      {/* 앞 기둥 안쪽의 은색 모서리 */}
      <path d="M428 183 L438 240 L469 399" fill="none" stroke="#c4c7cc" strokeWidth={3} />
      {/* 앞 기둥의 삼각 격자 구멍 */}
      {[
        "M442 196 L462 204 L460 230 Z",
        "M444 236 L464 236 L448 262 Z",
        "M452 260 L466 244 L468 286 Z",
        "M450 290 L468 296 L456 322 Z",
        "M458 326 L472 306 L476 352 Z",
        "M458 356 L476 362 L466 388 Z",
      ].map((d) => (
        <path key={d} d={d} fill={SEE} />
      ))}
      {[
        [138, 90],
        [408, 142],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r={7.5} fill="#3b3e44" />
          <circle cx={cx} cy={cy} r={7.5} fill="none" stroke="#6f737b" strokeWidth={1.2} />
          <path d={`M${(cx ?? 0) - 5} ${cy} L${(cx ?? 0) + 5} ${cy}`} stroke="#15161a" strokeWidth={1.6} />
        </g>
      ))}
    </g>
  );
}

/** 큰 주황 판: 왼쪽 아래가 계단처럼 잘리고 각진 구멍 세 개 */
function OrangePanel(): ReactNode {
  return (
    <g>
      <path d="M272 145 L427 182 L468 398 L437 380 L397 300 L383 279 L349 272 L326 240 L266 154 Q264 147 272 145 Z" fill={ORANGE} />
      {/* 위는 붉고 아래로 갈수록 밝은 주황 */}
      <path d="M272 145 L427 182 L432 210 L290 176 L266 154 Q264 147 272 145 Z" fill={ORANGE_DEEP} opacity={0.6} />
      <path d="M440 260 L468 398 L437 380 L397 300 L420 290 Z" fill={ORANGE_LIGHT} opacity={0.7} />
      <path d="M427 182 L468 398" fill="none" stroke="#ffb36b" strokeWidth={1.4} />
      {/* 각진 구멍 */}
      <path d="M282 155 L304 148 L316 156 L319 172 Z" fill={SEE} stroke="#1a1b1e" strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M326 156 L375 177 L349 187 L330 179 Z" fill={SEE} stroke="#1a1b1e" strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M360 192 L390 182 L417 195 L421 221 Z" fill={SEE} stroke="#1a1b1e" strokeWidth={1.6} strokeLinejoin="round" />
      {[
        [310, 203],
        [340, 249],
      ].map(([cx, cy]) => (
        <circle key={cx} cx={cx} cy={cy} r={2.4} fill="#4a2a1a" />
      ))}
    </g>
  );
}

/** 유리를 잡는 회색 받침과 얇은 검은 다리 */
function Feet(): ReactNode {
  return (
    <g>
      {[
        { bracket: "M112 425 L150 400 L206 432 L112 432 Z", plate: "M93 441 L205 431 L200 445 L98 445 Z", screw: [150, 414] },
        { bracket: "M340 431 L404 400 L436 418 L446 440 Z", plate: "M339 431 L448 441 L442 445 L345 445 Z", screw: [404, 413] },
      ].map(({ bracket, plate, screw }) => (
        <g key={plate}>
          <path d={bracket} fill="#7d8087" opacity={0.75} />
          <path d={plate} fill={BLACK} stroke={BLACK_EDGE} strokeWidth={1} />
          <circle cx={screw[0]} cy={screw[1]} r={7.5} fill="#2a2c30" stroke="#5c6068" strokeWidth={1.2} />
        </g>
      ))}
    </g>
  );
}

/** 상품 카드용 쿠거 CONQUER */
export function cougarConquer(): ReactNode {
  return (
    <g transform="translate(3.5 12) scale(0.39)">
      <ellipse cx={270} cy={448} rx={210} ry={6} fill="#000" opacity={0.45} />
      <TopFans />
      <Tray />
      <Glass />
      <Shell />
      <OrangePanel />
      <Feet />
    </g>
  );
}
