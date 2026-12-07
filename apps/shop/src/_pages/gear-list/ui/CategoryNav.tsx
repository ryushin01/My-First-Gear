// 링크
import Link from "next/link";
// 분류·그룹 목록과 채널 번호, 분류 id 타입
import { categories, categoryGroups, channelOf, type CategoryId } from "@mfg/catalog";
/** 카테고리를 그룹별 채널 목록으로 보여준다. */

/** 지금 보는 분류(없으면 전체) */
export function CategoryNav({ current }: { current?: CategoryId }) {
  return (
    // 이름을 가진 내비게이션 영역
    <nav aria-label="카테고리">
      <ul className="flex flex-col gap-5">
        <li>
          {/* 전체 기어 링크: 분류가 없을 때 현재 화면이다. */}
          <Link
            href="/gear"
            aria-current={current ? undefined : "page"}
            className="inline-flex min-h-8 items-center font-mono text-xs uppercase text-label hover:text-cream aria-[current=page]:text-brand"
          >
            전체 기어
          </Link>
        </li>
        {/* 그룹마다 코드 라벨과 분류 목록 */}
        {categoryGroups.map((group) => (
          <li key={group.id}>
            <p className="mono-label mb-1.5">[{group.code}]</p>
            <ul className="flex flex-wrap gap-x-3 gap-y-1 lg:flex-col">
              {/* 그 그룹에 속한 분류만 모은다. */}
              {categories
                .filter((category) => category.group === group.id)
                .map((category) => (
                  <li key={category.id}>
                    {/* 분류별 목록 링크 */}
                    <Link
                      href={`/gear/${category.id}`}
                      // 지금 보는 분류에는 aria-current="page"를 둔다.
                      aria-current={current === category.id ? "page" : undefined}
                      className="inline-flex min-h-8 items-center gap-2 text-sm text-mute-100 hover:text-cream aria-[current=page]:text-brand"
                    >
                      {/* 채널 번호(장식이라 숨김) */}
                      <span aria-hidden="true" className="font-mono text-[11px] text-label">
                        {channelOf(category.id)}
                      </span>
                      {category.name}
                    </Link>
                  </li>
                ))}
            </ul>
          </li>
        ))}
      </ul>
    </nav>
  );
}
