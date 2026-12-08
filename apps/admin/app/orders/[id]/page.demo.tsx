// 주문 상세 화면과 그 속성 타입
import { OrderDetailPage, type OrderDetailProps } from "@/_pages/order-detail";

// 제목을 만드는 함수는 서버 빌드와 같은 것을 쓴다.
export { generateOrderMetadata as generateMetadata } from "@/_pages/order-detail";

/**
 * 데모 빌드의 OrderDetailPage는 클라이언트 컴포넌트라, 라우트 모듈이 서버 모듈로 남도록 감싼다
 * (클라이언트 모듈을 그대로 다시 내보내면 Next가 generateStaticParams를 읽지 않는다).
 */
export default function Page({ params }: OrderDetailProps) {
  // 주소의 params를 그대로 넘긴다.
  return <OrderDetailPage params={params} />;
}

/** 정적으로 만들 주소 목록. 빈 자리 하나("_")만 만든다. */
export function generateStaticParams() {
  return [{ id: "_" }];
}
