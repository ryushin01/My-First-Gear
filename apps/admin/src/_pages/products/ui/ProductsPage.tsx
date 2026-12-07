// 링크
import Link from "next/link";
// 카탈로그의 상품·분류와 분류 id 검사 함수
import { categories, getCategory, isCategoryId, products } from "@mfg/catalog";
// DB 연결과 판매 정보·재입고 신청 질의
import { getDb, listMerch, restockCounts } from "@mfg/db";
// 상품 한 줄 수정 행
import { MerchRow } from "./MerchRow";
// 어드민 공통 틀
import { AdminShell } from "@/widgets/admin-shell";

/** 화면 속성: 주소의 category(분류 필터) */
type ProductsPageProps = { searchParams: Promise<{ category?: string }> };

/** 상품 판매 정보 화면(서버 컴포넌트) */
export async function ProductsPage({ searchParams }: ProductsPageProps) {
  // 주소에서 분류 필터를 읽는다.
  const { category } = await searchParams;
  // 올바른 분류 id일 때만 필터로 쓴다.
  const current = category && isCategoryId(category) ? category : undefined;
  const db = getDb();
  // 판매 정보와 재입고 신청 수를 동시에 읽는다.
  const [merchRows, restock] = await Promise.all([listMerch(db), restockCounts(db)]);
  // 상품 id로 바로 찾도록 Map으로 만든다.
  const merch = new Map(merchRows.map((m) => [m.productId, m]));
  // 필터에 맞는 상품만 남긴다(상품 목록은 카탈로그 코드에서 온다).
  const rows = products.filter((p) => !current || p.categoryId === current);

  return (
    <AdminShell title="상품 판매 정보" label="Products">
      {/* 안내: 설명·사양은 코드에서, 여기서는 가격·재고·추천·노출만 바꾼다. */}
      <p className="mb-4">
        상품 설명과 사양은 코드(카탈로그)에서 관리하고, 여기서는 가격, 재고, 추천, 노출만 바꿉니다. 저장하면 쇼핑몰에 바로 반영됩니다.
      </p>
      {/* 분류별 탭 메뉴 */}
      <nav className="tabs is-small" aria-label="카테고리">
        <ul>
          {/* 필터가 없으면 "전체" 탭이 현재 탭 */}
          <li className={current ? undefined : "is-active"}>
            <Link href="/products" aria-current={current ? undefined : "page"}>
              전체
            </Link>
          </li>
          {/* 분류마다 탭 하나 */}
          {categories.map((c) => (
            <li key={c.id} className={current === c.id ? "is-active" : undefined}>
              <Link href={`/products?category=${c.id}`} aria-current={current === c.id ? "page" : undefined}>
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="table-container">
        {/* 표가 좁은 화면에서 가로로 스크롤되게 한다. */}
        <table className="table is-fullwidth is-hoverable is-narrow">
          {/* 표의 이름(화면에는 숨김): 현재 분류 */}
          <caption className="is-sr-only">{current ? getCategory(current).name : "전체"} 상품 판매 정보</caption>
          <thead>
            <tr>
              {/* 열 머리글 */}
              <th scope="col">상품</th>
              <th scope="col">판매가 (원)</th>
              <th scope="col">정가 (원)</th>
              <th scope="col">재고</th>
              <th scope="col">추천</th>
              <th scope="col">노출</th>
              <th scope="col">재입고 알림</th>
              {/* 마지막 열은 저장 버튼이라 머리글을 보조기기에만 읽히게 한다. */}
              <th scope="col">
                <span className="is-sr-only">저장</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {/* 상품마다 한 행 */}
            {rows.map((p) => {
              // DB에 판매 정보가 있으면 그것을, 없으면 카탈로그 값을 쓴다.
              const m = merch.get(p.id);
              return (
                <MerchRow
                  key={p.id}
                  productId={p.id}
                  name={p.name}
                  brand={p.brand}
                  category={getCategory(p.categoryId).name}
                  // 가격·재고·추천·노출도 같은 규칙으로 DB 값을 우선한다.
                  price={m?.price ?? p.price}
                  listPrice={m ? m.listPrice : (p.listPrice ?? null)}
                  stock={m?.stock ?? p.stock}
                  featured={m?.featured ?? Boolean(p.featured)}
                  visible={m?.visible ?? true}
                  restockRequests={restock[p.id] ?? 0}
                />
              );
            })}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
