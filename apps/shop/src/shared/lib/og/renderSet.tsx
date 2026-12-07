// 서버에서만 쓰이게 하는 표시
import "server-only";
// 가격 표시 형식과 상품 타입
import { formatPrice, type Product } from "@mfg/catalog";
// 그림 데이터 주소와 이미지 그리기
import { artDataUri, renderOg } from "./render";

/**
 * 이미지에 그릴 내용
 * 왼쪽 위 라벨. 예) "PC BUILD · 8 / 8"
 */
type SetImage = {
  // 칸 이름과 고른 상품 (견적 8칸, 셋업 9칸까지)
  label: string;
  // 아래 왼쪽 한 줄. 예) "조립 서비스 포함"
  rows: { slot: string; product: Pick<Product, "name" | "art"> }[];
  note: string;
  // 총액
  total: number;
};
/** PC 견적·데스크 셋업 공유 이미지: 칸마다 상품 그림과 이름, 아래에 총액 (1200×630) */

export function renderSet({ label, rows, note, total }: SetImage) {
  // 공유 이미지 틀 안에 그린다.
  return renderOg(
    <div style={{ display: "flex", flex: 1, flexDirection: "column", marginTop: 18 }}>
      {/* 왼쪽 위 라벨 */}
      <div style={{ display: "flex", fontSize: 22, color: "#bbbbbb", marginTop: 6 }}>[{label}]</div>
      {/* 칸 목록(줄바꿈 가능한 가로 배치) */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 12 }}>
        {rows.map(({ slot, product }) => (
          <div key={slot} style={{ display: "flex", alignItems: "center", gap: 12, width: 504, border: "1px solid #333", padding: "6px 10px" }}>
            {/* 칸이 8개를 넘으면 그림을 조금 작게 그린다. */}
            <img src={artDataUri(product.art)} width={rows.length > 8 ? 44 : 52} height={rows.length > 8 ? 44 : 52} alt="" />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 16, color: "#bbbbbb" }}>{slot}</div>
              <div style={{ display: "flex", fontSize: 21 }}>{product.name}</div>
            </div>
          </div>
        ))}
      </div>
      {/* 맨 아래: 왼쪽 한 줄 안내, 오른쪽 총액 */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "auto", fontSize: 34 }}>
        <div style={{ display: "flex", color: "#bbbbbb" }}>{note}</div>
        <div style={{ display: "flex" }}>총액 {formatPrice(total)}</div>
      </div>
    </div>,
  );
}
