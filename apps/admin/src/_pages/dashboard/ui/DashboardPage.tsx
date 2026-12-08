// 요청 때마다 실행되게 하는 Next 함수
import { connection } from "next/server";
// 링크
import Link from "next/link";
// 상품 id로 상품 이름을 찾는 카탈로그 함수
import { getProductById } from "@mfg/catalog";
// 미답변 수, 대시보드 집계, DB 연결, 주문 목록 질의
import { countUnanswered, dashboardStats, getDb, listOrders } from "@mfg/db";
// 주문 상태의 이름과 색
import { orderStatusLabel, orderStatusTag } from "@/features/order-status";
// 금액·날짜 표시 형식
import { formatDateTime, formatWon } from "@/shared/lib";
// 어드민 공통 틀
import { AdminShell } from "@/widgets/admin-shell";

/** 대시보드 화면(서버 컴포넌트) */
export async function DashboardPage() {
  // 요청마다 DB를 읽는다.
  await connection();
  const db = getDb();
  // 집계, 최근 주문 5건, 답변 대기 수를 동시에 읽는다(순서대로 기다리지 않는다).
  const [stats, recent, unanswered] = await Promise.all([dashboardStats(db), listOrders(db, { limit: 5 }), countUnanswered(db)]);
  // 위쪽 지표 카드. href가 있는 카드는 해당 목록으로 가는 링크가 된다.
  const cards = [
    { label: "최근 24시간 주문", value: `${stats.ordersLast24h}건` },
    // 취소한 주문은 매출에서 뺀다.
    { label: "누적 매출 (취소 제외)", value: formatWon(stats.revenue) },
    { label: "조립 중", value: `${stats.assembling}건`, href: "/orders?status=assembling" },
    { label: "새 상담 신청", value: `${stats.newConsults}건`, href: "/consults" },
    // 답변 대기는 1:1 문의와 상품 질문을 합쳐서 센다.
    { label: "답변 대기 문의", value: `${unanswered.inquiries + unanswered.questions}건`, href: "/inquiries" },
  ];

  return (
    <AdminShell title="대시보드" label="Dashboard">
      {/* 지표 목록. data-blue-surface는 왼쪽 메뉴 글자색을 바꾸는 기준 표시다. */}
      <ul className="sk-stats" aria-label="오늘의 지표" data-blue-surface>
        {cards.map((card, index) => (
          <li key={card.label} className="sk-stat">
            {/* 번호 장식(01, 02…)은 보조기기에서 숨긴다. */}
            <span className="sk-stat__no" lang="en" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            {/* 링크가 있으면 값 자체를 링크로 만든다. */}
            <p className="sk-stat__value">{card.href ? <Link href={card.href}>{card.value}</Link> : card.value}</p>
            <p className="sk-stat__label">{card.label}</p>
          </li>
        ))}
      </ul>

      {/* 아래는 두 칸: 최근 주문과 재고 부족 목록 */}
      <div className="columns">
        {/* 최근 주문 구역(제목과 연결해 이름을 붙인다) */}
        <section className="column" aria-labelledby="recent-title">
          <h2 id="recent-title" className="title is-5">
            최근 주문
          </h2>
          {/* 주문이 없으면 안내 문구 */}
          {recent.length === 0 ? (
            <p>아직 주문이 없습니다.</p>
          ) : (
            <div className="table-container">
              {/* 최근 주문 표 */}
              <table className="table is-fullwidth is-striped">
                <caption className="is-sr-only">최근 주문 5건</caption>
                <thead>
                  <tr>
                    <th scope="col">주문 번호</th>
                    <th scope="col">주문일</th>
                    <th scope="col">상태</th>
                    <th scope="col" className="has-text-right">
                      금액
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {/* 주문마다 한 행 */}
                  {recent.map((order) => (
                    <tr key={order.id}>
                      <th scope="row">
                        {/* 주문 번호는 상세 화면으로 가는 링크 */}
                        <Link href={`/orders/${order.id}`}>{order.id}</Link>
                      </th>
                      <td>{formatDateTime(order.createdAt)}</td>
                      <td>
                        {/* 상태는 색이 있는 태그로 */}
                        <span className={`tag ${orderStatusTag[order.status]}`}>{orderStatusLabel[order.status]}</span>
                      </td>
                      <td className="has-text-right">{formatWon(order.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        {/* 재고 부족 구역 */}
        <section className="column is-4" aria-labelledby="stock-title">
          <h2 id="stock-title" className="title is-5">
            재고 5개 미만
          </h2>
          {/* 부족한 재고가 없으면 안내 문구 */}
          {stats.lowStock.length === 0 ? (
            <p>부족한 재고가 없습니다.</p>
          ) : (
            <ul>
              {/* 재고가 5개 미만인 상품을 이름과 함께 나열한다(품절이면 빨강, 아니면 노랑). */}
              {stats.lowStock.map((m) => (
                <li key={m.productId} className="is-flex is-justify-content-space-between py-1">
                  <span>{getProductById(m.productId)?.name ?? m.productId}</span>
                  <span className={`tag ${m.stock === 0 ? "is-danger" : "is-warning"}`}>{m.stock === 0 ? "품절" : `${m.stock}개`}</span>
                </li>
              ))}
            </ul>
          )}
          {/* 판매 정보 관리 화면으로 가는 버튼 */}
          <Link href="/products" className="button is-small mt-3">
            판매 정보 관리
          </Link>
        </section>
      </div>
    </AdminShell>
  );
}
