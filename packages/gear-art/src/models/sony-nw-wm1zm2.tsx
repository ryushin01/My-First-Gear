import type { ReactNode } from "react";
import { range } from "./parts";

/*
 * 소니 NW-WM1ZM2(워크맨 시그니처 시리즈)를 오른쪽 아래에서 비스듬히 본 모습. 좌표는 500×500이고, 그림 틀(200×200)에는 0.4배로 넣는다.
 * 제품 사진(앞면·옆 버튼 쪽)의 비율을 옮겼다: 본체 80.5×142.5×21mm → 앞면 190×338, 두께는 오른쪽 아래(36,15)로 눕혀 그린다.
 * - 본체: 금도금 무산소동 절삭 덩어리. 따뜻한 금빛 바탕에 위 모서리 모따기의 밝은 선, 가공 흔적(가는 가로·세로 결)을 겹친다.
 * - 앞: 얇은 금 테두리 안에 4.4인치 세로 화면의 검은 유리, 곡선 모서리, 대각선 유리 반사.
 * - 오른쪽 옆: 위에 전원 단추, 그 아래 파인 홈 안에 볼륨 +·−, 다음, 재생·일시정지, 이전 단추(둥근 금속 단추).
 * - 아래: 3.5mm·4.4mm 헤드폰 단자 두 개와 USB-C 구멍.
 * 로고와 상표 문양은 그리지 않는다. 그라데이션은 id가 겹치므로 얇은 면을 겹쳐 명암을 만든다.
 */

const GOLD = "#d2a540";
const GOLD_LIGHT = "#edcf7e";
const GOLD_HI = "#fff1bd";
const GOLD_DARK = "#a47a24";
const GOLD_DEEP = "#6c4c12";
const GLASS = "#08090b";

/** 앞면 왼쪽 위 모서리와 크기, 두께 방향 */
const X0 = 132;
const Y0 = 70;
const W = 190;
const H = 338;
const R = 15;
const DX = 36;
const DY = 15;

/** 앞면 기준 좌표(x,y)에서 깊이 t(0~1)만큼 들어간 점 */
const at = (x: number, y: number, t: number): string => `${(x + DX * t).toFixed(1)} ${(y + DY * t).toFixed(1)}`;

const poly = (...pts: [number, number, number][]): string => `M${pts.map(([x, y, t]) => at(x, y, t)).join(" L")} Z`;

/** 둥근 사각형 길 */
const rr = (x: number, y: number, w: number, h: number, r: number): string =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;

/** 바닥 그림자 */
function Shadow(): ReactNode {
  return (
    <g>
      {[1, 0.7, 0.45].map((k, i) => (
        <ellipse
          key={k}
          cx={X0 + W / 2 + DX / 2 + 8}
          cy={Y0 + H + DY + 12 + i * 2}
          rx={(W / 2 + 26) * k + 6}
          ry={9 * k + 2}
          fill="#000"
          opacity={0.16}
        />
      ))}
    </g>
  );
}

