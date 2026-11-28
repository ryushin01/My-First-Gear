import type { ReactNode } from "react";
import { range } from "./parts";

/*
 * 아스텔앤컨 AK120(2012)을 앞 오른쪽 위에서 내려다본 3/4 모습. 좌표는 상품 카드 칸(200×200)이다.
 * 제품 치수(폭 59 · 높이 88 · 두께 15)로 3차원 상자를 만들어 돌리고(YAW·PITCH) 원근 투영(CAM)으로 평면에 옮긴다.
 * 그래서 앞면·오른쪽 옆면·윗면이 원근에 맞게 보이고(카메라가 위에 있어 위쪽이 가깝고 넓다), 모서리 반경과 모따기도 원근에 맞는다.
 * 그림 크기는 투영한 결과를 칸에 맞춰 자동으로 키우고 줄인다(FIT).
 * - 몸체: 깊은 유광 검정 알루미늄 절삭 본체. 앞·위·옆 모서리를 45도로 깎은 모따기에 얇고 밝은 반사선이 흐른다.
 * - 앞면 위: 4:3 가로 2.4인치 화면과 검은 유리(대각 반사, 베젤 안쪽 경계 반사, 별가루). 아래: 가로 결 헤어라인.
 * - 오른쪽 옆면: 위쪽에서 몸체가 휠 쪽으로 부풀어 어깨를 이루고(BULGE), 거기서 볼륨 휠(가로 홈 통, 붉은 띠, 끝 면)이 튀어나온다.
 *   어깨 아래로는 부드럽게 좁아지는 곡선 홈 네 줄이 내려간다.
 * - 윗면: 헤드폰 구멍 둘과 USB 홈(왼쪽부터 구멍, 구멍, 홈).
 * 로고와 상표 문양은 그리지 않는다. blur는 쓰지 않고(toSvgString이 카멜 속성을 바꿈) 면과 선을 겹쳐 명암을 낸다.
 */

type P2 = [number, number];
type P3 = [number, number, number];

const W = 59;
const H = 88;
const D = 15;
/** 모따기 크기와 모따기를 뺀 반두께 */
const C = 1.1;
const ZM = D / 2 - C;
const YAW = (32 * Math.PI) / 180;
const PITCH = (28 * Math.PI) / 180;
const CAM = 240;
const WHEEL_Y = H * 0.8;
const WHEEL_R = 5.2;
const WHEEL_L = 5.4;
/** 휠 쪽으로 몸체가 부풀어 나오는 양 */
const BULGE = 4.6;

/** 상자 가운데를 기준으로 돌린다(좌표: x 오른쪽, y 위, z 깊이). */
function rot([x, y, z]: P3): P3 {
  const px = x * Math.cos(YAW) + z * Math.sin(YAW);
  const pz = -x * Math.sin(YAW) + z * Math.cos(YAW);
  const py = y - H / 2;
  return [px, py * Math.cos(PITCH) + pz * Math.sin(PITCH), pz * Math.cos(PITCH) - py * Math.sin(PITCH)];
}

function persp(p: P3): P2 {
  const [x, y, z] = rot(p);
  const k = CAM / (CAM + z);
  return [x * k, -y * k];
}

/** 칸에 맞추는 배율과 옮김: 휠 끝까지 넣어 가운데에 놓는다. */
const FIT = (() => {
  const xr = W / 2 + BULGE + WHEEL_L;
  const pts = [-W / 2, W / 2]
    .flatMap((x) => [0, H].flatMap((y) => [-D / 2, D / 2].map((z): P3 => [x, y, z])))
    .concat([
      [xr, WHEEL_Y + WHEEL_R, -WHEEL_R],
      [xr, WHEEL_Y - WHEEL_R, WHEEL_R],
    ])
    .map(persp);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const s = Math.min(138 / (x1 - x0), 146 / (y1 - y0));
  return { s, ox: 100 - (s * (x0 + x1)) / 2, oy: 92 - (s * (y0 + y1)) / 2 };
})();

