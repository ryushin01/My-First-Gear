// 링크
import Link from "next/link";
// 로그인하지 않았을 때 이동하는 함수
import { redirect } from "next/navigation";
// 가격 표시 형식과 상품 조회
import { formatPrice, getProductById } from "@mfg/catalog";
// 취소할 수 있는 상태 목록과 회원 데이터 질의
import { CANCELLABLE, getDb, listInquiriesByUser, listOrdersByUser, listRestockByUser, listSavedBuilds, listWishlist } from "@mfg/db";
// 로그인한 회원 읽기
import { getSessionUser } from "@/entities/member/index.server";
// 판매 정보를 반영한 카탈로그 읽기
import { getCatalog } from "@/entities/product/index.server";
// 주문 상태 이름과 진행 타임라인
import { orderStatusLabel, OrderTimeline } from "@/entities/order";
// 상품 카드
import { ProductCard } from "@/entities/product";
// 로그아웃 버튼
import { LogoutButton } from "@/features/auth";
// 재입고 상품 바로 담기 버튼
import { RestockCartButton } from "@/features/restock-alert";
// 문의 분류 이름
import { inquiryCategoryLabel } from "../model/inquiryLabels";
// 문의 폼
import { InquiryForm } from "./InquiryForm";
// 페이지 제목
import { PageHeading } from "@/shared/ui";
// 저장한 견적 삭제 서버 액션
import { deleteBuildAction } from "../api/actions";
// 주문 취소 버튼
import { CancelOrderButton } from "./CancelOrderButton";

/** 한국 표준시 날짜 형식 */
const date = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeZone: "Asia/Seoul" });
/** 구역 제목 공통 모양 */
const sectionTitle = "font-display text-3xl md:text-4xl";

