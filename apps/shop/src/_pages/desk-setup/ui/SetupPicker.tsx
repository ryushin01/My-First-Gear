// 클라이언트 컴포넌트
"use client";

// 셋업 검사 함수와 목록 조회, 타입
import { checkSetup, listProducts, type Setup, type SetupSlot } from "@mfg/catalog";
// 카탈로그 읽기 훅
import { useCatalog } from "@/entities/product";
// 고르기 대화 상자 틀과 상품 선택지
import { PickerDialog, ProductOption } from "@/widgets/gear-planner";

/** 속성: 칸, 지금 셋업, 열림 여부, 닫기, 고르기 */
type SetupPickerProps = {
  slot: SetupSlot;
  setup: Setup;
  open: boolean;
  onClose: () => void;
  onSelect: (productId: string) => void;
};
/** 칸 하나의 상품 고르기. 대화상자 틀은 위젯(PickerDialog)이 맡는다. */

export function SetupPicker({ slot, setup, open, onClose, onSelect }: SetupPickerProps) {
  // 판매 정보가 반영된 카탈로그
  const catalog = useCatalog();

  // 이 칸의 분류 상품을 판매량 순으로 늘어놓고
  // 이 상품으로 바꿨을 때 이 칸에 생기는 오류만 미리 알려 준다.
  const candidates = listProducts({ categoryId: slot.categoryId, sort: "sales" }, catalog).map((product) => {
    const errors = checkSetup({ ...setup, [slot.id]: product }).filter((issue) => issue.level === "error" && issue.slots.includes(slot.id));
    // 첫 오류 문구(없으면 undefined)
    return { product, error: errors[0]?.message };
  });

  return (
    // 대화 상자 안에 후보 목록을 그린다.
    <PickerDialog open={open} title={`${slot.label} 고르기`} onClose={onClose}>
      <ul className="flex flex-col gap-2 overflow-y-auto p-5">
        {candidates.map(({ product, error }) => (
          <li key={product.id}>
            {/* 맞지 않는 상품에는 "맞지 않음: 이유"를 보인다. */}
            <ProductOption product={product} warning={error && `맞지 않음: ${error}`} onSelect={onSelect} />
          </li>
        ))}
      </ul>
    </PickerDialog>
  );
}
