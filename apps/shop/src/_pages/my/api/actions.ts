// 서버에서만 실행되는 서버 액션 파일
"use server";

// 화면 캐시를 갱신하는 함수
import { revalidatePath } from "next/cache";
// 저장한 견적 삭제 질의와 DB 연결
import { deleteSavedBuild, getDb } from "@mfg/db";
// 서버 액션에서 로그인한 회원 번호 읽기
import { getActionUserId } from "@/entities/member/index.server";
// 오류 방어
import { guardAction } from "@/shared/lib/server";

/** 저장한 견적 삭제. 실패하면 서버 로그만 남기고 목록은 그대로 둔다(다시 누르면 된다). */
export async function deleteBuildAction(formData: FormData) {
  await guardAction(
    "delete-build",
    // 로그인한 회원 번호와 견적 번호를 읽어
    async () => {
      const userId = await getActionUserId();
      const id = Number(formData.get("id"));
      // 로그인하지 않았거나 번호가 정수가 아니면 아무것도 하지 않는다.
      if (userId === null || !Number.isInteger(id)) return;
      // 본인의 견적만 지운다(회원 번호도 함께 넘긴다).
      await deleteSavedBuild(getDb(), userId, id);
      // 마이페이지를 새로 그린다.
      revalidatePath("/my");
    },
    // 오류가 나면 아무것도 돌려주지 않는다.
    () => undefined,
  );
}
