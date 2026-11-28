import type { ReactNode } from "react";
import { range } from "./parts";

/*
 * 소니 NW-WM1ZM2(워크맨 시그니처 시리즈)를 오른쪽 위에서 약간 내려다본 3/4 모습. 좌표는 500×500이고, 그림 틀(200×200)에는 0.4배로 넣는다.
 * 정면 제품 사진(MusicPhotoLife, 1200×800)에 격자를 얹어 윤곽·화면·베젤·화면 요소의 위치를 원본 픽셀로 읽고, 그대로 앞면 좌표로 옮긴 뒤
 * 오른쪽 위(46,-18)로 두께를 눕혀 3/4 투영했다. 본체 80.5×142.5×21mm → 앞면 190×338.
 * - 윤곽: 위쪽 어깨가 아래보다 살짝(3) 더 넓고, 모서리는 둥글다. 베젤은 위 6, 아래 13, 옆 10 — 사진 비율대로 아래가 두껍다.
 * - 본체: 금도금 무산소동 절삭 덩어리. 정지점이 많은 부드러운 금빛 그라데이션과 모따기 반사선, 가는 가공 결.
 * - 오른쪽 옆: 위에 전원 단추, 아래에 파인 홈 안의 볼륨 +·−, 다음, 재생·일시정지, 이전 단추. 단추는 옆면과 거의 같은 높이로 이어지고,
 *   둘레는 가는 그림자·하이라이트 선으로만 나타낸다.
 * 로고와 상표 문양은 그리지 않는다. 그라데이션 id는 모두 "wm1zm2-"로 시작한다(같은 그림이 여러 번 나와도 정의가 같다).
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
const R = 13;
const DX = 46;
const DY = -18;
/** 어깨: 위 SH까지는 폭이 가득, 그 아래는 양쪽으로 IN만큼 들어간다 */
const SH = 54;
const IN = 2;

/** 소수 첫째 자리까지 줄여 SVG 크기를 아낀다 */
const q = (v: number): number => Math.round(v * 10) / 10;

/** 경로 문자열의 긴 소수를 줄인다 */
const trim = (d: string): string => d.replace(/\d+\.\d+/g, (m) => String(q(Number(m))));

/** 앞면 기준 좌표(x,y)에서 깊이 t(0~1)만큼 들어간 점 */
const at = (x: number, y: number, t: number): string => `${q(x + DX * t)} ${q(y + DY * t)}`;
const poly = (...pts: [number, number, number][]): string => `M${pts.map(([x, y, t]) => at(x, y, t)).join(" L")} Z`;

/** 어깨가 있는 본체 윤곽 */
const body = (x: number, y: number, w: number, h: number, r: number): string =>
  trim(
    `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + SH} C${x + w} ${y + SH + 8} ${x + w - IN} ${y + SH + 6} ${x + w - IN} ${y + SH + 14} V${y + h - r} Q${x + w - IN} ${y + h} ${x + w - IN - r} ${y + h} H${x + IN + r} Q${x + IN} ${y + h} ${x + IN} ${y + h - r} V${y + SH + 14} C${x + IN} ${y + SH + 6} ${x} ${y + SH + 8} ${x} ${y + SH} V${y + r} Q${x} ${y} ${x + r} ${y} Z`,
  );

/** 둥근 사각형 길 */
const rr = (x: number, y: number, w: number, h: number, r: number): string =>
  trim(
    `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`,
  );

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

/** 모서리가 퍼지는 둥근 빛 번짐 */
function Radial({ id, cx, cy, r, stops }: { id: string; cx: number; cy: number; r: number; stops: Stop[] }): ReactNode {
  return (
    <radialGradient id={P + id} cx={cx} cy={cy} r={r}>
      {stops.map(([o, c, a]) => (
        <stop key={o} offset={o} stopColor={c} stopOpacity={a ?? 1} />
      ))}
    </radialGradient>
  );
}

