import type { ReactNode } from "react";
import { range } from "./parts";

/*
 * 아스텔앤컨 AK120(2012)을 앞 오른쪽 위에서 본 3/4 모습. 좌표는 500×500이고 상품 카드 칸(200×200)에 맞춰 줄여 그린다.
 * 앞면은 그대로 두고 깊이 방향을 오른쪽 위(DX, DY)로 밀어 그리는 사투영이라, 앞면·오른쪽 옆면·윗면이 함께 보인다.
 * 비율은 제품 사진(앞면 폭 : 높이 = 0.66)을 따랐다.
 * - 몸체: 검은빛 티타늄 알루미늄 절삭 본체. 위·오른쪽 모서리에 모따기 반사가 가늘게 흐른다.
 * - 앞면 위: 4:3 가로 2.4인치 화면. 아래쪽 베젤이 더 넓은 검은 유리이고 대각선 반사와 별가루 화면이 있다.
 * - 앞면 아래: 미세한 가로 결의 헤어라인(투명도가 다른 선과 넓은 밝기 띠를 겹침).
 * - 오른쪽 옆면: 위쪽에서 볼륨 휠이 옆으로 튀어나온다(가로 홈이 파인 통, 붉은 띠, 끝 면). 휠에서 아래로 내려가는 세로 홈 네 줄이 있다.
 * - 윗면: 헤드폰 출력 구멍 둘과 USB 홈이 있다(왼쪽부터 구멍, 구멍, 홈).
 * 로고와 상표 문양은 그리지 않는다. 그라데이션은 보이지 않는 곳에서 그려질 때 사라질 수 있어 쓰지 않고, 면을 겹쳐 명암을 낸다.
 */

/** 깊이 방향으로 밀리는 양 */
const DX = 52;
const DY = -30;
/** 앞면 위치와 크기 */
const X0 = 70;
const Y0 = 78;
const W = 260;
const H = 420;

const RED = "#c8261d";
const EDGE_LIGHT = "#a3a7af";

/** 옆면 위의 점: u는 앞→뒤(0~1), v는 위→아래(0~1) */
const side = (u: number, v: number): string => `${X0 + W + DX * u} ${Y0 + DY * u + H * v}`;

/** 결정되는 가짜 난수(0~1): 그림이 매번 같게 나오도록 */
const rnd = (i: number): number => {
  const v = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
  return v - Math.floor(v);
};

function Top(): ReactNode {
  const p = (t: number, d: number): [number, number] => [X0 + W * t + DX * d, Y0 + DY * d];
  const ports = [
    { t: 0.2, kind: "jack" },
    { t: 0.4, kind: "jack" },
    { t: 0.74, kind: "slot" },
  ];
  return (
    <g>
      <path d={`M${X0} ${Y0} L${X0 + W} ${Y0} L${X0 + W + DX} ${Y0 + DY} L${X0 + DX} ${Y0 + DY} Z`} fill="#2e3035" />
      {/* 앞 모서리 쪽이 더 밝은 띠 */}
      <path
        d={`M${X0} ${Y0} L${X0 + W} ${Y0} L${X0 + W + DX * 0.35} ${Y0 + DY * 0.35} L${X0 + DX * 0.35} ${Y0 + DY * 0.35} Z`}
        fill="#ffffff"
        opacity={0.07}
      />
      <path d={`M${X0 + DX} ${Y0 + DY} L${X0 + W + DX} ${Y0 + DY}`} stroke="#14151a" strokeWidth={1.5} />
      {ports.map(({ t, kind }) => {
        const [cx, cy] = p(t, 0.5);
        return kind === "jack" ? (
          <g key={t}>
            <ellipse cx={cx} cy={cy} rx={10} ry={5} fill="#08080a" />
            <ellipse cx={cx} cy={cy - 0.6} rx={6.2} ry={2.8} fill="#2a2c31" />
            <ellipse cx={cx} cy={cy - 1} rx={3.2} ry={1.3} fill="#050506" />
            <path d={`M${cx - 10} ${cy} A10 5 0 0 1 ${cx + 10} ${cy}`} fill="none" stroke="#8c9098" strokeWidth={0.8} opacity={0.6} />
          </g>
        ) : (
          <g key={t}>
            <rect
              x={cx - 22}
              y={cy - 4.5}
              width={44}
              height={9}
              rx={4.5}
              fill="#08080a"
              transform={`skewX(-33) translate(${(cy * 0.65).toFixed(1)} 0)`}
            />
            <path d={`M${cx - 19} ${cy - 3.2} L${cx + 17} ${cy - 3.2}`} stroke="#6a6e76" strokeWidth={0.9} opacity={0.6} />
          </g>
        );
      })}
    </g>
  );
}

