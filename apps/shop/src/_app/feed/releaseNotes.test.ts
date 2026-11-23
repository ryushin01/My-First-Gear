import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseChangelog, RELEASE_NOTE_LIMIT, releaseNotes } from "@mfg/catalog";

describe("RSS 업데이트 소식(releaseNotes.ts)", () => {
  it("CHANGELOG.md의 최신 업데이트와 같다 (다르면 node packages/catalog/scripts/sync-release-notes.mjs를 실행해 함께 커밋)", () => {
    const changelog = readFileSync(path.join(process.cwd(), "../../CHANGELOG.md"), "utf8");
    expect(releaseNotes).toEqual(parseChangelog(changelog).slice(0, RELEASE_NOTE_LIMIT));
  });

  it("항목마다 버전·날짜·요약이 있다", () => {
    expect(releaseNotes.length).toBeGreaterThan(0);
    for (const note of releaseNotes) {
      expect(note.version).toMatch(/^\d+\.\d+\.\d+$/);
      expect(note.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(note.summary).not.toBe("");
    }
  });
});
