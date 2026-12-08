// 주문 상세 화면의 제목을 만드는 함수
// 제목 정보 타입
import type { Metadata } from "next";
// 화면 속성 타입(params 모양을 공유)
import type { OrderDetailProps } from "./OrderDetailPage";

/** 주소의 주문 번호를 기다렸다가 제목에 넣는다. */
export async function generateOrderMetadata({ params }: OrderDetailProps): Promise<Metadata> {
  return { title: `주문 ${(await params).id}` };
}
