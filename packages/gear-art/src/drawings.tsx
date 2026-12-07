// 종류별 선 그림 모음(kind → 그림 함수). 실사풍 그림(models)이 없는 상품과 그림 자리 대체에 쓴다.
// 모두 200×200 좌표계에 currentColor 선과 강조색(a)으로 그린다.
// 그림이 돌려주는 요소 타입
import type { ReactNode } from "react";
/**
 * 상품 그림. 모두 200×200 좌표에 선 위주로 그린다.
 * 로고, 엠블럼, 상표 문양은 넣지 않는다.
 * a = 강조 색, v = 모양 변형
 */

export type Drawing = (a: string, v?: string) => ReactNode;

/** 0부터 n-1까지 정수 배열(반복해서 같은 모양을 늘어놓을 때 쓴다) */
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** CPU: 정사각 패키지와 가운데 방열판(강조색) */
const cpu: Drawing = (a, v) => (
  <>
    <rect x="45" y="45" width="110" height="110" rx="6" />
    <rect x="70" y="70" width="60" height="60" rx="4" fill={a} fillOpacity="0.18" stroke={a} />
    {/* v가 "lga"면 아래쪽에 접점(원), 아니면 핀을 위아래로 그린다. */}
    {v === "lga"
      ? range(9).map((i) => <circle key={i} cx={58 + i * 10.5} cy="56" r="1.4" fill="currentColor" stroke="none" />)
      : range(7).map((i) => <path key={i} d={`M${62 + i * 13} 45 v-10 M${62 + i * 13} 155 v10`} />)}
    {/* 핀 방식이면 좌우에도 핀을 그린다. */}
    {v !== "lga" && range(7).map((i) => <path key={`s${i}`} d={`M45 ${62 + i * 13} h-10 M155 ${62 + i * 13} h10`} />)}
    {/* 한 모서리의 삼각 표시 */}
    <path d="M52 148 l8 -8" stroke={a} />
    {/* 방열판 위의 글줄 모양 선 */}
    <path d="M82 92 h36 M82 100 h24 M82 108 h30" strokeWidth="1.5" />
  </>
);

/** 메인보드: 크기를 변형(matx)에 따라 정하고 가운데에 놓는다. */
const mainboard: Drawing = (a, v) => {
  // matx는 작은 판, 기본은 ATX 크기
  const w = v === "matx" ? 120 : 140;
  const h = v === "matx" ? 130 : 160;
  const x = 100 - w / 2;
  const y = 100 - h / 2;
  // CPU 소켓, 램 슬롯 네 줄
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx="4" />
      <rect x={x + 18} y={y + 18} width="40" height="40" rx="2" stroke={a} />
      <rect x={x + 26} y={y + 26} width="24" height="24" fill={a} fillOpacity="0.25" stroke="none" />
      {range(4).map((i) => (
        <rect key={i} x={x + w - 34 + i * 7} y={y + 12} width="4" height="62" fill="currentColor" fillOpacity="0.2" />
      ))}
      {/* PCIe 슬롯, M.2 슬롯, 점선 칩셋 자리 */}
      <rect x={x + 10} y={y + h - 62} width={w - 20} height="7" stroke={a} />
      <rect x={x + 10} y={y + h - 34} width={w - 40} height="5" />
      <rect x={x + 22} y={y + 72} width="60" height="12" rx="2" strokeDasharray="3 3" />
      {/* 왼쪽 I/O 패널 */}
      <path d={`M${x} ${y + 24} h-6 v24 h6`} />
      {/* 아래쪽 헤더 핀 */}
      {range(5).map((i) => (
        <circle key={`c${i}`} cx={x + 70 + i * 8} cy={y + h - 14} r="2.5" />
      ))}
    </>
  );
};

/** 메모리: 모듈 두 장 */
const memory: Drawing = (a, v) => (
  <>
    {/* 위·아래 두 장의 y 위치 */}
    {[0, 1].map((n) => {
      const y = 62 + n * 46;
      return (
        <g key={n}>
          {/* 기판 모양(가운데가 파인 접점부) */}
          <path d={`M30 ${y} h140 v26 h-66 v4 h-8 v-4 h-66 z`} />
          {/* 메모리 칩 여덟 개 */}
          {range(8).map((i) => (
            <rect key={i} x={38 + i * 16} y={y + 6} width="11" height="12" fill={a} fillOpacity="0.3" stroke="none" />
          ))}
          {/* rgb 변형이면 윗면에 강조색 띠를 더한다. */}
          {v === "rgb" && <path d={`M30 ${y - 6} h140`} stroke={a} strokeWidth="4" strokeLinecap="round" />}
          {/* 아래쪽 접점 핀 */}
          {range(18).map((i) => (
            <path key={`p${i}`} d={`M${34 + i * 7.6} ${y + 26} v4`} strokeWidth="1.2" />
          ))}
        </g>
      );
    })}
  </>
);

