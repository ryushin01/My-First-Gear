// 서버 액션 상태를 쓰는 클라이언트 컴포넌트
"use client";

// 폼 액션 상태 훅
import { useActionState } from "react";
// 중복 제출 잠금
import { useActionFormLock } from "@/shared/lib";
// 결과 안내와 제출 버튼
import { ActionMessage, SubmitButton } from "@/shared/ui";
// 판매 정보 저장 서버 액션
import { updateMerchAction } from "../api/actions";

/** 행 속성: 상품 정보와 현재 판매 정보 */
type MerchRowProps = {
  productId: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  listPrice: number | null;
  stock: number;
  featured: boolean;
  // 추천 여부, 노출 여부
  visible: boolean;
  // 재입고 알림을 신청한 회원 수
  restockRequests?: number;
};

/** 상품 한 줄 수정. 표 안에서는 form이 tr을 감쌀 수 없어 form 속성으로 입력을 묶는다. */
export function MerchRow(props: MerchRowProps) {
  // 저장 결과를 상태로 받는다.
  const [state, action] = useActionState(updateMerchAction, null);
  // 제출 중 다시 제출하지 못하게 잠근다.
  const guardSubmit = useActionFormLock(state);
  // 상품마다 고유한 폼 id(고정 id를 쓰지 않는다).
  const formId = `merch-${props.productId}`;
  // 칸마다 id를 만드는 도우미
  const id = (field: string) => `${formId}-${field}`;

  return (
    <tr>
      {/* 첫 칸: 상품 이름·브랜드·분류와 저장 결과 안내 */}
      <th scope="row">
        <span className="is-block">{props.name}</span>
        <span className="is-size-7 has-text-grey-dark">
          {props.brand} · {props.category}
        </span>
        <ActionMessage state={state} />
      </th>
      <td>
        {/* 판매가 레이블(화면에는 숨기고 보조기기에만 읽힘) */}
        <label className="is-sr-only" htmlFor={id("price")}>
          {props.name} 판매가
        </label>
        <input
          id={id("price")}
          // form 속성으로 아래 폼에 묶는다.
          form={formId}
          name="price"
          className="input is-small"
          inputMode="numeric"
          // 저장에 실패했으면 입력했던 값을, 아니면 현재 값을 채운다.
          defaultValue={state?.values?.price ?? props.price}
          required
        />
      </td>
      <td>
        {/* 정가 칸(비어 있으면 할인 표시 없음) */}
        <label className="is-sr-only" htmlFor={id("listPrice")}>
          {props.name} 정가
        </label>
        <input
          id={id("listPrice")}
          form={formId}
          name="listPrice"
          className="input is-small"
          inputMode="numeric"
          defaultValue={state?.values?.listPrice ?? props.listPrice ?? ""}
          placeholder="없음"
        />
      </td>
      <td>
        {/* 재고 칸. 5개 미만이면 노랑으로 경고한다. */}
        <label className="is-sr-only" htmlFor={id("stock")}>
          {props.name} 재고
        </label>
        <input
          id={id("stock")}
          form={formId}
          name="stock"
          className={`input is-small ${props.stock < 5 ? "is-warning" : ""}`}
          inputMode="numeric"
          defaultValue={state?.values?.stock ?? props.stock}
          required
        />
      </td>
      {/* 추천 체크 상자. 실패 뒤에는 입력했던 체크 상태를 되살린다. */}
      <td className="has-text-centered">
        <label className="checkbox">
          <input form={formId} type="checkbox" name="featured" defaultChecked={state?.values ? state.values.featured === "on" : props.featured} />
          <span className="is-sr-only">{props.name} 추천</span>
        </label>
      </td>
      {/* 노출 체크 상자 */}
      <td className="has-text-centered">
        <label className="checkbox">
          <input form={formId} type="checkbox" name="visible" defaultChecked={state?.values ? state.values.visible === "on" : props.visible} />
          <span className="is-sr-only">{props.name} 노출</span>
        </label>
      </td>
      {/* 재입고 알림을 신청한 회원 수. 없으면 "-" */}
      <td className="has-text-centered">
        {props.restockRequests ? <span className="tag is-warning is-light">{props.restockRequests}명</span> : "-"}
      </td>
      <td>
        {/* 저장 버튼을 가진 폼(위의 입력들이 form 속성으로 이 폼에 묶인다). */}
        <form id={formId} action={action} onSubmit={guardSubmit}>
          {/* 어느 상품인지 숨겨 보낸다. */}
          <input type="hidden" name="productId" value={props.productId} />
          <SubmitButton className="is-small is-link">
            {/* 버튼 글자는 "저장"이지만 보조기기에는 상품 이름을 덧붙여 읽힌다. */}
            저장<span className="is-sr-only">: {props.name}</span>
          </SubmitButton>
        </form>
      </td>
    </tr>
  );
}
