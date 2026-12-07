// 데모 상태 확인 API의 처리 함수(app/api/demo-status/route.dynamic.ts가 다시 내보낸다).
// 요청 때마다 실행되게 하는 Next 함수
import { connection } from "next/server";
// DB 모드 확인과 데모 DB 미리 띄우기
import { databaseMode, warmDemoDb } from "@mfg/db";
/**
 * 지금 서버가 서버 안 임시 데모 DB를 쓰는지 알려 준다(.env가 없거나 설정한 DB에 닿지 않을 때). 화면 위 데모 DB 안내가 읽는다.
 * 화면은 정적으로 만들어 두고 이 값만 요청 때 묻는다. 데모 DB가 뜰 때까지 기다린 뒤 답하므로 서버 준비 확인에도 쓴다(E2E).
 */

export async function GET() {
  // 빌드 때 미리 만들지 않고 요청 때 실행하게 한다.
  await connection();
  // 데모 DB가 뜰 때까지 기다린다. 실패해도 모드 확인은 계속한다.
  await warmDemoDb().catch(() => {});
  // 데모 모드인지 JSON으로 답하고, 캐시되지 않게 한다.
  return Response.json({ demo: databaseMode() === "demo" }, { headers: { "cache-control": "no-store" } });
}
