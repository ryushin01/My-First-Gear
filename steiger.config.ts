// Steiger(FSD 구조 검사) 설정
// FSD 권장 규칙 묶음
import fsd from "@feature-sliced/steiger-plugin";
// 설정 도우미
import { defineConfig } from "steiger";

// FSD 권장 규칙에
export default defineConfig([
  ...fsd.configs.recommended,
  {
    // Next의 라우트 폴더(app)와 시험 파일은 검사하지 않는다.
    ignores: ["**/app/**", "**/*.test.ts", "**/*.test.tsx"],
  },
  {
    // 규칙 조정
    // Next.js에서는 계층 이름을 _app, _pages로 쓴다. (Next의 app/, pages/ 폴더와 겹치지 않게)
    rules: {
      // 계층 이름 오타 검사만 끈다.
      "fsd/typo-in-layer-name": "off",
    },
  },
]);