/** 3차원 점을 그림 좌표로 */
function pt(x: number, y: number, z: number): P2 {
  const [a, b] = persp([x, y, z]);
  return [FIT.ox + FIT.s * a, FIT.oy + FIT.s * b];
}

/** 소수 첫째 자리까지, 끝의 .0은 뗀다(그림 크기를 줄이려고). */
const n = (v: number): string => String(Math.round(v * 10) / 10);

/** 경로 문자열. 칠하기만 하는 면은 끝을 닫지 않아도 닫히므로 Z를 생략한다(선을 긋는 경우만 close). */
const d = (pts: P2[], close = false): string => `${pts.map(([x, y], i) => `${i ? "L" : "M"}${n(x)} ${n(y)}`).join("")}${close ? "Z" : ""}`;
/** 앞면 좌표(a: 왼쪽에서, b: 위에서) → 그림 */
const F = (a: number, b: number): P2 => pt(a - W / 2, H - b, -D / 2);
/** 윗면 좌표(a: 왼쪽에서, b: 앞에서) */
const T = (a: number, b: number): P2 => pt(a - W / 2, H, -D / 2 + b);
const front = (pts: P2[]): string => d(pts.map(([a, b]) => F(a, b)));

/** 둥근 사각형 둘레(시계 방향) */
function rrp(x: number, y: number, w: number, h: number, r: number, n = 5): P2[] {
  const out: P2[] = [];
  const cs: P3[] = [
    [x + w - r, y + r, -90],
    [x + w - r, y + h - r, 0],
    [x + r, y + h - r, 90],
    [x + r, y + r, 180],
  ];
  for (const [cx, cy, a0] of cs) {
    for (let i = 0; i <= n; i++) {
      const a = ((a0 + (90 * i) / n) * Math.PI) / 180;
      out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  }
  return out;
}

function ell(cx: number, cy: number, rx: number, ry: number, n = 20): P2[] {
  return range(n).map((i): P2 => [cx + rx * Math.cos((i / n) * 2 * Math.PI), cy + ry * Math.sin((i / n) * 2 * Math.PI)]);
}

/** 결정되는 가짜 난수(0~1): 그림이 매번 같게 나오도록 */
const rnd = (i: number): number => {
  const v = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
  return v - Math.floor(v);
};

/** 볼록 껍질(바깥 윤곽) */
function hull(points: P2[]): P2[] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const build = (list: P2[]): P2[] => {
    const h2: P2[] = [];
    for (const q of list) {
      while (h2.length >= 2 && cross(h2[h2.length - 2], h2[h2.length - 1], q) <= 0) h2.pop();
      h2.push(q);
    }
    h2.pop();
    return h2;
  };
  return [...build(p), ...build([...p].reverse())];
}

/** 어깨의 부풀음: 휠 높이에서 가장 크고, 위로는 둥글게 짧게, 아래로는 길게 부드럽게 줄어든다. */
function bulge(y: number): number {
  if (y > WHEEL_Y) {
    const t = (y - WHEEL_Y) / 7;
    return t >= 1 ? 0 : BULGE * Math.sqrt(1 - t * t);
  }
  const t = (WHEEL_Y - y) / 28;
  return t >= 1 ? 0 : BULGE * (1 - t * t * (3 - 2 * t));
}

/** 어깨 표면 위의 점(z는 두께 방향) */
const onBulge = (y: number, z: number): P2 => pt(W / 2 + bulge(y) * Math.sqrt(Math.max(0, 1 - (z / ZM) ** 2)), y, z);

