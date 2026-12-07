// 제목 정보 타입
import type { Metadata } from "next";
// 주소 읽기를 기다리는 동안 보일 자리를 위한 Suspense
import { Suspense } from "react";
// 상담 폼
import { ConsultForm } from "./ConsultForm";
// 페이지 제목
import { PageHeading } from "@/shared/ui";
// HUD 화면 틀
import { CrtScreen } from "@/widgets/crt-screen";
// 주소에서 상담 대상을 읽는 컴포넌트
import { ConsultTarget } from "./ConsultTarget";

/** 탭 제목 */
export const consultMetadata: Metadata = { title: "구매 상담 신청" };

/** 구매 상담 신청 화면 */
export function ConsultPage() {
  // 화면 틀 이름은 "CONSULT"
  return (
    <CrtScreen source="CONSULT">
      <div className="flex flex-col gap-10 py-10">
        <PageHeading label="Consult" title="구매 상담 신청">
          {/* 자동차·모터사이클은 상담 후 계약한다는 안내와 필수 표시(*) 설명 */}
          자동차와 모터사이클은 상담 후 전시장에서 계약합니다. <span className="text-brand">*</span> 표시는 필수 항목입니다.
        </PageHeading>
        {/* 주소를 읽는 동안에는 대상 없는 일반 상담 폼을 먼저 보인다. */}
        <Suspense fallback={<ConsultForm />}>
          <ConsultTarget />
        </Suspense>
      </div>
    </CrtScreen>
  );
}
