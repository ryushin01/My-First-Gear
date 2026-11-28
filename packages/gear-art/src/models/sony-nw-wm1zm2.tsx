import type { ReactNode } from "react";
import { range } from "./parts";

/*
 * 소니 NW-WM1ZM2(워크맨 시그니처 시리즈)를 오른쪽 위에서 약간 내려다본 3/4 모습. 좌표는 500×500이고, 그림 틀(200×200)에는 0.4배로 넣는다.
 * 제품 사진(정면, 옆 버튼 쪽 비스듬한 컷)의 비율을 옮겼다: 본체 80.5×142.5×21mm → 앞면 190×338, 두께는 오른쪽 위(46,-18)로 눕혀 그린다.
 * - 본체: 금도금 무산소동 절삭 덩어리. 대각선·세로로 흐르는 부드러운 금빛 그라데이션, 모서리 모따기의 밝은 선, 가는 가공 결을 겹친다.
 * - 앞: 아주 얇은 금 테두리 안에 4.4인치 세로 화면. 검은 유리 안쪽 검은 베젤, 켜진 음악 화면, 비스듬한 유리 반사.
 * - 오른쪽 옆: 위에 전원 단추, 그 아래 파인 홈 안에 볼륨 +·−, 다음, 재생·일시정지, 이전 단추(얕게 솟은 금속 원반).
 * 로고와 상표 문양은 그리지 않는다. 아래면은 보이지 않아 단자는 그리지 않는다.
 * 그라데이션 id는 모두 "wm1zm2-"로 시작해 다른 그림과 겹치지 않는다(같은 그림이 여러 번 나와도 정의가 같다).
 */

const GOLD_HI = "#fff0b5";
const GOLD_DEEP = "#6c4c12";
const P = "wm1zm2-";
const url = (id: string): string => `url(#${P}${id})`;

/** 앞면 왼쪽 위 모서리와 크기, 두께 방향(오른쪽 위로 물러난다) */
const X0 = 118;
const Y0 = 100;
const W = 190;
const H = 338;
const R = 15;
const DX = 46;
const DY = -18;

/** 앞면 기준 좌표(x,y)에서 깊이 t(0~1)만큼 들어간 점 */
const at = (x: number, y: number, t: number): string => `${(x + DX * t).toFixed(1)} ${(y + DY * t).toFixed(1)}`;
const poly = (...pts: [number, number, number][]): string => `M${pts.map(([x, y, t]) => at(x, y, t)).join(" L")} Z`;

/** 둥근 사각형 길 */
const rr = (x: number, y: number, w: number, h: number, r: number): string =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;

type Stop = [number, string, number?];

function Linear({ id, x2 = 1, y2 = 0, stops }: { id: string; x2?: number; y2?: number; stops: Stop[] }): ReactNode {
  return (
    <linearGradient id={P + id} x1={0} y1={0} x2={x2} y2={y2}>
      {stops.map(([o, c, a]) => (
        <stop key={o} offset={o} stopColor={c} stopOpacity={a ?? 1} />
      ))}
    </linearGradient>
  );
}

