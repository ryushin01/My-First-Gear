// 쇼핑몰과 어드민 프로덕션 빌드를 같은 DB(MFG_DATABASE_URL)로 함께 띄운다. E2E 전용.
// 자식 프로세스 실행 함수
import { spawn } from "node:child_process";
// 파일 주소를 경로로 바꾸는 함수
import { fileURLToPath } from "node:url";

/** 두 앱의 포트(환경 변수로 바꿀 수 있다) */
const shopPort = process.env.E2E_SHOP_PORT ?? "3210";
const adminPort = process.env.E2E_ADMIN_PORT ?? "3211";
/** 두 앱이 함께 쓰는 환경: 쇼핑몰 주소와, 캐시 갱신·어드민 세션·크론용 시험 비밀값 */
const env = {
  ...process.env,
  MFG_SHOP_URL: `http://localhost:${shopPort}`,
  MFG_REVALIDATE_SECRET: "e2e-secret",
  MFG_ADMIN_SECRET: "e2e-admin-secret",
  CRON_SECRET: "e2e-cron-secret",
};
/** 쇼핑몰과 어드민을 각자 폴더에서 `next start`로 띄운다. */
const apps = [
  ["../../shop", shopPort],
  ["..", adminPort],
].map(([dir, port]) =>
  spawn("pnpm", ["exec", "next", "start", "--port", port], {
    cwd: fileURLToPath(new URL(dir, import.meta.url)),
    stdio: "inherit",
    env,
  }),
);
/** 종료 신호를 받으면 두 서버를 함께 끈다. */
const stop = () => apps.forEach((child) => child.kill("SIGTERM"));
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
// 한쪽이 끝나면 이 프로세스도 같은 코드로 끝낸다.
apps.forEach((child) => child.on("exit", (code) => process.exit(code ?? 0)));