/** 그래픽카드: 변형에 따라 팬이 2개(dual) 또는 3개 */
const gpu: Drawing = (a, v) => {
  const fans = v === "dual" ? 2 : 3;
  const width = v === "dual" ? 128 : 170;
  const x = 100 - width / 2;
  // 팬 하나가 차지하는 폭
  const fanGap = width / fans;
  return (
    <>
      {/* 카드 몸체 */}
      <rect x={x} y="62" width={width} height="72" rx="8" />
      {/* 팬마다 바깥 원, 가운데 허브, 날개 일곱 장 */}
      {range(fans).map((i) => {
        const cx = x + fanGap * i + fanGap / 2;
        return (
          <g key={i}>
            <circle cx={cx} cy="98" r="26" />
            <circle cx={cx} cy="98" r="7" fill={a} stroke={a} />
            {range(7).map((b) => (
              <path key={b} d={`M${cx} 98 q 10 -8 0 -22`} transform={`rotate(${b * (360 / 7)} ${cx} 98)`} strokeWidth="1.5" />
            ))}
          </g>
        );
      })}
      {/* 아래쪽 PCIe 단자 */}
      <path d={`M${x + 16} 134 v10 h${width * 0.55} v-10`} stroke={a} />
      {/* 왼쪽 브래킷 */}
      <path d={`M${x} 70 h-8 v56 h8`} />
    </>
  );
};

/** 저장장치(SSD): 가로로 긴 판 위에 칩 세 개 */
const storage: Drawing = (a) => (
  <>
    {/* 몸체와 왼쪽 커넥터 */}
    <rect x="22" y="80" width="156" height="40" rx="3" />
    <path d="M22 88 h-6 v24 h6" />
    {range(10).map((i) => (
      <path key={i} d={`M${18} ${90 + i * 2} h-0`} />
    ))}
    {/* 낸드 칩 중 하나만 강조색 */}
    <rect x="40" y="88" width="30" height="24" fill={a} fillOpacity="0.3" stroke={a} />
    <rect x="80" y="88" width="24" height="24" />
    <rect x="112" y="88" width="24" height="24" />
    {/* 오른쪽 상태 표시 원 */}
    <circle cx="166" cy="100" r="5" />
    <path d="M44 128 h40" strokeWidth="1.5" />
  </>
);

/** 파워서플라이: sfx 변형은 작게 */
const psu: Drawing = (a, v) => {
  const size = v === "sfx" ? 100 : 130;
  const x = 100 - size / 2;
  const y = 100 - (size * 0.72) / 2;
  const h = size * 0.72;
  // 몸체, 팬(동심원), 케이블 단자
  return (
    <>
      <rect x={x} y={y} width={size} height={h} rx="5" />
      <circle cx={x + size * 0.42} cy={y + h / 2} r={h * 0.36} />
      {range(5).map((i) => (
        <circle key={i} cx={x + size * 0.42} cy={y + h / 2} r={h * (0.08 + i * 0.065)} strokeWidth="1" />
      ))}
      <rect x={x + size * 0.8} y={y + 12} width={size * 0.12} height={h * 0.4} fill={a} fillOpacity="0.3" stroke={a} />
      <path d={`M${x + size * 0.8} ${y + h - 14} h${size * 0.12}`} />
    </>
  );
};

/** 케이스: 변형(open, itx, wood)에 따라 모양이 다르다. */
const pcCase: Drawing = (a, v) => {
  // 오픈 프레임: 기울어진 판 위에 부품을 드러낸 구조
  if (v === "open") {
    return (
      <>
        <path d="M60 30 L150 42 L150 168 L60 156 Z" />
        <path d="M60 30 L44 40 L44 166 L60 156" />
        <path d="M150 168 L170 176 M60 156 L40 178" stroke={a} strokeWidth="4" strokeLinecap="round" />
        <path d="M150 42 L170 30" stroke={a} strokeWidth="4" strokeLinecap="round" />
        <rect x="76" y="58" width="52" height="60" transform="skewY(7.6)" strokeWidth="1.5" />
        <path d="M74 136 L136 144 L136 158 L74 150 Z" fill={a} fillOpacity="0.22" stroke={a} />
        <circle cx="100" cy="80" r="11" strokeWidth="1.5" />
      </>
    );
  }
  // 일반 케이스: itx는 작고 낮게, 기본은 세로로 길게
  const w = v === "itx" ? 110 : 96;
  const h = v === "itx" ? 96 : 150;
  const x = 100 - w / 2;
  const y = 100 - h / 2;
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx="6" />
      {/* wood 변형은 나무 패널 결을 세로 선으로 그린다. */}
      {v === "wood" ? (
        range(9).map((i) => <path key={i} d={`M${x + 10 + i * 9} ${y + 10} v${h - 20}`} stroke={a} strokeWidth="5" strokeOpacity="0.55" />)
      ) : (
        <rect x={x + 10} y={y + 10} width={w - 20} height={h - 20} rx="3" fill={a} fillOpacity="0.12" stroke={a} />
      )}
      {/* 전원 버튼 */}
      <circle cx={x + w - 14} cy={y + 8} r="2.5" fill="currentColor" stroke="none" />
      {/* 아래 다리 */}
      <path d={`M${x + 8} ${y + h} v8 M${x + w - 8} ${y + h} v8`} />
    </>
  );
};

