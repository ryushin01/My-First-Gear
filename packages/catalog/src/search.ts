// 상품 검색. 서버 없이 브라우저에서도 돌 수 있게 순수 함수로 만든다(정적 데모에서도 그대로 쓴다).
import { getCategory } from "./categories";
import { products } from "./products";
import type { Product } from "./types";

/** 비교하기 좋게 글자를 고른다: 소문자, 유니코드 정규화(NFC, 한글 자모가 따로 떨어진 글자를 합침), 연속 공백을 하나로. */
const normalize = (text: string) => text.toLowerCase().normalize("NFC").replace(/\s+/g, " ").trim();

/** 상품에서 검색에 쓰는 글자: 이름·브랜드(영문 표기 포함), 카테고리와 그 별칭, 한 줄 소개, 사양 값 */
function haystack(product: Product) {
  const category = getCategory(product.categoryId);
  return normalize(
    [
      product.name,
      product.nameEn ?? "",
      product.brand,
      product.brandEn ?? "",
      category.name,
      category.code,
      // 카테고리 별칭(예: 체어 → 의자). 없으면 빈 배열을 펼친다.
      ...(category.aliases ?? []),
      product.tagline,
      // 사양은 "이름 값"으로 붙여 "소켓 AM5" 같은 말로도 찾게 한다.
      ...product.specs.map((s) => `${s.label} ${s.value}`),
    ].join(" "),
  );
}

/**
 * 공백으로 나눈 낱말이 모두 들어간 상품을 찾는다. 이름에 들어간 낱말이 많을수록 앞에 둔다.
 * 예: "AM5 보드" → AM5 소켓 메인보드, "소니 헤드폰" → 소니 헤드폰, "panigale" → 두카티 파니갈레
 */
export function searchProducts(query: string, source: Product[] = products): Product[] {
  // 빈 낱말을 지우고, 너무 긴 검색은 앞 8낱말만 쓴다(계산량 제한).
  const terms = normalize(query).split(" ").filter(Boolean).slice(0, 8);
  if (terms.length === 0) return [];
  return (
    source
      .map((product) => {
        // 낱말 하나라도 없으면 결과에서 뺀다(null).
        const text = haystack(product);
        if (!terms.every((term) => text.includes(term))) return null;
        // 점수 = 이름·브랜드에 들어간 낱말 수. 이름에 맞는 상품이 위로 온다.
        const name = normalize(`${product.name} ${product.nameEn ?? ""} ${product.brand} ${product.brandEn ?? ""}`);
        return { product, score: terms.filter((term) => name.includes(term)).length };
        // 타입 가드로 null을 거른다. 이 뒤로 TypeScript가 hit을 null이 아닌 값으로 본다.
      })
      // 점수가 같으면 많이 팔린 순(salesRank가 작을수록 위). ||는 앞의 차이가 0일 때만 뒤를 쓴다.
      .filter((hit): hit is { product: Product; score: number } => hit !== null)
      .sort((a, b) => b.score - a.score || a.product.salesRank - b.product.salesRank)
      .map((hit) => hit.product)
  );
}
