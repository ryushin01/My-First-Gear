// 가격 표시, 분류 조회, 상품 조회, 상품 목록
import { formatPrice, getCategory, getProductBySlug, products } from "@mfg/catalog";
// 그림 데이터 주소, 크기, 이미지 그리기
import { artDataUri, OG_SIZE, renderOg } from "@/shared/lib/og";

/** 공유 이미지 대체 설명 */
export const ogAlt = "My First Gear 상품";
/** 이미지 크기 */
export const ogSize = OG_SIZE;
/** 이미지 형식 */
export const ogContentType = "image/png";

/** 빌드 때 미리 만들 상품 목록 */
export function generateOgParams() {
  return products.map((p) => ({ slug: p.slug }));
}

/** 상품 공유 이미지: 직접 그린 상품 그림과 이름, 가격 (가격은 코드 기본값) */
export async function ProductOgImage({ params }: { params: Promise<{ slug: string }> }) {
  // 주소의 slug로 상품을 찾고
  const product = getProductBySlug((await params).slug);
  // 없으면 "찾지 못했습니다" 이미지를 그린다.
  if (!product) return renderOg(<div style={{ display: "flex", fontSize: 64, marginTop: 40 }}>상품을 찾지 못했습니다</div>);
  // 분류(채널 코드)
  const category = getCategory(product.categoryId);
  return renderOg(
    // 왼쪽 큰 상품 그림(강조색 테두리)
    <div style={{ display: "flex", flex: 1, alignItems: "center", gap: 56, marginTop: 16 }}>
      <div style={{ display: "flex", border: `4px solid ${product.art.accent}`, padding: 18, background: "#050505" }}>
        <img src={artDataUri(product.art)} width={360} height={360} alt="" />
      </div>
      {/* 오른쪽 글: 브랜드, 이름, 영문 이름, 한 줄 소개, 가격 */}
      <div style={{ display: "flex", flex: 1, flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", fontSize: 26, color: "#bbbbbb" }}>
          [{category.code}] {product.brand}
          {product.brandEn ? ` ${product.brandEn}` : ""}
        </div>
        <div style={{ display: "flex", fontSize: 64, lineHeight: 1.1, color: product.art.accent }}>{product.name}</div>
        {product.nameEn && <div style={{ display: "flex", fontSize: 28, color: "#bbbbbb" }}>{product.nameEn}</div>}
        <div style={{ display: "flex", fontSize: 30, color: "#dcdcd7" }}>{product.tagline}</div>
        <div style={{ display: "flex", fontSize: 40, marginTop: 12 }}>
          {/* 상담 후 구매 상품은 "상담 후 구매"를 앞에 붙인다. */}
          {product.purchaseMode === "consult" ? `상담 후 구매 · ${formatPrice(product.price)}` : formatPrice(product.price)}
        </div>
      </div>
    </div>,
  );
}