/** 쿨러: 양쪽 방열 핀 타워 사이에 팬 */
const cooler: Drawing = (a) => (
  <>
    {[48, 112].map((x) => (
      <g key={x}>
        <rect x={x} y="40" width="40" height="100" rx="3" />
        {/* 방열 핀 줄 */}
        {range(11).map((i) => (
          <path key={i} d={`M${x} ${48 + i * 8.5} h40`} strokeWidth="1" />
        ))}
      </g>
    ))}
    <rect x="86" y="54" width="28" height="74" rx="4" fill={a} fillOpacity="0.25" stroke={a} />
    {/* 아래쪽 히트파이프 */}
    <path d="M92 140 v18 M100 140 v18 M108 140 v18" />
    <rect x="80" y="156" width="40" height="10" rx="2" />
  </>
);

/** 키보드: 본체와 키 네 줄 */
const keyboard: Drawing = (a) => (
  <>
    <rect x="16" y="62" width="168" height="78" rx="8" />
    {range(4).map((row) =>
      // 아래 줄(스페이스 줄)은 키 4개, 나머지는 12개
      range(row === 3 ? 4 : 12).map((col) => {
        if (row === 3) {
          // 스페이스 줄은 키마다 폭과 위치가 다르다.
          const widths = [20, 20, 76, 20];
          const offsets = [26, 50, 74, 154];
          return <rect key={`${row}-${col}`} x={offsets[col]} y={72 + row * 16} width={widths[col]} height="11" rx="2" />;
        }
        // 왼쪽 위 키만 강조색
        const accent = row === 0 && col === 0;
        return (
          <rect
            key={`${row}-${col}`}
            // 셋째 줄은 살짝 밀어 실제 키보드처럼 어긋나게 한다.
            x={26 + col * 12.6 + (row === 2 ? 4 : 0)}
            y={72 + row * 16}
            width="9.5"
            height="11"
            rx="2"
            fill={accent ? a : "none"}
            stroke={accent ? a : "currentColor"}
          />
        );
      }),
    )}
    {/* 위로 휘어 나가는 점선(케이블) */}
    <path d="M100 62 q 0 -20 30 -30" strokeDasharray="4 3" />
  </>
);

/** 노트북: wide 변형은 화면이 넓다. */
const laptop: Drawing = (a, v) => {
  const w = v === "wide" ? 150 : 132;
  const x = 100 - w / 2;
  return (
    <>
      {/* 화면 틀과 안쪽 화면 */}
      <rect x={x} y="44" width={w} height="90" rx="6" />
      <rect x={x + 8} y="52" width={w - 16} height="74" rx="2" fill={a} fillOpacity="0.16" stroke={a} />
      {/* 아래쪽 본체 */}
      <path d={`M${x - 16} 140 h${w + 32} l-8 10 h-${w + 16} z`} />
      {/* 힌지 홈 */}
      <path d={`M${100 - 14} 140 h28`} strokeWidth="1.5" />
      {/* 화면의 반사 줄 */}
      <path d={`M${x + 20} 70 l24 24 M${x + 30} 66 l40 40`} stroke={a} strokeWidth="1.2" strokeOpacity="0.6" />
    </>
  );
};

