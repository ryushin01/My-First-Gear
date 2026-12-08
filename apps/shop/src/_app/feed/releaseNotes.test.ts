// RSS 업데이트 소식 시험: CHANGELOG와 어긋나지 않는지 본다.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseChangelog, RELEASE_NOTE_LIMIT, releaseNotes } from "@mfg/catalog";

// RSS 업데이트 소식(releaseNotes.ts)
describe("RSS 업데이트 소식(releaseNotes.ts)", () => {
  // CHANGELOG.md의 최신 업데이트와 같다 (다르면 node packages/catalog/scripts/sync-release-notes.mjs를 실행해 함께 커밋)
  it("CHANGELOG.md의 최신 업데이트와 같다 (다르면 node packages/catalog/scripts/sync-release-notes.mjs를 실행해 함께 커밋)", () => {
    // 저장소 루트의 변경 기록을 읽어
    const changelog = readFileSync(path.join(process.cwd(), "../../CHANGELOG.md"), "utf8");
    // 해석한 최신 항목이 코드에 적힌 소식과 같다.
    expect(releaseNotes).toEqual(parseChangelog(changelog).slice(0, RELEASE_NOTE_LIMIT));
  });

  // 항목마다 버전·날짜·요약이 있다.
  it("항목마다 버전·날짜·요약이 있다", () => {
    expect(releaseNotes.length).toBeGreaterThan(0);
    for (const note of releaseNotes) {
      // 버전은 x.y.z 모양
      expect(note.version).toMatch(/^\d+\.\d+\.\d+$/);
      // 날짜는 YYYY-MM-DD 모양
      expect(note.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      // 요약은 비어 있지 않다.
      expect(note.summary).not.toBe("");
    }
  });
});
