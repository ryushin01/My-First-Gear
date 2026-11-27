/** 서버를 켤 때 한 번 부른다. DB 연결 문자열이 없으면(.env 없음) 서버 안 데모 DB를 미리 띄운다. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { warmDemoDb } = await import("@mfg/db");
  warmDemoDb().catch((error: unknown) => console.error("[db] 데모 DB를 미리 띄우지 못했습니다.", error));
}
