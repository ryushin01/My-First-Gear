// 데스크 셋업 조합: 책상, 의자, 모니터, 모니터암, 조명, 입력·음향 장비를 칸마다 하나씩 고른다.
// 치수와 무게는 제조사 공개 값을 반올림한 대략값이며, 조합 안내에만 쓴다.
import { getProductById } from "./queries";
import { products } from "./products";
import type { CategoryId, Product } from "./types";

/** 셋업 칸 이름. 주소에 담는 공유 문자열에도 쓰인다. */
export type SetupSlotId = "desk" | "chair" | "monitor" | "monitor-arm" | "lighting" | "keyboard" | "mouse" | "speaker" | "microphone";

/** 셋업 칸 한 개: 칸 이름, 화면 이름, 그 칸에 넣을 수 있는 카테고리. */
export type SetupSlot = { id: SetupSlotId; label: string; categoryId: CategoryId };

/** 화면에 나오는 칸 순서. */
export const setupSlots: SetupSlot[] = [
  { id: "desk", label: "책상", categoryId: "desk" },
  { id: "chair", label: "의자", categoryId: "chair" },
  { id: "monitor", label: "모니터", categoryId: "monitor" },
  { id: "monitor-arm", label: "모니터암", categoryId: "monitor-arm" },
  { id: "lighting", label: "조명", categoryId: "lighting" },
  { id: "keyboard", label: "키보드", categoryId: "keyboard" },
  { id: "mouse", label: "마우스", categoryId: "mouse" },
  { id: "speaker", label: "스피커", categoryId: "speaker" },
  { id: "microphone", label: "마이크", categoryId: "microphone" },
];

/** 모니터 크기: 화면 대각선, 스탠드 뺀 폭과 무게. weightKg를 모르면(V에서 가져온 모니터) 무게 검사를 건너뛴다. */
type MonitorSize = { inch: number; widthMm: number; weightKg?: number; curved: boolean };
/** 모니터암이 받치는 화면 크기와 무게(모니터 한 대 기준). monitors는 한 대용(1)·두 대용(2). */
type ArmSpec = { maxInch: number; minKg: number; maxKg: number; monitors: 1 | 2 };
/** 책상 가로 폭(mm). */
type DeskSpec = { widthMm: number };

/** 이 쇼핑몰이 직접 올린 모니터의 크기 표. slug → 크기. */
export const monitorSizes: Record<string, MonitorSize> = {
  "samsung-odyssey-oled-g9": { inch: 49, widthMm: 1195, weightKg: 9.6, curved: true },
  "lg-ultragear-oled-32gs95ue": { inch: 31.5, widthMm: 715, weightKg: 5.6, curved: false },
  "asus-rog-swift-oled-pg27ucdm": { inch: 26.5, widthMm: 605, weightKg: 4.6, curved: false },
  "alienware-aw3423dwf": { inch: 34, widthMm: 815, weightKg: 6.2, curved: true },
  "samsung-odyssey-oled-g8-g80sd": { inch: 32, widthMm: 712, weightKg: 5.2, curved: false },
  "samsung-odyssey-neo-g7-43": { inch: 43, widthMm: 963, weightKg: 11.6, curved: false },
  "alienware-aw2725df": { inch: 27, widthMm: 608, weightKg: 4.3, curved: false },
  "lg-ultragear-oled-45gx950a": { inch: 44.5, widthMm: 992, weightKg: 9.4, curved: true },
  "lg-ultragear-oled-39gx90sa": { inch: 39, widthMm: 888, weightKg: 7.3, curved: true },
  "lg-ultragear-oled-32gx870a": { inch: 31.5, widthMm: 714, weightKg: 5.6, curved: false },
  "samsung-odyssey-neo-g9-57": { inch: 57, widthMm: 1328, weightKg: 15.4, curved: true },
  "samsung-odyssey-ark-55-g97nc": { inch: 55, widthMm: 1175, weightKg: 21.1, curved: true },
  "samsung-odyssey-3d-g90xf": { inch: 27, widthMm: 614, weightKg: 4.7, curved: false },
};

