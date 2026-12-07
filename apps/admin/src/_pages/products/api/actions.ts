// 서버에서만 실행되는 서버 액션 파일
"use server";

// 화면 캐시를 갱신하는 함수
import { revalidatePath } from "next/cache";
// 상품 id로 카탈로그 상품을 찾는 함수
import { getProductById } from "@mfg/catalog";
// 판매 정보 저장 질의와 DB 연결
import { getDb, updateMerch } from "@mfg/db";
// 쇼핑몰 캐시 갱신 요청
import { revalidateShop } from "@/shared/api";
// 실패했을 때 쓰는 공통 안내
import { ACTION_FAILED_MESSAGE } from "@/shared/lib";
// 어드민 확인, 오류 방어
import { guardAction, isAdmin, NOT_ADMIN_MESSAGE } from "@/shared/lib/server";
// 액션 결과 타입
import type { ActionState } from "@/shared/ui";

/** 폼 값을 0 이상 정수로 바꾼다. 비어 있으면 null, 정수가 아니면 NaN을 돌려준다. */
function toInt(value: FormDataEntryValue | null): number | null {
  // 쉼표(1,000)를 지우고 앞뒤 공백을 없앤다.
  const text = String(value ?? "")
    .replaceAll(",", "")
    .trim();
  // 비었으면 값 없음
  if (text === "") return null;
  const n = Number(text);
  // 0 이상 정수만 통과
  return Number.isInteger(n) && n >= 0 ? n : NaN;
}

/** 상품 판매 정보를 저장하는 서버 액션 */
export async function updateMerchAction(_: ActionState, formData: FormData): Promise<ActionState> {
  // 어드민이 아니면 먼저 거절한다.
  if (!(await isAdmin())) return { ok: false, message: NOT_ADMIN_MESSAGE };
  // 어느 상품인지 읽고 카탈로그에 있는 상품인지 확인한다.
  const productId = String(formData.get("productId") ?? "");
  const product = getProductById(productId);
  if (!product) return { ok: false, message: "상품을 찾지 못했습니다." };

  // 실패하면 입력값을 그대로 돌려주려고 폼 값을 모아 둔다.
  const values = Object.fromEntries(["price", "listPrice", "stock", "featured", "visible"].map((k) => [k, String(formData.get(k) ?? "")]));
  // 입력값을 담은 실패 상태를 만드는 도우미
  const fail = (message: string): ActionState => ({ ok: false, message, values });
  // 판매가·정가·재고를 정수로 읽는다.
  const price = toInt(formData.get("price"));
  const listPrice = toInt(formData.get("listPrice"));
  const stock = toInt(formData.get("stock"));
  // 판매가는 1원 이상이어야 한다.
  if (price === null || Number.isNaN(price) || price === 0) return fail(`${product.name}: 판매가는 1원 이상 정수로 입력해 주세요.`);
  // 정가는 비우거나 정수여야 한다.
  if (Number.isNaN(listPrice)) return fail(`${product.name}: 정가는 비우거나 정수로 입력해 주세요.`);
  // 정가가 있으면 판매가보다 커야 한다(할인 표시용).
  if (listPrice !== null && listPrice <= price) return fail(`${product.name}: 정가는 판매가보다 커야 합니다. 할인이 없으면 비워 두세요.`);
  // 재고는 0 이상 정수여야 한다.
  if (stock === null || Number.isNaN(stock)) return fail(`${product.name}: 재고는 0 이상 정수로 입력해 주세요.`);

  // 예상 못 한 오류는 방어 함수가 실패 상태로 바꾼다.
  return guardAction<ActionState>(
    "update-merch",
    async () => {
      // 판매 정보를 저장한다. 체크 상자는 체크되면 "on"이 온다.
      await updateMerch(getDb(), productId, {
        price,
        listPrice,
        stock,
        featured: formData.get("featured") === "on",
        visible: formData.get("visible") === "on",
      });
      // 어드민 상품 목록을 새로 그리고
      revalidatePath("/products");
      // 쇼핑몰의 판매 정보 캐시도 비워 바로 반영되게 한다.
      await revalidateShop();
      return { ok: true, message: `${product.name}을(를) 저장했습니다.` };
    },
    // 오류가 나면 상품 이름과 공통 실패 안내, 입력값을 돌려준다.
    () => fail(`${product.name}: ${ACTION_FAILED_MESSAGE}`),
  );
}
