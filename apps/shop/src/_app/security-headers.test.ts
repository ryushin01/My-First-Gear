// 보안 헤더 설정 시험: 두 앱(쇼핑몰·어드민)의 Permissions-Policy에 브라우저가 모르는 기능 이름이 없는지 확인한다.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

/** 이 시험 파일이 있는 폴더(apps/shop/src/_app) */
const here = dirname(fileURLToPath(import.meta.url));
/** 정적 데모 빌드도 같은 값을 _headers로 옮기므로 두 앱의 next.config.ts만 보면 된다. */
const configs = ["shop", "admin"].map((app) => ({ app, source: readFileSync(join(here, "../../..", app, "next.config.ts"), "utf8") }));

for (const { app, source } of configs) {
  it(`${app}의 Permissions-Policy에 브라우저가 모르는 기능을 넣지 않는다`, () => {
    // 설정 파일에서 Permissions-Policy 값을 뽑는다.
    const policy = /key: "Permissions-Policy", value: "([^"]+)"/.exec(source)?.[1];
    expect(policy).toBeDefined();
    // Chrome은 Topics API를 걷어 내 browsing-topics를 모르는 기능으로 보고 모든 페이지 콘솔에 경고를 남긴다.
    expect(policy).not.toContain("browsing-topics");
  });
}
