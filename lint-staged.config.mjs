// 커밋할 때 바뀐 파일에만 ESLint·Stylelint(--fix)와 Prettier를 돌린다. ESLint 설정은 앱마다 있어서 파일을 앱별로 묶는다.
// 경로 도구
import path from "node:path";

/** 저장소 루트 */
const root = process.cwd();
/** 파일 경로를 명령에 안전하게 넣으려고 따옴표로 감싼다. */
const quote = (file) => JSON.stringify(file);
/** 앱 폴더 목록 */
const APPS = ["apps/shop", "apps/admin"];

// 파일 종류별로 돌릴 명령
export default {
  // 스크립트 파일: 앱마다 그 앱 설정으로 ESLint를 고치며 돌리고(경고도 실패로 본다), 마지막에 Prettier로 정리한다.
  "*.{ts,tsx,js,jsx,mjs,cjs}": (files) => {
    // 실행할 명령 모음
    const commands = [];
    // 앱마다
    for (const app of APPS) {
      const dir = path.join(root, app);
      // 그 앱 폴더 안의 바뀐 파일만 고른다.
      const list = files.filter((file) => file.startsWith(`${dir}${path.sep}`));
      // 있으면 그 앱 폴더에서 ESLint를 실행한다.
      if (list.length > 0) commands.push(`pnpm --dir ${quote(dir)} exec eslint --fix --max-warnings 0 ${list.map(quote).join(" ")}`);
    }
    // 앱별 ESLint 명령과 전체 파일의 Prettier
    return [...commands, `prettier --write ${files.map(quote).join(" ")}`];
  },
  // CSS 파일: Stylelint로 고치고 Prettier로 정리한다.
  "*.css": (files) => [`stylelint --fix ${files.map(quote).join(" ")}`, `prettier --write ${files.map(quote).join(" ")}`],
  // JSON·YAML 파일: Prettier로 정리한다.
  "*.{json,yml,yaml}": (files) => [`prettier --write ${files.map(quote).join(" ")}`],
};
