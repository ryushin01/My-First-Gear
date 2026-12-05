// 정적 데모 빌드(MFG_STATIC_DEMO=1)에서 page.tsx 대신 쓴다(scripts/static-demo/withStaticDemo.mjs).
// 주문 번호는 브라우저 DB에서 정해지므로 빈 자리(_) 하나만 정적 화면으로 만들고, Cloudflare Workers(정적 자산)가 /orders/* 를 이 화면으로 돌린다
// (scripts/static-demo/build.mjs의 _redirects). 화면은 주소에서 주문 번호를 읽는다.
import { OrderDetailPage, type OrderDetailProps } from "@/_pages/order-detail";

export { generateOrderMetadata as generateMetadata } from "@/_pages/order-detail";

// 데모 빌드의 OrderDetailPage는 클라이언트 컴포넌트라, 라우트 모듈이 서버 모듈로 남도록 감싼다
// (클라이언트 모듈을 그대로 다시 내보내면 Next가 generateStaticParams를 읽지 않는다).
export default function Page({ params }: OrderDetailProps) {
  return <OrderDetailPage params={params} />;
}

export function generateStaticParams() {
  return [{ id: "_" }];
}