/** 바닥 그림자와 바닥에 비친 앞면 */
function Ground(): ReactNode {
  const gr = (rx: number, rz: number, dx = 0): string =>
    d(range(28).map((i): P2 => pt(dx + rx * Math.cos((i / 28) * 2 * Math.PI), 0, rz * Math.sin((i / 28) * 2 * Math.PI))));
  const mirror = (h: number): string =>
    d(
      [
        [C, H - h],
        [W - C, H - h],
        [W - C, H - C],
        [C, H - C],
      ].map(([a, b]): P2 => pt(a - W / 2, -(H - b), -D / 2)),
    );
  return (
    <g>
      <path d={gr(W / 2 + 10, D / 2 + 10, 2)} fill="#ffffff" opacity={0.025} />
      <path d={gr(W / 2 + 9, D / 2 + 8, 2)} fill="#000000" opacity={0.3} />
      <path d={gr(W / 2 + 3, D / 2 + 3, 1)} fill="#000000" opacity={0.45} />
      {[9, 4].map((h) => (
        <path key={h} d={mirror(h)} fill="#ffffff" opacity={0.03} />
      ))}
    </g>
  );
}

/** 오른쪽 옆면 판과 가는 세로 결 */
function Side(): ReactNode {
  const R = (z: number, y: number): P2 => pt(W / 2, y, z);
  const quad = (z0: number, z1: number, y0: number, y1: number): string => d([R(z0, y1), R(z1, y1), R(z1, y0), R(z0, y0)]);
  return (
    <g>
      <path d={quad(-ZM, ZM, C, H - C)} fill="#0d0e10" />
      <path d={quad(-ZM, -ZM + 1.6, C, H - C)} fill="#8c9098" opacity={0.3} />
      <path d={quad(-ZM + 1.6, -ZM + 3.2, C, H - C)} fill="#ffffff" opacity={0.05} />
      <path d={quad(ZM - 3, ZM, C, H - C)} fill="#000000" opacity={0.5} />
      <path
        d={range(18)
          .map(
            (i) =>
              `M${R(-ZM + 3 + i * 0.58, H * 0.6)
                .map(n)
                .join(" ")}L${R(-ZM + 3 + i * 0.58, C + 1)
                .map(n)
                .join(" ")}`,
          )
          .join("")}
        stroke="#ffffff"
        strokeWidth={0.2}
        opacity={0.07}
      />
    </g>
  );
}

/** 윗면: 유광 검정, 앞 모서리 쪽 반사, 구멍 둘과 USB 홈 */
function Top(): ReactNode {
  const a0 = C;
  const a1 = W - C;
  const b1 = D - 2 * C;
  const jack = (a: number) => (
    <g key={a}>
      <path d={d(ell(a, b1 / 2, 1.9, 1.9, 14).map(([x, y]) => T(x + C, y + C)))} fill="#040405" />
      <path d={d(ell(a, b1 / 2, 1.1, 1.1, 12).map(([x, y]) => T(x + C, y + C)))} fill="#2a2c31" />
    </g>
  );
  return (
    <g>
      <path d={d([T(a0, C), T(a1, C), T(a1, D - C), T(a0, D - C)])} fill="#1a1b1f" />
      <path d={d([T(a0, C), T(a1, C), T(a1, C + 2.2), T(a0, C + 2.2)])} fill="#ffffff" opacity={0.07} />
      <path d={d([T(a0 + 4, C), T(a0 + 20, C), T(a0 + 9, D - C), T(a0, D - C)])} fill="#ffffff" opacity={0.05} />
      {jack(12.4)}
      {jack(24.2)}
      <path d={d(rrp(37.5, C + 2.6, 8.4, 3, 1.5, 3).map(([x, y]) => T(x, y)))} fill="#040405" />
      <path d={d(rrp(38.3, C + 3.2, 6.8, 1.2, 0.6, 3).map(([x, y]) => T(x, y)))} fill="#2d2f35" />
    </g>
  );
}

