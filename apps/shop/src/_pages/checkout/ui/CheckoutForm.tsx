// 폼 상태를 쓰는 클라이언트 컴포넌트
"use client";

// 링크
import Link from "next/link";
// 상태·참조·고유 id 훅과 폼 이벤트 타입
import { useId, useRef, useState, type FormEvent } from "react";
// 가격 표시 형식
import { formatPrice } from "@mfg/catalog";
// 장바구니 비우기, 요약 계산, 요약 훅
import { clearCart, summarizeCart, useCartSummary } from "@/entities/cart";
// 주문 상태 이름, 결제 수단, 주문 서버 액션과 타입
import { orderStatusLabel, paymentMethods, placeOrderAction, type OrderSummary, type PaymentMethod } from "@/entities/order";
// 판매 정보가 반영된 카탈로그 읽기 훅
import { useCatalog } from "@/entities/product";
// 결과를 모르는 결제 요청 보관
import { rememberPendingOrder, usePendingOrder } from "../model/pendingOrder";
// 서버 액션 호출 도우미, 형식 검사, 중복 제출 잠금
import { ACTION_FAILED_MESSAGE, callAction, EMAIL_PATTERN, PHONE_PATTERN, useSubmitLock, validate } from "@/shared/lib";
// 오류 요약과 입력 칸
import { ErrorSummary, TextAreaField, TextField } from "@/shared/ui";

/** 검사 규칙: 이름·휴대폰·주소는 필수, 휴대폰·이메일은 형식을 맞춰야 한다. */
const rules = {
  name: { required: "받는 분 이름을 입력해 주세요." },
  phone: {
    required: "휴대폰 번호를 입력해 주세요.",
    pattern: [PHONE_PATTERN, "휴대폰 번호를 010-1234-5678 형식으로 입력해 주세요."] as [RegExp, string],
  },
  email: { pattern: [EMAIL_PATTERN, "이메일 주소 형식이 아닙니다. 예: gear@example.com"] as [RegExp, string] },
  address: { required: "배송 주소를 입력해 주세요." },
};
/** 결과를 모르는 실패 뒤 안내. 이미 접수됐을 수 있어 입력을 잠그고 처음 보낸 내용 그대로 다시 확인한다. */

const UNCERTAIN_MESSAGE =
  "결제 결과를 확인하지 못했습니다. 이미 접수됐을 수 있어 입력을 잠갔습니다. 아래 버튼으로 같은 내용을 다시 보내면 결과를 확인합니다(주문은 한 번만 만들어집니다).";
/** 결제 제출 번호. 응답이 끊겨 다시 결제할 때 같은 번호를 보내 서버가 주문을 두 번 만들지 않게 한다. */