/** 두께: 앞면을 뒤로 밀어 쌓은 둥근 모서리 덩어리와 오른쪽 옆면·아래면 */
function Sides(): ReactNode {
  return (
    <g>
      {/* 모서리가 둥근 두께 덩어리: 뒤쪽일수록 어둡다 */}
      {range(37).map((i) => {
        const t = 1 - i / 36;
        return <path key={i} d={rr(X0 + DX * t, Y0 + DY * t, W, H, R)} fill="#d0a53c" />;
      })}
      {/* 오른쪽 옆면: 앞 모서리 쪽은 밝고 뒤로 갈수록 짙다. 위에서 아래로 반사 띠가 지나간다 */}
      <path d={poly([X0 + W, Y0 + R, 0], [X0 + W, Y0 + H - R, 0], [X0 + W, Y0 + H - R, 1], [X0 + W, Y0 + R, 1])} fill="#dcb349" />
      <path
        d={poly([X0 + W, Y0 + R, 0.55], [X0 + W, Y0 + H - R, 0.55], [X0 + W, Y0 + H - R, 1], [X0 + W, Y0 + R, 1])}
        fill={GOLD_DARK}
        opacity={0.3}
      />
      <path
        d={poly([X0 + W, Y0 + R, 0.06], [X0 + W, Y0 + H - R, 0.06], [X0 + W, Y0 + H - R, 0.34], [X0 + W, Y0 + R, 0.34])}
        fill={GOLD_LIGHT}
        opacity={0.38}
      />
      <path d={poly([X0 + W, Y0 + R, 0.12], [X0 + W, Y0 + 120, 0.12], [X0 + W, Y0 + 120, 0.3], [X0 + W, Y0 + R, 0.3])} fill={GOLD_HI} opacity={0.3} />
      {/* 아래 모서리 가까이는 어둡게 */}
      <path
        d={poly([X0 + W, Y0 + H - 90, 0], [X0 + W, Y0 + H - R, 0], [X0 + W, Y0 + H - R, 1], [X0 + W, Y0 + H - 90, 1])}
        fill={GOLD_DEEP}
        opacity={0.22}
      />
      {/* 아래면: 가장 어둡다 */}
      <path d={poly([X0 + R, Y0 + H, 0], [X0 + W - R, Y0 + H, 0], [X0 + W - R, Y0 + H, 1], [X0 + R, Y0 + H, 1])} fill="#b58a2b" />
      <path
        d={poly([X0 + R, Y0 + H, 0.55], [X0 + W - R, Y0 + H, 0.55], [X0 + W - R, Y0 + H, 1], [X0 + R, Y0 + H, 1])}
        fill={GOLD_DEEP}
        opacity={0.4}
      />
      <path
        d={poly([X0 + R, Y0 + H, 0.04], [X0 + W - R, Y0 + H, 0.04], [X0 + W - R, Y0 + H, 0.2], [X0 + R, Y0 + H, 0.2])}
        fill={GOLD_LIGHT}
        opacity={0.3}
      />
      {/* 절삭 흔적: 옆면과 아래면의 가는 결 */}
      {range(26).map((i) => {
        const y = Y0 + 24 + i * 12.6;
        return (
          <path key={i} d={`M${X0 + W + 1} ${y + 0.4} L${X0 + W + DX - 1} ${y + DY - 0.2}`} stroke="#fff3c4" strokeWidth={0.35} opacity={0.14} />
        );
      })}
      {range(14).map((i) => {
        const x = X0 + 24 + i * 11.8;
        return <path key={i} d={`M${x} ${Y0 + H + 0.8} L${x + DX - 1} ${Y0 + H + DY - 0.3}`} stroke="#3e2a08" strokeWidth={0.35} opacity={0.18} />;
      })}
    </g>
  );
}