/** 모따기: 앞·위·옆 모서리를 45도로 깎은 얇은 면에 밝은 반사선 */
function Chamfers(): ReactNode {
  const z0 = -D / 2 + C;
  const z1 = D / 2 - C;
  const topFront: P2[] = [F(C, C), F(W - C, C), pt(W / 2 - C, H, z0), pt(-W / 2 + C, H, z0)];
  const rightFront: P2[] = [F(W - C, C), F(W - C, H - C), pt(W / 2, C, z0), pt(W / 2, H - C, z0)];
  const topRight: P2[] = [pt(W / 2 - C, H, z0), pt(W / 2 - C, H, z1), pt(W / 2, H - C, z1), pt(W / 2, H - C, z0)];
  const leftFront: P2[] = [F(C, C), F(C, H - C), pt(-W / 2, C, z0), pt(-W / 2, H - C, z0)];
  const bottomFront: P2[] = [F(C, H - C), F(W - C, H - C), pt(W / 2 - C, 0, z0), pt(-W / 2 + C, 0, z0)];
  return (
    <g>
      <path d={d(topFront)} fill="#c7cbd2" opacity={0.5} />
      <path d={d(rightFront)} fill="#8f949e" opacity={0.42} />
      <path d={d(topRight)} fill="#a7acb5" opacity={0.4} />
      <path d={d(leftFront)} fill="#565a62" opacity={0.4} />
      <path d={d(bottomFront)} fill="#3d4047" opacity={0.8} />
      {/* 가장 밝은 모서리 선 */}
      <path
        d={`M${F(C, C).map(n).join(" ")}L${F(W - C, C)
          .map(n)
          .join(" ")}`}
        stroke="#ffffff"
        strokeWidth={0.3}
        opacity={0.6}
      />
      <path
        d={`M${pt(W / 2 - C, H, z1)
          .map(n)
          .join(" ")}L${pt(W / 2 - C, H, z0)
          .map(n)
          .join(" ")}L${F(W - C, C)
          .map(n)
          .join(" ")}`}
        stroke="#ffffff"
        strokeWidth={0.25}
        opacity={0.4}
        fill="none"
      />
    </g>
  );
}

/** 몸체에서 휠로 이어지는 어깨(부푼 곡면)와 아래로 좁아지는 곡선 홈 */
function Shoulder(): ReactNode {
  const ys = [7, 5.4, 3.9, 2.5, 1.2, 0, -3, -6.5, -10.5, -14.5, -18.5, -22.5, -26, -28].map((o) => WHEEL_Y + o);
  const ts = range(13).map((i) => -90 + i * 15);
  const shade = (c: number): string => {
    const tm = ((ts[c] + 7.5) * Math.PI) / 180;
    const v = Math.round(14 + 52 * Math.max(0, -Math.sin(tm)) ** 1.3 + 8 * Math.cos(tm));
    return `rgb(${v},${v},${v + 3})`;
  };
  const surf = (y: number, t: number): P2 => pt(W / 2 + bulge(y) * Math.cos((t * Math.PI) / 180), y, ZM * Math.sin((t * Math.PI) / 180));
  /* 열마다 윗줄에서 아랫줄까지 한 줄 띠(둘레만)로 그린다. */
  const bands = range(12).map((c) => (
    <path key={c} d={d([...ys.map((y) => surf(y, ts[c])), ...ys.map((y) => surf(y, ts[c + 1])).reverse()])} fill={shade(c)} />
  ));
  const grooves = [-4.2, -1.4, 1.4, 4.2].map((zk) => {
    const steps = range(10).map((i) => i / 9);
    const yAt = (s: number) => WHEEL_Y - WHEEL_R + 0.6 - s * 22;
    const zc = (s: number) => zk * (1 - 0.45 * s);
    const hw = (s: number) => 1.15 * (1 - 0.6 * s) + 0.15;
    const left = steps.map((s) => onBulge(yAt(s), zc(s) - hw(s)));
    const right = steps.map((s) => onBulge(yAt(s), zc(s) + hw(s))).reverse();
    return (
      <g key={zk}>
        <path d={d([...left, ...right])} fill="#050506" />
        <path d={`M${right.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}`} stroke="#6b6f78" strokeWidth={0.25} opacity={0.7} fill="none" />
      </g>
    );
  });
  return (
    <g>
      {bands}
      {grooves}
      {/* 어깨 윗선 반사 */}
      <path
        d={`M${ys
          .slice(0, 7)
          .map((y) => surf(y, -60).map(n).join(" "))
          .join("L")}`}
        stroke="#c7cbd2"
        strokeWidth={0.3}
        opacity={0.6}
        fill="none"
      />
    </g>
  );
}

