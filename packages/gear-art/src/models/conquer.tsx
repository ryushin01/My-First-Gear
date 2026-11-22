import type { ReactNode } from "react";
import { Fan, range } from "./parts";

/*
 * 쿠거 CONQUER(2017, 첫 모델)를 왼쪽 강화유리 쪽에서 본 모습. 좌표는 400×400이고 앞이 오른쪽이다(안텍 토크 그림과 같은 방향).
 * 실제 비율(높이 580mm, 깊이 685mm)과 리뷰에 적힌 구조를 옮겼다.
 * - 뼈대: CNC로 깎은 5mm 검은 알루미늄. 위 판과 앞 판이 두툼하고, 모서리를 비스듬히 잘라 각진 절개부를 낸다.
 * - 위: 경첩으로 여는 뚜껑. 위 흡기 팬 바로 위에 길쭉한 절개부가 있다.
 * - 속: 메인보드를 대각선으로 비스듬히 세운다. 앞에 120mm 팬 두 개(주황 날개), 위에 팬 하나.
 * - 아래: 파워를 앞쪽에 두고 덮개 대신 비스듬한 알루미늄 차폐판을 단다. 뒤쪽에는 드라이브 칸.
 * - 옆: 양쪽 5mm 강화유리를 귀퉁이 나사로 띄워 달고, 넓은 다리가 뼈대와 유리를 함께 잡는다.
 * - 유리 바깥에 두툼한 알루미늄 판을 겹친다: 앞 위를 덮는 후드, 뒤 날개, 대비를 주는 주황 판 하나(앞 아래).
 * 로고와 상표 문양은 그리지 않는다.
 */

const FRAME = "#1a1b1f";
const FRAME_EDGE = "#3a3d44";
const FRAME_LIGHT = "#5b5f68";
const ORANGE = "#ff7a1a";
const ORANGE_DARK = "#c95a0c";

/** 메인보드를 대각선으로 세우는 배치 (보드 가운데 기준) */
const CONQUER_TRAY = "translate(186 196) rotate(-14)";

/** 앞에서 본 팬을 옆에서 본 모습: 얇은 틀 사이로 주황 날개가 비친다 */
function EdgeFan({ x, y, w, h }: { x: number; y: number; w: number; h: number }): ReactNode {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={2} fill="#121316" />
      <rect x={x + 3} y={y + 4} width={w - 6} height={h - 8} fill={ORANGE} opacity={0.55} />
      <rect x={x + 3} y={y + 4} width={w - 6} height={h - 8} fill="none" stroke="#ff3b2a" strokeWidth={1} opacity={0.5} />
      <rect x={x} y={y} width={w} height={3} fill="#2a2c31" />
      <rect x={x} y={y + h - 3} width={w} height={3} fill="#2a2c31" />
    </g>
  );
}

/** 뼈대 안쪽: 대각선 메인보드와 부품, 팬, 파워와 차폐판, 드라이브 칸 */
function ConquerInside(): ReactNode {
  return (
    <g>
      {/* 안쪽 어둠과 팬 빛 */}
      <path d="M48 96 L72 84 L300 84 L362 134 L362 300 L334 344 L72 344 L48 324 Z" fill="#0c0d10" />

      {/* 위 흡기 팬(뚜껑 아래) */}
      <EdgeFan x={150} y={86} w={70} h={14} />
      <EdgeFan x={226} y={86} w={70} h={14} />

      {/* 대각선으로 세운 메인보드 */}
      <g transform={CONQUER_TRAY}>
        <rect x={-70} y={-86} width={140} height={172} fill="#202227" />
        <rect x={-65} y={-81} width={130} height={162} rx={2} fill="#111215" />
        {/* 뒤 I/O 덮개와 전원부 방열판 */}
        <path d="M-65 -81 L-40 -81 L-40 -20 L-65 -12 Z" fill="#2c2e33" />
        <rect x={-36} y={-78} width={58} height={14} fill="#26282c" />
        <rect x={-36} y={-78} width={58} height={3} fill={FRAME_LIGHT} />
        {/* CPU 쿨러: 타워 방열판과 팬 */}
        <rect x={-30} y={-62} width={54} height={60} fill="#8e939b" />
        {range(12).map((i) => (
          <rect key={i} x={-30} y={-60 + i * 5} width={54} height={1.4} fill="#5e636b" />
        ))}
        <Fan cx={-3} cy={-32} r={24} frame="#141518" blade="#2a2c31" bladeEdge="#3f4249" blades={7} />
        {/* 메모리 4개 */}
        {range(4).map((i) => (
          <rect key={i} x={32 + i * 7} y={-62} width={4} height={56} rx={1} fill="#2f3137" />
        ))}
        {/* 칩셋 방열판 */}
        <rect x={20} y={28} width={36} height={30} fill="#26282c" />
        <rect x={20} y={28} width={36} height={3} fill={FRAME_LIGHT} />
        {/* 가로로 꽂은 그래픽카드: 옆면 덮개와 주황 띠 */}
        <rect x={-62} y={4} width={164} height={22} rx={3} fill="#2a2c31" />
        <rect x={-62} y={4} width={164} height={3} fill="#b8bdc4" />
        <rect x={-50} y={18} width={140} height={2} fill={ORANGE} />
        <rect x={-62} y={26} width={164} height={6} fill="#16171a" />
        {/* 뒤 확장 슬롯 7개 */}
        {range(7).map((i) => (
          <rect key={i} x={-80} y={-6 + i * 12} width={14} height={8} rx={1} fill="#25272b" />
        ))}
      </g>

      {/* 앞 흡기 팬 두 개(옆에서 본 모습) */}
      <EdgeFan x={340} y={150} w={16} h={72} />
      <EdgeFan x={340} y={228} w={16} h={72} />

      {/* 뒤 아래 드라이브 칸 */}
      <rect x={66} y={300} width={84} height={40} rx={2} fill="#17181c" stroke={FRAME_EDGE} strokeWidth={1} />
      {range(3).map((i) => (
        <rect key={i} x={72} y={305 + i * 12} width={72} height={8} rx={1} fill="#2a2c31" />
      ))}

      {/* 앞쪽 파워와 비스듬한 알루미늄 차폐판 */}
      <rect x={236} y={302} width={98} height={42} rx={2} fill="#141518" />
      <rect x={236} y={302} width={98} height={4} fill="#26282c" />
      {range(9).map((i) => (
        <rect key={i} x={244 + i * 10} y={312} width={5} height={26} rx={1} fill="#1f2125" />
      ))}
      <path d="M216 300 L344 272 L350 282 L224 310 Z" fill="#24262b" />
      <path d="M216 300 L344 272 L345 275 L217 303 Z" fill={FRAME_LIGHT} />
    </g>
  );
}

