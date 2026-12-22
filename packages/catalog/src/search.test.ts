// 상품 검색과 예산별 빠른 견적(추천) 테스트.
import { describe, expect, it } from "vitest";
import { recommendBuild } from "./recommend";
import { checkBuild } from "./compatibility";
import { searchProducts } from "./search";

describe("상품 검색", () => {
  // 낱말이 모두 들어가야 찾히고, 이름에 맞는 상품이 먼저 와야 한다.
  it("낱말이 모두 들어간 상품만, 이름에 맞는 것을 먼저 찾는다", () => {
    // 상품이 늘어도 깨지지 않게, 결과가 모두 AM5 메인보드이고 예전부터 있던 보드를 포함하는지 본다.
    const boards = searchProducts("AM5 메인보드");
    expect(boards.length).toBeGreaterThanOrEqual(3);
    for (const board of boards) expect(board.compat).toMatchObject({ part: "mainboard", socket: "AM5" });
    expect(boards.map((p) => p.slug)).toEqual(
      expect.arrayContaining(["asus-tuf-gaming-b650-plus", "msi-mag-b650m-mortar-wifi", "msi-mag-x870e-tomahawk-max-wifi-pz"]),
    );
    expect(searchProducts("소니 헤드폰")[0].slug).toBe("sony-wh-1000xm6");
    // 공백뿐인 검색어는 결과가 없다.
    expect(searchProducts("  ")).toEqual([]);
    expect(searchProducts("없는상품이름")).toEqual([]);
  });

  // 카테고리 별칭(체어·데스크·헤드셋)으로도 찾혀야 한다.
  it("카테고리의 다른 이름으로도 찾는다", () => {
    // "체어"는 의자 카테고리의 다른 이름이라, 허먼밀러 의자(에어론·엠바디)가 모두 찾힌다.
    expect(searchProducts("허먼밀러 체어").map((p) => p.slug)).toEqual(["herman-miller-aeron", "herman-miller-embody"]);
    expect(searchProducts("시크릿랩 데스크").map((p) => p.slug)).toEqual(["secretlab-magnus-pro"]);
    expect(searchProducts("스틸시리즈 헤드셋").map((p) => p.slug)).toEqual(["steelseries-arctis-nova-pro-wireless"]);
  });

  // "모니터"라는 별칭이 스피커 카테고리의 다른 상품까지 끌어오면 안 된다.
  it("별칭이 다른 카테고리 상품을 끌어오지 않는다", () => {
    // 스튜디오 모니터 스피커는 소개에 "모니터"가 있어 찾히지만, 그렇지 않은 스피커는 빠진다.
    const slugs = searchProducts("모니터").map((p) => p.slug);
    expect(slugs).toContain("edifier-mr4");
    expect(slugs).not.toContain("kef-r3-meta");
    expect(slugs).not.toContain("creative-pebble-v3");
  });
});

describe("예산별 빠른 견적", () => {
  it("게임용은 예산 안에서 호환되는 구성을 고르고 그래픽카드를 넣는다", () => {
    // !: 테스트에서는 결과가 있다고 확신하므로 null이 아님을 TypeScript에 알린다.
    const result = recommendBuild(2_000_000, "game")!;
    expect(result.total).toBeLessThanOrEqual(2_000_000);
    expect(result.build.gpu).toBeDefined();
    // 추천 구성에는 호환 오류가 하나도 없어야 한다.
    expect(checkBuild(result.build).filter((i) => i.level === "error")).toEqual([]);
  });

  // 사무용은 내장 그래픽 CPU를 골라 그래픽카드를 뺀다.
  it("사무용은 내장 그래픽이면 그래픽카드 없이 가장 저렴하게 고른다", () => {
    const result = recommendBuild(1_500_000, "office")!;
    expect(result.build.gpu).toBeUndefined();
    expect(result.build.cpu?.slug).toBe("amd-ryzen-5-9600x");
  });

  it("예산이 너무 적으면 null", () => {
    expect(recommendBuild(300_000, "game")).toBeNull();
  });
});