/** 이 그림이 쓰는 그라데이션 모음 */
function Defs(): ReactNode {
  return (
    <defs>
      {/* 앞면 금: 왼쪽 위에서 오른쪽 아래로 따뜻한 하이라이트가 부드럽게 두 번 지나간다 */}
      <Linear
        id="front"
        x2={0.55}
        y2={1}
        stops={[
          [0, "#faebb4"],
          [0.16, "#f2db8c"],
          [0.34, "#e9ca74"],
          [0.5, "#dfbc5e"],
          [0.66, "#ebd07c"],
          [0.82, "#dcb957"],
          [1, "#c29a3c"],
        ]}
      />
      {/* 옆면 금: 위는 밝고 가운데는 따뜻하게 이어지며 아래로 서서히 깊어진다 */}
      <Linear
        id="side"
        x2={0.08}
        y2={1}
        stops={[
          [0, "#f5e09a"],
          [0.14, "#e9c96c"],
          [0.3, "#e0b957"],
          [0.46, "#d8ae45"],
          [0.6, "#e6c667"],
          [0.76, "#d0a63f"],
          [0.9, "#b78c30"],
          [1, "#a07828"],
        ]}
      />
      {/* 옆면 깊이: 앞 모서리의 빛에서 뒤쪽 그늘까지 */}
      <Linear
        id="depth"
        stops={[
          [0, "#fff6cc", 0.5],
          [0.12, "#fff6cc", 0.22],
          [0.3, "#fff6cc", 0],
          [0.6, "#6a4a10", 0.04],
          [0.85, "#4a3208", 0.2],
          [1, "#4a3208", 0.34],
        ]}
      />
      {/* 윗면 금 */}
      <Linear
        id="top"
        stops={[
          [0, "#faeab0"],
          [0.35, "#f3dc8e"],
          [0.7, "#e6c564"],
          [1, "#d5ab48"],
        ]}
      />
      {/* 앞면 모따기 반사선: 왼쪽 위는 밝고 오른쪽 아래는 그늘 */}
      <Linear
        id="edge"
        x2={1}
        y2={1}
        stops={[
          [0, "#fffadf"],
          [0.3, "#f6e4a0", 0.85],
          [0.6, "#d8b552", 0.7],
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
          [0.35, "#ffffff", 0.1],
          [0.7, "#ffffff", 0.03],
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
          [0.5, "#e1b552"],
          [1, "#c3912f"],
        ]}
      />
      <Linear
        id="slot"
        x2={0.3}
        y2={1}
        stops={[
          [0, "#9a7020"],
          [0.4, "#b88c2c"],
          [1, "#dcb650"],
        ]}
      />
      {/* 옆면 곡면을 따라 번지는 빛: 세로로 긴 타원 모양으로 퍼진다 */}
      <Radial
        id="gloss1"
        cx={0.3}
        cy={0.28}
        r={0.62}
        stops={[
          [0, "#fff6d0", 0.3],
          [0.4, "#fff6d0", 0.12],
          [1, "#fff6d0", 0],
        ]}
      />
      <Radial
        id="gloss2"
        cx={0.62}
        cy={0.78}
        r={0.5}
        stops={[
          [0, "#fff1b8", 0.18],
          [0.5, "#fff1b8", 0.06],
          [1, "#fff1b8", 0],
        ]}
      />
      <Radial
        id="disc"
        cx={0.34}
        cy={0.3}
        r={0.8}
        stops={[
          [0, "#f6e3a0"],
          [0.5, "#e3c068"],
          [1, "#cba048"],
        ]}
      />
      <Radial
        id="shadow"
        cx={0.5}
        cy={0.5}
        r={0.5}
        stops={[
          [0, "#000", 0.34],
          [0.5, "#000", 0.14],
          [1, "#000", 0],
        ]}
      />
    </defs>
  );
}

/** 바닥 그림자: 가운데가 짙고 가장자리로 흐려진다 */
function Shadow(): ReactNode {
  return <ellipse cx={X0 + W / 2 + 26} cy={Y0 + H + 12} rx={W / 2 + 70} ry={26} fill={url("shadow")} />;
}