/** 오른쪽 옆면의 단추들 */
function SideButtons(): ReactNode {
  const x = X0 + W;
  // 단추 중심: 옆면 폭의 절반(t=0.5) 위치. 옆면은 비스듬히 눕혀져 있어 단추는 폭이 좁은 타원이 된다.
  const bx = x + DX * 0.5;
  const by = (y: number) => y + DY * 0.5;
  const discs: { y: number; sign: "+" | "-" | "next" | "play" | "prev" }[] = [
    { y: 150, sign: "+" },
    { y: 181, sign: "-" },
    { y: 213, sign: "next" },
    { y: 245, sign: "play" },
    { y: 277, sign: "prev" },
  ];
  return (
    <g>
      {/* 전원 단추: 홈 없이 솟은 동그란 단추 */}
      <ellipse cx={bx + 0.5} cy={by(110) + 1} rx={8.6} ry={11.6} fill="#5a3f0e" opacity={0.55} />
      <ellipse cx={bx} cy={by(110)} rx={8} ry={11} fill="#c79b35" />
      <ellipse cx={bx - 0.6} cy={by(110) - 0.8} rx={6.4} ry={9.2} fill={GOLD_LIGHT} />
      <path
        d={`M${bx - 5} ${by(110) - 5} Q${bx - 1} ${by(110) - 9.4} ${bx + 4} ${by(110) - 7}`}
        fill="none"
        stroke={GOLD_HI}
        strokeWidth={1.1}
        strokeLinecap="round"
        opacity={0.85}
      />
      <ellipse cx={bx} cy={by(110) + 1} rx={2.4} ry={3.2} fill="none" stroke={GOLD_DARK} strokeWidth={0.9} />
      {/* 파인 홈: 안쪽이 어둡고 위 가장자리에 그림자 */}
      <path d={rr(bx - 11.5, by(124), 23, 176, 11.5)} fill="#6a4a10" opacity={0.7} />
      <path d={rr(bx - 10.2, by(125.6), 20.4, 173.5, 10.2)} fill="#a97f28" />
      <path
        d={`M${bx - 9.6} ${by(140)} Q${bx - 10} ${by(128)} ${bx - 5} ${by(126.6)} H${bx + 5}`}
        fill="none"
        stroke={GOLD_DEEP}
        strokeWidth={1.4}
        opacity={0.6}
      />
      <path
        d={`M${bx + 9.6} ${by(286)} Q${bx + 10} ${by(297)} ${bx + 5} ${by(298.6)} H${bx - 5}`}
        fill="none"
        stroke={GOLD_HI}
        strokeWidth={0.9}
        opacity={0.55}
      />
      {discs.map(({ y, sign }) => {
        const cy = by(y);
        return (
          <g key={sign}>
            <ellipse cx={bx + 0.7} cy={cy + 1.1} rx={8.9} ry={11.6} fill="#4d350a" opacity={0.6} />
            <ellipse cx={bx} cy={cy} rx={8.3} ry={11} fill="#c9a03c" />
            <ellipse cx={bx - 0.6} cy={cy - 0.9} rx={6.9} ry={9.3} fill="#e9c871" />
            <path
              d={`M${bx - 5.2} ${cy - 4.6} Q${bx - 1} ${cy - 9.2} ${bx + 4.2} ${cy - 6.6}`}
              fill="none"
              stroke={GOLD_HI}
              strokeWidth={1}
              strokeLinecap="round"
              opacity={0.9}
            />
            {/* 새긴 무늬: 플러스·마이너스·재생·건너뛰기 */}
            {sign === "+" && <path d={`M${bx - 3} ${cy} H${bx + 3} M${bx} ${cy - 4} V${cy + 4}`} stroke={GOLD_DEEP} strokeWidth={1.1} />}
            {sign === "-" && <path d={`M${bx - 3} ${cy} H${bx + 3}`} stroke={GOLD_DEEP} strokeWidth={1.1} />}
            {sign === "play" && <path d={`M${bx - 2.2} ${cy - 3.6} L${bx + 2.4} ${cy} L${bx - 2.2} ${cy + 3.6} Z`} fill={GOLD_DEEP} />}
            {sign === "next" && (
              <path
                d={`M${bx - 3} ${cy - 3.4} L${bx + 1} ${cy} L${bx - 3} ${cy + 3.4} Z M${bx + 2.6} ${cy - 3.4} V${cy + 3.4}`}
                fill={GOLD_DEEP}
                stroke={GOLD_DEEP}
                strokeWidth={0.9}
              />
            )}
            {sign === "prev" && (
              <path
                d={`M${bx + 3} ${cy - 3.4} L${bx - 1} ${cy} L${bx + 3} ${cy + 3.4} Z M${bx - 2.6} ${cy - 3.4} V${cy + 3.4}`}
                fill={GOLD_DEEP}
                stroke={GOLD_DEEP}
                strokeWidth={0.9}
              />
            )}
            {sign === "play" && <circle cx={bx + 0.6} cy={cy + 6.4} r={0.8} fill={GOLD_DEEP} />}
          </g>
        );
      })}
    </g>
  );
}

