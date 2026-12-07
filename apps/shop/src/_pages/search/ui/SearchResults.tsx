// 주소 읽기를 쓰는 클라이언트 컴포넌트
"use client";

// 링크
import Link from "next/link";
// 주소의 쿼리 읽기 훅
import { useSearchParams } from "next/navigation";
// 상태·효과·고유 id·외부 저장소 훅
import { useEffect, useId, useSyncExternalStore } from "react";
// 상품 검색 함수
import { searchProducts } from "@mfg/catalog";
// 상품 카드와 카탈로그 읽기 훅
import { ProductCard, useCatalog } from "@/entities/product";
// 로컬 저장소와 문자열 목록 정리 함수
import { createLocalStore, parseStringList } from "@/shared/lib";

/** 최근 검색어 저장소 */
const recentTerms = createLocalStore<string[]>("mfg:search", [], parseStringList);

/** 검색 상자와 결과. 검색어는 주소(?q=)에 담아 새로고침·공유해도 유지한다. */
export function SearchResults() {
  // 주소의 검색어(80자까지)
  const query = (useSearchParams().get("q") ?? "").slice(0, 80);
  // 판매 정보가 반영된 카탈로그에서
  const catalog = useCatalog();
  // 검색한다.
  const results = searchProducts(query, catalog);
  // 최근 검색어 목록
  const terms = useSyncExternalStore(recentTerms.subscribe, recentTerms.get, recentTerms.getServer);
  // 검색 상자 id(고정 id를 쓰지 않는다)
  const inputId = useId();

  // 검색어가 바뀌면 최근 검색어 맨 앞에 넣는다(중복 제거, 6개까지).
  useEffect(() => {
    const term = query.trim();
    if (term) recentTerms.set((list) => [term, ...list.filter((t) => t !== term)].slice(0, 6));
  }, [query]);

  return (
    <div className="flex flex-col gap-6">
      {/* 검색 폼: 주소(GET)로 보내므로 주소에 검색어가 남는다. */}
      <form action="/search" method="get" role="search" className="flex max-w-xl gap-2">
        {/* 검색 상자 레이블(화면에는 숨김) */}
        <label htmlFor={inputId} className="sr-only">
          검색어
        </label>
        <input
          id={inputId}
          // 검색어가 바뀌면 상자를 새로 그려 값을 맞춘다.
          key={query}
          name="q"
          type="search"
          defaultValue={query}
          placeholder="예: AM5 메인보드, 소니 헤드폰, 16GB"
          className="min-h-11 min-w-0 flex-1 rounded-md border border-white/20 bg-black/30 px-3"
        />
        <button type="submit" className="min-h-11 rounded-md bg-cream px-5 font-medium text-ink hover:bg-white">
          검색
        </button>
      </form>
      {/* 최근 검색어가 있으면 링크로 보인다. */}
      {terms.length > 0 && (
        <nav aria-label="최근 검색어" className="flex flex-wrap items-center gap-2 text-sm">
          <span className="mono-label">[Recent]</span>
          {terms.map((term) => (
            <Link
              key={term}
              href={`/search?q=${encodeURIComponent(term)}`}
              className="inline-flex min-h-8 items-center rounded-full border border-white/20 px-3 hover:border-white"
            >
              {term}
            </Link>
          ))}
        </nav>
      )}
      {/* 결과 개수 안내(role="status") */}
      <p role="status" className="font-mono text-xs text-label">
        {query ? `"${query}" 검색 결과 ${results.length}개` : "이름, 브랜드, 카테고리, 사양으로 찾을 수 있습니다."}
      </p>
      {/* 검색어가 있는데 결과가 없을 때 */}
      {query && results.length === 0 && <p className="text-mute-200">찾는 상품이 없습니다. 낱말을 줄이거나 다른 말로 찾아보세요.</p>}
      {/* 결과가 있으면 상품 카드 격자(제목 단계는 2) */}
      {results.length > 0 && (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} headingLevel={2} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