/** DAP(음악 플레이어): 변형이 walkman이면 워크맨형 */
const dap: Drawing = (a, v) => {
  // 둥근 모서리 바디, 위쪽 화면, 오른쪽 옆면 버튼, 아래쪽 단자의 워크맨형
  if (v === "walkman") {
    return (
      <>
        <rect x="64" y="22" width="72" height="156" rx="14" />
        <rect x="70" y="28" width="60" height="144" rx="10" stroke={a} strokeWidth="1.5" />
        <rect x="76" y="38" width="48" height="74" rx="3" fill={a} fillOpacity="0.16" stroke={a} />
        <path d="M136 58 h5 v14 h-5 M136 80 h5 v8 h-5 M136 94 h5 v8 h-5 M136 108 h5 v8 h-5" strokeWidth="2" />
        <path d="M86 128 h28 M86 138 h20" strokeWidth="1.5" />
        <circle cx="84" cy="164" r="4" />
        <circle cx="116" cy="164" r="5" fill={a} fillOpacity="0.5" stroke={a} />
        <path d="M84 90 q 16 -30 32 -6" stroke={a} strokeWidth="1.2" />
        <path d="M84 102 h32" strokeWidth="1" strokeDasharray="2 3" />
      </>
    );
  }
  // 기본형: 각진 바디와 큰 화면, 오른쪽 옆면 휠 버튼
  return (
    <>
      <path d="M62 26 h66 l10 10 v134 l-8 8 h-68 l-8 -8 v-136 z" />
      <rect x="66" y="36" width="64" height="96" rx="2" fill={a} fillOpacity="0.18" stroke={a} />
      <path d="M140 60 l10 -6 v40 l-10 -6" />
      <circle cx="74" cy="152" r="4" />
      <circle cx="90" cy="152" r="5" />
      <path d="M110 150 h20" />
      <path d="M78 110 q 20 -40 40 -10" stroke={a} strokeWidth="1.2" />
    </>
  );
};

/** 이어폰: iem(인이어) 변형은 좌우 한 쌍 */
const earphone: Drawing = (a, v) => {
  if (v === "iem") {
    return (
      <>
        {/* 오른쪽은 왼쪽을 좌우로 뒤집어 그린다. */}
        {[70, 130].map((cx, i) => (
          <g key={cx} transform={i ? `scale(-1 1) translate(-200 0)` : undefined}>
            <path d="M48 70 q 24 -24 46 0 q 8 30 -20 42 q -30 4 -26 -42 z" fill={a} fillOpacity="0.2" stroke={a} />
            <path d="M74 112 q 4 20 -4 40 q -6 18 30 30" />
          </g>
        ))}
      </>
    );
  }
  // 기본은 무선 이어폰 케이스와 이어버드 두 개
  return (
    <>
      <rect x="54" y="110" width="92" height="56" rx="26" />
      <path d="M54 136 h92" strokeWidth="1.2" />
      <circle cx="100" cy="124" r="3" fill={a} stroke="none" />
      {[74, 126].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="70" r="20" />
          <circle cx={cx} cy="70" r="8" fill={a} fillOpacity="0.35" stroke={a} />
        </g>
      ))}
    </>
  );
};

/** 헤드폰: 머리띠와 양쪽 이어컵 */
const headphone: Drawing = (a, v) => (
  <>
    <path d="M44 120 v-26 a56 56 0 0 1 112 0 v26" strokeWidth="5" />
    <path d="M54 100 a46 46 0 0 1 92 0" strokeWidth="1.2" />
    {[38, 162].map((cx) => (
      <g key={cx}>
        <rect x={cx - 18} y="104" width="36" height="58" rx="16" />
        {/* open 변형은 이어컵에 통기 줄을, 기본은 닫힌 이어컵(강조색)을 그린다. */}
        {v === "open" ? (
          range(5).map((i) => <path key={i} d={`M${cx - 10} ${116 + i * 8} h20`} stroke={a} strokeWidth="1.5" />)
        ) : (
          <rect x={cx - 11} y="114" width="22" height="38" rx="10" fill={a} fillOpacity="0.28" stroke={a} />
        )}
      </g>
    ))}
  </>
);

/** 게임기: tower 변형은 세로로 선 본체 */
const consoleDrawing: Drawing = (a, v) => {
  if (v === "tower") {
    return (
      <>
        <path d="M70 30 q -16 70 0 140 h22 v-140 z" />
        <path d="M130 30 q 16 70 0 140 h-22 v-140 z" />
        <rect x="92" y="30" width="16" height="140" fill={a} fillOpacity="0.3" stroke={a} />
        <path d="M60 176 h80" />
      </>
    );
  }
  // 기본은 휴대형: 가운데 화면 양옆에 컨트롤러(왼쪽 강조색, 오른쪽 파랑)
  return (
    <>
      <rect x="54" y="62" width="92" height="66" rx="4" />
      <rect x="62" y="70" width="76" height="50" rx="2" fill={a} fillOpacity="0.14" stroke={a} strokeWidth="1.5" />
      <rect x="18" y="58" width="34" height="74" rx="14" fill={a} fillOpacity="0.4" stroke={a} />
      {/* 오른쪽 컨트롤러 색은 고정한 파랑 */}
      <rect x="148" y="58" width="34" height="74" rx="14" fill="#2896ff" fillOpacity="0.4" stroke="#2896ff" />
      <circle cx="35" cy="80" r="6" />
      <circle cx="165" cy="108" r="6" />
      <path d="M30 108 h10 M35 103 v10" />
      {/* 오른쪽 컨트롤러의 버튼 네 개 위치 */}
      {[
        [160, 76],
        [170, 84],
        [160, 92],
        [150, 84],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.5" />
      ))}
    </>
  );
};