/** 볼륨 휠: 옆으로 튀어나온 가로 홈 통, 붉은 띠, 끝 면. 둘레를 쪼갠 면을 먼 것부터 칠한다. */
function Wheel(): ReactNode {
  const x0 = W / 2 + BULGE - 0.8;
  const x1 = x0 + WHEEL_L + 0.8;
  const xr0 = x0 + WHEEL_L * 0.5;
  const xr1 = x0 + WHEEL_L * 0.8;
  const N = 28;
  const ring = (x: number, a: number, r = WHEEL_R): P2 => pt(x, WHEEL_Y + r * Math.cos(a), r * Math.sin(a));
  const depth = (a: number): number => rot([x1, WHEEL_Y + WHEEL_R * Math.cos(a), WHEEL_R * Math.sin(a)])[2] - rot([x1, WHEEL_Y, 0])[2];
  const faces = range(N)
    .map((i) => {
      const a0 = (i / N) * 2 * Math.PI;
      const a1 = ((i + 1) / N) * 2 * Math.PI;
      const am = (a0 + a1) / 2;
      return { i, a0, a1, z: depth(am), light: Math.max(0, Math.cos(am)) * 0.6 + Math.max(0, -Math.sin(am)) * 0.3 };
    })
    .filter((f) => f.z < 0.8)
    .sort((a, b) => b.z - a.z);
  const seg = (f: (typeof faces)[number], xa: number, xb: number) => d([ring(xa, f.a0), ring(xb, f.a0), ring(xb, f.a1), ring(xa, f.a1)]);
  /* 같은 색(단계로 묶음)의 면은 하나의 경로로 합친다. 먼 면부터 처음 나온 순서를 지킨다. */
  const groups = new Map<string, string>();
  for (const f of faces) {
    const v = Math.round((10 + 62 * f.light + (f.i % 2 ? 0 : 16)) / 9) * 9;
    const red = Math.round((110 + 110 * f.light) / 28) * 28;
    const body = `rgb(${v},${v},${v + 3})`;
    const band = `rgb(${red},${Math.round(red / 5.5)},${Math.round(red / 5.5)})`;
    groups.set(body, (groups.get(body) ?? "") + seg(f, x0, xr0) + seg(f, xr1, x1));
    groups.set(band, (groups.get(band) ?? "") + seg(f, xr0, xr1));
  }
  return (
    <g>
      {[...groups].map(([color, path]) => (
        <path key={color} d={path} fill={color} />
      ))}
      {/* 끝 면: 어두운 테두리, 갈린 알루미늄 가운데, 붉은 점 */}
      <path
        d={d(
          range(N).map((i) => ring(x1, (i / N) * 2 * Math.PI)),
          true,
        )}
        fill="#1d1e22"
        stroke="#8a8f99"
        strokeWidth={0.3}
      />
      <path d={d(range(N).map((i) => ring(x1 + 0.05, (i / N) * 2 * Math.PI, WHEEL_R * 0.74)))} fill="#4f5259" />
      <path d={d(range(N).map((i) => ring(x1 + 0.1, (i / N) * 2 * Math.PI, WHEEL_R * 0.5)))} fill="#7f838b" opacity={0.7} />
      <circle
        cx={n(ring(x1 + 0.1, Math.PI * 0.62, WHEEL_R * 0.82)[0])}
        cy={n(ring(x1 + 0.1, Math.PI * 0.62, WHEEL_R * 0.82)[1])}
        r={0.5}
        fill="#c8261d"
      />
    </g>
  );
}