/** 아래면의 단자: 3.5mm, 4.4mm, USB-C */
function Ports(): ReactNode {
  // 아래면은 깊이 t=0.5 선 위에 놓는다
  const y = Y0 + H;
  const p = (px: number): [number, number] => [px + DX * 0.5, y + DY * 0.5];
  const [a, ay] = p(X0 + 52);
  const [b, by] = p(X0 + 90);
  const [c, cy] = p(X0 + 140);
  return (
    <g>
      {/* 3.5mm */}
      <ellipse cx={a} cy={ay + 0.6} rx={7.2} ry={3.2} fill="#f0d588" opacity={0.5} />
      <ellipse cx={a} cy={ay} rx={6.4} ry={2.8} fill="#0d0b07" />
      <ellipse cx={a} cy={ay - 0.2} rx={2.6} ry={1.1} fill="#3a342a" />
      {/* 4.4mm: 조금 더 크다 */}
      <ellipse cx={b} cy={by + 0.6} rx={9.4} ry={3.8} fill="#f0d588" opacity={0.5} />
      <ellipse cx={b} cy={by} rx={8.6} ry={3.4} fill="#0d0b07" />
      <ellipse cx={b} cy={by - 0.2} rx={3.4} ry={1.4} fill="#3a342a" />
      {/* USB-C */}
      <path d={`M${c - 8} ${cy - 3} L${c + 8} ${cy + 1} L${c + 8} ${cy + 4.4} L${c - 8} ${cy + 0.4} Z`} fill="#f0d588" opacity={0.5} />
      <path d={`M${c - 7} ${cy - 1.8} L${c + 7} ${cy + 1.6} L${c + 7} ${cy + 3.4} L${c - 7} ${cy} Z`} fill="#0d0b07" />
      <path d={`M${c - 4.5} ${cy - 0.6} L${c + 4.5} ${cy + 1.6}`} stroke="#4a4436" strokeWidth={0.9} />
    </g>
  );
}