/** 자전거 */
const bicycle: Drawing = (a) => (
  // 삼각형 프레임의 접이식 자전거
  <>
    {/* 바퀴 두 개와 허브 */}
    <circle cx="52" cy="142" r="28" />
    <circle cx="148" cy="142" r="28" />
    <circle cx="52" cy="142" r="4" />
    <circle cx="148" cy="142" r="4" />
    {/* 프레임(강조색) */}
    <path d="M52 142 L104 40 L148 142 Z" stroke={a} strokeWidth="5" strokeLinejoin="round" fill="none" />
    {/* 안장과 핸들 */}
    <path d="M104 40 L92 32 M104 40 L118 36" strokeWidth="4" strokeLinecap="round" />
    <path d="M78 92 L60 84 h-12" strokeWidth="3" />
    <path d="M52 142 h96" strokeDasharray="4 4" strokeWidth="1.5" />
  </>
);

/** 오토바이: 바퀴 두 개와 강조색 차체 윤곽, 핸들 */
const motorcycle: Drawing = (a) => (
  <>
    <circle cx="46" cy="136" r="30" />
    <circle cx="156" cy="136" r="30" />
    <circle cx="46" cy="136" r="12" strokeWidth="1.5" />
    <circle cx="156" cy="136" r="12" strokeWidth="1.5" />
    {/* 차체(강조색) */}
    <path d="M46 136 L82 96 L124 92 L146 70 L170 76 L166 98 L156 136" fill={a} fillOpacity="0.22" stroke={a} strokeLinejoin="round" />
    {/* 시트와 연료통 선 */}
    <path d="M66 86 L104 74 L136 80" strokeWidth="3" />
    {/* 핸들 */}
    <path d="M146 70 L140 58 L160 60" />
    <path d="M90 104 h30 v18 h-30 z" strokeWidth="1.5" />
    <path d="M62 108 L44 102" strokeWidth="4" strokeLinecap="round" />
  </>
);

/** 자동차: supercar 변형은 낮고 긴 차체 */
const car: Drawing = (a, v) => {
  // 슈퍼카: 낮은 차체와 유리창, 바퀴
  if (v === "supercar") {
    return (
      <>
        <path d="M14 128 L30 108 L86 96 L118 76 L150 80 L186 106 L188 128 Z" fill={a} fillOpacity="0.22" stroke={a} strokeLinejoin="round" />
        <path d="M92 96 L120 82 L144 86 L160 102 Z" strokeWidth="1.5" />
        <path d="M30 116 L64 112 M150 112 L176 114" strokeWidth="1.5" />
        <circle cx="52" cy="130" r="18" />
        <circle cx="152" cy="130" r="18" />
        <circle cx="52" cy="130" r="7" />
        <circle cx="152" cy="130" r="7" />
        <path d="M14 140 h174" strokeWidth="1" strokeDasharray="3 4" />
      </>
    );
  }
  // 기본 세단: 높은 지붕, 창문 두 개, 범퍼
  return (
    <>
      <path d="M12 128 L16 108 L48 102 L76 78 L136 78 L162 102 L188 108 L190 128 Z" fill={a} fillOpacity="0.18" stroke={a} strokeLinejoin="round" />
      <path d="M58 102 L80 84 h28 v18 Z M114 84 h20 l18 18 h-38 Z" strokeWidth="1.5" />
      <path d="M12 116 h14 M176 116 h14" strokeWidth="3" />
      <circle cx="50" cy="130" r="17" />
      <circle cx="152" cy="130" r="17" />
      <circle cx="50" cy="130" r="7" />
      <circle cx="152" cy="130" r="7" />
      <path d="M12 142 h178" strokeWidth="1" strokeDasharray="3 4" />
    </>
  );
};

