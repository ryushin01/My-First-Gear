// 서버 안 임시 데모 DB를 쓰는 동안 보이는 안내(서버 컴포넌트)
// 요청 때마다 판단하게 하는 Next 함수
import { connection } from "next/server";
// DB 모드 확인
import { databaseMode } from "@mfg/db";

/**
 * DB 연결 문자열이 없거나(.env 없음) 설정한 DB에 닿지 않아 서버 안 임시 데모 DB(시드 데이터)를 쓰는 동안 알린다.
 * 요청마다 판단하므로 화면을 그릴 때(서버) 읽는다.
 */
export async function DemoDbNotice() {
  // 빌드 때 미리 그리지 않고 요청 때 판단한다.
  await connection();
  // 데모 DB가 아니면 아무것도 그리지 않는다.
  if (databaseMode() !== "demo") return null;
  return (
    // 보조기기가 찾을 수 있게 이름을 가진 보조 영역(aside)으로 둔다.
    <aside aria-label="데모 DB 안내" className="sk-demo-notice">
      <p>
        {/* 서버를 다시 켜면 바꾼 내용이 처음 상태로 돌아간다는 안내 */}
        <strong>데모 DB로 보고 있습니다.</strong> DB에 연결하지 못해 서버 안의 임시 데모 DB(시드 상품·회원)를 씁니다. 바꾼 내용은 서버를 다시 켜면
        처음 상태로 돌아갑니다.
      </p>
    </aside>
  );
}
