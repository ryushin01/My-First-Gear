// Next가 서버를 켤 때 한 번 부르는 계측 파일
/** 서버를 켤 때 한 번 부른다. DB 연결 문자열이 없으면(.env 없음) 서버 안 데모 DB를 미리 띄운다. */
export async function register() {
  // Node.js 런타임이 아니면(엣지 등) 아무것도 하지 않는다.
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  // DB 코드는 Node.js에서만 가져온다.
  const { warmDemoDb } = await import("@mfg/db");
  // 미리 띄우기가 실패해도 서버는 계속 켜지게 오류만 남긴다.
  warmDemoDb().catch((error: unknown) => console.error("[db] 데모 DB를 미리 띄우지 못했습니다.", error));
}
