import type { ReactNode } from "react";
import { range } from "./parts";

/*
 * 아스텔앤컨 AK120(2012)을 앞에서 본 모습. 좌표는 500×500이고 상품 카드 칸(200×200)에 맞춰 줄여 그린다.
 * 제품 사진의 비율(폭 5.9 : 깊이 10.7)을 따라 길쭉하고 얇은 직육면체로 그렸다.
 * - 몸체: 검은빛 티타늄 알루미늄 절삭 본체. 가장자리에 모따기 반사가 가늘게 흐르고, 앞면 아래쪽은 헤어라인으로 결이 보인다.
 * - 앞면 위쪽: 2.4인치 세로 터치스크린과 검은 유리. 유리 가장자리는 얇게 모따기 되어 있고 대각선 반사가 지나간다.
 * - 오른쪽 옆: 위쪽에 볼륨 휠이 몸체 밖으로 튀어나온다. 가로 홈이 파인 검은 휠에 붉은 띠를 둘렀다.
 * - 왼쪽 옆: 재생·이전·다음 버튼 세 개가 위아래로 늘어선다.
 * - 윗면: 앞쪽 가장자리에 마이크로 USB 홈과 헤드폰 출력 구멍 둘(라인아웃·이어폰)이 보인다.
 * 로고와 상표 문양은 그리지 않는다. 그라데이션 대신 면을 겹쳐 명암을 낸다(공통 조각 설명 참조).
 */

const BODY = "#17181b";
const CHAMFER = "#43464d";
const CHAMFER_LIGHT = "#7b7f88";
const FACE = "#2a2c31";
const GLASS = "#050506";
const RED = "#c8261d";

/** 앞면: 몸체 바깥 모따기, 앞판, 아래쪽 헤어라인 */
function Body(): ReactNode {
  return (
    <g>
      {/* 윗면(앞에서 살짝 위에서 본 면): 윗 모따기와 단자 구멍 */}
      <path d="M146 26 L354 26 Q 370 26 370 44 L370 56 L130 56 L130 44 Q 130 26 146 26 Z" fill="#1d1f23" />
      <path d="M146 26 L354 26 Q 370 26 370 40 L130 40 Q 130 26 146 26 Z" fill={CHAMFER_LIGHT} opacity={0.4} />
      <path d="M146 27 L354 27" stroke="#b4b8c0" strokeWidth={1.2} opacity={0.5} />
      <rect x={178} y={39} width={44} height={8} rx={4} fill="#050506" />
      <rect x={181} y={41} width={38} height={2} rx={1} fill="#4a4d54" opacity={0.7} />
      <ellipse cx={262} cy={43} rx={7} ry={4} fill="#050506" />
      <ellipse cx={262} cy={42} rx={4.2} ry={2} fill="#2b2d32" />
      <ellipse cx={310} cy={43} rx={7} ry={4} fill="#050506" />
      <ellipse cx={310} cy={42} rx={4.2} ry={2} fill="#2b2d32" />
      {/* 몸체 바깥 */}
      <rect x={130} y={48} width={240} height={424} rx={24} fill={BODY} />
      {/* 옆 가장자리 모따기: 왼쪽은 밝게, 오른쪽은 어둡게 */}
      <rect x={130} y={48} width={240} height={424} rx={24} fill="none" stroke={CHAMFER} strokeWidth={2} />
      <path d="M131 80 L131 440" stroke={CHAMFER_LIGHT} strokeWidth={1.4} opacity={0.8} />
      <path d="M369 80 L369 440" stroke="#8c9098" strokeWidth={1} opacity={0.45} />
      <path d="M150 471 L350 471" stroke={CHAMFER_LIGHT} strokeWidth={1.4} opacity={0.4} />
      {/* 앞판 */}
      <rect x={138} y={54} width={224} height={412} rx={18} fill={FACE} />
      <path d="M138 290 L362 290 L362 448 Q 362 466 344 466 L156 466 Q 138 466 138 448 Z" fill="#000000" opacity={0.04} />
      <path d="M138 330 L362 330 L362 448 Q 362 466 344 466 L156 466 Q 138 466 138 448 Z" fill="#000000" opacity={0.04} />
      <path d="M138 380 L362 380 L362 448 Q 362 466 344 466 L156 466 Q 138 466 138 448 Z" fill="#000000" opacity={0.04} />
      <path d="M138 425 L362 425 L362 448 Q 362 466 344 466 L156 466 Q 138 466 138 448 Z" fill="#000000" opacity={0.04} />
      {/* 아래쪽 헤어라인: 가는 세로 결 */}
      {range(44).map((i) => (
        <path
          key={i}
          d={`M${146 + i * 4.9} 272 L${146 + i * 4.9} 458`}
          stroke={i % 3 === 0 ? "#ffffff" : "#000000"}
          strokeWidth={0.6}
          opacity={i % 3 === 0 ? 0.07 : 0.12}
        />
      ))}
      {/* 앞판 아래쪽 모서리 반사 */}
      <path d="M156 463 L344 463" stroke="#ffffff" strokeWidth={1} opacity={0.12} />
    </g>
  );
}

