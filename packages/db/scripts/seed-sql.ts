// 카탈로그 기본값으로 product_merch 시드 SQL을 만든다. 사용: node --experimental-strip-types scripts/seed-sql.ts <파일>
import { writeFileSync } from "node:fs";
import { coreProducts } from "../../catalog/src/coreProducts.ts";
import { deskSetupProducts } from "../../catalog/src/deskSetupProducts.ts";

/** 시드는 직접 올린 상품 중 기본 카탈로그(코어·데스크 셋업)만 넣는다. */
const products = [...coreProducts, ...deskSetupProducts];

/** SQL 문자열 리터럴로 바꾼다. 작은따옴표는 두 개로 겹쳐 써야 안전하다. */
const q = (v: string) => `'${v.replaceAll("'", "''")}'`;
/** 상품 한 줄을 SQL 값 목록으로 만든다. 정가가 없으면 NULL. */
const rows = products.map((p) => `(${q(p.id)}, ${p.price}, ${p.listPrice ?? "NULL"}, ${p.stock}, ${p.featured ? "true" : "false"}, true)`);
/** 이미 있는 행은 건드리지 않는다(ON CONFLICT DO NOTHING). */
const sql = `-- 상품 판매 정보 시드 (가상 가격과 재고)
INSERT INTO "product_merch" ("product_id", "price", "list_price", "stock", "featured", "visible") VALUES
${rows.join(",\n")}
ON CONFLICT ("product_id") DO NOTHING;
`;
// 인수로 받은 경로에 파일을 쓴다.
writeFileSync(process.argv[2], sql);
console.log(`${products.length} rows`);