function Side(): ReactNode {
  const quad = (u1: number, u2: number, v1: number, v2: number) => `M${side(u1, v1)} L${side(u2, v1)} L${side(u2, v2)} L${side(u1, v2)} Z`;
  return (
    <g>
      <path d={quad(0, 1, 0, 1)} fill="#1c1d21" />
      {/* 앞 모서리 모따기 반사와 뒤쪽 그늘 */}
      <path d={quad(0, 0.07, 0, 1)} fill="#8c9098" opacity={0.42} />
      <path d={quad(0.07, 0.12, 0, 1)} fill="#ffffff" opacity={0.06} />
      <path d={quad(0.84, 1, 0, 1)} fill="#000000" opacity={0.28} />
      <path d={quad(0.45, 0.8, 0.5, 1)} fill="#000000" opacity={0.1} />
      {/* 위·아래 끝 반사 */}
      <path d={quad(0, 1, 0, 0.012)} fill="#c4c8cf" opacity={0.35} />
      {/* 휠에서 내려오는 세로 홈 네 줄: 어두운 홈과 밝은 둔덕이 번갈아 */}
      {[0.16, 0.34, 0.52, 0.7].map((u) => (
        <g key={u}>
          <path d={quad(u, u + 0.12, 0.23, 0.38)} fill="#0b0b0d" />
          <path d={quad(u + 0.1, u + 0.12, 0.23, 0.38)} fill="#5b5f67" opacity={0.7} />
          <path d={quad(u, u + 0.02, 0.23, 0.38)} fill="#000000" opacity={0.6} />
        </g>
      ))}
      {/* 옆면 위 가는 결 */}
      {range(22).map((i) => (
        <path
          key={i}
          d={`M${side(0.1 + rnd(i) * 0.5, 0.42 + i * 0.026)} L${side(0.9, 0.42 + i * 0.026)}`}
          stroke="#ffffff"
          strokeWidth={0.5}
          opacity={0.015 + rnd(i + 9) * 0.03}
        />
      ))}
    </g>
  );
}

/** 옆면 위쪽에서 오른쪽으로 튀어나온 볼륨 휠: 가로 홈 통, 붉은 띠, 끝 면 */
function Wheel(): ReactNode {
  const [bx, by] = [X0 + W + DX * 0.5, Y0 + DY * 0.5 + H * 0.14];
  const len = 34;
  const r = 25;
  const [ax, ay] = side(0.3, 0.03).split(" ");
  const [cx2, cy2] = side(0.62, 0.4).split(" ");
  return (
    <g>
      {/* 몸체에서 휠로 이어지는 곡면 */}
      <path
        d={`M${ax} ${ay} Q${bx + 2} ${by - r - 18} ${bx + 4} ${by - r + 2} L${bx + 4} ${by + r} Q${bx + 6} ${by + r + 36} ${cx2} ${cy2} Z`}
        fill="#1a1b1f"
      />
      {/* 뿌리 그늘 */}
      <ellipse cx={bx} cy={by} rx={9.5} ry={r + 2} fill="#000" opacity={0.5} />
      {/* 통 */}
      <rect x={bx} y={by - r} width={len} height={r * 2} fill="#141518" />
      {range(17).map((i) => (
        <rect key={i} x={bx} y={by - r + 1 + i * 2.8} width={len} height={1.2} fill={i % 2 ? "#4a4c53" : "#050506"} opacity={0.85} />
      ))}
      {/* 통의 위쪽 반사와 아래쪽 그늘 */}
      <rect x={bx} y={by - r} width={len} height={5} fill="#ffffff" opacity={0.13} />
      <rect x={bx} y={by + r - 7} width={len} height={7} fill="#000000" opacity={0.4} />
      {/* 붉은 띠 */}
      <rect x={bx + 18} y={by - r} width={7} height={r * 2} fill={RED} />
      <rect x={bx + 18} y={by - r} width={7} height={4} fill="#ff7a6a" opacity={0.55} />
      <rect x={bx + 18} y={by + r - 6} width={7} height={6} fill="#000000" opacity={0.35} />
      <ellipse cx={bx + 21.5} cy={by + r} rx={3.4} ry={1.2} fill="#7a1710" />
      {/* 끝 면: 어두운 테두리, 갈린 알루미늄 가운데, 붉은 점 */}
      <ellipse cx={bx + len} cy={by} rx={9.5} ry={r} fill="#1d1e22" />
      <ellipse cx={bx + len} cy={by} rx={9.5} ry={r} fill="none" stroke="#7d8189" strokeWidth={1} opacity={0.7} />
      <ellipse cx={bx + len + 0.6} cy={by} rx={6.4} ry={r - 5} fill="#50535a" />
      <ellipse cx={bx + len + 0.4} cy={by - 3} rx={4.2} ry={r - 11} fill="#8a8e96" opacity={0.55} />
      <circle cx={bx + len + 0.6} cy={by - r + 8} r={1.6} fill={RED} />
    </g>
  );
}

