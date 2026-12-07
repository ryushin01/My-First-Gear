// 공용 컴포넌트를 여러 상태로 렌더링하고 axe로 접근성을 검사한다.
// 명도 대비는 스타일이 없는 jsdom에서 판단할 수 없어 E2E(실제 빌드)에서 검사한다.
// 그려서 검사 대상으로 삼는 도구
import { render } from "@testing-library/react";
// 접근성 자동 검사 도구(axe)
import axe from "axe-core";
// React 요소 타입
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
// 추천 상품 목록과 상품 조회
import { featuredProducts, getProductBySlug } from "@mfg/catalog";
// 상품 그림
import { GearArt } from "@mfg/gear-art";
// 상품 카드, 가격, 커버
import { PriceTag, ProductCard, TapeSleeve } from "@/entities/product";
// 입력 칸과 오류 요약
import { ErrorSummary, TextAreaField, TextField } from "@/shared/ui";
// 로고
import { Wordmark } from "@/widgets/crt-screen/ui/Wordmark";

/** slug로 상품을 찾는 도우미 */
const product = (slug: string) => getProductBySlug(slug)!;

/** 검사할 경우: 이름과 그릴 요소 */
const cases: [string, ReactElement][] = [
  // 상품 카드(할인·품절·상담 상품), 가격, 커버, 그림, 폼 칸, 로고
  ["상품 카드: 할인", <ProductCard key="a" product={product("geforce-rtx-5070-ti-16gb")} />],
  ["상품 카드: 품절", <ProductCard key="b" product={product("nintendo-switch-2")} />],
  ["상품 카드: 상담 상품", <ProductCard key="c" product={product("lamborghini-aventador")} />],
  ["가격: 할인 큰 글자", <PriceTag key="d" product={product("lg-gram-16")} size="lg" />],
  [
    "테이프 표지: 추천 상품 전체",
    <div key="e">
      {featuredProducts().map((p) => (
        <TapeSleeve key={p.id} product={p} />
      ))}
    </div>,
  ],
  // 그림 내용(SVG 문서)은 그림 파일 테스트(_app/art)가 상품마다 검사한다.
  [
    "상품 그림: 설명 있는 그림, 장식 그림",
    <div key="f">
      <GearArt slug="bang-olufsen-a8" label="뱅앤올룹슨 A8 그림" />
      <GearArt slug="geforce-rtx-5070-ti-16gb" />
    </div>,
  ],
  [
    "입력 칸: 필수·도움말·오류, 여러 줄, 오류 요약",
    <form key="g">
      <ErrorSummary titleId="summary" errors={{ phone: "휴대폰 번호를 입력해 주세요." }} />
      <TextField id="name" label="받는 분" required />
      <TextField id="email" label="이메일" type="email" hint="주문 안내를 받을 주소입니다." />
      <TextField id="phone" label="휴대폰 번호" required error="휴대폰 번호를 입력해 주세요." />
      <TextAreaField id="memo" label="배송 메모" />
    </form>,
  ],
  ["워드마크", <Wordmark key="h" />],
];

// 컴포넌트 접근성
describe("컴포넌트 접근성", () => {
  // 경우마다 axe 위반이 없다.
  it.each(cases)("%s: axe 위반이 없다", async (_name, element) => {
    // 요소를 그리고
    const { container } = render(element);
    // axe로 검사한다. 명도 대비와 구역(region) 규칙은 jsdom에서 판단할 수 없어 끈다.
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
    });
    // 위반이 있으면 규칙 이름과 위치가 보이게 하여 빈 목록과 비교한다.
    expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
});
