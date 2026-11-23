#!/usr/bin/env node
// 저장소 맨 위 CHANGELOG.md의 최신 업데이트 10건을 src/sync/releaseNotes.ts로 저장한다.
// 쇼핑몰 RSS 피드(/feed.xml)가 이 파일을 읽는다(빌드할 때 파일 시스템을 읽지 않으려고 미리 만들어 둔다).
//
//   node packages/catalog/scripts/sync-release-notes.mjs
//
// CHANGELOG.md를 고치고(버전을 올리고) 나면 한 번 실행해 결과를 함께 커밋한다. 안 하면 releaseNotes.test.ts가 실패한다.
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parseChangelog, RELEASE_NOTE_LIMIT } from "../src/sync/rss.ts";

const CHANGELOG = fileURLToPath(new URL("../../../CHANGELOG.md", import.meta.url));
const OUT = fileURLToPath(new URL("../src/sync/releaseNotes.ts", import.meta.url));

const notes = parseChangelog(await readFile(CHANGELOG, "utf8")).slice(0, RELEASE_NOTE_LIMIT);
if (notes.length === 0) throw new Error("CHANGELOG.md에서 `## x.y.z - YYYY-MM-DD` 절을 찾지 못했습니다");

const body = `// 자동 생성 파일. packages/catalog/scripts/sync-release-notes.mjs가 CHANGELOG.md에서 만든다. 손으로 고치지 않는다.
import type { ReleaseNote } from "./rss";

export const releaseNotes: ReleaseNote[] = ${JSON.stringify(notes, null, 2)};
`;
await writeFile(OUT, body);
console.log(`${OUT}에 ${notes.length}건을 저장했습니다 (최신 v${notes[0].version})`);