function Front(): ReactNode {
  const R = 16;
  const rr = `M${X0 + R} ${Y0} L${X0 + W - R} ${Y0} Q${X0 + W} ${Y0} ${X0 + W} ${Y0 + R} L${X0 + W} ${Y0 + H - R} Q${X0 + W} ${Y0 + H} ${X0 + W - R} ${Y0 + H} L${X0 + R} ${Y0 + H} Q${X0} ${Y0 + H} ${X0} ${Y0 + H - R} L${X0} ${Y0 + R} Q${X0} ${Y0} ${X0 + R} ${Y0} Z`;
  const hairTop = Y0 + 242;
  return (
    <g>
      <path d={rr} fill="#27292d" />
      {/* 헤어라인: 넓은 밝기 띠 + 가는 가로 결 */}
      {range(14).map((i) => (
        <rect
          key={i}
          x={X0 + 3}
          y={hairTop + i * 11}
          width={W - 6}
          height={14}
          fill={rnd(i + 2) > 0.5 ? "#ffffff" : "#000000"}
          opacity={0.012 + rnd(i * 3) * 0.022}
        />
      ))}
      {range(72).map((i) => {
        const y = hairTop + 2 + i * 2.2;
        const x1 = X0 + 4 + rnd(i) * 34;
        const x2 = X0 + W - 4 - rnd(i + 31) * 34;
        return (
          <path
            key={i}
            d={`M${x1.toFixed(1)} ${y.toFixed(1)} L${x2.toFixed(1)} ${(y + (rnd(i + 5) - 0.5) * 1.2).toFixed(1)}`}
            stroke={i % 3 ? "#ffffff" : "#000000"}
            strokeWidth={0.4 + rnd(i + 17) * 0.5}
            opacity={i % 3 ? 0.03 + rnd(i + 3) * 0.08 : 0.06 + rnd(i + 8) * 0.1}
          />
        );
      })}
      {/* 위에서 아래로 번지는 넓은 반사 띠 두 개 */}
      <path
        d={`M${X0 + 70} ${hairTop} L${X0 + 120} ${hairTop} L${X0 + 70} ${Y0 + H - 4} L${X0 + 8} ${Y0 + H - 4} Z`}
        fill="#ffffff"
        opacity={0.022}
      />
      <path
        d={`M${X0 + 170} ${hairTop} L${X0 + W - 6} ${hairTop} L${X0 + W - 6} ${Y0 + H - 30} L${X0 + 140} ${Y0 + H - 4} Z`}
        fill="#ffffff"
        opacity={0.02}
      />
      {/* 아래쪽 모서리가 어두워지는 면 */}
      <rect x={X0 + 3} y={Y0 + H - 26} width={W - 6} height={22} fill="#000000" opacity={0.12} />
      {/* 모따기: 위·오른쪽은 빛을 받아 밝고, 왼쪽은 어둡다 */}
      <path d={`M${X0 + R} ${Y0 + 0.8} L${X0 + W - R} ${Y0 + 0.8}`} stroke={EDGE_LIGHT} strokeWidth={1.6} />
      <path d={`M${X0 + W - 0.8} ${Y0 + R} L${X0 + W - 0.8} ${Y0 + H - R}`} stroke={EDGE_LIGHT} strokeWidth={1.4} opacity={0.75} />
      <path d={`M${X0 + 0.8} ${Y0 + R} L${X0 + 0.8} ${Y0 + H - R}`} stroke="#6a6e76" strokeWidth={1} opacity={0.55} />
      <path d={`M${X0 + R} ${Y0 + H - 0.6} L${X0 + W - R} ${Y0 + H - 0.6}`} stroke="#6a6e76" strokeWidth={1} opacity={0.5} />
      <path
        d={`M${X0 + W - R} ${Y0 + 0.8} Q${X0 + W - 0.8} ${Y0 + 0.8} ${X0 + W - 0.8} ${Y0 + R}`}
        fill="none"
        stroke={EDGE_LIGHT}
        strokeWidth={1.5}
      />
    </g>
  );
}

