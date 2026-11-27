import { connection } from "next/server";
import { databaseMode, warmDemoDb } from "@mfg/db";

/**
 * 지금 서버가 서버 안 임시 데모 DB를 쓰는지 알려 준다(.env가 없거나 설정한 DB에 닿지 않을 때). 화면 위 데모 DB 안내가 읽는다.
 * 화면은 정적으로 만들어 두고 이 값만 요청 때 묻는다. 데모 DB가 뜰 때까지 기다린 뒤 답하므로 서버 준비 확인에도 쓴다(E2E).
 */
export async function GET() {
  await connection();
  await warmDemoDb().catch(() => {});
  return Response.json({ demo: databaseMode() === "demo" }, { headers: { "cache-control": "no-store" } });
}
