// 제목 정보 타입
import type { Metadata } from "next";
// 링크
import Link from "next/link";
// 조립 서비스 목록과 가격 표시 형식
import { assemblyServices, formatPrice } from "@mfg/catalog";
// 페이지 제목과 제목 있는 구역
import { PageHeading, TitledSection } from "@/shared/ui";
// HUD 화면 틀
import { CrtScreen } from "@/widgets/crt-screen";

/** 탭 제목 */
export const assemblyMetadata: Metadata = { title: "조립 서비스" };

/** 진행 순서 다섯 단계(견적, 검수, 조립, 테스트, 배송) */
const steps = [
  { title: "견적", body: "PC 견적에서 부품을 고르고 조립 서비스를 함께 담습니다." },
  { title: "검수", body: "부품이 입고되면 외관과 구성품을 확인합니다." },
  { title: "조립", body: "장착, 배선, 바이오스 설정을 마치고 선택한 작업을 진행합니다." },
  { title: "테스트", body: "부팅과 온도를 확인합니다. 24시간 테스트를 골랐다면 보고서를 함께 보냅니다." },
  { title: "배송", body: "부품이 움직이지 않게 고정해 완충 포장으로 보냅니다." },
];

/** 조립 서비스 화면 */
export function AssemblyPage() {
  return (
    // 화면 틀 이름은 "ASSEMBLY"
    <CrtScreen source="ASSEMBLY">
      <div className="flex flex-col gap-14 py-10">
        {/* 제목과 안내 문구 */}
        <PageHeading label="Assembly service" title="조립 서비스">
          부품만 고르면 조립과 설치, 테스트까지 맡길 수 있습니다. 조립 서비스는 PC 견적에서 함께 주문합니다.
        </PageHeading>

        {/* 요금 구역: 서비스 항목별 표 */}
        <TitledSection id="assembly-fee" title="요금" className="flex flex-col gap-4" titleClassName="font-display text-3xl md:text-4xl">
          <table className="w-full max-w-3xl border-collapse text-sm">
            {/* 표의 이름(화면에는 숨김, 가상 요금임을 알림) */}
            <caption className="sr-only">조립 서비스 항목별 요금 (가상 요금)</caption>
            <thead>
              <tr className="border-b border-white/20 text-left font-mono text-xs uppercase text-label">
                <th scope="col" className="py-2 pr-4 font-normal">
                  항목
                </th>
                <th scope="col" className="py-2 pr-4 font-normal">
                  내용
                </th>
                <th scope="col" className="py-2 text-right font-normal">
                  요금
                </th>
              </tr>
            </thead>
            <tbody>
              {/* 서비스마다 한 행(이름, 내용, 요금) */}
              {assemblyServices.map((service) => (
                <tr key={service.id} className="border-b border-white/10 align-top">
                  <th scope="row" className="py-3 pr-4 text-left font-normal">
                    {service.name}
                    {/* 필수 서비스에는 [기본] 표시 */}
                    {service.required && <span className="ml-2 font-mono text-[11px] text-label">[기본]</span>}
                  </th>
                  <td className="py-3 pr-4 text-mute-200">{service.description}</td>
                  <td className="py-3 text-right font-mono tabular-nums">{formatPrice(service.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TitledSection>

        {/* 진행 순서 구역: 단계별 번호·제목·설명 */}
        <TitledSection id="assembly-steps" title="진행 순서" className="flex flex-col gap-4" titleClassName="font-display text-3xl md:text-4xl">
          <ol className="grid gap-px overflow-hidden rounded-lg border border-white/10 bg-white/10 md:grid-cols-5">
            {steps.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-2 bg-ink p-5">
                <span className="font-mono text-xs text-label">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-lg">{step.title}</span>
                <span className="text-sm text-mute-200">{step.body}</span>
              </li>
            ))}
          </ol>
        </TitledSection>

        {/* PC 견적으로 가는 링크 */}
        <Link href="/build" className="inline-flex min-h-12 w-fit items-center rounded-md bg-cream px-6 font-medium text-ink hover:bg-white">
          PC 견적에서 조립 맡기기
        </Link>
      </div>
    </CrtScreen>
  );
}
