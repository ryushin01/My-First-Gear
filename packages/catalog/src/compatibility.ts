// PC 견적의 호환성 검사. 부품 값(소켓·규격·크기·전력)을 비교해 오류(못 씀)와 경고(쓸 수 있지만 주의)를 만든다.
import type { BoardFormFactor, PartCompat, PartKind, Product } from "./types";

/** PC 견적의 칸 순서. required가 false인 칸(그래픽카드)은 비워도 주문할 수 있다. */
export const buildSlots: { part: PartKind; label: string; required: boolean }[] = [
  { part: "cpu", label: "CPU", required: true },
  { part: "mainboard", label: "메인보드", required: true },
  { part: "memory", label: "메모리", required: true },
  { part: "gpu", label: "그래픽카드", required: false },
  { part: "storage", label: "SSD", required: true },
  { part: "psu", label: "파워", required: true },
  { part: "case", label: "케이스", required: true },
  { part: "cooler", label: "쿨러", required: true },
];

/** 견적: 부품 종류마다 상품 하나. Partial이라 아직 고르지 않은 칸은 비어 있다. */
export type Build = Partial<Record<PartKind, Product>>;

/** 검사 결과 한 건. parts는 문제가 된 칸들로, 화면이 그 칸 옆에 문구를 보여 준다. */
export type BuildIssue = {
  level: "error" | "warning";
  parts: PartKind[];
  message: string;
};

/** 부품 종류 K에 맞는 호환 값 타입만 꺼낸다(예: CompatOf<"gpu">는 lengthMm 등이 있는 모양). */
type CompatOf<K extends PartKind> = Extract<PartCompat, { part: K }>;

/** 견적에서 그 칸 상품의 호환 값을 꺼낸다. part가 맞을 때만 돌려준다. */
function compat<K extends PartKind>(build: Build, part: K): CompatOf<K> | undefined {
  const value = build[part]?.compat;
  // TypeScript는 value.part === part 검사만으로 제네릭 K까지 좁히지 못해 여기서만 타입을 알려 준다.
  return value?.part === part ? (value as CompatOf<K>) : undefined;
}

/** 메인보드, 드라이브, 팬 등 나머지 부품의 대략적인 소비 전력 */
const BASE_WATTS = 100;

/** 예상 소비 전력 = 기본 + CPU TDP + 그래픽카드 TDP(없으면 0). */
export function estimateWatts(build: Build): number {
  return BASE_WATTS + (compat(build, "cpu")?.tdp ?? 0) + (compat(build, "gpu")?.tdp ?? 0);
}

/** 권장 파워 용량. 예상 소비 전력에 40% 여유를 두고 50W 단위로 올린다. */
export function recommendedWatts(build: Build): number {
  return Math.ceil((estimateWatts(build) * 1.4) / 50) * 50;
}

/** 화면 문구에 쓰는 보드 규격 이름. as const로 값이 바뀌지 않는 글자 값 객체로 만든다. */
const boardLabel = { "E-ATX": "E-ATX", CEB: "CEB", ATX: "ATX", mATX: "M-ATX", ITX: "ITX" } as const;

/** 케이스가 보드를 받는지. CEB는 E-ATX보다 작아 E-ATX를 받는 케이스에도 들어간다. */
const caseFitsBoard = (boards: readonly BoardFormFactor[], board: BoardFormFactor) =>
  boards.includes(board) || (board === "CEB" && boards.includes("E-ATX"));

