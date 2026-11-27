import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

// next/font는 빌드할 때 글꼴을 가져온다. Google Fonts(next/font/google)를 쓰면 인터넷이 없을 때 빌드가 실패하므로
// 글꼴은 저장소·설치한 패키지 안의 파일만 쓴다.
const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(here, "index.ts"), "utf8");

it("인터넷 없이 빌드되도록 글꼴을 Google Fonts에서 받지 않는다", () => {
  expect(source).not.toContain("next/font/google");
  expect(source).not.toMatch(/https?:\/\//);
});

it("가져오는 글꼴 파일과 CSS가 모두 로컬에 있다", () => {
  const files = [...source.matchAll(/(?:src|path): "([^"]+)"/g)].map((m) => m[1]);
  const styles = [...source.matchAll(/^import "([^"]+\.css)";$/gm)].map((m) => m[1]);
  expect(files.length).toBeGreaterThan(0);
  expect(styles.length).toBeGreaterThan(0);
  for (const file of files) expect(existsSync(join(here, file)), file).toBe(true);
  const require = createRequire(join(here, "index.ts"));
  for (const style of styles) {
    const resolved = style.startsWith(".") ? join(here, style) : require.resolve(style);
    expect(existsSync(resolved), style).toBe(true);
    expect(readFileSync(resolved, "utf8"), style).not.toMatch(/url\(\s*["']?https?:/);
  }
});