/**
 * 모니터 크기. 표에 없는 모니터(V에서 가져온 모니터)는 V의 화면 크기와 놓는 자리 가로 길이를 쓴다.
 * 둘 다 모르면 검사하지 않는다.
 */
export function monitorSizeOf(product: Product): MonitorSize | undefined {
  const known = monitorSizes[product.slug];
  if (known) return known;
  // 사양의 "화면 크기"(예: 27인치)에서 숫자를 꺼낸다. 없으면 빈 글자로 두어 아래에서 걸러진다.
  const screen = product.specs.find((spec) => spec.label === "화면 크기")?.value ?? "";
  const inch = Number(/(\d+(?:\.\d+)?)인치/.exec(screen)?.[1]);
  // 인치나 놓는 자리 크기를 모르면 검사할 수 없으니 undefined.
  if (!inch || !product.footprint) return undefined;
  // cm를 mm로 바꾼다. 곡면 여부는 알 수 없어 평면으로 본다.
  return { inch, widthMm: Math.round(product.footprint.widthCm * 10), curved: false };
}

/** 모니터암의 받침 범위 표. */
export const armSpecs: Record<string, ArmSpec> = {
  "camelmount-cma-2p": { maxInch: 32, minKg: 2, maxKg: 9, monitors: 2 },
  "ergotron-lx": { maxInch: 34, minKg: 3.2, maxKg: 11.3, monitors: 1 },
  "fellowes-flex-1fm": { maxInch: 32, minKg: 2, maxKg: 8, monitors: 1 },
};

/** 책상 폭 표. */
export const deskSpecs: Record<string, DeskSpec> = {
  "secretlab-magnus-pro": { widthMm: 1500 },
  "desker-motion-desk-1600": { widthMm: 1600 },
  "linak-dl6-dual-motor": { widthMm: 1800 },
  "maywood-homage-motion-desk": { widthMm: 1600 },
};

/** 모니터 옆에 남길 여유: 북셸프 스피커 두 대(대당 약 150~200mm)를 놓을 자리 */
export const SPEAKER_ROOM_MM = 400;

/** 셋업: 칸마다 상품 하나. 고르지 않은 칸은 비어 있다. */
export type Setup = Partial<Record<SetupSlotId, Product>>;

/** 조합 검사 결과 한 건. slots는 문제가 된 칸들. */
export type SetupIssue = { level: "error" | "warning"; slots: SetupSlotId[]; message: string };