/** 바깥 뼈대: 뒤·위·앞·바닥 알루미늄 테두리와 각진 절개부, 다리 */
function ConquerFrame(): ReactNode {
  return (
    <g>
      {/* 테두리: 바깥 윤곽에서 안쪽 창을 뺀다 */}
      <path
        fillRule="evenodd"
        fill={FRAME}
        stroke={FRAME_EDGE}
        strokeWidth={1.2}
        d="M24 92 L56 62 L316 62 L388 122 L388 318 L352 370 L56 370 L24 338 Z
           M48 96 L72 84 L300 84 L362 134 L362 300 L334 344 L72 344 L48 324 Z"
      />
      {/* 뒤 기둥의 각진 절개부 */}
      <path d="M30 120 L42 110 L42 160 L30 172 Z" fill="#0b0c0e" />
      <path d="M30 196 L42 184 L42 260 L30 272 Z" fill="#0b0c0e" />
      {/* 앞 기둥의 각진 절개부(팬 바람길) */}
      <path d="M368 150 L382 140 L382 200 L368 212 Z" fill="#0b0c0e" />
      <path d="M368 226 L382 214 L382 262 L368 274 Z" fill="#0b0c0e" />
      {/* 바닥 띠의 절개부 */}
      <path d="M150 352 L230 352 L222 362 L158 362 Z" fill="#0b0c0e" />
      {/* 모서리 빛 */}
      <path d="M24 92 L56 62 L316 62 L388 122" fill="none" stroke="#7d828b" strokeWidth={1.4} opacity={0.8} />

      {/* 경첩으로 여는 위 뚜껑: 위 팬 위 절개부, 앞 비스듬한 면의 포트 */}
      <path d="M52 54 L318 54 L396 118 L388 124 L314 64 L56 64 Z" fill="#202227" />
      <path d="M52 54 L318 54 L396 118" fill="none" stroke="#8a8f98" strokeWidth={1.2} />
      <rect x={156} y={57} width={134} height={4} rx={1} fill="#0b0c0e" />
      <circle cx={64} cy={59} r={4} fill="#0e0f11" stroke={FRAME_LIGHT} strokeWidth={1} />

      {/* 넓은 다리: 뒤와 앞, 뼈대와 유리를 함께 잡는다 */}
      <path d="M8 368 L132 368 L124 384 L14 384 Z" fill={FRAME} stroke={FRAME_EDGE} strokeWidth={1} />
      <path d="M262 368 L340 368 L398 368 L392 384 L270 384 Z" fill={FRAME} stroke={FRAME_EDGE} strokeWidth={1} />
      <rect x={14} y={384} width={110} height={3} rx={1} fill="#0a0a0b" />
      <rect x={270} y={384} width={122} height={3} rx={1} fill="#0a0a0b" />
      {[
        [40, 376],
        [100, 376],
        [292, 376],
        [366, 376],
      ].map(([cx, cy]) => (
        <circle key={cx} cx={cx} cy={cy} r={3} fill="#0d0e10" stroke={FRAME_LIGHT} strokeWidth={0.8} />
      ))}
    </g>
  );
}