/** 앞면: 금 테두리, 검은 유리, 화면 */
function Front(): ReactNode {
  const gx = X0 + 8;
  const gy = Y0 + 7;
  const gw = W - 16;
  const gh = H - 14;
  return (
    <g>
      {/* 금 앞면 바탕과 모따기 */}
      <path d={rr(X0, Y0, W, H, R)} fill={GOLD} />
      <path d={rr(X0, Y0, W * 0.46, H, R)} fill={GOLD_LIGHT} opacity={0.4} />
      <path d={rr(X0 + W * 0.7, Y0, W * 0.3, H, R)} fill={GOLD_DARK} opacity={0.3} />
      <path d={rr(X0 + 0.9, Y0 + 0.9, W - 1.8, H - 1.8, R - 1)} fill="none" stroke={GOLD_HI} strokeWidth={1.5} opacity={0.85} />
      <path d={rr(X0 + 3.4, Y0 + 3.4, W - 6.8, H - 6.8, R - 3)} fill="none" stroke={GOLD_DARK} strokeWidth={0.7} opacity={0.6} />
      {/* 윗·아랫 테두리 가공 결 */}
      {range(6).map((i) => (
        <path key={i} d={`M${X0 + 24} ${Y0 + 1.6 + i * 1.2} H${X0 + W - 24}`} stroke={GOLD_HI} strokeWidth={0.3} opacity={0.2} />
      ))}
      {range(6).map((i) => (
        <path key={i} d={`M${X0 + 24} ${Y0 + H - 2 - i * 1.2} H${X0 + W - 24}`} stroke={GOLD_DEEP} strokeWidth={0.3} opacity={0.25} />
      ))}
      {/* 유리 아래 그림자 한 줄 */}
      <path d={rr(gx - 2, gy - 2, gw + 4, gh + 4, 10)} fill={GOLD_DEEP} opacity={0.7} />
      {/* 검은 유리 */}
      <path d={rr(gx, gy, gw, gh, 8.5)} fill={GLASS} />
      <path d={rr(gx + 1.2, gy + 1.2, gw - 2.4, gh - 2.4, 7.5)} fill="none" stroke="#2a2c33" strokeWidth={1} />
      {/* 화면 내용: 어둡게 켜진 음악 화면 */}
      <path d={rr(gx + 6, gy + 6, gw - 12, gh - 12, 5)} fill="#0d0f14" />
      {/* 앨범 그림: 청록 하늘과 어두운 언덕, 흐린 달 */}
      <rect x={gx + 40} y={gy + 40} width={gw - 80} height={gw - 80} rx={2} fill="#254a52" />
      <rect x={gx + 40} y={gy + 40} width={gw - 80} height={(gw - 80) * 0.4} rx={2} fill="#4f8a86" opacity={0.65} />
      <circle cx={gx + 40 + (gw - 80) * 0.7} cy={gy + 40 + (gw - 80) * 0.28} r={9} fill="#cfe3d2" opacity={0.55} />
      <path
        d={`M${gx + 40} ${gy + 40 + (gw - 80) * 0.7} L${gx + 40 + (gw - 80) * 0.35} ${gy + 40 + (gw - 80) * 0.5} L${gx + 40 + (gw - 80) * 0.7} ${gy + 40 + (gw - 80) * 0.66} L${gx + 40 + gw - 80} ${gy + 40 + (gw - 80) * 0.55} V${gy + 40 + gw - 80} H${gx + 40} Z`}
        fill="#10262b"
      />
      <rect x={gx + 62} y={gy + 40 + gw - 80 + 14} width={gw - 124} height={4.5} rx={2} fill="#d9dbe0" opacity={0.85} />
      <rect x={gx + 72} y={gy + 40 + gw - 80 + 26} width={gw - 144} height={3.5} rx={1.7} fill="#8a8d96" opacity={0.8} />
      <rect x={gx + 22} y={gy + 218} width={gw - 44} height={1.6} rx={0.8} fill="#4b4e58" />
      <rect x={gx + 22} y={gy + 218} width={(gw - 44) * 0.36} height={1.6} rx={0.8} fill="#e8e9ee" />
      {[
        [gx + gw / 2 - 28, 236, 6],
        [gx + gw / 2, 236, 9],
        [gx + gw / 2 + 28, 236, 6],
      ].map(([cx, cy, r]) => (
        <g key={cx}>
          <circle cx={cx} cy={gy + (cy ?? 0)} r={r} fill="none" stroke="#c9ccd3" strokeWidth={1.1} />
          <circle cx={cx} cy={gy + (cy ?? 0)} r={(r ?? 0) * 0.35} fill="#c9ccd3" />
        </g>
      ))}
      {/* 아래 아이콘 줄: 금색 동그라미 다섯 개 */}
      {range(5).map((i) => (
        <circle key={i} cx={gx + 21 + i * ((gw - 42) / 4)} cy={gy + gh - 34} r={8} fill={i === 2 ? "#d7a63f" : "#e8d9b4"} opacity={0.9} />
      ))}
      {/* 유리 반사: 왼쪽 위에서 오른쪽 아래로 비스듬한 빛 */}
      <path
        d={`M${gx + 2} ${gy + 60} L${gx + gw * 0.62} ${gy + 2} L${gx + gw - 2} ${gy + 2} L${gx + 2} ${gy + 190} Z`}
        fill="#ffffff"
        opacity={0.07}
      />
      <path d={`M${gx + gw * 0.75} ${gy + 2} L${gx + gw - 2} ${gy + 2} L${gx + gw - 2} ${gy + 60} Z`} fill="#ffffff" opacity={0.06} />
      <path
        d={`M${gx + 2} ${gy + gh - 50} L${gx + 2} ${gy + gh - 8} Q${gx + 2} ${gy + gh - 2} ${gx + 9} ${gy + gh - 2} L${gx + 70} ${gy + gh - 2} Z`}
        fill="#ffffff"
        opacity={0.045}
      />
      <path d={`M${gx + 12} ${gy + 2.2} H${gx + gw - 12}`} stroke="#ffffff" strokeWidth={1} opacity={0.3} />
      {/* 앞 카메라 대신 작은 센서 점 */}
      <circle cx={gx + gw - 26} cy={gy + 9} r={1.8} fill="#1b1d24" />
    </g>
  );
}

/** 소니 NW-WM1ZM2 (제품 카드용) */
export function sonyNwWm1zm2(): ReactNode {
  return (
    <g transform="scale(0.4)">
      <Shadow />
      <Sides />
      <Front />
      <SideButtons />
      <Ports />
    </g>
  );
}
