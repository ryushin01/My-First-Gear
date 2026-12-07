// PC 견적 호환성 검사 테스트. 실제 상품 조합으로 오류·경고가 맞게 나오는지 본다.
import { describe, expect, it } from "vitest";
import { checkBuild, estimateWatts, fitsBuild, recommendedWatts, type Build } from "./compatibility";
import { getProductBySlug } from "./queries";

/** slug로 상품을 찾는 짧은 도우미. 없으면 테스트가 바로 실패하게 던진다. */
const p = (slug: string) => {
  const product = getProductBySlug(slug);
  if (!product) throw new Error(`no product ${slug}`);
  return product;
};

/** 서로 잘 맞는 기준 구성. 각 테스트가 칸 하나만 바꿔 문제를 만든다. */
const goodBuild: Build = {
  cpu: p("amd-ryzen-7-9800x3d"),
  mainboard: p("asus-tuf-gaming-b650-plus"),
  memory: p("samsung-ddr5-5600-32gb-kit"),
  gpu: p("geforce-rtx-5070-ti-16gb"),
  storage: p("samsung-990-pro-2tb"),
  psu: p("seasonic-focus-gx-850"),
  case: p("antec-torque"),
  cooler: p("thermalright-peerless-assassin-120-se"),
};

describe("checkBuild", () => {
  it("호환되는 구성에는 문제가 없다", () => {
    expect(checkBuild(goodBuild)).toEqual([]);
  });

  it("CPU와 메인보드 소켓이 다르면 오류", () => {
    // 인텔 소켓 보드로 바꾸면 AMD CPU와 소켓이 다르다.
    const issues = checkBuild({ ...goodBuild, mainboard: p("asrock-z890-pro-rs") });
    expect(issues).toContainEqual(expect.objectContaining({ level: "error", parts: ["cpu", "mainboard"] }));
  });

  // 작은(ITX) 케이스로 바꾸면 보드와 파워가 모두 들어가지 않는다.
  it("ITX 케이스에 ATX 보드와 ATX 파워는 들어가지 않는다", () => {
    const issues = checkBuild({ ...goodBuild, case: p("cooler-master-nr200p") });
    const pairs = issues.map((issue) => issue.parts.join("+"));
    expect(pairs).toContain("mainboard+case");
    expect(pairs).toContain("psu+case");
  });

  it("그래픽카드가 케이스보다 길면 오류", () => {
    // 이 카드는 330mm라 허용 450mm인 케이스에 들어간다.
    const issues = checkBuild({ ...goodBuild, gpu: p("radeon-rx-9070-xt-16gb"), case: p("antec-torque") });
    expect(issues.some((i) => i.parts.join() === "gpu,case")).toBe(false);
    // 허용 길이를 300mm로 줄인 가짜 케이스. !는 값이 있다고 TypeScript에 알리는 표시, as는 테스트용 모양 맞추기다.
    const longCase = { ...p("antec-torque"), compat: { ...goodBuild.case!.compat!, maxGpuLengthMm: 300 } } as typeof goodBuild.case;
    expect(checkBuild({ ...goodBuild, case: longCase }).some((i) => i.parts.join() === "gpu,case")).toBe(true);
  });

  it("쿨러가 케이스보다 높으면 오류", () => {
    // 큰 공랭 쿨러도 넉넉한 케이스에는 문제가 없다(168mm < 215mm).
    const issues = checkBuild({ ...goodBuild, cooler: p("noctua-nh-d15-g2"), case: p("fractal-north") });
    expect(issues).toEqual([]);
    const tall = checkBuild({ ...goodBuild, cooler: p("noctua-nh-d15-g2") });
    expect(tall.some((i) => i.parts.join() === "cooler,case")).toBe(false);
  });

  it("쿠거 CONQUER에는 기본 구성이 들어가고, 쿨러 높이는 190mm까지", () => {
    expect(checkBuild({ ...goodBuild, case: p("cougar-conquer") })).toEqual([]);
    // 허용 높이를 150mm로 낮춘 가짜 케이스.
    const conquer = p("cougar-conquer");
    const low = { ...conquer, compat: { ...conquer.compat!, maxCoolerHeightMm: 150 } } as typeof goodBuild.case;
    expect(checkBuild({ ...goodBuild, cooler: p("noctua-nh-d15-g2"), case: low }).some((i) => i.parts.join() === "cooler,case")).toBe(true);
  });

  it("파워가 예상 소비 전력보다 낮으면 오류, 여유가 적으면 주의", () => {
    // 예상 전력 = 기본 100 + CPU 120 + 그래픽카드 300.
    expect(estimateWatts(goodBuild)).toBe(100 + 120 + 300);
    // 520W × 1.4 = 728W를 50W 단위로 올려 750W.
    expect(recommendedWatts(goodBuild)).toBe(750);
    // 600W 파워는 예상 전력보다는 크지만 권장 용량보다 작아 경고.
    const weak = checkBuild({ ...goodBuild, psu: p("micronics-classic-ii-600") });
    expect(weak).toContainEqual(expect.objectContaining({ level: "warning", parts: ["psu"] }));
  });
});

