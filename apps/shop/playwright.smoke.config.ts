// 운영 스모크 시험의 Playwright 설정
// 설정 함수와 기기 프리셋
import { defineConfig, devices } from "@playwright/test";

// 운영 스모크 테스트 (서버를 띄우지 않고 실제 주소를 검사한다)
export default defineConfig({
  // 시험 폴더
  testDir: "./smoke",
  // 실패하면 두 번까지 다시 시도한다.
  // 배포 직후 콜드 스타트를 감안한다.
  retries: 2,
  // CI에서는 GitHub 형식, 로컬에서는 목록 형식으로 결과를 보인다.
  reporter: process.env.CI ? "github" : "list",
  // 데스크톱 Chrome 기준으로 돌린다. 로컬에서는 설치된 Chrome을 쓴다.
  use: { ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome" },
});