function newSubmissionId() {
  // randomUUID가 있으면 쓰고, 없으면 시각과 무작위 글자로 만든다.
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/** 결제 폼 */
export function CheckoutForm() {
  // 지금 장바구니 요약
  const live = useCartSummary();
  // 판매 정보가 반영된 카탈로그
  const catalog = useCatalog();
  // 완료된 주문(없으면 null)
  const [done, setDone] = useState<OrderSummary | null>(null);
  // 서버가 돌려준 오류 문구
  const [serverError, setServerError] = useState("");
  // 칸별 오류
  const [errors, setErrors] = useState<Record<string, string>>({});
  // 결제 처리 중인지
  const [submitting, setSubmitting] = useState(false);
  // 선택한 결제 수단(처음은 카드)
  const [payment, setPayment] = useState<PaymentMethod>("card");
  // 오류 요약으로 초점을 옮길 때 쓰는 영역 참조
  const summaryRef = useRef<HTMLDivElement>(null);
  // 중복 제출 잠금
  const lock = useSubmitLock();
  // 결과를 모르는 결제 요청. 남아 있는 동안은 입력을 잠그고 이 요청(같은 제출 번호·같은 내용)을 그대로 다시 보낸다.
  // 다른 내용으로 다시 보내면 서버는 같은 번호의 이전 주문을 돌려주므로, 바뀐 내용이 접수된 것처럼 보일 수 있다.
  // 새로 고쳐도 이 탭에 남아 있다(sessionStorage).
  const pending = usePendingOrder();
  // 오류 요약 id(고정 id를 쓰지 않는다)
  // 결과를 모르는 요청이 남아 있으면(새로 고친 뒤 포함) 그 안내를 보여 준다.
  const titleId = useId();
  const shownError = serverError || (pending ? UNCERTAIN_MESSAGE : "");
  // 결과를 모르는 동안은 다시 보낼 요청의 줄과 금액을 보여 준다(그사이 장바구니가 바뀌어도 화면과 보낼 내용이 같게).

  const { lines, shipping, total } = pending
    ? summarizeCart(
        pending.lines.map((line) => ({ productId: line.itemId, quantity: line.quantity })),
        catalog,
      )
    : live;

  // 주문이 접수되면 주문 번호·상태·금액과 이동 링크를 보인다.
  if (done) {
    return (
      <div role="status" className="flex flex-col gap-6">
        <p className="font-display text-4xl">주문이 접수되었습니다.</p>
        <p className="text-mute-100">주문 번호와 받는 분 이름으로 언제든 조회할 수 있습니다.</p>
        <dl className="grid max-w-xl grid-cols-[auto_1fr] gap-x-6 gap-y-2 font-mono text-sm">
          <dt className="text-label">[Order no.]</dt>
          <dd className="text-cream">{done.id}</dd>
          <dt className="text-label">[Status]</dt>
          <dd>{orderStatusLabel[done.status]}</dd>
          <dt className="text-label">[Total]</dt>
          <dd className="tabular-nums">{formatPrice(done.total)}</dd>
        </dl>
        <div className="flex flex-wrap gap-3">
          <Link href="/orders" className="inline-flex min-h-11 items-center rounded-md border border-white/30 px-5 hover:border-white">
            주문 조회
          </Link>
          <Link href="/gear" className="inline-flex min-h-11 items-center rounded-md bg-cream px-5 text-ink hover:bg-white">
            계속 둘러보기
          </Link>
        </div>
      </div>
    );
  }

  // 주문할 상품이 없으면 안내를 보인다(결제 중에는 보이지 않는다).
  if (lines.length === 0 && !submitting) {
    return (
      <p className="py-16 text-center text-mute-100">
        주문할 상품이 없습니다.{" "}
        <Link href="/gear" className="underline">
          기어 둘러보기
        </Link>
      </p>
    );
  }

  // 결제하기를 누르면
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // 중복 제출 방지 (상태는 다음 렌더에야 바뀌므로 ref로 잠근다)
    if (!lock.tryLock()) return;
    // 결과를 모르는 요청이 있으면 그것을 다시 보낸다.
    let request = pending;
    // 없으면 새로 만든다: 폼 값을 읽어 검사하고
    if (!request) {
      const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
      const found = validate(data, rules);
      setErrors(found);
      // 오류가 있으면 잠금을 풀고 오류 요약으로 초점을 옮긴다.
      if (Object.keys(found).length > 0) {
        lock.release();
        requestAnimationFrame(() => summaryRef.current?.querySelector<HTMLElement>(".error-summary")?.focus());
        return;
      }
      // 검사를 통과하면 주문 요청(줄, 구매자, 결제 수단, 제출 번호)을 만든다.
      request = {
        lines: lines.map(({ id, quantity }) => ({ itemId: id, quantity })),
        buyer: {
          name: data.name.trim(),
          phone: data.phone.trim(),
          email: (data.email ?? "").trim(),
          address: data.address.trim(),
          memo: (data.memo ?? "").trim(),
        },
        payment,
        submissionId: newSubmissionId(),
      };
    }

    // 결제 중으로 바꾸고
    setSubmitting(true);
    setServerError("");
    // 보낼 요청을 고정한다.
    // 네트워크가 끊기거나 서버가 던져도 실패로 받아 잠금을 푼다.
    const sent = request;
    const result = await callAction(
      () => placeOrderAction(sent),
      () => ({ ok: false as const, message: ACTION_FAILED_MESSAGE, uncertain: true as const }),
    );
    // 결제 처리가 끝나면
    setSubmitting(false);
    // 실패했으면
    if (!result.ok) {
      // 실패했을 때만 푼다. 성공하면 완료 화면으로 바뀐다.
      // 서버가 분명히 거절했으면(재고 부족 등) 주문이 없으니 입력을 풀고, 다음 결제는 새 번호로 한다.
      // 결과를 모르면(응답이 끊김, 커밋 뒤 오류) 저장됐을 수도 있어 입력을 잠그고 같은 요청을 다시 보낸다(서버가 같은 주문을 돌려줌).
      lock.release();
      rememberPendingOrder(result.uncertain ? sent : null);
      setServerError(result.uncertain ? UNCERTAIN_MESSAGE : result.message);
      return;
    }
    // 성공하면 보관한 요청을 지우고 장바구니를 비우며 완료 화면으로 바꾸고 맨 위로 올린다.
    rememberPendingOrder(null);
    clearCart();
    setDone(result.data);
    window.scrollTo({ top: 0 });
  }

  return (
    // 브라우저 기본 검사 대신 직접 검사한 결과를 보여 준다(noValidate).
    <form noValidate onSubmit={onSubmit} className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex flex-col gap-6">
        <div ref={summaryRef}>
          {/*
            오류 요약과 서버 오류 영역
            알림 영역은 처음부터 두고 문구만 바꾼다(그때 만들어 넣으면 화면 낭독기에 따라 읽히지 않음). 비어 있으면 높이가 없다.
          */}
          <ErrorSummary errors={errors} titleId={titleId} />
          <p role="alert" className={shownError ? "rounded-md border border-brand/60 p-4 text-brand" : undefined}>
            {shownError}
          </p>
        </div>
        {/* 배송 정보 입력(결제 중이거나 결과를 모르는 동안은 잠근다). */}
        <fieldset disabled={submitting || pending !== null} className="flex flex-col gap-4 disabled:opacity-60">
          <legend className="mono-label mb-3">[Shipping]</legend>
          <TextField id="name" label="받는 분" autoComplete="name" required error={errors.name} />
          <TextField
            id="phone"
            label="휴대폰 번호"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="010-1234-5678"
            required
            error={errors.phone}
          />
          <TextField id="email" label="이메일" type="email" autoComplete="email" hint="주문 안내를 받을 주소입니다." error={errors.email} />
          <TextField id="address" label="배송 주소" autoComplete="street-address" required error={errors.address} />
          <TextAreaField id="memo" label="배송 메모" maxLength={200} />
        </fieldset>
        {/* 결제 수단 선택(실제 결제는 일어나지 않는다는 안내 포함) */}
        <fieldset disabled={submitting || pending !== null} className="flex flex-col gap-2 disabled:opacity-60">
          <legend className="mono-label mb-3">[Payment]</legend>
          {paymentMethods.map((method) => (
            <label key={method.value} className="inline-flex min-h-8 cursor-pointer items-center gap-3">
              <input
                type="radio"
                name="payment"
                value={method.value}
                checked={payment === method.value}
                onChange={() => setPayment(method.value)}
                className="size-4 accent-[#ff3131]"
              />
              {method.label}
            </label>
          ))}
          <p className="text-xs text-mute-200">포트폴리오 데모라 실제 결제는 일어나지 않습니다. 카드 번호도 받지 않습니다.</p>
        </fieldset>
      </div>

      {/* 주문 요약: 상품 줄, 배송비, 결제 금액 */}
      <aside className="flex flex-col gap-4 lg:sticky lg:top-40 lg:self-start" aria-label="주문 요약">
        <ul className="flex flex-col gap-1 text-sm">
          {lines.map((line) => (
            <li key={line.id} className="flex justify-between gap-3">
              <span className="min-w-0 text-mute-100">
                {line.name} × {line.quantity}
              </span>
              <span className="shrink-0 font-mono tabular-nums">{formatPrice(line.price * line.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="grid grid-cols-[1fr_auto] gap-y-2 border-t border-white/10 pt-3 font-mono text-sm tabular-nums">
          <dt className="text-mute-200">배송비</dt>
          <dd>{shipping === 0 ? "무료" : formatPrice(shipping)}</dd>
          <dt>결제 금액</dt>
          <dd className="text-lg">{formatPrice(total)}</dd>
        </dl>
        {/* 결제 버튼: 처리 중, 다시 결제(같은 내용), 결제하기 중 하나로 보인다. */}
        <button
          type="submit"
          disabled={submitting}
          aria-disabled={submitting}
          className="min-h-12 rounded-md bg-cream px-6 font-medium text-ink hover:bg-white disabled:cursor-wait disabled:opacity-60"
        >
          {submitting ? "결제 처리 중…" : pending ? "같은 내용으로 다시 결제" : `${formatPrice(total)} 결제하기`}
        </button>
      </aside>
    </form>
  );
}