describe("CEB 워크스테이션 보드", () => {
  it("E-ATX를 받는 케이스와 SSI-CEB 케이스에는 들어가고, 작은 케이스에는 오류", () => {
    const board = p("asus-pro-ws-trx50-sage-wifi");
    // 이 보드를 그 케이스에 넣었을 때 보드·케이스 오류가 있는지.
    const boardIssue = (slug: string) => checkBuild({ mainboard: board, case: p(slug) }).some((i) => i.parts.join() === "mainboard,case");
    expect(boardIssue("antec-torque")).toBe(false);
    expect(boardIssue("cougar-conquer-2")).toBe(false);
    // 첫 CONQUER는 ATX까지만 받는다.
    expect(boardIssue("cougar-conquer")).toBe(true);
    expect(boardIssue("cooler-master-nr200p")).toBe(true);
  });

  it("스레드리퍼는 sTR5 보드·RDIMM·sTR5 쿨러와 맞고 일반 DDR5와는 맞지 않는다", () => {
    // 스레드리퍼 구성. 내장 그래픽이 없어 그래픽카드도 넣는다.
    const build = {
      cpu: p("amd-ryzen-threadripper-9980x"),
      mainboard: p("asus-pro-ws-trx50-sage-wifi"),
      memory: p("gskill-zeta-r5-neo-ddr5-6400-128gb-rdimm"),
      cooler: p("noctua-nh-u14s-tr5-sp6"),
      gpu: p("nvidia-rtx-pro-6000-blackwell-server-edition"),
    };
    expect(checkBuild(build).filter((i) => i.level === "error")).toEqual([]);
    // 일반 DDR5(UDIMM)로 바꾸면 메모리 규격 오류가 나야 한다.
    const udimm = checkBuild({ ...build, memory: p("gskill-trident-z5-rgb-ddr5-6400-96gb") });
    expect(udimm).toContainEqual(expect.objectContaining({ level: "error", parts: ["memory", "mainboard"] }));
  });
});

describe("fitsBuild", () => {
  it("지금 견적과 소켓이 다른 메인보드는 맞지 않는다", () => {
    const build: Build = { cpu: p("amd-ryzen-7-9800x3d") };
    expect(fitsBuild(build, p("asus-tuf-gaming-b650-plus"))).toBe(true);
    expect(fitsBuild(build, p("asrock-z890-pro-rs"))).toBe(false);
  });

  it("호환 정보가 없는 상품은 언제나 맞다", () => {
    // 키보드처럼 호환 값이 없는 상품은 견적과 상관없이 맞다.
    expect(fitsBuild(goodBuild, p("phoenix-keyboard"))).toBe(true);
  });
});

describe("전원 커넥터와 그래픽카드 두께", () => {
  it("12V-2x6 그래픽카드에 단자가 없는 파워면 변환 케이블을 알려 준다", () => {
    const issues = checkBuild({ ...goodBuild, psu: p("micronics-classic-ii-600") });
    expect(issues).toContainEqual(expect.objectContaining({ level: "warning", parts: ["gpu", "psu"] }));
    expect(checkBuild(goodBuild).some((i) => i.parts.join() === "gpu,psu")).toBe(false);
  });

  it("케이스가 받는 슬롯보다 두꺼운 그래픽카드는 오류", () => {
    // 받는 슬롯을 2로 줄인 가짜 케이스.
    const thinCase = { ...p("antec-torque"), compat: { ...goodBuild.case!.compat!, maxGpuSlots: 2 } } as typeof goodBuild.case;
    expect(checkBuild({ ...goodBuild, case: thinCase }).some((i) => i.parts.join() === "gpu,case" && i.message.includes("슬롯"))).toBe(true);
  });
});