/** 모니터: 변형(superwide, ultrawide, 기본)에 따라 폭과 높이가 다르고 */
const monitor: Drawing = (a, v) => {
  const wide = v === "superwide" ? 186 : v === "ultrawide" ? 168 : 140;
  const h = v === "superwide" ? 54 : v === "ultrawide" ? 72 : 84;
  // flat이 아니면 가운데로 살짝 휜다(curve).
  const bend = v === "flat" ? 0 : 8;
  const x = 100 - wide / 2;
  const y = 112 - h;
  return (
    <>
      {/* 화면 외곽선(곡선) */}
      <path d={`M${x} ${y + bend} Q100 ${y - bend} ${x + wide} ${y + bend} V${y + h + bend} Q100 ${y + h - bend} ${x} ${y + h + bend} Z`} />
      {/* 화면 위 반사선(강조색) */}
      <path d={`M${x + 8} ${y + h * 0.7} Q100 ${y + h * 0.2} ${x + wide - 8} ${y + h * 0.5}`} stroke={a} strokeWidth="2" />
      {/* 스탠드 */}
      <path d="M100 116 V160 M70 166 L100 158 L130 166" />
    </>
  );
};

/** 시계: 줄, 케이스, 문자판 */
const watch: Drawing = (a, v) => (
  <>
    {/* 위·아래 가죽 줄 */}
    <path d="M78 20 h44 l-4 36 h-36 z M82 180 h36 l4 -36 h-44 z" />
    <circle cx="100" cy="100" r="48" />
    {/* bezel 변형은 강조색 베젤과 12시 표시를 더한다. */}
    {v === "bezel" && (
      <>
        <circle cx="100" cy="100" r="44" stroke={a} strokeWidth="5" />
        <path d="M100 52 l-4 -6 h8 z" fill={a} stroke="none" />
      </>
    )}
    {/* 문자판(검은 반투명) */}
    <circle cx="100" cy="100" r={v === "bezel" ? 38 : 42} fill="#000" fillOpacity="0.5" />
    {/* 시간 눈금 12개(3시간마다 길게) */}
    {range(12).map((i) => (
      <path
        key={i}
        d={`M100 ${v === "bezel" ? 64 : 60} v${i % 3 === 0 ? 8 : 4}`}
        transform={`rotate(${i * 30} 100 100)`}
        strokeWidth={i % 3 === 0 ? 2.5 : 1.5}
      />
    ))}
    {/* 시침, 분침 */}
    <path d="M100 100 L100 74" strokeWidth="3" />
    <path d="M100 100 L120 108" strokeWidth="3" />
    {/* 초침(강조색) */}
    <path d="M100 108 L100 66" stroke={a} strokeWidth="1.2" />
    <circle cx="100" cy="100" r="2.5" fill={a} stroke="none" />
    {/* 용두 */}
    <rect x="148" y="94" width="6" height="12" rx="1" />
  </>
);

/** 텐트 */
const tent: Drawing = (a) => (
  <>
    {/* 삼각 지붕과 몸체 */}
    <path d="M100 36 L170 112 V154 H30 V112 Z" />
    <path d="M30 112 H170" />
    <path d="M100 36 V28" strokeWidth="3" />
    {/* 입구(강조색) */}
    <path d="M82 154 L100 104 L118 154" stroke={a} strokeWidth="2" />
    {/* 줄(점선) */}
    <path d="M30 112 L8 158 M170 112 L192 158" strokeWidth="1" strokeDasharray="3 3" />
  </>
);

/** 마우스: 몸체, 버튼 구분선, 휠 */
const mouse: Drawing = (a) => (
  <>
    <path d="M100 40 C 132 40, 140 70, 140 108 C 140 146, 124 164, 100 164 C 76 164, 60 146, 60 108 C 60 70, 68 40, 100 40 Z" />
    <path d="M100 40 V92 M60 92 H140" />
    <rect x="96" y="56" width="8" height="18" rx="4" stroke={a} />
  </>
);

/** 스피커: 같은 모양 두 개(작은 원 하나와 큰 원 하나가 있는 상자) */
const speaker: Drawing = (a) => (
  <>
    {[34, 112].map((x) => (
      <g key={x}>
        <rect x={x} y="40" width="54" height="120" rx="6" />
        <circle cx={x + 27} cy="66" r="9" />
        <circle cx={x + 27} cy="116" r="20" />
        <circle cx={x + 27} cy="116" r="7" fill={a} fillOpacity="0.3" stroke={a} />
      </g>
    ))}
  </>
);

/** 마이크: 캡슐, 그릴 줄, 스탠드 */
const microphone: Drawing = (a) => (
  <>
    <rect x="80" y="30" width="40" height="80" rx="20" />
    {range(5).map((i) => (
      <path key={i} d={`M84 ${48 + i * 10} h32`} strokeWidth="1" />
    ))}
    <path d="M70 92 C 70 124, 130 124, 130 92 M100 118 V156 M76 162 h48" />
    <circle cx="100" cy="102" r="3" fill={a} stroke="none" />
  </>
);

