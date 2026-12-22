#!/usr/bin/env node
// 상품 사진 동기화(pnpm photos). gear-photos/<slug>/ 에 넣은 1.png, 2.jpg… 를 투명 WebP로 바꿔
// apps/shop/public/art/ 에 두고, 사진이 있는 상품 목록(photoCounts.generated.ts)을 다시 만든다.
// 브라우저는 폴더를 훑을 수 없어 화면 코드는 이 목록만 읽는다. 원본·결과물·목록을 함께 커밋한다.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// 유신이 원본을 넣는 곳
const SOURCE = join(root, "gear-photos");
// 화면이 읽는 그림 폴더(대표 <slug>.webp, 구도 <slug>--<번호>.webp)
const OUT = join(root, "apps/shop/public/art");
// 원본 해시 기록. 같은 원본은 다시 변환하지 않고, 원본 폴더를 지우면 그 결과물도 지운다.
const MANIFEST = join(SOURCE, "manifest.json");
// 사진이 있는 상품과 장수 목록(브라우저 번들에 들어가므로 slug와 숫자만 담는다)
const REGISTRY = join(root, "packages/gear-art/src/photoCounts.generated.ts");
// 긴 변 최대 크기. 원본보다 크게 늘리지는 않는다.
const MAX_SIZE = 1600;
const SOURCE_PATTERN = /^(\d+)\.(png|jpe?g|webp)$/i;

/** 구도 번호의 결과 파일 이름. 1번이 대표다. */
const outName = (slug, n) => (n === 1 ? `${slug}.webp` : `${slug}--${n}.webp`);

/** 원본 폴더를 읽어 slug별 [번호, 파일 경로] 목록을 만든다(이름의 숫자 순서). */
function readSources() {
  const sources = new Map();
  if (!existsSync(SOURCE)) return sources;
  for (const slug of readdirSync(SOURCE).sort()) {
    const dir = join(SOURCE, slug);
    if (!statSync(dir).isDirectory()) continue;
    const files = readdirSync(dir)
      .map((name) => ({ name, match: SOURCE_PATTERN.exec(name) }))
      .filter((file) => file.match)
      .sort((a, b) => Number(a.match[1]) - Number(b.match[1]));
    // 번호가 비어도(1, 3만 있어도) 결과는 1, 2로 이어 붙인다. 화면은 1번부터 차례로 읽기 때문이다.
    if (files.length)
      sources.set(
        slug,
        files.map((file, index) => ({ n: index + 1, path: join(dir, file.name) })),
      );
  }
  return sources;
}

const sources = readSources();
const previous = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
const manifest = {};
mkdirSync(OUT, { recursive: true });

// 전에 폴더로 넣었다가 지금은 없는(또는 장수가 준) 결과물을 지운다. 폴더 없이 직접 넣은 그림은 건드리지 않는다.
for (const [slug, hashes] of Object.entries(previous)) {
  const now = sources.get(slug)?.length ?? 0;
  for (let n = now + 1; n <= hashes.length; n++) rmSync(join(OUT, outName(slug, n)), { force: true });
}

let converted = 0;
for (const [slug, files] of sources) {
  manifest[slug] = [];
  for (const { n, path } of files) {
    const hash = createHash("sha256").update(readFileSync(path)).digest("hex");
    manifest[slug].push(hash);
    const out = join(OUT, outName(slug, n));
    // 원본이 그대로고 결과물이 있으면 건너뛴다(변환 도구 없이도 검사·배포가 되게).
    if (previous[slug]?.[n - 1] === hash && existsSync(out)) continue;
    // 변환이 필요할 때만 sharp를 읽는다.
    const { default: sharp } = await import("sharp");
    await sharp(path)
      .rotate()
      .resize({ width: MAX_SIZE, height: MAX_SIZE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 90, alphaQuality: 100 })
      .toFile(out);
    converted++;
  }
}

// 결과 폴더를 훑어 목록을 만든다. 폴더 없이 직접 넣은 WebP(기존 사진)도 여기서 잡힌다.
const counts = new Map();
for (const name of readdirSync(OUT)) {
  const match = /^(.+?)(?:--(\d+))?\.webp$/.exec(name);
  if (match) counts.set(match[1], Math.max(counts.get(match[1]) ?? 0, Number(match[2] ?? 1)));
}
const lines = [...counts].sort(([a], [b]) => (a < b ? -1 : 1)).map(([slug, count]) => `  "${slug}": ${count},`);
writeFileSync(
  REGISTRY,
  `// 사진 그림이 있는 상품과 장수. scripts/sync-photos.mjs(pnpm photos)가 만든 파일이라 손으로 고치지 않는다.\nexport const photoCounts: Readonly<Record<string, number>> = {\n${lines.join("\n")}\n};\n`,
);
if (existsSync(SOURCE)) writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`상품 사진: 폴더 ${sources.size}개, 새로 변환 ${converted}장, 사진 상품 ${counts.size}개`);
