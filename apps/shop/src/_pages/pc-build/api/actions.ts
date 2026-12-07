// 서버에서만 실행되는 서버 액션 파일
"use server";

// DB 연결과 견적 저장 질의
import { getDb, hasDatabase, saveBuild } from "@mfg/db";
// 서버 액션에서 로그인한 회원 번호 읽기
import { getActionUserId } from "@/entities/member/index.server";
// 견적 주소 풀기(저장할 부품이 있는지 확인)
import { decodeBuild } from "@/entities/build";

/** PC 견적을 마이페이지에 저장하는 서버 액션 */
export async function saveBuildAction(name: string, encoded: string, total: number): Promise<{ ok: boolean; message: string }> {
  // 로그인한 회원 번호를 읽는다.
  const userId = await getActionUserId();
  // 로그인하지 않았으면 거절한다.
  if (userId === null) return { ok: false, message: "로그인한 회원만 견적을 저장할 수 있습니다." };
  // 부품이 하나도 없으면 거절한다.
  if (!decodeBuild(encoded)) return { ok: false, message: "저장할 부품이 없습니다." };
  // DB가 없으면 거절한다.
  if (!hasDatabase()) return { ok: false, message: "지금은 저장할 수 없습니다." };
  // 이름은 40자까지, 비면 "내 견적"
  const title = name.trim().slice(0, 40) || "내 견적";
  // 주소 문자열은 500자까지, 총액은 0 이상 정수로 정리해 저장한다.
  await saveBuild(getDb(), { userId, name: title, encoded: encoded.slice(0, 500), total: Math.max(0, Math.round(total)) });
  return { ok: true, message: `"${title}" 견적을 마이페이지에 저장했습니다.` };
}