/** 이 그림이 쓰는 그라데이션 모음 */
function Defs(): ReactNode {
  return (
    <defs>
      {/* 앞면 금: 왼쪽 위에서 오른쪽 아래로, 따뜻한 하이라이트가 두 번 지나간다 */}
      <Linear
        id="front"
        x2={0.55}
        y2={1}
        stops={[
          [0, "#f6e2a0"],
          [0.3, "#ebcd72"],
          [0.52, "#ddb957"],
          [0.74, "#eed07c"],
          [1, "#c9a040"],
        ]}
      />
      {/* 옆면 금: 위쪽은 빛을 받아 밝고, 가운데에 띠 반사, 아래로 어두워진다 */}
      <Linear
        id="side"
        x2={0}
        y2={1}
        stops={[
          [0, "#f6e29c"],
          [0.18, "#e8c564"],
          [0.45, "#dbb44c"],
          [0.6, "#f2d98a"],
          [0.78, "#cba646"],
          [1, "#a98230"],
        ]}
      />
      {/* 옆면 깊이: 앞 모서리는 밝고 뒤로 갈수록 그늘 */}
      <Linear
        id="depth"
        stops={[
          [0, "#fff6cc", 0.45],
          [0.22, "#fff6cc", 0],
          [0.7, "#4a3208", 0],
          [1, "#4a3208", 0.35],
        ]}
      />
      {/* 윗면 금 */}
      <Linear
        id="streak"
        stops={[
          [0, "#fff8d8", 0],
          [0.5, "#fff8d8", 0.42],
          [1, "#fff8d8", 0],
        ]}
      />
      <Linear
        id="top"
        stops={[
          [0, "#f9e7a6"],
          [0.5, "#f0d27c"],
          [1, "#d9ae4a"],
        ]}
      />
      {/* 앞면 테두리 반사 선 */}
      <Linear
        id="edge"
        x2={1}
        y2={1}
        stops={[
          [0, "#fff8d8"],
          [0.45, "#f0d27c", 0.6],
          [1, "#8c6418"],
        ]}
      />
      {/* 유리 위 비스듬한 반사 */}
      <Linear
        id="sheen"
        x2={1}
        y2={0.6}
        stops={[
          [0, "#ffffff", 0.2],
          [0.55, "#ffffff", 0.05],
          [1, "#ffffff", 0],
        ]}
      />
      <Linear
        id="art"
        x2={0.3}
        y2={1}
        stops={[
          [0, "#6fa8a2"],
          [0.45, "#3b6f78"],
          [1, "#16323a"],
        ]}
      />
      <Linear
        id="icon"
        x2={0.4}
        y2={1}
        stops={[
          [0, "#f5dc92"],
          [1, "#c3912f"],
        ]}
      />
      <Linear
        id="slot"
        x2={0.4}
        y2={1}
        stops={[
          [0, "#8a6218"],
          [0.5, "#b08328"],
          [1, "#d9b050"],
        ]}
      />
      <radialGradient id={`${P}disc`} cx={0.35} cy={0.3} r={0.8}>
        <stop offset={0} stopColor="#fdf0b8" />
        <stop offset={0.55} stopColor="#e4c062" />
        <stop offset={1} stopColor="#b78d30" />
      </radialGradient>
      <radialGradient id={`${P}shadow`} cx={0.5} cy={0.5} r={0.5}>
        <stop offset={0} stopColor="#000" stopOpacity={0.34} />
        <stop offset={1} stopColor="#000" stopOpacity={0} />
      </radialGradient>
    </defs>
  );
}

/** 바닥 그림자: 가운데가 짙고 가장자리로 흐려진다 */
function Shadow(): ReactNode {
  return <ellipse cx={X0 + W / 2 + 26} cy={Y0 + H + 12} rx={W / 2 + 70} ry={26} fill={url("shadow")} />;
}

/** 두께: 앞면을 뒤로 밀어 쌓은 둥근 모서리 덩어리, 오른쪽 옆면, 윗면 */
function Sides(): ReactNode {
  const sx = X0 + W;
  return (
    <g>
      {range(37).map((i) => {
        const t = 1 - i / 36;
        return <path key={i} d={rr(X0 + DX * t, Y0 + DY * t, W, H, R)} fill="#dcb64f" />;
      })}
      {/* 오른쪽 옆면 */}
      <path d={poly([sx, Y0 + R, 0], [sx, Y0 + H - R, 0], [sx, Y0 + H - R, 1], [sx, Y0 + R, 1])} fill={url("side")} />
      <path d={poly([sx, Y0 + R, 0], [sx, Y0 + H - R, 0], [sx, Y0 + H - R, 1], [sx, Y0 + R, 1])} fill={url("depth")} />
      {/* 옆면을 세로로 지나가는 부드러운 띠 반사 */}
      <path d={poly([sx, Y0 + 40, 0.12], [sx, Y0 + H - 60, 0.12], [sx, Y0 + H - 60, 0.4], [sx, Y0 + 40, 0.4])} fill={url("streak")} />
      <path d={poly([sx, Y0 + 80, 0.62], [sx, Y0 + H - 30, 0.62], [sx, Y0 + H - 30, 0.82], [sx, Y0 + 80, 0.82])} fill={url("streak")} opacity={0.3} />
      {/* 윗면 */}
      <path d={poly([X0 + R, Y0, 0], [sx - R, Y0, 0], [sx - R, Y0, 1], [X0 + R, Y0, 1])} fill={url("top")} />
      <path d={poly([X0 + R, Y0, 0.62], [sx - R, Y0, 0.62], [sx - R, Y0, 1], [X0 + R, Y0, 1])} fill={GOLD_DEEP} opacity={0.14} />
      {/* 옆면과 윗면이 만나는 모서리의 밝은 선, 앞면과 만나는 모따기 선 */}
      <path d={`M${at(sx - R, Y0, 1)} Q${at(sx, Y0, 1)} ${at(sx, Y0 + R, 1)}`} fill="none" stroke={GOLD_HI} strokeWidth={1.2} opacity={0.7} />
      <path d={`M${at(sx, Y0 + R, 0.03)} V${Y0 + H - R + DY * 0.03}`} fill="none" stroke={GOLD_HI} strokeWidth={1.4} opacity={0.8} />
      <path d={`M${at(X0 + R, Y0, 0.04)} H${sx - R + DX * 0.04}`} fill="none" stroke={GOLD_HI} strokeWidth={1.2} opacity={0.8} />
      {/* 절삭 흔적: 옆면은 두께 방향으로, 윗면은 길이 방향으로 가는 결 */}
      {range(28).map((i) => {
        const y = Y0 + 20 + i * 11.4;
        return <path key={i} d={`M${at(sx, y, 0.04)} L${at(sx, y, 0.96)}`} stroke="#fff3c4" strokeWidth={0.3} opacity={0.2} />;
      })}
      {range(5).map((i) => (
        <path
          key={i}
          d={`M${at(X0 + 22, Y0, 0.14 + i * 0.17)} H${X0 + W - 22 + DX * (0.14 + i * 0.17)}`}
          stroke="#7a5614"
          strokeWidth={0.3}
          opacity={0.1}
        />
      ))}
    </g>
  );
}

