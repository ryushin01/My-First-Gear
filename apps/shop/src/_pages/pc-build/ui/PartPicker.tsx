// 클라이언트 컴포넌트
"use client";

// 호환 필터 상태를 위한 훅
import { useState } from "react";
// 호환 검사·상품 목록 조회와 타입
import { fitsBuild, listProducts, type Build, type CategoryId, type PartKind } from "@mfg/catalog";
// 카탈로그 읽기 훅
import { useCatalog } from "@/entities/product";
// 고르기 대화 상자 틀과 상품 선택지
import { PickerDialog, ProductOption } from "@/widgets/gear-planner";

/** 속성: 부품 종류, 이름, 지금 견적, 열림 여부, 닫기, 고르기 */
type PartPickerProps = {
  part: PartKind;
  label: string;
  build: Build;
  open: boolean;
  onClose: () => void;
  onSelect: (productId: string) => void;
};
/** 부품 고르기 대화상자. 대화상자 틀은 위젯(PickerDialog)이 맡는다. */

export function PartPicker({ part, label, build, open, onClose, onSelect }: PartPickerProps) {
  // 호환 안 되는 상품 숨김(기본 켜짐)
  const [hideIncompatible, setHideIncompatible] = useState(true);
  // 판매 정보가 반영된 카탈로그
  const catalog = useCatalog();

  // 이 부품 종류의 상품을 판매량 순으로 늘어놓고
  const candidates = listProducts({ categoryId: part as CategoryId, sort: "sales" }, catalog).map((product) => ({
    product,
    // 지금 견적과 맞는지 함께 계산한다.
    fits: fitsBuild(build, product),
  }));
  // 숨김이 켜져 있으면 맞는 상품만 보인다.
  const shown = hideIncompatible ? candidates.filter((c) => c.fits) : candidates;
  // 숨긴 개수
  const hiddenCount = candidates.length - shown.length;

  return (
    <PickerDialog open={open} title={`${label} 고르기`} onClose={onClose}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
        {/* 호환 안 되는 상품 숨김 체크 상자(레이블과 연결) */}
        <label className="inline-flex min-h-8 cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-[#ff3131]"
            checked={hideIncompatible}
            onChange={(event) => setHideIncompatible(event.target.checked)}
          />
          호환 안 되는 상품 숨기기
        </label>
        {/* 보이는 개수와 숨긴 개수를 알린다(role="status"). */}
        <p className="font-mono text-xs text-label" role="status">
          {shown.length}개 표시{hiddenCount > 0 ? ` · ${hiddenCount}개 숨김` : ""}
        </p>
      </div>
      <ul className="flex flex-col gap-2 overflow-y-auto px-5 pb-5">
        {shown.map(({ product, fits }) => (
          <li key={product.id}>
            {/* 맞지 않는 상품에는 안내 문구를 붙인다. */}
            <ProductOption product={product} warning={fits ? undefined : "지금 견적과 호환되지 않습니다"} onSelect={onSelect} />
          </li>
        ))}
        {/* 보일 상품이 없으면 안내를 보인다. */}
        {shown.length === 0 && (
          <li className="py-10 text-center text-mute-200">호환되는 상품이 없습니다. 위 체크를 풀면 모든 상품을 볼 수 있습니다.</li>
        )}
      </ul>
    </PickerDialog>
  );
}
