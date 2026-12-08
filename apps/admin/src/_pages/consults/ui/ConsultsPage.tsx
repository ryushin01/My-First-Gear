// 요청 때마다 실행되게 하는 Next 함수
import { connection } from "next/server";
// 상품 slug로 상품 이름을 찾는 카탈로그 함수
import { getProductBySlug } from "@mfg/catalog";
// DB 연결과 상담 목록 질의
import { getDb, listConsults } from "@mfg/db";
// 상태 변경 폼
import { ConsultStatusForm } from "./ConsultStatusForm";
// 날짜·시간 표시 형식
import { formatDateTime } from "@/shared/lib";
// 어드민 공통 틀
import { AdminShell } from "@/widgets/admin-shell";

/** 구매 상담 목록 화면(서버 컴포넌트) */
export async function ConsultsPage() {
  // 요청마다 DB를 읽는다.
  await connection();
  // 상담 신청을 최신 순으로 읽는다.
  const consults = await listConsults(getDb());
  return (
    // 어드민 틀 안에 그린다.
    <AdminShell title="구매 상담" label="Consults">
      {/* 신청이 없으면 안내 문구만 보인다. */}
      {consults.length === 0 ? (
        <p>상담 신청이 없습니다.</p>
      ) : (
        // 표가 좁은 화면에서 가로로 스크롤되게 한다.
        <div className="table-container">
          <table className="table is-fullwidth is-striped">
            {/* 표의 이름(화면에는 숨김, 보조기기에만 읽힘) */}
            <caption className="is-sr-only">구매 상담 신청 목록</caption>
            <thead>
              <tr>
                {/* 열 머리글(scope="col") */}
                <th scope="col">신청일</th>
                <th scope="col">이름</th>
                <th scope="col">연락처</th>
                <th scope="col">상품</th>
                <th scope="col">방문 희망일</th>
                <th scope="col">내용</th>
                <th scope="col">상태</th>
              </tr>
            </thead>
            <tbody>
              {/* 신청마다 한 행 */}
              {consults.map((c) => (
                <tr key={c.id}>
                  {/* 신청일 */}
                  <td>{formatDateTime(c.createdAt)}</td>
                  {/* 이름은 행 머리글(scope="row") */}
                  <th scope="row">{c.name}</th>
                  <td>{c.phone}</td>
                  {/* 상품 slug를 상품 이름으로 바꾼다(카탈로그에 없으면 slug 그대로, 없으면 "-"). */}
                  <td>{c.productSlug ? (getProductBySlug(c.productSlug)?.name ?? c.productSlug) : "-"}</td>
                  {/* 방문 희망일, 내용이 없으면 "-" */}
                  <td>{c.preferredDate ?? "-"}</td>
                  <td>{c.message || "-"}</td>
                  <td>
                    {/* 상태를 바꾸는 폼 */}
                    <ConsultStatusForm id={c.id} status={c.status} name={c.name} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