/** 앞면: 금 테두리, 검은 유리, 켜진 화면 */
function Front(): ReactNode {
  const gx = X0 + 8;
  const gy = Y0 + 10;
  const gw = W - 16;
  const gh = H - 19;
  const dx = gx + 8;
  const dy = gy + 8;
  const dw = gw - 16;
  const dh = gh - 16;
  const cx = dx + dw / 2;
  const art = 92;
  return (
    <g>
      <path d={rr(X0, Y0, W, H, R)} fill={url("front")} />
      {/* 모따기 반사선과 안쪽 홈선 */}
      <path d={rr(X0 + 0.9, Y0 + 0.9, W - 1.8, H - 1.8, R - 1)} fill="none" stroke={url("edge")} strokeWidth={1.6} />
      <path d={rr(X0 + 3, Y0 + 3, W - 6, H - 6, R - 3)} fill="none" stroke="#8c6418" strokeWidth={0.6} opacity={0.5} />
      {/* 테두리 가공 결 */}
      {range(5).map((i) => (
        <g key={i}>
          <path d={`M${X0 + 26} ${Y0 + 1.5 + i * 1.1} H${X0 + W - 26}`} stroke="#fff3c4" strokeWidth={0.3} opacity={0.28} />
          <path d={`M${X0 + 26} ${Y0 + H - 1.6 - i * 1.1} H${X0 + W - 26}`} stroke="#6c4c12" strokeWidth={0.3} opacity={0.3} />
        </g>
      ))}
      {/* 유리 둘레의 그림자 홈 */}
      <path d={rr(gx - 1.6, gy - 1.6, gw + 3.2, gh + 3.2, 10)} fill={GOLD_DEEP} opacity={0.65} />
      {/* 검은 유리와 안쪽 검은 베젤 */}
      <path d={rr(gx, gy, gw, gh, 8.5)} fill="#050608" />
      <path d={rr(gx + 1, gy + 1, gw - 2, gh - 2, 7.6)} fill="none" stroke="#23262d" strokeWidth={0.9} />
      <path d={rr(dx, dy, dw, dh, 4)} fill="#0c0e13" />
      <path d={rr(dx, dy, dw, dh, 4)} fill="none" stroke="#1b1e25" strokeWidth={0.8} />
      {/* 상태 표시줄 */}
      <rect x={dx + 8} y={dy + 7} width={14} height={3} rx={1.5} fill="#7d808a" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={dx + dw - 28 + i * 9} cy={dy + 8.5} r={2.3} fill="#7d808a" />
      ))}
      {/* 앨범 그림 */}
      <rect x={cx - art / 2} y={dy + 26} width={art} height={art} rx={2.5} fill={url("art")} />
      <circle cx={cx + 16} cy={dy + 26 + art * 0.28} r={9} fill="#e6f0dc" opacity={0.6} />
      <path
        d={`M${cx - art / 2} ${dy + 26 + art * 0.72} L${cx - 12} ${dy + 26 + art * 0.5} L${cx + 14} ${dy + 26 + art * 0.66} L${cx + art / 2} ${dy + 26 + art * 0.54} V${dy + 26 + art} H${cx - art / 2} Z`}
        fill="#0f242a"
      />
      {/* 곡명·가수: 글자 대신 선 */}
      <rect x={cx - 34} y={dy + 26 + art + 14} width={68} height={4.2} rx={2.1} fill="#dfe1e6" />
      <rect x={cx - 24} y={dy + 26 + art + 25} width={48} height={3.2} rx={1.6} fill="#80838d" />
      {/* 진행 막대와 재생 단추 줄 */}
      <rect x={dx + 16} y={dy + 188} width={dw - 32} height={1.6} rx={0.8} fill="#454852" />
      <rect x={dx + 16} y={dy + 188} width={(dw - 32) * 0.38} height={1.6} rx={0.8} fill="#eceef2" />
      <circle cx={dx + 16 + (dw - 32) * 0.38} cy={dy + 188.8} r={2.4} fill="#eceef2" />
      {[-34, 0, 34].map((o) => (
        <g key={o}>
          <circle cx={cx + o} cy={dy + 214} r={o === 0 ? 10 : 7.5} fill="none" stroke="#d2d5dc" strokeWidth={1.1} />
          <path
            d={
              o === 0
                ? `M${cx - 2.6} ${dy + 209.6} L${cx + 4} ${dy + 214} L${cx - 2.6} ${dy + 218.4} Z`
                : `M${cx + o - 2.4} ${dy + 211.4} V${dy + 216.6} M${cx + o - 1} ${dy + 214} L${cx + o + 3} ${dy + 211.6} V${dy + 216.4} Z`
            }
            fill="#d2d5dc"
            stroke="#d2d5dc"
            strokeWidth={0.7}
          />
        </g>
      ))}
      {/* 점으로 된 스피커 무늬 느낌의 희미한 점선 */}
      {range(3).map((i) => (
        <path
          key={i}
          d={`M${dx + 50} ${dy + 232 + i * 5} H${dx + dw - 50}`}
          stroke="#3a3d47"
          strokeWidth={1.4}
          strokeDasharray="1.2 3.2"
          opacity={0.7}
        />
      ))}
      {/* 아래 앱 아이콘 다섯 개 */}
      {range(5).map((i) => {
        const x = dx + 20 + i * ((dw - 40) / 4);
        const gold = i === 2 || i === 4;
        return (
          <g key={i}>
            <circle cx={x} cy={dy + dh - 50} r={9.2} fill={gold ? url("icon") : "#ebe0c2"} />
            <path
              d={`M${x - 3.4} ${dy + dh - 50 + 2.4} L${x} ${dy + dh - 50 - 3} L${x + 3.4} ${dy + dh - 50 + 2.4}`}
              fill="none"
              stroke="#6c4c12"
              strokeWidth={1.1}
              opacity={0.75}
            />
          </g>
        );
      })}
      {/* 안드로이드 탐색 단추 */}
      <path d={`M${cx - 38} ${dy + dh - 18} l7 -4 v8 Z`} fill="#c6c9d0" />
      <circle cx={cx} cy={dy + dh - 18} r={3.6} fill="#c6c9d0" />
      <rect x={cx + 34} y={dy + dh - 21.5} width={7} height={7} rx={1} fill="#c6c9d0" />
      {/* 유리 반사: 왼쪽 위에서 비스듬히 지나가는 빛과 위 가장자리 선 */}
      <path
        d={`M${gx + 1} ${gy + 20} L${gx + gw * 0.7} ${gy + 1} L${gx + gw - 1} ${gy + 1} L${gx + gw - 1} ${gy + 10} L${gx + 1} ${gy + 240} Z`}
        fill={url("sheen")}
      />
      <path
        d={`M${gx + gw * 0.18} ${gy + gh - 1} L${gx + 1} ${gy + gh - 70} V${gy + gh - 9} Q${gx + 1} ${gy + gh - 1} ${gx + 9} ${gy + gh - 1} Z`}
        fill="#ffffff"
        opacity={0.05}
      />
      <path d={`M${gx + 12} ${gy + 1.8} H${gx + gw - 12}`} stroke="#ffffff" strokeWidth={0.9} opacity={0.32} />
      <circle cx={gx + gw - 24} cy={gy + 4.6} r={1.6} fill="#1b1d24" />
    </g>
  );
}