/** 앞면: 유광 검정 판, 화면과 검은 유리, 아래쪽 헤어라인 */
function Front(): ReactNode {
  const gx = C + 0.7;
  const gw = W - 2 * gx;
  const gh = 50.5;
  const dw = 47;
  const dh = 35.25;
  const dx = (W - dw) / 2;
  const dy = gx + 4.2;
  const cx = W / 2;
  const cy = dy + dh / 2;
  const hairTop = gx + gh + 1.6;
  const hairs = range(42).map((i) => {
    const y = hairTop + (i * (H - C - 0.8 - hairTop)) / 42;
    return { i, y, x1: C + 0.6 + rnd(i) * 9, x2: W - C - 0.6 - rnd(i + 31) * 9, dy: (rnd(i + 5) - 0.5) * 0.3 };
  });
  const lines = (m: number): string =>
    hairs
      .filter((h) => h.i % 3 === m)
      .map(
        (h) =>
          `M${F(h.x1, h.y).map(n).join(" ")}L${F(h.x2, h.y + h.dy)
            .map(n)
            .join(" ")}`,
      )
      .join("");
  const edge = (pts: P2[]): string => `M${pts.map(([a, b]) => F(a, b).map(n).join(" ")).join("L")}`;
  const stars = range(34).map((i) => ({
    a: dx + 1.2 + rnd(i * 3) * (dw - 2.4),
    b: dy + 1.2 + rnd(i * 5 + 1) * (dh - 2.4),
    r: 0.1 + rnd(i * 7 + 2) * 0.22,
    o: 0.25 + rnd(i * 11 + 4) * 0.6,
  }));
  const spark = (a: number, b: number, s: number): P2[] => [
    [a, b - s],
    [a + s * 0.25, b - s * 0.25],
    [a + s, b],
    [a + s * 0.25, b + s * 0.25],
    [a, b + s],
    [a - s * 0.25, b + s * 0.25],
    [a - s, b],
    [a - s * 0.25, b - s * 0.25],
  ];
  return (
    <g>
      <path d={front(rrp(C, C, W - 2 * C, H - 2 * C, 3.2))} fill="#1d1e22" />
      {/* 아래쪽 브러시드 면: 위는 밝고 아래는 어두운 겹면, 넓은 띠, 가는 결 */}
      <path
        d={front([
          [C, hairTop - 0.8],
          [W - C, hairTop - 0.8],
          [W - C, H - C - 3.2],
          [C, H - C - 3.2],
        ])}
        fill="#ffffff"
        opacity={0.065}
      />
      <path
        d={front([
          [C, H * 0.7],
          [W - C, H * 0.7],
          [W - C, H - C - 3.2],
          [C, H - C - 3.2],
        ])}
        fill="#000000"
        opacity={0.18}
      />
      <path
        d={[
          [12, 20],
          [30, 8],
          [46, 24],
        ]
          .map(([a, w]) =>
            front([
              [a, hairTop],
              [a + w, hairTop],
              [a + w - 14, H - C - 1],
              [a - 14 < C ? C : a - 14, H - C - 1],
            ]),
          )
          .join("")}
        fill="#ffffff"
        opacity={0.022}
      />
      <path d={lines(0)} stroke="#ffffff" strokeWidth={0.26} opacity={0.1} />
      <path d={lines(1)} stroke="#ffffff" strokeWidth={0.2} opacity={0.04} />
      <path d={lines(2)} stroke="#000000" strokeWidth={0.26} opacity={0.22} />
      {/* 유리 */}
      <path d={front(rrp(gx, gx, gw, gh, 2.2))} fill="#020203" />
      <path d={front(rrp(gx, gx, gw, gh, 2.2))} fill="none" stroke="#3a3d44" strokeWidth={0.3} />
      <path d={front(rrp(gx + 0.7, gx + 0.7, gw - 1.4, gh - 1.4, 1.6))} fill="none" stroke="#0c0d0f" strokeWidth={0.5} />
      {/* 베젤 반사: 위·왼쪽은 밝고, 안쪽 경계에 얇은 선 */}
      <path
        d={edge([
          [gx + 2.2, gx + 0.15],
          [gx + gw - 2.2, gx + 0.15],
        ])}
        stroke="#a8acb5"
        strokeWidth={0.3}
        opacity={0.75}
        fill="none"
      />
      <path
        d={edge([
          [gx + 0.15, gx + 2.4],
          [gx + 0.15, gx + gh * 0.7],
        ])}
        stroke="#6d717a"
        strokeWidth={0.25}
        opacity={0.55}
        fill="none"
      />
      <path
        d={edge([
          [dx - 0.5, dy + dh + 0.5],
          [dx + dw + 0.5, dy + dh + 0.5],
          [dx + dw + 0.5, dy - 0.5],
        ])}
        stroke="#4a4d54"
        strokeWidth={0.22}
        opacity={0.6}
        fill="none"
      />
      {/* 화면 */}
      <path d={front(rrp(dx, dy, dw, dh, 0.8, 3))} fill="#07080b" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={front(ell(cx, cy, dw * (0.4 - i * 0.07), dh * (0.3 - i * 0.05)))} fill="#d9a441" opacity={0.03 + i * 0.01} />
      ))}
      {stars.map((s, i) => (
        <circle
          key={i}
          cx={n(F(s.a, s.b)[0])}
          cy={n(F(s.a, s.b)[1])}
          r={Math.round(s.r * FIT.s * 100) / 100}
          fill={i % 4 ? "#f6e3b4" : "#fff"}
          opacity={Math.round(s.o * 100) / 100}
        />
      ))}
      {[
        [dx + 10, dy + 7, 1.7],
        [dx + dw - 12, dy + 5, 1.2],
        [dx + dw - 9, dy + dh - 7, 1.4],
      ].map(([a, b, s]) => (
        <path key={a} d={front(spark(a, b, s))} fill="#f6e3b4" opacity={0.6} />
      ))}
      <path
        d={front([
          [cx - 11, cy],
          [cx, cy - 0.35],
          [cx + 11, cy],
          [cx, cy + 0.35],
        ])}
        fill="#f3d9a0"
        opacity={0.4}
      />
      {/* 유리 위 대각선 반사 */}
      <path
        d={front([
          [gx, gx + gh * 0.64],
          [gx + gw * 0.5, gx],
          [gx + gw * 0.77, gx],
          [gx, gx + gh * 0.95],
        ])}
        fill="#ffffff"
        opacity={0.06}
      />
      <path
        d={front([
          [gx + gw * 0.62, gx + gh],
          [gx + gw, gx + gh * 0.28],
          [gx + gw, gx + gh * 0.5],
          [gx + gw * 0.84, gx + gh],
        ])}
        fill="#ffffff"
        opacity={0.035}
      />
      <path
        d={front([
          [gx + gw * 0.5, gx + 0.4],
          [gx + gw * 0.56, gx + 0.4],
          [gx + 0.4, gx + gh * 0.66],
          [gx + 0.4, gx + gh * 0.58],
        ])}
        fill="#ffffff"
        opacity={0.05}
      />
    </g>
  );
}