/** 의자: 등받이, 좌판, 팔걸이, 가운데 기둥과 다리 */
const chair: Drawing = (a) => (
  <>
    <path d="M70 28 h60 l-6 74 h-48 z" />
    <path d="M80 40 h40 M80 56 h40 M82 72 h36" strokeWidth="1" />
    <path d="M60 110 h80 l-6 14 h-68 z" />
    <path d="M62 96 v20 M138 96 v20" stroke={a} />
    <path d="M100 124 V150 M100 150 L64 166 M100 150 L136 166 M100 150 V170" />
    <circle cx="64" cy="168" r="3" />
    <circle cx="136" cy="168" r="3" />
    <circle cx="100" cy="172" r="3" />
  </>
);

/** 책상: 상판, 양쪽 다리, 다리 안쪽의 강조색 막대 */
const desk: Drawing = (a) => (
  <>
    <rect x="18" y="74" width="164" height="12" rx="2" />
    <path d="M44 86 V160 M156 86 V160 M30 160 h28 M142 160 h28" />
    <rect x="40" y="104" width="8" height="40" fill={a} fillOpacity="0.25" stroke="none" />
    <rect x="152" y="104" width="8" height="40" fill={a} fillOpacity="0.25" stroke="none" />
    <rect x="150" y="86" width="16" height="6" rx="1" stroke={a} />
  </>
);

/** 모니터 암: 베이스, 관절 두 개, 모니터 판 */
const monitorArm: Drawing = (a) => (
  <>
    <path d="M40 164 h40 M60 164 V96 L110 70 L150 92" strokeWidth="5" />
    <circle cx="60" cy="96" r="5" stroke={a} />
    <circle cx="110" cy="70" r="5" stroke={a} />
    <rect x="146" y="70" width="24" height="44" rx="2" />
    <path d="M44 164 v10 h32 v-10" />
  </>
);

/** 조명: 아래 큰 몸체, 위 가로 막대, 둘을 잇는 점선(강조색) */
const lamp: Drawing = (a) => (
  <>
    <rect x="30" y="92" width="140" height="70" rx="3" />
    <rect x="44" y="64" width="112" height="10" rx="5" />
    <path d="M60 74 L40 152 M140 74 L160 152" stroke={a} strokeDasharray="4 4" />
    <rect x="94" y="74" width="12" height="20" />
  </>
);

/** 라이저 케이블: 그래픽카드를 메인보드와 다른 위치에 꽂게 하는 부품 */
const riser: Drawing = (a) => (
  // 메인보드에 꽂는 단자, 접히는 리본 케이블, 그래픽카드를 받는 슬롯
  <>
    <path d="M58 134 C 58 92, 142 108, 142 62" stroke={a} strokeOpacity="0.22" strokeWidth="26" strokeLinecap="butt" />
    <path d="M45 134 C 45 86, 129 100, 129 62 M71 134 C 71 98, 155 116, 155 62" strokeWidth="1.5" />
    <rect x="28" y="134" width="60" height="16" rx="2" />
    {range(6).map((i) => (
      <path key={i} d={`M${34 + i * 10} 150 v10`} stroke={a} strokeWidth="2" />
    ))}
    <rect x="110" y="40" width="64" height="22" rx="3" />
    <path d="M118 51 h48" strokeWidth="1.5" />
  </>
);

/** 운영체제 상자 */
const os: Drawing = (a) => (
  // 설치 메모리가 든 상자. 상표 문양 대신 빈 창 모양만 그린다.
  <>
    <path d="M52 44 h96 v124 h-96 z" />
    <path d="M52 44 l14 -12 h96 l-14 12 M148 44 l14 -12 v124 l-14 12" />
    <rect x="68" y="62" width="64" height="44" rx="3" fill={a} fillOpacity="0.15" stroke={a} />
    <path d="M68 76 h64" stroke={a} strokeWidth="1.5" />
    <rect x="86" y="122" width="28" height="34" rx="4" />
    <rect x="92" y="114" width="16" height="8" />
  </>
);

