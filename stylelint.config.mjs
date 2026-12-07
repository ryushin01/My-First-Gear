// Stylelint 설정: 표준 규칙에 이 저장소의 클래스 이름 규칙(BEM 소문자)을 더한다.
export default {
  // 표준 규칙 묶음
  extends: ["stylelint-config-standard"],
  // 규칙 조정
  // `:not(a):not(b)`를 `:not(a, b)`로 바꾸면 선택자 특이도가 낮아져 Bulma를 덮어쓰는 규칙이 질 수 있어 자동 변환하지 않습니다.
  rules: {
    // 클래스 이름은 이 저장소의 기존 관례인 BEM(sk-stat__value, sk-fade--3)을 씁니다.
    "selector-not-notation": null,
    // BEM 소문자 모양만 허용하고 어긴 이름은 안내 문구로 알린다.
    "selector-class-pattern": [
      "^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$",
      { message: (name) => `클래스 "${name}"는 BEM 소문자 이름이어야 합니다.` },
    ],
  },
  // 파일별 예외
  overrides: [
    // 어드민은 Bulma를 덮어쓰는 규칙이라 순서가 아니라 선택자 특이도로 우선순위가 정해집니다.
    // 내림차순 특이도 경고를 따르려 규칙 순서를 옮기면 덮어쓰기 결과가 바뀔 수 있어 이 파일에서만 끕니다.
    {
      files: ["apps/admin/**/*.css"],
      rules: { "no-descending-specificity": null },
    },
  ],
  // 검사하지 않을 폴더(빌드 결과, 의존성, 공개 파일, 보고서)
  ignoreFiles: [
    "**/.next/**",
    "**/node_modules/**",
    "**/public/**",
    "**/coverage/**",
    "**/playwright-report/**",
    "**/test-results/**",
    "**/.lighthouseci/**",
  ],
};