/** 상품 카드용 AK120 */
export function astellKernAk120(): ReactNode {
  const outline = hull([
    F(C, C),
    F(W - C, C),
    F(C, H - C),
    F(W - C, H - C),
    pt(-W / 2, C, -D / 2 + C),
    pt(-W / 2, H - C, -D / 2 + C),
    pt(-W / 2 + C, H, -D / 2 + C),
    pt(W / 2 - C, H, D / 2 - C),
    pt(-W / 2 + C, H, D / 2 - C),
    pt(W / 2, H - C, D / 2 - C),
    pt(W / 2, C, D / 2 - C),
    pt(W / 2, C, -D / 2 + C),
    pt(W / 2 - C, 0, -D / 2 + C),
    pt(-W / 2 + C, 0, -D / 2 + C),
  ]);
  return (
    <g>
      <Ground />
      {/* 바깥 윤곽: 은은한 림 라이트(어두운 배경에서도 읽히게) */}
      <path d={d(outline, true)} fill="#0a0a0c" stroke="#9aa0ae" strokeWidth={1.3} strokeLinejoin="round" opacity={0.25} />
      <path d={d(outline, true)} fill="#0a0a0c" stroke="#aab0be" strokeWidth={0.4} strokeLinejoin="round" opacity={0.55} />
      <Side />
      <Top />
      <Shoulder />
      <Chamfers />
      <Front />
      <Wheel />
    </g>
  );
}