/** 4:3 가로 화면과 검은 유리 */
function Screen(): ReactNode {
  const gx = X0 + 6;
  const gy = Y0 + 6;
  const gw = W - 12;
  const gh = 232;
  const dx = X0 + 20;
  const dy = Y0 + 20;
  const dw = W - 40;
  const dh = 176;
  const stars = range(34).map((i) => ({
    x: dx + 6 + rnd(i * 3) * (dw - 12),
    y: dy + 6 + rnd(i * 5 + 1) * (dh - 12),
    r: 0.5 + rnd(i * 7 + 2) * 1.1,
    o: 0.25 + rnd(i * 11 + 4) * 0.6,
  }));
  const cx = dx + dw / 2;
  const cy = dy + dh * 0.5;
  return (
    <g>
      <rect x={gx} y={gy} width={gw} height={gh} rx={9} fill="#040405" />
      {/* 유리 가장자리 베젤 반사: 위와 왼쪽은 밝고 아래는 어둡다 */}
      <path d={`M${gx + 9} ${gy + 0.7} L${gx + gw - 9} ${gy + 0.7}`} stroke="#9a9ea6" strokeWidth={1} opacity={0.7} />
      <path d={`M${gx + 0.7} ${gy + 9} L${gx + 0.7} ${gy + gh - 14}`} stroke="#6a6e76" strokeWidth={0.9} opacity={0.6} />
      <rect x={gx} y={gy} width={gw} height={gh} rx={9} fill="none" stroke="#3b3e45" strokeWidth={1} />
      <rect x={gx + 2.5} y={gy + 2.5} width={gw - 5} height={gh - 5} rx={7} fill="none" stroke="#0e0f12" strokeWidth={1.4} />
      {/* 화면 */}
      <rect x={dx} y={dy} width={dw} height={dh} rx={3} fill="#08090d" />
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={dw * (0.42 - i * 0.07)} ry={dh * (0.3 - i * 0.05)} fill="#d9a441" opacity={0.03 + i * 0.01} />
      ))}
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={i % 4 ? "#f6e3b4" : "#ffffff"} opacity={s.o} />
      ))}
      {[
        [dx + 44, dy + 34, 7],
        [dx + dw - 58, dy + 26, 5],
        [dx + dw - 40, dy + dh - 32, 6],
      ].map(([sx, sy, sz]) => (
        <path
          key={sx}
          d={`M${sx} ${sy - sz} L${sx + sz * 0.25} ${sy - sz * 0.25} L${sx + sz} ${sy} L${sx + sz * 0.25} ${sy + sz * 0.25} L${sx} ${sy + sz} L${sx - sz * 0.25} ${sy + sz * 0.25} L${sx - sz} ${sy} L${sx - sz * 0.25} ${sy - sz * 0.25} Z`}
          fill="#f6e3b4"
          opacity={0.6}
        />
      ))}
      {/* 가운데 빛줄기(글자 자리, 글자는 그리지 않음) */}
      <path d={`M${cx - 52} ${cy} L${cx} ${cy - 1.6} L${cx + 52} ${cy} L${cx} ${cy + 1.6} Z`} fill="#f3d9a0" opacity={0.4} />
      {/* 유리 위 대각선 반사: 넓은 면 하나와 가는 띠 둘 */}
      <path
        d={`M${gx} ${gy + gh * 0.62} L${gx + gw * 0.5} ${gy} L${gx + gw * 0.78} ${gy} L${gx} ${gy + gh * 0.95} Z`}
        fill="#ffffff"
        opacity={0.055}
      />
      <path
        d={`M${gx + gw * 0.64} ${gy + gh} L${gx + gw} ${gy + gh * 0.28} L${gx + gw} ${gy + gh * 0.5} L${gx + gw * 0.84} ${gy + gh} Z`}
        fill="#ffffff"
        opacity={0.022}
      />
      <path
        d={`M${gx + gw * 0.5} ${gy + 2} L${gx + gw * 0.56} ${gy + 2} L${gx + 4} ${gy + gh * 0.66} L${gx + 4} ${gy + gh * 0.58} Z`}
        fill="#ffffff"
        opacity={0.05}
      />
      {/* 화면 모서리 반짝임 */}
      <path d={`M${dx + 2} ${dy + 10} Q${dx + 2} ${dy + 2} ${dx + 10} ${dy + 2}`} fill="none" stroke="#ffffff" strokeWidth={0.8} opacity={0.28} />
    </g>
  );
}

/** 상품 카드용 AK120 */
export function astellKernAk120(): ReactNode {
  return (
    <g transform="translate(6 -2) scale(0.38)">
      <ellipse cx={X0 + W / 2 + 22} cy={Y0 + H + 6} rx={W / 2 + 40} ry={9} fill="#000" opacity={0.4} />
      <ellipse cx={X0 + W / 2 + 22} cy={Y0 + H + 5} rx={W / 2 + 14} ry={5} fill="#000" opacity={0.3} />
      <Top />
      <Side />
      <Front />
      <Screen />
      <Wheel />
    </g>
  );
}
