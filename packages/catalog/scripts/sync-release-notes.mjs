#!/usr/bin/env node
// 저장소 맨 위 CHANGELOG.md의 최신 업데이트 10건을 src/sync/releaseNotes.ts로 저장한다.
// 쇼핑몰 RSS 피드(/feed.xml)가 이 파일을 읽는다(빌드할 때 파일 시스템을 읽지 않으려고 미리 만들어 둔다).
// 실행: node packages/catalog/scripts/sync-release-notes.mjs
// CHANGELOG.md를 고치고(버전을 올리고) 나면 한 번 실행해 결과를 함께 커밋한다. 안 하면 releaseNotes.test.ts가 실패한다.
// node: 접두사는 Node 기본 모듈이라는 표시. Promise를 돌려주는 fs 판을 쓴다.
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
// Node 24는 .ts 파일을 그대로 불러올 수 있다(타입만 지우고 실행).
import { parseChangelog, RELEASE_NOTE_LIMIT } from "../src/sync/rss.ts";

/** import.meta.url(지금 파일의 주소)을 기준으로 경로를 만들어, 어느 폴더에서 실행해도 같은 파일을 가리킨다. */
const CHANGELOG = fileURLToPath(new URL("../../../CHANGELOG.md", import.meta.url));
const OUT = fileURLToPath(new URL("../src/sync/releaseNotes.ts", import.meta.url));

/** 최상위 await: ES 모듈에서는 함수 밖에서도 await를 쓸 수 있다. 최신 몇 건만 자른다. */
const notes = parseChangelog(await readFile(CHANGELOG, "utf8")).slice(0, RELEASE_NOTE_LIMIT);
// CHANGELOG 형식이 바뀌어 하나도 읽지 못하면, 빈 파일을 만들지 않고 멈춘다.
if (notes.length === 0) throw new Error("CHANGELOG.md에서 `## x.y.z - YYYY-MM-DD` 절을 찾지 못했습니다");

/**
 * 만들 파일의 내용. 템플릿 문자열 안의 // 줄은 "생성된 파일"에 들어갈 안내 문구다.
 * JSON.stringify(값, null, 2)는 두 칸 들여쓴 JSON이라 그대로 TypeScript 배열 표기로 쓸 수 있다.
 */
const body = `// 자동 생성 파일. packages/catalog/scripts/sync-release-notes.mjs가 CHANGELOG.md에서 만든다. 손으로 고치지 않는다.
import type { ReleaseNote } from "./rss";

export const releaseNotes: ReleaseNote[] = ${JSON.stringify(notes, null, 2)};
`;
await writeFile(OUT, body);
console.log(`${OUT}에 ${notes.length}건을 저장했습니다 (최신 v${notes[0].version})`);
