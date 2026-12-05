// 커밋할 때 바뀐 파일에만 ESLint·Stylelint(--fix)와 Prettier를 돌린다. ESLint 설정은 앱마다 있어서 파일을 앱별로 묶는다.
import path from "node:path";

const root = process.cwd();
const quote = (file) => JSON.stringify(file);
const APPS = ["apps/shop", "apps/admin"];

export default {
  "*.{ts,tsx,js,jsx,mjs,cjs}": (files) => {
    const commands = [];
    for (const app of APPS) {
      const dir = path.join(root, app);
      const list = files.filter((file) => file.startsWith(`${dir}${path.sep}`));
      if (list.length > 0) commands.push(`pnpm --dir ${quote(dir)} exec eslint --fix --max-warnings 0 ${list.map(quote).join(" ")}`);
    }
    return [...commands, `prettier --write ${files.map(quote).join(" ")}`];
  },
  "*.css": (files) => [`stylelint --fix ${files.map(quote).join(" ")}`, `prettier --write ${files.map(quote).join(" ")}`],
  "*.{json,yml,yaml}": (files) => [`prettier --write ${files.map(quote).join(" ")}`],
};