/** 로그인한 회원의 주문·견적·찜·재입고·문의. 요청 때 회원 세션과 DB를 읽는다(정적 데모 빌드는 MyContent.demo.tsx가 브라우저에서 그림). */
export async function MyContent() {
  // 로그인한 회원을 읽고
  const user = await getSessionUser();
  // 없으면 로그인 화면으로 보낸다(로그인 뒤 이 화면으로 돌아온다).
  if (!user) redirect("/login?next=/my");
  const db = getDb();
  // 주문, 저장한 견적, 찜, 문의, 재입고 신청, 카탈로그를 동시에 읽는다.
  const [orders, builds, wished, inquiries, restock, catalog] = await Promise.all([
    listOrdersByUser(db, user.id),
    listSavedBuilds(db, user.id),
    listWishlist(db, user.id),
    listInquiriesByUser(db, user.id),
    listRestockByUser(db, user.id),
    getCatalog(),
    // 가격·재고·노출은 DB 판매 정보를 반영한 카탈로그로 그린다(숨긴 상품은 빠진다).
  ]);
  const wishedProducts = wished.flatMap((id) => getProductById(id, catalog) ?? []);

  return (
    <div className="flex flex-col gap-14 py-10">
      {/* 제목과 이메일 */}
      <PageHeading label="My channel" title={`${user.name}님의 채널`}>
        <span className="font-mono text-sm">{user.email}</span>
      </PageHeading>
      {/* 구역 바로가기(주문, 견적, 찜, 재입고, 문의)와 로그아웃 버튼 */}
      <div className="flex flex-wrap items-center gap-4">
        <nav aria-label="마이페이지 바로가기">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs uppercase text-label">
            <li>
              <a href="#my-orders" className="hover:text-cream">
                주문 내역
              </a>
            </li>
            <li>
              <a href="#my-builds" className="hover:text-cream">
                저장한 견적
              </a>
            </li>
            <li>
              <a href="#my-wish" className="hover:text-cream">
                찜
              </a>
            </li>
            <li>
              <a href="#my-restock" className="hover:text-cream">
                재입고 알림
              </a>
            </li>
            <li>
              <a href="#my-inquiries" className="hover:text-cream">
                1:1 문의
              </a>
            </li>
          </ul>
        </nav>
        <LogoutButton />
      </div>

      {/* 주문 내역 구역 */}
      <section id="my-orders" aria-labelledby="my-orders-heading" className="flex flex-col gap-4">
        <h2 id="my-orders-heading" className={sectionTitle}>
          주문 내역
        </h2>
        {/* 주문이 없으면 안내, 있으면 표 */}
        {orders.length === 0 ? (
          <p className="text-mute-200">아직 회원으로 주문한 내역이 없습니다.</p>
        ) : (
          // 좁은 화면에서는 표가 가로로 스크롤된다.
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <caption className="sr-only">회원 주문 내역</caption>
              <thead>
                <tr className="border-b border-white/20 text-left font-mono text-xs uppercase text-label">
                  <th scope="col" className="py-2 pr-4 font-normal">
                    주문 번호
                  </th>
                  <th scope="col" className="py-2 pr-4 font-normal">
                    주문일
                  </th>
                  <th scope="col" className="py-2 pr-4 font-normal">
                    상품
                  </th>
                  <th scope="col" className="py-2 pr-4 font-normal">
                    상태
                  </th>
                  <th scope="col" className="py-2 text-right font-normal">
                    금액
                  </th>
                </tr>
              </thead>
              <tbody>
                {/* 주문마다 한 행: 번호, 주문일, 상품 요약("외 N건"), 상태, 금액 */}
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-white/10">
                    <th scope="row" className="py-3 pr-4 text-left font-mono font-normal">
                      {order.id}
                    </th>
                    <td className="py-3 pr-4">{date.format(order.createdAt)}</td>
                    <td className="py-3 pr-4">
                      {order.lines[0]?.name}
                      {order.lines.length > 1 && ` 외 ${order.lines.length - 1}건`}
                    </td>
                    {/* 상태를 누르면 진행 타임라인이 펼쳐지고, 취소할 수 있는 상태면 취소 버튼이 보인다. */}
                    <td className="py-3 pr-4 align-top">
                      <details>
                        <summary className="cursor-pointer">{orderStatusLabel[order.status]}</summary>
                        <div className="mt-2">
                          <OrderTimeline events={order.events} assembly={order.assembly} />
                        </div>
                      </details>
                      <CancelOrderButton orderId={order.id} cancellable={CANCELLABLE.includes(order.status)} />
                    </td>
                    <td className="py-3 text-right font-mono tabular-nums">{formatPrice(order.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 저장한 견적 구역 */}
      <section id="my-builds" aria-labelledby="my-builds-heading" className="flex flex-col gap-4">
        <h2 id="my-builds-heading" className={sectionTitle}>
          저장한 견적
        </h2>
        {/* 견적이 없으면 안내, 있으면 불러오기·삭제 버튼이 있는 목록 */}
        {builds.length === 0 ? (
          <p className="text-mute-200">
            저장한 견적이 없습니다.{" "}
            <Link href="/build" className="underline">
              PC 견적
            </Link>
            에서 저장할 수 있습니다.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {builds.map((build) => (
              <li key={build.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 p-4">
                <div>
                  <p>{build.name}</p>
                  <p className="font-mono text-xs text-label">
                    {date.format(build.createdAt)} · {formatPrice(build.total)}
                  </p>
                </div>
                <div className="flex gap-2">
                  {/* 불러오기는 /build?b= 주소로 견적 화면에 보낸다. */}
                  <Link
                    href={`/build?b=${encodeURIComponent(build.encoded)}`}
                    className="inline-flex min-h-11 items-center rounded-md border border-white/30 px-4 text-sm hover:border-white"
                  >
                    불러오기<span className="sr-only">: {build.name}</span>
                  </Link>
                  {/* 삭제는 서버 액션 폼 */}
                  <form action={deleteBuildAction}>
                    <input type="hidden" name="id" value={build.id} />
                    <button type="submit" className="min-h-11 px-3 text-sm text-mute-200 hover:text-cream">
                      삭제<span className="sr-only">: {build.name}</span>
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 재입고 알림 구역 */}
      <section id="my-restock" aria-labelledby="my-restock-heading" className="flex flex-col gap-4">
        <h2 id="my-restock-heading" className={sectionTitle}>
          재입고 알림
        </h2>
        {/* 신청이 없으면 안내 */}
        {restock.length === 0 ? (
          <p className="text-mute-200">신청한 재입고 알림이 없습니다. 품절 상품 상세에서 신청할 수 있습니다.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {/* 신청한 상품을 카탈로그에서 찾아 입고 여부를 보인다. */}
            {restock
              .flatMap((id) => catalog.find((p) => p.id === id) ?? [])
              .map((product) => (
                <li key={product.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 p-4">
                  <Link href={`/product/${product.slug}`} className="hover:underline">
                    {product.name}
                  </Link>
                  <span className={product.stock > 0 ? "text-[#3cb371]" : "text-mute-200"}>
                    {product.stock > 0 ? `입고됨 · 재고 ${product.stock}개` : "아직 품절"}
                  </span>
                  {/* 입고됐고 장바구니로 살 수 있으면 바로 담는 버튼을 보인다. */}
                  {product.stock > 0 && product.purchaseMode === "cart" && <RestockCartButton productId={product.id} productName={product.name} />}
                </li>
              ))}
          </ul>
        )}
      </section>

      {/* 찜 구역: 찜한 상품 카드 목록 */}
      <section id="my-wish" aria-labelledby="my-wish-heading" className="flex flex-col gap-4">
        <h2 id="my-wish-heading" className={sectionTitle}>
          찜
        </h2>
        {wishedProducts.length === 0 ? (
          <p className="text-mute-200">찜한 상품이 없습니다.</p>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {wishedProducts.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} headingLevel={3} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 1:1 문의 구역: 지난 문의와 답변, 새 문의 폼 */}
      <section id="my-inquiries" aria-labelledby="my-inquiries-heading" className="flex flex-col gap-6">
        <h2 id="my-inquiries-heading" className={sectionTitle}>
          1:1 문의
        </h2>
        {inquiries.length > 0 && (
          <ul className="flex flex-col gap-3">
            {inquiries.map((inquiry) => (
              <li key={inquiry.id} className="rounded-lg border border-white/10 p-4">
                {/* 문의마다 분류·날짜·답변 상태, 제목, 내용, 답변 */}
                <p className="font-mono text-xs text-label">
                  [{inquiryCategoryLabel[inquiry.category]}] · {date.format(inquiry.createdAt)} · {inquiry.answer ? "답변 완료" : "답변 대기"}
                </p>
                <h3 className="mt-1 text-lg">{inquiry.title}</h3>
                <p className="mt-1 whitespace-pre-line text-sm text-mute-100">{inquiry.body}</p>
                {inquiry.answer && (
                  <p className="mt-3 whitespace-pre-line border-l-2 border-brand pl-3 text-sm">
                    <span className="font-mono text-xs text-label">답변 · My First Gear</span>
                    <br />
                    {inquiry.answer}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
        <h3 className="text-xl">새 문의</h3>
        <InquiryForm />
      </section>
    </div>
  );
}
