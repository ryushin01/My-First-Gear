// 링크
import Link from "next/link";
// 없는 주문이면 404 화면을 보이는 함수
import { notFound } from "next/navigation";
// DB 연결과 주문 한 건 질의
import { getDb, getOrder } from "@mfg/db";
// 주문 상태 이름과 상태 변경 폼
import { orderStatusLabel, OrderStatusForm } from "@/features/order-status";
// 금액·날짜 표시 형식
import { formatDateTime, formatWon } from "@/shared/lib";
// 어드민 공통 틀
import { AdminShell } from "@/widgets/admin-shell";

/** 화면 속성: 주소의 주문 번호(Promise) */
export type OrderDetailProps = { params: Promise<{ id: string }> };

/** 결제 수단 값의 화면 이름 */
const paymentLabel: Record<string, string> = { card: "신용카드 (모의)", transfer: "계좌이체 (모의)", easy: "간편결제 (모의)" };

/** 주문 상세 화면(서버 컴포넌트) */
export async function OrderDetailPage({ params }: OrderDetailProps) {
  // 주소에서 주문 번호를 읽어
  const { id } = await params;
  // 주문을 읽는다.
  const order = await getOrder(getDb(), id);
  // 없으면 404 화면
  if (!order) notFound();

  return (
    <AdminShell title={`주문 ${order.id}`} label="Order">
      {/* 위치 안내(빵 부스러기): 주문 목록 → 이 주문 */}
      <nav className="breadcrumb" aria-label="현재 위치">
        <ul>
          <li>
            <Link href="/orders">주문</Link>
          </li>
          <li className="is-active">
            {/* 현재 화면 링크에는 aria-current="page"를 둔다. */}
            <Link href={`/orders/${order.id}`} aria-current="page">
              {order.id}
            </Link>
          </li>
        </ul>
      </nav>
      {/* 왼쪽: 주문 상품과 금액, 오른쪽: 주문 정보 */}
      <div className="columns">
        {/* 주문 상품 구역 */}
        <section className="column" aria-labelledby="lines-title">
          <h2 id="lines-title" className="title is-5">
            주문 상품
          </h2>
          {/* 상품 표 */}
          <table className="table is-fullwidth">
            <caption className="is-sr-only">주문 상품과 금액</caption>
            <thead>
              <tr>
                <th scope="col">상품</th>
                <th scope="col" className="has-text-right">
                  단가
                </th>
                <th scope="col" className="has-text-right">
                  수량
                </th>
                <th scope="col" className="has-text-right">
                  금액
                </th>
              </tr>
            </thead>
            <tbody>
              {/* 줄마다 상품 이름, 단가, 수량, 금액(단가×수량) */}
              {order.lines.map((line) => (
                <tr key={line.id}>
                  <th scope="row">{line.name}</th>
                  <td className="has-text-right">{formatWon(line.price)}</td>
                  <td className="has-text-right">{line.quantity}</td>
                  <td className="has-text-right">{formatWon(line.price * line.quantity)}</td>
                </tr>
              ))}
            </tbody>
            {/* 표 아래: 배송비와 합계 */}
            <tfoot>
              <tr>
                <th scope="row" colSpan={3} className="has-text-right">
                  배송비
                </th>
                <td className="has-text-right">{formatWon(order.shipping)}</td>
              </tr>
              <tr>
                <th scope="row" colSpan={3} className="has-text-right">
                  합계
                </th>
                <td className="has-text-right has-text-weight-bold">{formatWon(order.total)}</td>
              </tr>
            </tfoot>
          </table>
        </section>
        {/* 주문 정보 구역(정의 목록) */}
        <section className="column is-4" aria-labelledby="buyer-title">
          <h2 id="buyer-title" className="title is-5">
            주문 정보
          </h2>
          <dl className="content">
            <dt className="has-text-weight-semibold">주문일</dt>
            <dd>{formatDateTime(order.createdAt)}</dd>
            <dt className="has-text-weight-semibold">받는 분</dt>
            <dd>
              {order.buyerName} · {order.buyerPhone}
            </dd>
            <dt className="has-text-weight-semibold">주소</dt>
            <dd>{order.address}</dd>
            {/* 메모가 있을 때만 보인다. */}
            {order.memo && (
              <>
                <dt className="has-text-weight-semibold">메모</dt>
                <dd>{order.memo}</dd>
              </>
            )}
            {/* 결제 수단(모의)과 조립 서비스 포함 여부 */}
            <dt className="has-text-weight-semibold">결제</dt>
            <dd>{paymentLabel[order.payment] ?? order.payment}</dd>
            <dt className="has-text-weight-semibold">조립 서비스</dt>
            <dd>{order.assembly ? "포함" : "없음"}</dd>
          </dl>
          {/* 상태 이력(오래된 순) */}
          <h3 className="title is-6">상태 이력</h3>
          <ol className="mb-4">
            {order.events.map((event) => (
              <li key={event.id}>
                {orderStatusLabel[event.status]} · <span className="has-text-grey-dark">{formatDateTime(event.createdAt)}</span>
              </li>
            ))}
          </ol>
          {/* 상태 변경 폼 */}
          <h3 className="title is-6">상태 변경</h3>
          <OrderStatusForm orderId={order.id} status={order.status} />
        </section>
      </div>
    </AdminShell>
  );
}