/** 두께: 앞면을 뒤로 밀어 쌓은 둥근 모서리 덩어리, 오른쪽 옆면, 윗면 */
function Sides(): ReactNode {
  const sx = X0 + W - IN;
  const side = poly(
    [X0 + W, Y0 + R, 0],
    [X0 + W, Y0 + SH, 0],
    [sx, Y0 + SH + 14, 0],
    [sx, Y0 + H - R, 0],
    [sx, Y0 + H - R, 1],
    [sx, Y0 + SH + 14, 1],
    [X0 + W, Y0 + SH, 1],
    [X0 + W, Y0 + R, 1],
  );
  return (
    <g>
      {range(13).map((i) => {
        const t = 1 - i / 12;
        return <path key={i} d={body(X0 + DX * t, Y0 + DY * t, W, H, R)} fill="#dcb64f" />;
      })}
      <path d={side} fill={url("side")} />
      <path d={side} fill={url("depth")} />
      <path d={side} fill={url("gloss1")} />
      <path d={side} fill={url("gloss2")} />
      {/* 윗면 */}
      <path d={poly([X0 + R, Y0, 0], [X0 + W - R, Y0, 0], [X0 + W - R, Y0, 1], [X0 + R, Y0, 1])} fill={url("top")} />
      <path d={poly([X0 + R, Y0, 0.6], [X0 + W - R, Y0, 0.6], [X0 + W - R, Y0, 1], [X0 + R, Y0, 1])} fill={GOLD_DEEP} opacity={0.1} />
      {/* 윗면과 옆면 사이 둥근 모서리의 부드러운 반사 */}
      <path
        d={`M${at(X0 + W - R, Y0, 0.9)} Q${at(X0 + W, Y0, 0.9)} ${at(X0 + W, Y0 + R, 0.9)}`}
        fill="none"
        stroke={GOLD_HI}
        strokeWidth={1.6}
        opacity={0.35}
      />
      {/* 앞면과 만나는 모따기 선 */}
      <path
        d={`M${at(X0 + W, Y0 + R, 0.025)} V${Y0 + SH + DY * 0.025} L${at(sx, Y0 + SH + 14, 0.025)} V${Y0 + H - R + DY * 0.025}`}
        fill="none"
        stroke={GOLD_HI}
        strokeWidth={1.3}
        opacity={0.75}
      />
      <path d={`M${at(X0 + R, Y0, 0.035)} H${X0 + W - R + DX * 0.035}`} fill="none" stroke={GOLD_HI} strokeWidth={1.1} opacity={0.75} />
      {/* 절삭 흔적: 옆면은 두께 방향으로, 윗면은 길이 방향으로 가는 결 */}
      <path
        d={range(28)
          .map((i) => {
            const y = Y0 + 20 + i * 11.4;
            const x = y < Y0 + SH ? X0 + W : sx;
            return `M${at(x, y, 0.04)} L${at(x, y, 0.96)}`;
          })
          .join(" ")}
        stroke="#fff3c4"
        strokeWidth={0.3}
        opacity={0.18}
      />
      <path
        d={range(5)
          .map((i) => `M${at(X0 + 22, Y0, 0.14 + i * 0.17)} H${q(X0 + W - 22 + DX * (0.14 + i * 0.17))}`)
          .join(" ")}
        stroke="#7a5614"
        strokeWidth={0.3}
        opacity={0.1}
      />
    </g>
  );
}

