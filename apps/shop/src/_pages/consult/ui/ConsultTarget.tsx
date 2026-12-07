// 주소 읽기를 쓰는 클라이언트 컴포넌트
"use client";

// 주소의 쿼리 읽기 훅
import { useSearchParams } from "next/navigation";
// slug로 상품 찾기
import { getProductBySlug } from "@mfg/catalog";
// 상담 폼
import { ConsultForm } from "./ConsultForm";

/** 상품 상세에서 넘어온 상담 대상을 읽어 상담 폼에 넘긴다. */
export function ConsultTarget() {
  // 주소의 ?product= 값(상품 slug)
  const slug = useSearchParams().get("product");
  // 상품을 찾고
  const product = slug ? getProductBySlug(slug) : undefined;
  // 상담으로만 파는 상품일 때만 폼에 넘긴다(그 외 상품은 일반 상담).
  return <ConsultForm product={product?.purchaseMode === "consult" ? product : undefined} />;
}
