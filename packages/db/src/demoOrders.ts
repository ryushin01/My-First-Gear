// 브라우저 데모의 첫 주문·상담 시드.
import { createConsult } from "./consults";
import type { Db } from "./client";
import { placeOrder, updateOrderStatus } from "./orders";
import { DEMO_MEMBER } from "./seed";
/**
 * 브라우저 데모(정적 데모 빌드, client.demo.ts)를 처음 열 때 넣는 주문·상담.
 * 브라우저 데모는 쇼핑몰과 어드민이 DB를 나누지 않으므로(사이트마다 그 브라우저 안의 DB), 어드민에서 처리해 볼 주문을 미리 둔다.
 * 데모 회원(김기어)의 주문 두 건은 쇼핑몰 마이페이지에도 보인다.
 */

export async function seedDemoOrders(db: Db): Promise<void> {
  // 회원 주문자와 비회원 주문자 정보.
  const member = { name: DEMO_MEMBER.name, phone: "010-1234-5678", email: DEMO_MEMBER.email, address: "서울특별시 중구 세종대로 110", memo: "" };
  const guest = { name: "박예시", phone: "010-2345-6789", email: "", address: "부산광역시 해운대구 센텀중앙로 79", memo: "부재 시 경비실" };
  // 주문은 placeOrder로 넣어 재고 차감 같은 규칙을 그대로 거친다.
  await placeOrder(db, { userId: DEMO_MEMBER.id, lines: [{ itemId: "p-ssd-001", quantity: 1 }], buyer: member, payment: "card" });
  const preparing = await placeOrder(db, { userId: null, lines: [{ itemId: "p-ssd-001", quantity: 2 }], buyer: guest, payment: "transfer" });
  // 상태를 하나씩 앞으로 보내 어드민에 여러 상태가 보이게 한다.
  await updateOrderStatus(db, preparing.id, "preparing");
  const shipped = await placeOrder(db, { userId: DEMO_MEMBER.id, lines: [{ itemId: "p-cpu-001", quantity: 1 }], buyer: member, payment: "easy" });
  await updateOrderStatus(db, shipped.id, "shipped");
  await createConsult(db, {
    productSlug: null,
    name: "이데모",
    phone: "010-3456-7890",
    preferredDate: null,
    message: "첫 게이밍 PC를 맞추려고 합니다. 예산 200만 원으로 상담받고 싶어요.",
  });
}