/** 앞면: 금 테두리, 검은 유리, 켜진 화면(사진의 홈 화면) */
function Front(): ReactNode {
  // 유리: 사진에서 왼쪽 10, 오른쪽 9, 위 6, 아래 13만큼 안쪽(앞면 좌표)
  const gx = X0 + 10;
  const gy = Y0 + 6;
  const gw = W - 19;
  const gh = H - 19;
  // 원본 사진 픽셀(유리: x 447~761, y 84~711)을 앞면 좌표로 옮긴다
  const sx = (px: number): number => q(gx + ((px - 447) * gw) / 314);
  const sy = (py: number): number => q(gy + ((py - 84) * gh) / 627);
  const s = Math.round((gw / 314) * 1000) / 1000;
  const iconXs = [500, 550, 602.5, 652.5, 704];
  return (
    <g>
      <path d={body(X0, Y0, W, H, R)} fill={url("front")} />
      <path d={body(X0, Y0, W, H, R)} fill={url("fedge")} />
      {/* 모따기 반사선과 안쪽 홈선 */}
      <path d={body(X0 + 0.9, Y0 + 0.9, W - 1.8, H - 1.8, R - 1)} fill="none" stroke={url("edge")} strokeWidth={1.7} />
      <path d={body(X0 + 3, Y0 + 3, W - 6, H - 6, R - 3)} fill="none" stroke="#8c6418" strokeWidth={0.6} opacity={0.4} />
      {/* 아래 두꺼운 테두리의 가공 결 */}
      <path
        d={range(6)
          .map((i) => `M${X0 + 28} ${q(Y0 + H - 2 - i * 1.4)} H${X0 + W - 28}`)
          .join(" ")}
        stroke="#6c4c12"
        strokeWidth={0.3}
        opacity={0.25}
      />
      <path
        d={range(6)
          .map((i) => `M${X0 + 28} ${q(Y0 + H - 2.7 - i * 1.4)} H${X0 + W - 28}`)
          .join(" ")}
        stroke="#fff3c4"
        strokeWidth={0.3}
        opacity={0.22}
      />
      {/* 유리 둘레의 그림자 홈 */}
      <path d={rr(gx - 1.6, gy - 1.6, gw + 3.2, gh + 3.2, 9)} fill={GOLD_DEEP} opacity={0.6} />
      {/* 검은 유리와 안쪽 검은 베젤 */}
      <path d={rr(gx, gy, gw, gh, 7.5)} fill="#050608" />
      <path d={rr(gx + 1, gy + 1, gw - 2, gh - 2, 6.7)} fill="none" stroke="#23262d" strokeWidth={0.9} />
      <path d={rr(gx + 4.5, gy + 4.5, gw - 9, gh - 9, 3.5)} fill="#0c0e13" />
      {/* 상태 표시줄: 시각, 와이파이·배터리 */}
      <rect x={sx(465)} y={sy(147)} width={22 * s} height={5 * s} rx={1} fill="#8a8d97" />
      <path d={`M${sx(693)} ${sy(152)} l${5 * s} ${-6 * s} l${5 * s} ${6 * s} Z`} fill="#8a8d97" />
      <rect x={sx(706)} y={sy(145)} width={7 * s} height={11 * s} rx={1} fill="#8a8d97" />
      <rect x={sx(718)} y={sy(147)} width={18 * s} height={5 * s} rx={1} fill="#8a8d97" />
      {/* 앨범 그림 */}
      <rect x={sx(550)} y={sy(195)} width={110 * s} height={105 * s} rx={1.5} fill={url("art")} />
      <circle cx={sx(630)} cy={sy(222)} r={8 * s} fill="#e6f0dc" opacity={0.6} />
      <path
        d={`M${sx(550)} ${sy(268)} L${sx(585)} ${sy(246)} L${sx(615)} ${sy(262)} L${sx(660)} ${sy(250)} V${sy(300)} H${sx(550)} Z`}
        fill="#0f242a"
      />
      {/* 곡명·가수: 글자 대신 선 */}
      <rect x={sx(560)} y={sy(325)} width={83 * s} height={4.4 * s + 1} rx={2} fill="#dfe1e6" />
      <rect x={sx(562)} y={sy(342)} width={80 * s} height={3.6 * s + 0.8} rx={1.6} fill="#80838d" />
      {/* 이전·재생·다음 단추 줄 */}
      {[555, 601, 648].map((px, i) => {
        const cx = sx(px);
        const cy = sy(383);
        const r = (i === 1 ? 16.5 : 14.5) * s;
        return (
          <g key={px}>
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="#d2d5dc" strokeWidth={1.1} />
            {i === 1 ? (
              <path d={`M${cx - r * 0.3} ${cy - r * 0.45} L${cx + r * 0.5} ${cy} L${cx - r * 0.3} ${cy + r * 0.45} Z`} fill="#d2d5dc" />
            ) : (
              <path
                d={
                  i === 0
                    ? `M${cx - r * 0.5} ${cy - r * 0.35} V${cy + r * 0.35} M${cx + r * 0.5} ${cy - r * 0.4} L${cx - r * 0.2} ${cy} L${cx + r * 0.5} ${cy + r * 0.4} Z`
                    : `M${cx + r * 0.5} ${cy - r * 0.35} V${cy + r * 0.35} M${cx - r * 0.5} ${cy - r * 0.4} L${cx + r * 0.2} ${cy} L${cx - r * 0.5} ${cy + r * 0.4} Z`
                }
                fill="#d2d5dc"
                stroke="#d2d5dc"
                strokeWidth={0.7}
              />
            )}
          </g>
        );
      })}
      {/* 가운데 점으로 이루어진 스피커 무늬: 희미한 점선 몇 줄 */}
      {range(5).map((i) => (
        <path
          key={i}
          d={`M${sx(520 + (i % 2) * 8)} ${sy(425 + i * 24)} H${sx(690 - (i % 2) * 8)}`}
          stroke="#3a3d47"
          strokeWidth={1.3}
          strokeDasharray="1.1 3.6"
          opacity={0.65}
        />
      ))}
      {/* 아래 앱 아이콘 다섯 개: 크림 3, 금색 2 */}
      {iconXs.map((px, i) => {
        const cx = sx(px);
        const cy = sy(570);
        const gold = i === 2 || i === 4;
        return (
          <g key={px}>
            <circle cx={cx} cy={cy} r={20 * s} fill={gold ? url("icon") : "#ebe0c2"} />
            <path
              d={`M${cx - 3.4} ${cy + 2.4} L${cx} ${cy - 3} L${cx + 3.4} ${cy + 2.4}`}
              fill="none"
              stroke="#6c4c12"
              strokeWidth={1.1}
              opacity={0.75}
            />
          </g>
        );
      })}
      {/* 안드로이드 탐색 단추 */}
      <path d={`M${sx(520)} ${sy(626)} l${12 * s} ${-6 * s} v${12 * s} Z`} fill="#c6c9d0" />
      <circle cx={sx(602)} cy={sy(626)} r={6 * s} fill="#c6c9d0" />
      <rect x={sx(669)} y={sy(620)} width={12 * s} height={12 * s} rx={1.2} fill="#c6c9d0" />
      {/* 유리 반사: 왼쪽 위에서 비스듬히 지나가는 빛, 위 가장자리 선 */}
      <path
        d={`M${gx + 1} ${gy + 20} L${gx + gw * 0.7} ${gy + 1} L${gx + gw - 1} ${gy + 1} L${gx + gw - 1} ${gy + 10} L${gx + 1} ${gy + 240} Z`}
        fill={url("sheen")}
      />
      <path
        d={`M${gx + gw * 0.18} ${gy + gh - 1} L${gx + 1} ${gy + gh - 70} V${gy + gh - 9} Q${gx + 1} ${gy + gh - 1} ${gx + 9} ${gy + gh - 1} Z`}
        fill="#ffffff"
        opacity={0.05}
      />
      <path d={`M${gx + 12} ${gy + 1.8} H${gx + gw - 12}`} stroke="#ffffff" strokeWidth={1.1} opacity={0.38} />
    </g>
  );
}

