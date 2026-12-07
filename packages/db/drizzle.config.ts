// Drizzle Kit(마이그레이션 생성 도구) 설정. 스키마를 바꾸면 pnpm --filter @mfg/db db:generate로 새 마이그레이션을 만든다.
import { defineConfig } from "drizzle-kit";

// 마이그레이션은 쇼핑몰 운영 배포(Vercel 빌드) 때 scripts/migrate.mjs가 적용한다.
export default defineConfig({
  dialect: "postgresql",
  // 스키마 정의 파일과 마이그레이션 SQL이 나오는 폴더.
  schema: "./src/schema.ts",
  out: "./migrations",
  // 파일 이름 앞에 시각을 붙여 여러 사람이 만들어도 순서가 겹치지 않게 한다.
  migrations: { prefix: "timestamp" },
});
