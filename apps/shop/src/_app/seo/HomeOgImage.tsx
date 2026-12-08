// 추천 상품 목록
import { featuredProducts } from "@mfg/catalog";
// 그림 데이터 주소, 크기, 이미지 그리기
import { artDataUri, OG_SIZE, renderOg } from "@/shared/lib/og";

/** 공유 이미지의 대체 설명 */
export const alt = "My First Gear: 첫 장비를 고르는 기어 숍";
/** 이미지 크기(Next가 읽는 이름) */
export const size = OG_SIZE;
/** 이미지 형식 */
export const contentType = "image/png";

/** 홈 공유 이미지(OG): 추천 상품 네 개의 그림과 문구 */
export default async function HomeOgImage() {
  // 추천 상품 네 개
  const picks = featuredProducts().slice(0, 4);
  // 공유 이미지 틀 안에 그린다. 이미지 렌더러는 flex 배치만 지원해 모든 요소를 flex로 둔다.
  return renderOg(
    <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "space-between", marginTop: 24 }}>
      {/* 큰 문구 */}
      <div style={{ display: "flex", fontSize: 72, lineHeight: 1.15, letterSpacing: -2 }}>첫 번째 장비를 고르는 시간</div>
      {/* 상품 그림 네 개(각자 강조색 테두리) */}
      <div style={{ display: "flex", gap: 28 }}>
        {picks.map((p) => (
          <div key={p.id} style={{ display: "flex", border: `3px solid ${p.art.accent}`, padding: 10, background: "#0b0b0b" }}>
            {/* 그림을 데이터 주소로 넣는다(이미지 렌더러가 외부 주소를 받지 못함). */}
            <img src={artDataUri(p.art)} width={180} height={180} alt="" />
          </div>
        ))}
      </div>
      {/* 아래 한 줄 설명 */}
      <div style={{ display: "flex", fontSize: 26, color: "#bbbbbb" }}>PC 부품 · 오디오 · 게임기 · 탈것 · 시계 — 포트폴리오 데모</div>
    </div>,
  );
}
