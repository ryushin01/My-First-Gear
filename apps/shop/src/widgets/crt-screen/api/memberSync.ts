// 서버에서만 실행되는 서버 액션 파일
"use server";

// 회원 상태 읽기·저장 질의와 타입
import { getDb, getMemberState, hasDatabase, saveMemberBuild, saveMemberCart, type StoredBuild, type StoredCartLine } from "@mfg/db";
// 서버 액션에서 로그인한 회원 번호와 회원 표식 읽기
import { getActionUserId, memberTag } from "@/entities/member/index.server";
// 다시 들어온 재입고 상품 수 세기
import { countRestocked } from "@/features/restock-alert/index.server";

/** 저장할 장바구니 줄을 정리한다. */
const clean = (lines: StoredCartLine[]) =>
  lines
    // 상품 id가 문자열이고 수량이 양의 정수인 줄만 받고
    .filter((l) => typeof l.productId === "string" && Number.isInteger(l.quantity) && l.quantity > 0)
    // 최대 50줄까지
    .slice(0, 50)
    // 상품 id는 40자, 수량은 99개까지로 줄인다.
    .map((l) => ({ productId: l.productId.slice(0, 40), quantity: Math.min(l.quantity, 99) }));

export async function loadMemberStateAction(): Promise<
  // 회원의 장바구니·견적을 읽는다. DB가 없으면 null(이번에는 동기화하지 않음),
  // 서버 세션이 없으면 "signed-out"(쿠키를 지웠으니 화면을 로그인 전 모습으로 바꾼다).
  // owner는 이 회원의 표식이다. 이 기기의 값이 누구 것인지 기억했다가 저장할 때 함께 보낸다.
  { owner: string; cart: StoredCartLine[]; build: StoredBuild | null; restocked: number } | "signed-out" | null
> {
  // DB가 없으면 동기화하지 않는다.
  if (!hasDatabase()) return null;
  const userId = await getActionUserId();
  // 로그인한 회원이 없으면 "signed-out"
  if (userId === null) return "signed-out";
  const db = getDb();
  // 저장된 상태와 재입고 수를 동시에 읽는다.
  const [state, restocked] = await Promise.all([getMemberState(db, userId), countRestocked(db, userId)]);
  return { owner: memberTag(userId), cart: state?.cart ?? [], build: state?.build ?? null, restocked };
}

/**
 * 저장 결과. "signed-out": 서버 세션이 없어 쿠키를 지웠다. "other-member": 그사이 다른 회원으로 로그인해
 * (다른 탭 등) 저장하지 않았다. "off": DB가 없어 동기화하지 않는다.
 */
export type SaveResult = "saved" | "signed-out" | "other-member" | "off";

/** 저장할 회원을 확인한다. 불러올 때 받은 표식(owner)과 지금 세션의 회원이 다르면 저장하지 않는다. */
async function saveTarget(owner: string): Promise<number | Exclude<SaveResult, "saved">> {
  if (!hasDatabase()) return "off";
  const userId = await getActionUserId();
  if (userId === null) return "signed-out";
  return memberTag(userId) === owner ? userId : "other-member";
}

/** 서버 세션이 아직 있는지 본다. 없으면 쿠키를 지우고 "signed-out", DB가 없으면 null */
export async function checkMemberSessionAction(): Promise<"ok" | "signed-out" | null> {
  if (!hasDatabase()) return null;
  return (await getActionUserId()) === null ? "signed-out" : "ok";
}

/** 장바구니를 저장한다. */
export async function saveMemberCartAction(owner: string, lines: StoredCartLine[]): Promise<SaveResult> {
  // 배열이 아니면 거절한다.
  if (!Array.isArray(lines)) throw new Error("장바구니 형식이 아닙니다.");
  // 저장할 회원을 확인하고 저장할 수 없으면 그 사유를 돌려준다.
  const userId = await saveTarget(owner);
  if (typeof userId !== "number") return userId;
  // 정리한 줄을 저장한다.
  await saveMemberCart(getDb(), userId, clean(lines));
  return "saved";
}

/** PC 견적을 저장한다. */
export async function saveMemberBuildAction(owner: string, build: StoredBuild | null): Promise<SaveResult> {
  const userId = await saveTarget(owner);
  if (typeof userId !== "number") return userId;
  // 부품은 문자열 값만, 최대 8칸까지 받는다.
  const parts = Object.fromEntries(
    Object.entries(build?.parts ?? {})
      .filter(([, v]) => typeof v === "string")
      .slice(0, 8),
  );
  // 서비스도 최대 8개까지 저장한다(견적이 없으면 null).
  await saveMemberBuild(getDb(), userId, build ? { parts, services: (build.services ?? []).slice(0, 8) } : null);
  return "saved";
}
