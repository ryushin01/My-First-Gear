// 링크
import Link from "next/link";
// 값이 목록 안에 있는지 검사하는 타입 가드
import { isOneOf } from "@mfg/catalog";
// 주문 상태 목록, DB 연결, 주문 목록 질의
import { getDb, listOrders, orderStatuses } from "@mfg/db";
// 주문 상태 이름과 상태 변경 폼
import { orderStatusLabel, OrderStatusForm } from "@/features/order-status";
// 금액·날짜 표시 형식
import { formatDateTime, formatWon } from "@/shared/lib";
// 어드민 공통 틀
import { AdminShell } from "@/widgets/admin-shell";

/** 화면 속성: 주소의 status(상태 필터) */
type OrdersPageProps = { searchParams: Promise<{ status?: string }> };

/** 주문 목록 화면(서버 컴포넌트) */
export async function OrdersPage({ searchParams }: OrdersPageProps) {
  // 주소에서 상태 필터를 읽는다.
  const { status } = await searchParams;
  // 허용된 상태일 때만 필터로 쓰고, 아니면 전체로 본다(주소를 직접 고쳐도 안전).
  const current = isOneOf(orderStatuses, status) ? status : undefined;
  // 필터에 맞는 주문을 읽는다.
  const orders = await listOrders(getDb(), { status: current });

  return (
    <AdminShell title="주문" label="Orders">
      {/* 상태별 탭 메뉴 */}
      <nav className="tabs is-small" aria-label="주문 상태">
        <ul>
          {/* 필터가 없으면 "전체" 탭이 현재 탭 */}
          <li className={current ? undefined : "is-active"}>
            <Link href="/orders" aria-current={current ? undefined : "page"}>
              전체
            </Link>
          </li>
          {/* 상태마다 탭 하나 */}
          {orderStatuses.map((s) => (
            <li key={s} className={current === s ? "is-active" : undefined}>
              {/* 현재 탭에는 aria-current="page"를 둔다. */}
              <Link href={`/orders?status=${s}`} aria-current={current === s ? "page" : undefined}>
                {orderStatusLabel[s]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {/* 주문이 없으면 안내 문구 */}
      {orders.length === 0 ? (
        <p>해당하는 주문이 없습니다.</p>
      ) : (
        // 표가 좁은 화면에서 가로로 스크롤되게 한다.
        <div className="table-container">
          <table className="table is-fullwidth is-striped">
            <caption className="is-sr-only">주문 목록</caption>
            <thead>
              <tr>
                <th scope="col">주문 번호</th>
                <th scope="col">주문일</th>
                <th scope="col">받는 분</th>
                <th scope="col">상품</th>
                <th scope="col" className="has-text-right">
                  금액
                </th>
                <th scope="col">상태</th>
              </tr>
            </thead>
            <tbody>
              {/* 주문마다 한 행 */}
              {orders.map((order) => (
                <tr key={order.id}>
                  <th scope="row">
                    {/* 주문 번호는 상세 화면으로 가는 링크 */}
                    <Link href={`/orders/${order.id}`}>{order.id}</Link>
                    {/* 조립 서비스가 포함된 주문에는 "조립" 표시를 붙인다. */}
                    {order.assembly && <span className="tag is-warning is-light ml-2">조립</span>}
                  </th>
                  <td>{formatDateTime(order.createdAt)}</td>
                  <td>{order.buyerName}</td>
                  {/* 첫 상품 이름에 "외 N건"을 붙여 요약한다. */}
                  <td>
                    {order.lines[0]?.name}
                    {order.lines.length > 1 && ` 외 ${order.lines.length - 1}건`}
                  </td>
                  {/* 금액은 오른쪽 정렬 */}
                  <td className="has-text-right">{formatWon(order.total)}</td>
                  <td>
                    {/* 행 안에서 바로 상태를 바꾸는 폼 */}
                    <OrderStatusForm orderId={order.id} status={order.status} />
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