/** 신디사이저: 노브와 건반 */
const synth: Drawing = (a) => (
  <>
    <rect x="14" y="74" width="172" height="62" rx="5" />
    <rect x="24" y="82" width="34" height="14" rx="2" fill={a} fillOpacity="0.25" stroke={a} />
    {/* 노브 여섯 개 */}
    {range(6).map((i) => (
      <circle key={i} cx={74 + i * 16} cy="89" r="4.5" strokeWidth="1.5" />
    ))}
    <path d="M24 104 h152 v24 h-152 z" />
    {/* 건반 선 */}
    {range(18).map((i) => (
      <path key={i} d={`M${32 + i * 8} 104 v24`} strokeWidth="1" />
    ))}
    {/* 검은 건반 위치(옥타브 패턴) */}
    {[0, 1, 3, 4, 5, 7, 8, 10, 11, 12, 14, 15].map((i) => (
      <rect key={i} x={30 + i * 8} y="104" width="4" height="14" fill="currentColor" stroke="none" />
    ))}
    <path d="M40 136 v12 M160 136 v12" />
  </>
);

/** TV: 화면과 스탠드 */
const tv: Drawing = (a) => (
  <>
    <rect x="16" y="40" width="168" height="98" rx="3" />
    <path d="M26 112 Q 90 60, 172 70" stroke={a} strokeWidth="2" />
    <path d="M44 138 l-8 18 M156 138 l8 18 M76 162 h48" />
    <circle cx="100" cy="133" r="1.5" fill={a} stroke="none" />
  </>
);

/** 태블릿: 큰 화면 본체와 오른쪽 아래에 겹친 작은 기기 */
const tablet: Drawing = (a) => (
  <>
    <rect x="40" y="32" width="96" height="136" rx="10" />
    <rect x="48" y="44" width="80" height="112" rx="3" fill={a} fillOpacity="0.12" stroke={a} />
    <circle cx="88" cy="38" r="1.5" fill="currentColor" stroke="none" />
    <rect x="128" y="96" width="40" height="72" rx="8" />
    <path d="M136 106 h24 v52 h-24 z" strokeWidth="1.5" />
  </>
);

/** 앰프: 본체, 오른쪽 큰 볼륨 노브, 왼쪽 작은 노브와 표시창 */
const amp: Drawing = (a) => (
  <>
    <rect x="26" y="70" width="148" height="62" rx="6" />
    <circle cx="140" cy="101" r="17" />
    <path d="M140 101 L150 90" stroke={a} strokeWidth="3" />
    <circle cx="46" cy="113" r="5" />
    <circle cx="64" cy="113" r="5" />
    <rect x="40" y="84" width="58" height="12" rx="2" fill={a} fillOpacity="0.2" stroke={a} />
    <circle cx="112" cy="90" r="2.5" fill={a} stroke="none" />
    <path d="M36 132 v8 M164 132 v8" />
  </>
);

/** 선반: 얇고 긴 판과 양쪽 다리, 아래 점선 */
const shelf: Drawing = (a) => (
  <>
    <rect x="22" y="80" width="156" height="12" rx="2" />
    <path d="M36 92 V140 M164 92 V140 M28 140 h20 M152 140 h20" />
    <rect x="32" y="100" width="8" height="34" fill={a} fillOpacity="0.25" stroke="none" />
    <rect x="160" y="100" width="8" height="34" fill={a} fillOpacity="0.25" stroke="none" />
    <path d="M14 152 h172" strokeWidth="1.5" strokeDasharray="4 6" />
  </>
);

/** 데스크 액세서리 */
const accessory: Drawing = (a) => (
  // 데스크 매트 위의 트레이, 펜, 컵
  <>
    <rect x="16" y="112" width="168" height="52" rx="8" fill={a} fillOpacity="0.14" stroke={a} />
    <rect x="34" y="98" width="62" height="24" rx="5" />
    <path d="M44 110 h42" strokeWidth="1.5" />
    <path d="M112 132 L160 118" strokeWidth="4" />
    <path d="M128 64 h28 l-4 40 h-20 z" />
    <path d="M156 74 c 12 0, 12 18, 0 18" />
  </>
);

/** kind 이름과 그림 함수의 표. GearArtSvg가 이 표에서 찾는다. */
export const drawings: Record<string, Drawing> = {
  cpu,
  mainboard,
  memory,
  gpu,
  storage,
  psu,
  // case는 예약어라 변수 이름을 pcCase로 쓰고 키만 "case"로 둔다.
  case: pcCase,
  cooler,
  keyboard,
  monitor,
  laptop,
  dap,
  earphone,
  headphone,
  // console도 같은 이유로 consoleDrawing
  console: consoleDrawing,
  bicycle,
  motorcycle,
  car,
  watch,
  tent,
  mouse,
  speaker,
  microphone,
  chair,
  desk,
  // 하이픈이 들어간 키는 따옴표로 감싼다.
  "monitor-arm": monitorArm,
  lamp,
  riser,
  os,
  synth,
  tv,
  tablet,
  amp,
  shelf,
  accessory,
};