/** 오른쪽 옆면의 단추: 얕게 솟은 금속 원반과 파인 홈 */
function SideButtons(): ReactNode {
  const bx = X0 + W + DX * 0.5;
  const by = (y: number): number => y + DY * 0.5;
  const kinds = ["+", "-", "next", "play", "prev"] as const;
  const disc = (cy: number, k: string, key: string): ReactNode => (
    <g key={key}>
      {/* 홈 위로 드리운 그림자와 원반 옆 두께 */}
      <ellipse cx={bx + 1} cy={cy + 1.8} rx={11} ry={12.2} fill="#3d2a06" opacity={0.55} />
      <ellipse cx={bx + 0.4} cy={cy + 1} rx={10.4} ry={11.8} fill="#9a7020" />
      <ellipse cx={bx} cy={cy} rx={10} ry={11.4} fill={url("disc")} />
      <ellipse cx={bx} cy={cy} rx={10} ry={11.4} fill="none" stroke="#f9e6a0" strokeWidth={0.6} opacity={0.6} />
      <path
        d={`M${bx - 7} ${cy - 5.4} Q${bx - 2} ${cy - 10.8} ${bx + 5.6} ${cy - 7.6}`}
        fill="none"
        stroke="#fffbe6"
        strokeWidth={1.1}
        strokeLinecap="round"
        opacity={0.85}
      />
      {k === "+" && <path d={`M${bx - 3.4} ${cy} H${bx + 3.4} M${bx} ${cy - 4.6} V${cy + 4.6}`} stroke="#6c4c12" strokeWidth={1.1} />}
      {k === "-" && <path d={`M${bx - 3.4} ${cy} H${bx + 3.4}`} stroke="#6c4c12" strokeWidth={1.1} />}
      {k === "play" && <path d={`M${bx - 2.4} ${cy - 4} L${bx + 2.6} ${cy - 0.6} L${bx - 2.4} ${cy + 2.8} Z`} fill="#6c4c12" />}
      {k === "next" && (
        <path
          d={`M${bx - 3.2} ${cy - 3.6} L${bx + 1} ${cy} L${bx - 3.2} ${cy + 3.6} Z M${bx + 2.8} ${cy - 3.6} V${cy + 3.6}`}
          fill="#6c4c12"
          stroke="#6c4c12"
          strokeWidth={0.9}
        />
      )}
      {k === "prev" && (
        <path
          d={`M${bx + 3.2} ${cy - 3.6} L${bx - 1} ${cy} L${bx + 3.2} ${cy + 3.6} Z M${bx - 2.8} ${cy - 3.6} V${cy + 3.6}`}
          fill="#6c4c12"
          stroke="#6c4c12"
          strokeWidth={0.9}
        />
      )}
      {k === "play" && <circle cx={bx + 0.4} cy={cy + 6.4} r={0.9} fill="#6c4c12" />}
    </g>
  );
  return (
    <g>
      {/* 전원 단추 */}
      {disc(by(124), "power", "power")}
      <ellipse cx={bx} cy={by(124) + 0.4} rx={3.2} ry={3.6} fill="none" stroke="#6c4c12" strokeWidth={0.9} opacity={0.8} />
      {/* 파인 홈: 위쪽이 더 깊어 짙은 그림자, 아래 가장자리는 밝은 턱 */}
      <path d={rr(bx - 15, by(148), 30, 174, 15)} fill="#5d4010" opacity={0.75} />
      <path d={rr(bx - 13.4, by(149.6), 26.8, 171, 13.4)} fill={url("slot")} />
      <path
        d={`M${bx - 12.8} ${by(170)} V${by(162)} Q${bx - 12.8} ${by(150.4)} ${bx} ${by(150.4)} Q${bx + 12.8} ${by(150.4)} ${bx + 12.8} ${by(162)}`}
        fill="none"
        stroke="#4a3208"
        strokeWidth={1.6}
        opacity={0.55}
      />
      <path
        d={`M${bx + 13} ${by(298)} V${by(306)} Q${bx + 13} ${by(319)} ${bx} ${by(319)} Q${bx - 13} ${by(319)} ${bx - 13} ${by(306)}`}
        fill="none"
        stroke={GOLD_HI}
        strokeWidth={1}
        opacity={0.6}
      />
      {kinds.map((k, i) => disc(by(172 + i * 32), k, k))}
    </g>
  );
}

/** 소니 NW-WM1ZM2 (제품 카드용) */
export function sonyNwWm1zm2(): ReactNode {
  return (
    <g transform="scale(0.4)">
      <Defs />
      <Shadow />
      <Sides />
      <Front />
      <SideButtons />
    </g>
  );
}
