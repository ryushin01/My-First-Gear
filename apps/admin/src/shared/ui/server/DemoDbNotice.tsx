import { connection } from "next/server";
import { databaseMode } from "@mfg/db";

/**
 * DB 연결 문자열이 없거나(.env 없음) 설정한 DB에 닿지 않아 서버 안 임시 데모 DB(시드 데이터)를 쓰는 동안 알린다.
 * 요청마다 판단하므로 화면을 그릴 때(서버) 읽는다.
 */
export async function DemoDbNotice() {
  await connection();
  if (databaseMode() !== "demo") return null;
  return (
    <aside aria-label="데모 DB 안내" className="sk-demo-notice">
      <p>
        <strong>데모 DB로 보고 있습니다.</strong> DB에 연결하지 못해 서버 안의 임시 데모 DB(시드 상품·회원)를 씁니다. 바꾼 내용은 서버를 다시 켜면
        처음 상태로 돌아갑니다.
      </p>
    </aside>
  );
}
