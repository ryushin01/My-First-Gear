# 디자인 시스템

쇼핑몰과 어드민은 서로 다른 테마를 씁니다. 쇼핑몰은 1.2.0부터 SF 통신 단말 같은 HUD 화면(레퍼런스 The Spark, 자료·레이아웃은 복제하지 않음), 어드민은 1.7.0부터 점 격자 흰 바탕에 파랑 한 가지를 쓰는 테마입니다. 로고는 바꾸지 않습니다. 디자인 배경과 상품 그림 규칙은 [개발 가이드의 디자인 기준](DEVELOPMENT.md#디자인-기준-쇼핑몰), 접근성 기준은 [접근성 점검표](accessibility.md)에 있습니다.

## 쇼핑몰(`apps/shop`)

토큰은 UnoCSS 테마(`apps/shop/uno.config.ts`, `presetWind4`)와 CSS 변수(`apps/shop/src/_app/styles/globals.css`의 `:root`)에 있습니다. 어두운 화면 하나만 씁니다(`color-scheme: dark`).

### 색

| 토큰(UnoCSS / CSS 변수)                          | 값                          | 쓰임                                 |
| ------------------------------------------------ | --------------------------- | ------------------------------------ |
| `ink.deep` / `--ink-deep`                        | `#050505`                   | 문서 바탕                            |
| `ink` / `--ink`, `ink.soft`                      | `#0a0a0a`, `#161616`        | 상자·패널 바탕                       |
| `cream` / `--cream`                              | `#f5f5f2`                   | 화면 글자, 상품 그림 선(`currentColor`) |
| `mute.100`, `mute.200`                           | `#dcdcd7`, `#bbbbbb`        | 보조 글자                            |
| `label` / `--label`                              | `#ffffffbf`(흰색 75%)       | 고정폭 라벨                          |
| `brand` / `--brand`                              | `#ff3131`                   | 포인트(빨강)                         |
| `rgb.red`, `rgb.blue`                            | `#ff2846`, `#2896ff`        | RGB 포인트 장식                      |
| `--line`                                         | `rgb(255 255 255 / 28%)`    | HUD 선(상자 테두리·구분선)           |

### 글꼴

| 역할(UnoCSS `font-*`) | 영문·숫자                      | 한글                    |
| --------------------- | ------------------------------ | ----------------------- |
| `display`(큰 제목)    | Teko(`--ff-latin`)             | Noto Serif KR(`--ff-display-ko`) |
| `sans`(본문)          | Teko(`--ff-latin`)             | IBM Plex Sans KR(`--ff-sans`) |
| `mono`(라벨·숫자)     | IBM Plex Mono(`--ff-mono-latin`) | 나눔고딕코딩(`--ff-mono`) |

모두 Fontsource 패키지 파일을 빌드에 넣어 인터넷 없이 됩니다(`apps/shop/src/_app/fonts/`, `fonts.test.ts`가 `next/font/google`을 쓰지 않는지 검사). 한글 글꼴은 굵기마다 CSS가 커서 쓰는 굵기만 둡니다(본문 400·500, 제목 500, 라벨 400). Teko는 400·500·700입니다.

### 모양·간격·장치

- 모서리 둥글기: 테마의 `radius` 단계를 모두 `0px`로 둡니다(`rounded-full`만 원).
- 간격: 화면 가장자리 여백 `--edge`(16px, 700px 이하 8px), 조준선 길이 `--corner`(`.crt-overlay`, 26px).
- 바탕 장치: 120px 십자 격자(`--crosshair`, `.crt-screen::before`), 360px 노이즈 타일(`--noise`, `transform`으로 네 위치를 옮김), 화면 네 모서리 조준선(`.crt-overlay`).
- 표시: 흰 바탕 검은 글자로 뒤집은 라벨(`hud-tag`), 작은 대문자 라벨(`mono-label`), 왼쪽 위·오른쪽 아래 조준선 상자(`.hud-frame`, 상품 화면 `.crt-inset`), ON/OFF 상자 토글(`SwitchMark`), `[대괄호]` 고정폭 라벨, 타임코드(`Timecode`).
- 움직임: 하단 "효과" 토글(`FxToggle`, `html[data-fx="off"]`)과 `prefers-reduced-motion`이 노이즈·화면 전환·조립 연출을 멈춥니다. "흑백" 토글(`BwToggle`, `html[data-bw="on"]`)은 화면을 흑백으로 바꿉니다.

### 부품

- `src/shared/ui`: `Field`(레이블·도움말·오류를 `aria-describedby`로 잇는 입력칸), `Select`(직접 그린 화살표), `PageHeading`, `TitledSection`.
- `src/widgets/crt-screen`: 화면 틀 `CrtScreen`·`ScreenShell`, 머리글·상태 표시줄 부품(`Wordmark`, `AccountLink`, `LocalClock`, `Timecode`, `FxToggle`, `BwToggle`, `SwitchMark`).
- 조작 크기는 24px 이상(헤더 링크 32px, 버튼 44px)이고 초점 표시를 지우지 않습니다.

## 어드민(`apps/admin`)

Bulma 1 위에 자체 테마 `apps/admin/src/_app/styles/admin.css`를 덮습니다. 값은 사용자가 고른 레퍼런스 화면의 계산된 CSS를 옮긴 것입니다.

### 색·모양

| 토큰                     | 값                                   | 쓰임                        |
| ------------------------ | ------------------------------------ | --------------------------- |
| `--sk-blue`              | `#005a8e`                            | 글자·선·면(파랑 한 가지)    |
| `--sk-white`, `--sk-gray` | `#fff`, `#f6f6f6`                   | 바탕, 표 줄무늬·행 강조      |
| `--sk-dot`, `--sk-line`  | `rgb(0 90 142 / 20%)`                | 점 격자 바탕, 구분선        |
| `--sk-ease`              | `cubic-bezier(0.22, 1, 0.36, 1)`     | 움직임                      |
| `--sk-side-w`, `--sk-gutter` | `300px`, `80px`(좁은 화면 `1.5rem`) | 왼쪽 고정 세로 메뉴 폭, 본문 여백 |

Bulma 변수(`--bulma-*`)는 이 값으로 덮고 둥글기는 모두 0입니다.

### 글꼴

영문 라벨·버튼·숫자는 Lexend(가변 글꼴, `--ff-latin`), 한글은 Noto Sans KR 300·400·500·700(`--ff-ko`)입니다(`apps/admin/src/_app/fonts/`).

### 장치·부품

- 클래스 접두사는 `sk-`입니다: 중괄호 라벨(`.sk-label--braced`), 손으로 그은 타원 버튼(`.sk-btn`, `.sk-outline`), 화살표(`.sk-arrow`), 왼쪽 고정 메뉴(`.sk-side`, `.sk-sidenav`, 좁은 화면 `.sk-drawer`·`.sk-menu-toggle`), 통계 상자(`.sk-stats`, `.sk-stat`), 데모·오프라인 안내 줄(`.sk-demo-notice`, `.sk-offline-notice`).
- `src/shared/ui`: `ActionMessage`(`role="status"` 결과 안내), `SubmitButton`(중복 제출 잠금), `BrandLogo`, `ArrowIcon`, `SketchOutline`, `StepLine`, `OfflineNotice`.
- 글자 대비: 사용자 결정(1.7.0, 2026-11-23)으로 레퍼런스 색을 그대로 쓰며, 어드민 E2E에서 axe `color-contrast` 규칙만 뺍니다(나머지 규칙은 검사). 대상은 `admin.spec.ts`·`offline.spec.ts`·`visual.spec.ts`입니다. 2026-12-23 점검에서 다시 켜 보니 CI의 어드민 화면 대부분(표 머리·라벨·통계 등)이 걸려, 결정대로 예외를 유지했습니다. 점검 때 이 색을 고치거나 다시 묻지 않습니다(AGENTS.md 5절, [접근성 점검표](accessibility.md)).

## 바꿀 때

- 색·글꼴을 바꾸면 쇼핑몰은 `uno.config.ts`와 `globals.css`의 같은 값을 함께 고칩니다.
- 화면을 일부러 바꿨으면 시각 회귀 기준 이미지를 CI 결과물로 바꾸고(AGENTS.md 4절), README 화면을 다시 찍습니다(`pnpm build` 뒤 `pnpm --filter admin screenshots`).