/** 2.4인치 터치스크린: 4:3 가로 화면이 앞면 위쪽에 앉고, 아래쪽 검은 유리 테두리가 더 넓다 */
function Screen(): ReactNode {
  return (
    <g>
      <rect x={144} y={62} width={212} height={204} rx={10} fill={GLASS} />
      <rect x={144} y={62} width={212} height={204} rx={10} fill="none" stroke="#4a4d54" strokeWidth={1.2} />
      {/* 화면 안: 어두운 바탕에 따뜻한 빛과 별가루(시작 화면 느낌, 글자 없음) */}
      <rect x={152} y={70} width={196} height={148} rx={4} fill="#08090c" />
      <ellipse cx={250} cy={150} rx={48} ry={18} fill="#d9a441" opacity={0.09} />
      <path d="M186 146 L250 143 L314 146 L250 149 Z" fill="#f3d9a0" opacity={0.35} />
      {[
        [170, 90],
        [330, 100],
        [196, 120],
        [300, 84],
        [226, 96],
        [172, 196],
        [334, 190],
        [286, 204],
        [214, 206],
        [262, 82],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={1.2} fill="#f3d9a0" opacity={0.6} />
      ))}
      <path d="M268 98 L270 104 L276 106 L270 108 L268 114 L266 108 L260 106 L266 104 Z" fill="#f3d9a0" opacity={0.5} />
      {/* 유리 위 대각선 반사 */}
      <path d="M146 80 L262 62 L146 200 Z" fill="#ffffff" opacity={0.06} />
      <path d="M350 62 L354 62 L354 100 L300 266 L250 266 Z" fill="#ffffff" opacity={0.035} />
      <path d="M156 66 L330 66" stroke="#ffffff" strokeWidth={1} opacity={0.3} strokeLinecap="round" />
    </g>
  );
}

/** 오른쪽 옆 볼륨 휠(몸체 밖으로 튀어나옴) */
function VolumeWheel(): ReactNode {
  return (
    <g transform="translate(0 18)">
      <path d="M368 64 Q 382 92 378 140 L368 196 Z" fill="#17181b" />
      <path d="M370 66 Q 380 92 377 138" fill="none" stroke="#5a5d64" strokeWidth={1} opacity={0.6} />
      <rect x={364} y={96} width={12} height={52} fill="#0d0d0f" />
      <rect x={370} y={70} width={20} height={68} rx={6} fill="#17181b" />
      {range(10).map((i) => (
        <rect key={i} x={371} y={77 + i * 6} width={18} height={2} fill={i % 2 ? "#3a3c42" : "#0b0b0d"} />
      ))}
      {/* 붉은 띠 */}
      <rect x={370} y={100} width={20} height={6} fill={RED} />
      <rect x={370} y={100} width={20} height={1.6} fill="#ff6a5c" opacity={0.6} />
      {/* 둥근 윗머리 반사와 오른쪽 가장자리 빛 */}
      <rect x={372} y={71} width={16} height={2.5} rx={1.2} fill="#8c9098" opacity={0.55} />
      <rect x={388.6} y={76} width={1.2} height={56} fill="#8c9098" opacity={0.5} />
    </g>
  );
}

/** 왼쪽 옆 버튼 세 개 */
function SideButtons(): ReactNode {
  return (
    <g>
      {[150, 192, 234].map((y) => (
        <g key={y}>
          <rect x={121} y={y} width={11} height={26} rx={4} fill="#0d0d0f" />
          <rect x={121} y={y} width={5} height={26} rx={2.5} fill="#3a3c42" />
          <rect x={122} y={y + 2} width={1.4} height={22} fill="#9a9ea6" opacity={0.6} />
        </g>
      ))}
    </g>
  );
}

/** 상품 카드용 AK120 */
export function astellKernAk120(): ReactNode {
  return (
    <g transform="translate(0 4) scale(0.4)">
      <ellipse cx={254} cy={484} rx={146} ry={8} fill="#000" opacity={0.45} />
      <Body />
      <Screen />
      <SideButtons />
      <VolumeWheel />
    </g>
  );
}
