// 글꼴 설정 시험: 인터넷 없이 빌드되는지(Google Fonts를 쓰지 않는지)와 가져오는 글꼴 파일이 모두 있는지 확인한다.
// 파일 읽기·존재 확인
import { existsSync, readFileSync } from "node:fs";
// 패키지 경로를 풀어 주는 require 만들기
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
/**
 * next/font는 빌드할 때 글꼴을 가져온다. Google Fonts(next/font/google)를 쓰면 인터넷이 없을 때 빌드가 실패하므로
 * 글꼴은 저장소·설치한 패키지 안의 파일만 쓴다.
 */

/** 이 시험 파일이 있는 폴더 */
const here = dirname(fileURLToPath(import.meta.url));
/** 글꼴 설정 파일(index.ts)의 내용을 글자로 읽어 검사한다. */
const source = readFileSync(join(here, "index.ts"), "utf8");

// 인터넷 없이 빌드되도록 글꼴을 Google Fonts에서 받지 않는다.
it("인터넷 없이 빌드되도록 글꼴을 Google Fonts에서 받지 않는다", () => {
  expect(source).not.toContain("next/font/google");
  // 주소(http·https)가 설정 파일에 들어 있지 않아야 한다.
  expect(source).not.toMatch(/https?:\/\//);
});

// 가져오는 글꼴 파일과 CSS가 모두 로컬에 있다.
it("가져오는 글꼴 파일과 CSS가 모두 로컬에 있다", () => {
  // 설정 파일에서 글꼴 파일 경로(src·path)를 모두 뽑고
  const files = [...source.matchAll(/(?:src|path): "([^"]+)"/g)].map((m) => m[1]);
  // CSS 가져오기 줄도 뽑는다.
  const styles = [...source.matchAll(/^import "([^"]+\.css)";$/gm)].map((m) => m[1]);
  // 각각 하나 이상 있어야 한다(정규식이 아무것도 못 찾아 통과하는 것 방지).
  expect(files.length).toBeGreaterThan(0);
  expect(styles.length).toBeGreaterThan(0);
  // 글꼴 파일이 실제로 있는지
  for (const file of files) expect(existsSync(join(here, file)), file).toBe(true);
  // 패키지 이름으로 된 CSS는 설치된 위치를 찾아서
  const require = createRequire(join(here, "index.ts"));
  for (const style of styles) {
    const resolved = style.startsWith(".") ? join(here, style) : require.resolve(style);
    // 파일이 있고
    expect(existsSync(resolved), style).toBe(true);
    // 안에 외부 주소의 url(...)이 없어야 한다.
    expect(readFileSync(resolved, "utf8"), style).not.toMatch(/url\(\s*["']?https?:/);
  }
});