/** 셋업 조합을 검사한다: 모니터와 모니터암(크기·무게), 모니터와 책상(폭·스피커 자리), 스크린바와 모니터. */
export function checkSetup(setup: Setup): SetupIssue[] {
  const issues: SetupIssue[] = [];
  const monitor = setup.monitor ? monitorSizeOf(setup.monitor) : undefined;
  // 대괄호 표기: 칸 이름에 -가 있어 setup.monitor-arm처럼 점으로 쓸 수 없다.
  const arm = setup["monitor-arm"] ? armSpecs[setup["monitor-arm"].slug] : undefined;
  // 책상 폭: 표 → 놓는 자리 가로 길이 순으로 찾는다. 표에 없는 책상(V에서 가져온 책상 등)은 놓는 자리의 가로 길이를 쓴다.
  const desk = setup.desk
    ? (deskSpecs[setup.desk.slug] ?? (setup.desk.footprint ? { widthMm: Math.round(setup.desk.footprint.widthCm * 10) } : undefined))
    : undefined;

  // 모니터와 모니터암을 둘 다 골랐을 때.
  if (monitor && arm) {
    // 화면이 너무 크면 무게를 볼 것도 없이 오류.
    if (monitor.inch > arm.maxInch) {
      issues.push({
        level: "error",
        slots: ["monitor", "monitor-arm"],
        message: `모니터암은 ${arm.maxInch}인치까지 받칩니다. 모니터는 ${monitor.inch}인치입니다.`,
      });
      // 무게를 알 때만, 받침 범위를 벗어나면 오류.
    } else if (monitor.weightKg !== undefined && (monitor.weightKg > arm.maxKg || monitor.weightKg < arm.minKg)) {
      issues.push({
        level: "error",
        slots: ["monitor", "monitor-arm"],
        message: `모니터암은 ${arm.minKg}~${arm.maxKg}kg을 받칩니다. 모니터는 약 ${monitor.weightKg}kg입니다.`,
      });
    }
    // 두 대용 암은 모니터를 하나 더 다는 것을 안내한다.
    if (arm.monitors === 2) {
      issues.push({
        level: "warning",
        slots: ["monitor-arm"],
        message: "듀얼 모니터암입니다. 같은 모니터를 한 대 더 담거나 쓰던 모니터를 함께 다세요.",
      });
    }
  }

  // 모니터와 책상을 둘 다 골랐을 때.
  if (monitor && desk) {
    // 모니터가 책상보다 넓으면 오류.
    if (monitor.widthMm > desk.widthMm) {
      issues.push({
        level: "error",
        slots: ["monitor", "desk"],
        message: `모니터 폭(약 ${monitor.widthMm}mm)이 책상 폭(${desk.widthMm}mm)보다 넓습니다.`,
      });
      // 스피커까지 골랐는데 옆 자리가 좁으면 경고.
    } else if (setup.speaker && monitor.widthMm + SPEAKER_ROOM_MM > desk.widthMm) {
      issues.push({
        level: "warning",
        slots: ["monitor", "desk", "speaker"],
        message: `모니터 옆 자리가 ${desk.widthMm - monitor.widthMm}mm뿐이라 스피커를 놓기 빠듯합니다. 스피커 스탠드나 더 넓은 책상을 고려하세요.`,
      });
    }
  }

  // 스크린바(모니터 위에 거는 조명)는 모니터가 있어야 쓸 수 있다.
  if (setup.lighting?.slug === "benq-screenbar-halo-2" && !setup.monitor) {
    issues.push({ level: "warning", slots: ["lighting", "monitor"], message: "스크린바는 모니터 위에 거는 조명입니다. 모니터도 골라 주세요." });
  }

  return issues;
}

/** 셋업 합계 금액. */
export function setupTotal(setup: Setup): number {
  return Object.values(setup).reduce((sum, product) => sum + (product?.price ?? 0), 0);
}

/** 저장용 셋업 상태: 칸마다 상품 id만 담는다(localStorage·공유 주소에 넣기 쉬운 모양). */
export type SetupState = Partial<Record<SetupSlotId, string>>;

/** 상품 id 상태를 실제 상품 객체로 바꾼다. 없어진 상품이나 칸에 맞지 않는 카테고리는 버린다. */
export function toSetup(state: SetupState, catalog: Product[] = products): Setup {
  const setup: Setup = {};
  for (const slot of setupSlots) {
    const id = state[slot.id];
    // id가 없으면 찾지 않는다.
    const product = id ? getProductById(id, catalog) : undefined;
    // 저장해 둔 값이 바뀌었거나 다른 칸 상품이면 넣지 않는다.
    if (product && product.categoryId === slot.categoryId) setup[slot.id] = product;
  }
  return setup;
}

/** 공유 주소에 담을 문자열. 예: desk:p-desk-001,chair:p-chair-001 */
export function encodeSetup(state: SetupState): string {
  return (
    setupSlots
      // 고른 칸만, 칸 순서대로 "칸:상품id"를 쉼표로 잇는다.
      .filter((slot) => state[slot.id])
      .map((slot) => `${slot.id}:${state[slot.id]}`)
      .join(",")
  );
}

/** 공유 문자열을 셋업 상태로 되돌린다. 하나도 쓸 수 없으면 null. */
export function decodeSetup(value: string): SetupState | null {
  const state: SetupState = {};
  for (const pair of value.split(",")) {
    // "칸:id"를 둘로 나눈다. 모양이 틀리면 id가 undefined가 되어 아래에서 걸러진다.
    const [slotId, id] = pair.split(":");
    const slot = setupSlots.find((s) => s.id === slotId);
    const product = id ? getProductById(id) : undefined;
    // 바깥에서 온 값이므로 칸 이름과 상품 카테고리가 맞는지 다시 확인한다.
    if (slot && product?.categoryId === slot.categoryId) state[slot.id] = id;
  }
  return Object.keys(state).length > 0 ? state : null;
}