/** 짙은 5mm 강화유리: 귀퉁이 나사로 띄워 단다 */
function ConquerGlass(): ReactNode {
  return (
    <g>
      <path
        d="M42 98 L70 78 L302 78 L370 132 L370 304 L338 352 L70 352 L42 330 Z"
        fill="#1b2431"
        fillOpacity={0.22}
        stroke="#a9b8c8"
        strokeOpacity={0.5}
        strokeWidth={1.3}
      />
      <path d="M88 82 L130 82 L62 320 L48 310 Z" fill="#ffffff" opacity={0.05} />
      <path d="M150 82 L168 82 L96 348 L80 348 Z" fill="#ffffff" opacity={0.03} />
      {[
        [62, 96],
        [296, 92],
        [356, 300],
        [62, 334],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r={6} fill="#0e0f11" />
          <circle cx={cx} cy={cy} r={6} fill="none" stroke="#3d4046" strokeWidth={1} />
          <circle cx={cx} cy={cy} r={2.2} fill="#2e3035" />
        </g>
      ))}
    </g>
  );
}

/** 유리 바깥에 겹쳐 단 두툼한 알루미늄 판: 앞 위를 덮는 후드, 뒤 날개, 앞 아래의 주황 판 */
function ConquerSlabs(): ReactNode {
  return (
    <g>
      {/* 앞 위 후드: 위 뚜껑에서 앞으로 꺾여 내려오는 각진 판 */}
      <path d="M196 44 L322 44 L400 110 L400 214 L384 226 L378 140 L314 82 L208 82 Z" fill="#24262b" stroke={FRAME_EDGE} strokeWidth={1} />
      <path d="M196 44 L322 44 L400 110 L392 116 L318 52 L202 52 Z" fill="#3a3d44" />
      <path d="M196 44 L322 44 L400 110" fill="none" stroke="#9ba0a8" strokeWidth={1.4} />
      <path d="M384 226 L378 140 L314 82 L208 82" fill="none" stroke="#000" strokeWidth={1.2} opacity={0.5} />
      {/* 후드의 각진 절개부: 위 팬 바람길 */}
      <path d="M232 60 L300 60 L310 70 L242 70 Z" fill="#0b0c0e" />
      <path d="M330 78 L360 104 L360 120 L330 94 Z" fill="#0b0c0e" />
      {/* 앞 포트: 후드 앞 비스듬한 면 */}
      <g transform="translate(346 70) rotate(40.2)">
        <rect x={0} y={-2} width={12} height={4} rx={1} fill="#0b0c0e" />
        <rect x={16} y={-2} width={12} height={4} rx={1} fill="#0b0c0e" />
        <circle cx={36} cy={0} r={2} fill="#0b0c0e" />
        <circle cx={44} cy={0} r={2} fill="#0b0c0e" />
      </g>
      {[
        [214, 74],
        [372, 130],
      ].map(([cx, cy]) => (
        <circle key={cx} cx={cx} cy={cy} r={3.5} fill="#0e0f11" stroke={FRAME_LIGHT} strokeWidth={1} />
      ))}

      {/* 뒤 날개: 뒤 기둥 바깥으로 비스듬히 튀어나온 판 */}
      <path d="M6 176 L40 150 L48 150 L48 300 L40 310 L6 336 Z" fill="#202227" stroke={FRAME_EDGE} strokeWidth={1} />
      <path d="M6 176 L40 150 L48 150 L14 178 L14 330 L6 336 Z" fill="#33363c" />
      <path d="M22 196 L36 186 L36 230 L22 240 Z M22 256 L36 246 L36 290 L22 300 Z" fill="#0b0c0e" />

      {/* 대비를 주는 주황 알루미늄 판: 앞 아래에서 앞 다리로 이어진다 */}
      <path d="M296 354 L372 296 L400 296 L400 332 L356 384 L284 384 Z" fill={ORANGE} />
      <path d="M296 354 L372 296 L400 296 L398 302 L374 302 L300 358 Z" fill="#ffb27a" />
      <path d="M356 384 L400 332 L400 340 L362 386 Z" fill={ORANGE_DARK} />
      <path d="M318 360 L362 326 L384 326 L340 360 Z" fill={ORANGE_DARK} opacity={0.7} />
      <circle cx={386} cy={312} r={3.5} fill="#0e0f11" stroke={ORANGE_DARK} strokeWidth={1} />
    </g>
  );
}

/** 상품 카드용 쿠거 CONQUER: 안을 채운 조립 PC와 주황 팬 빛 */
export function cougarConquer(): ReactNode {
  return (
    <g transform="translate(5 -2) scale(0.47)">
      <ellipse cx={200} cy={390} rx={196} ry={7} fill="#000" opacity={0.45} />
      <ConquerInside />
      <ConquerFrame />
      <ConquerGlass />
      <ConquerSlabs />
    </g>
  );
}
