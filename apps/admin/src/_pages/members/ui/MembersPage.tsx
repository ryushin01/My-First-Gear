// 요청 때마다 실행되게 하는 Next 함수
import { connection } from "next/server";
// DB 연결과 회원 목록 질의
import { getDb, listMembers } from "@mfg/db";
// 날짜 표시 형식
import { formatDateTime } from "@/shared/lib";
// 어드민 공통 틀
import { AdminShell } from "@/widgets/admin-shell";

/** 회원 목록 화면(서버 컴포넌트) */
export async function MembersPage() {
  // 요청마다 DB를 읽는다.
  await connection();
  // 회원과 주문 수를 읽는다.
  const members = await listMembers(getDb());
  return (
    <AdminShell title="회원" label="Members">
      {/* 데모라는 안내(가상 데이터, 화면 위 버튼으로 초기화) */}
      <p className="mb-4">가상 데이터입니다. 바꾼 내용은 화면 위 “데모 데이터 처음 상태로” 버튼으로 되돌립니다.</p>
      {/* 표가 좁은 화면에서 가로로 스크롤되게 한다. */}
      <div className="table-container">
        <table className="table is-fullwidth is-striped">
          {/* 표의 이름(화면에는 숨김) */}
          <caption className="is-sr-only">회원 목록</caption>
          <thead>
            <tr>
              <th scope="col">이름</th>
              <th scope="col">이메일</th>
              <th scope="col">가입일</th>
              <th scope="col" className="has-text-right">
                주문 수
              </th>
            </tr>
          </thead>
          <tbody>
            {/* 회원마다 한 행 */}
            {members.map((member) => (
              <tr key={member.id}>
                {/* 이름은 행 머리글 */}
                <th scope="row">{member.name}</th>
                <td>{member.email}</td>
                <td>{formatDateTime(member.createdAt)}</td>
                {/* 주문 수는 오른쪽 정렬 */}
                <td className="has-text-right">{member.orderCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