/** 견적 전체를 검사해 문제 목록을 돌려준다. 두 부품이 모두 골라졌을 때만 그 둘을 비교한다. */
export function checkBuild(build: Build): BuildIssue[] {
  const issues: BuildIssue[] = [];
  const cpu = compat(build, "cpu");
  const board = compat(build, "mainboard");
  const memory = compat(build, "memory");
  const gpu = compat(build, "gpu");
  const psu = compat(build, "psu");
  const pcCase = compat(build, "case");
  const cooler = compat(build, "cooler");

  // CPU와 메인보드 소켓이 다르면 꽂을 수 없다.
  if (cpu && board && cpu.socket !== board.socket) {
    issues.push({
      level: "error",
      parts: ["cpu", "mainboard"],
      message: `CPU 소켓(${cpu.socket})과 메인보드 소켓(${board.socket})이 다릅니다.`,
    });
  }
  // 메모리: 규격(DDR5 등)이 같아야 하고, 모듈 수가 슬롯 수보다 많으면 안 된다.
  if (memory && board) {
    if (memory.memoryType !== board.memoryType) {
      issues.push({
        level: "error",
        parts: ["memory", "mainboard"],
        message: `메모리 규격(${memory.memoryType})을 메인보드가 지원하지 않습니다.`,
      });
    }
    if (memory.modules > board.memorySlots) {
      issues.push({
        level: "error",
        parts: ["memory", "mainboard"],
        message: `메모리 모듈 ${memory.modules}개가 메인보드 슬롯 ${board.memorySlots}개보다 많습니다.`,
      });
    }
  }
  // 케이스가 메인보드 크기를 받는지.
  if (board && pcCase && !caseFitsBoard(pcCase.boards, board.formFactor)) {
    issues.push({
      level: "error",
      parts: ["mainboard", "case"],
      message: `케이스가 ${boardLabel[board.formFactor]} 메인보드를 지원하지 않습니다.`,
    });
  }
  // 그래픽카드 길이가 케이스 안에 들어가는지.
  if (gpu && pcCase && gpu.lengthMm > pcCase.maxGpuLengthMm) {
    issues.push({
      level: "error",
      parts: ["gpu", "case"],
      message: `그래픽카드 길이 ${gpu.lengthMm}mm가 케이스 허용 길이 ${pcCase.maxGpuLengthMm}mm보다 깁니다.`,
    });
  }
  // 그래픽카드 두께(슬롯 수)가 케이스 확장 슬롯에 맞는지.
  if (gpu && pcCase && gpu.slots > pcCase.maxGpuSlots) {
    issues.push({
      level: "error",
      parts: ["gpu", "case"],
      message: `그래픽카드 두께 ${gpu.slots}슬롯이 케이스가 받는 ${pcCase.maxGpuSlots}슬롯보다 두껍습니다.`,
    });
  }
  // 새 전원 커넥터(12V-2x6)를 파워가 갖췄는지. 변환 케이블로 쓸 수 있어 경고만 한다.
  if (gpu && psu && gpu.powerConnector === "12V-2x6" && !psu.has12V2x6) {
    issues.push({
      level: "warning",
      parts: ["gpu", "psu"],
      message: "그래픽카드는 12V-2x6 전원 커넥터를 쓰는데 파워에 이 단자가 없습니다. 변환 케이블이 필요합니다.",
    });
  }
  // 공랭 쿨러는 높이가 케이스 허용 높이 안이어야 한다(수랭은 높이를 따지지 않는다).
  if (cooler && pcCase && cooler.type === "air" && cooler.heightMm > pcCase.maxCoolerHeightMm) {
    issues.push({
      level: "error",
      parts: ["cooler", "case"],
      message: `쿨러 높이 ${cooler.heightMm}mm가 케이스 허용 높이 ${pcCase.maxCoolerHeightMm}mm보다 높습니다.`,
    });
  }
  // 쿨러가 CPU 소켓을 지원하는지.
  if (cooler && cpu && !cooler.sockets.includes(cpu.socket)) {
    issues.push({
      level: "error",
      parts: ["cooler", "cpu"],
      message: `쿨러가 ${cpu.socket} 소켓을 지원하지 않습니다.`,
    });
  }
  // 쿨러 냉각 능력이 CPU 발열(TDP)보다 낮으면 경고.
  if (cooler && cpu && cooler.tdpRating < cpu.tdp) {
    issues.push({
      level: "warning",
      parts: ["cooler", "cpu"],
      message: `쿨러 권장 TDP(${cooler.tdpRating}W)가 CPU TDP(${cpu.tdp}W)보다 낮습니다.`,
    });
  }
  // 케이스가 파워 크기 규격(ATX·SFX)을 받는지.
  if (psu && pcCase && !pcCase.psuFormFactors.includes(psu.formFactor)) {
    issues.push({
      level: "error",
      parts: ["psu", "case"],
      message: `케이스가 ${psu.formFactor} 파워를 지원하지 않습니다.`,
    });
  }
  // 파워 용량: 예상 소비 전력보다 낮으면 오류, 권장 용량보다 낮으면 경고.
  if (psu && (cpu || gpu)) {
    const recommended = recommendedWatts(build);
    if (psu.wattage < estimateWatts(build)) {
      issues.push({
        level: "error",
        parts: ["psu"],
        message: `파워 ${psu.wattage}W가 예상 소비 전력 ${estimateWatts(build)}W보다 낮습니다.`,
      });
    } else if (psu.wattage < recommended) {
      issues.push({
        level: "warning",
        parts: ["psu"],
        message: `파워 여유가 부족합니다. ${recommended}W 이상을 권장합니다.`,
      });
    }
  }
  // 내장 그래픽이 없는 CPU는 그래픽카드가 꼭 있어야 화면이 나온다.
  if (cpu && !gpu && !cpu.integratedGraphics) {
    issues.push({
      level: "error",
      parts: ["cpu", "gpu"],
      message: "내장 그래픽이 없는 CPU라 그래픽카드가 필요합니다.",
    });
  }

  return issues;
}

/** 지금 견적에 이 상품을 넣었을 때 새로 생기는 오류가 없는지(부품 고르기 목록에서 "맞음" 표시). */
export function fitsBuild(build: Build, candidate: Product): boolean {
  const part = candidate.compat?.part;
  // 호환 값이 없는 상품(주변기기 등)은 언제나 맞는다.
  if (!part) return true;
  // 계산된 속성 이름 [part]로 그 칸만 바꾼 새 견적을 만든다.
  const next = { ...build, [part]: candidate };
  // 그 칸이 관련된 오류만 본다(다른 칸끼리의 기존 오류는 이 상품 탓이 아니다).
  return !checkBuild(next).some((issue) => issue.level === "error" && issue.parts.includes(part));
}

/** 견적의 부품 가격 합계. */
export function buildTotal(build: Build): number {
  return Object.values(build).reduce((sum, product) => sum + (product?.price ?? 0), 0);
}