/** 오른쪽 옆면의 단추: 옆면과 거의 같은 높이로 이어진 얕은 원반과 파인 홈 */
function SideButtons(): ReactNode {
  const bx = X0 + W - IN + DX * 0.5;
  const by = (y: number): number => y + DY * 0.5;
  const kinds = ["+", "-", "next", "play", "prev"] as const;
  const disc = (cy: number, k: string, key: string): ReactNode => (
    <g key={key}>
      {/* 둘레: 위쪽은 그림자 선, 아래쪽은 밝은 선으로만 표현한다 */}
      <ellipse cx={bx} cy={cy} rx={10.4} ry={11.8} fill="#7a5818" opacity={0.5} />
      <ellipse cx={bx + 0.3} cy={cy + 0.5} rx={10} ry={11.4} fill="#f6e4a2" opacity={0.7} />
      <ellipse cx={bx} cy={cy} rx={9.8} ry={11.2} fill={url("disc")} />
      <path
        d={`M${bx - 8} ${cy - 3} Q${bx - 7} ${cy - 9.6} ${bx + 1} ${cy - 10.6}`}
        fill="none"
        stroke="#fff8d8"
        strokeWidth={0.8}
        strokeLinecap="round"
        opacity={0.7}
      />
      {k === "+" && <path d={`M${bx - 3.4} ${cy} H${bx + 3.4} M${bx} ${cy - 4.6} V${cy + 4.6}`} stroke="#7d5a14" strokeWidth={1} />}
      {k === "-" && <path d={`M${bx - 3.4} ${cy} H${bx + 3.4}`} stroke="#7d5a14" strokeWidth={1} />}
      {k === "play" && <path d={`M${bx - 2.4} ${cy - 4} L${bx + 2.6} ${cy - 0.6} L${bx - 2.4} ${cy + 2.8} Z`} fill="#7d5a14" />}
      {k === "next" && (
        <path
          d={`M${bx - 3.2} ${cy - 3.6} L${bx + 1} ${cy} L${bx - 3.2} ${cy + 3.6} Z M${bx + 2.8} ${cy - 3.6} V${cy + 3.6}`}
          fill="#7d5a14"
          stroke="#7d5a14"
          strokeWidth={0.9}
        />
      )}
      {k === "prev" && (
        <path
          d={`M${bx + 3.2} ${cy - 3.6} L${bx - 1} ${cy} L${bx + 3.2} ${cy + 3.6} Z M${bx - 2.8} ${cy - 3.6} V${cy + 3.6}`}
          fill="#7d5a14"
          stroke="#7d5a14"
          strokeWidth={0.9}
        />
      )}
      {k === "play" && <circle cx={bx + 0.4} cy={cy + 6.4} r={0.9} fill="#7d5a14" />}
    </g>
  );
  return (
    <g>
      {/* 전원 단추 */}
      {disc(by(124), "power", "power")}
      <ellipse cx={bx} cy={by(124) + 0.4} rx={3.2} ry={3.6} fill="none" stroke="#7d5a14" strokeWidth={0.8} opacity={0.8} />
      {/* 파인 홈: 단추보다 조금 넓게 파여 위쪽은 깊고 아래 턱은 밝다 */}
      <path d={rr(bx - 13.4, by(150), 26.8, 172, 13.4)} fill="#6a4a10" opacity={0.55} />
      <path d={rr(bx - 12.4, by(151.4), 24.8, 169.2, 12.4)} fill={url("slot")} opacity={0.85} />
      <path
        d={`M${bx - 12} ${by(172)} V${by(164)} Q${bx - 12} ${by(152)} ${bx} ${by(152)} Q${bx + 12} ${by(152)} ${bx + 12} ${by(164)}`}
        fill="none"
        stroke="#4a3208"
        strokeWidth={1.2}
        opacity={0.4}
      />
      <path
        d={`M${bx + 12.4} ${by(298)} V${by(306)} Q${bx + 12.4} ${by(321)} ${bx} ${by(321)} Q${bx - 12.4} ${by(321)} ${bx - 12.4} ${by(306)}`}
        fill="none"
        stroke={GOLD_HI}
        strokeWidth={0.9}
        opacity={0.55}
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
