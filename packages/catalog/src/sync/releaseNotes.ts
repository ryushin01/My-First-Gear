// 자동 생성 파일. packages/catalog/scripts/sync-release-notes.mjs가 CHANGELOG.md에서 만든다. 손으로 고치지 않는다.
import type { ReleaseNote } from "./rss";

export const releaseNotes: ReleaseNote[] = [
  {
    version: "1.16.5",
    date: "2026-12-25",
    summary:
      '화면의 데이터 초기화 안내를 지금 공개 데모의 실제 동작에 맞췄습니다. 화면 모양과 기능은 그대로입니다. 수정: 어드민 바닥글·로그인·회원 화면과 쇼핑몰 데모 로그인·가입 동의에 "매일 새벽(04:00) 초기화"라고 적혀 있었지만 브라우저 데모에는 그런 초기화가 없음. 화면 위 "데모 데이터 처음 상태로" 버튼으로 되돌린다고 고침 시험: 두 데모 로그인 안내가 실제 동작을 말하는지 단위 시험(고치기 전에 실패 확인)',
  },
  {
    version: "1.16.4",
    date: "2026-12-25",
    summary:
      "배포 시크릿이 없으면 배포 작업이 실패하게 했습니다. 화면과 기능은 그대로입니다. 변경: main 배포 작업에서 Cloudflare 시크릿(CLOUDFLARE_API_TOKEN·CLOUDFLARE_ACCOUNT_ID)이 없으면 경고만 하고 초록색으로 끝나던 것을, 없는 이름을 알리며 실패하게 함 변경: GitHub production 환경을 main 브랜치에서만 쓸 수 있게 함(저장소 설정)",
  },
  {
    version: "1.16.3",
    date: "2026-12-25",
    summary:
      "RSS 피드의 업데이트 소식에 마크다운 표기용 역슬래시가 그대로 보이던 것을 고쳤습니다. 화면과 기능은 그대로입니다. 수정: /feed.xml에 물결표 앞 역슬래시가 남던 문제. 변경 기록을 한 줄 글로 줄일 때(packages/catalog/src/sync/rss.ts의 plain) 이스케이프 역슬래시도 뗌 시험: 이스케이프는 떼고 경로의 역슬래시는 그대로 두는지 단위 테스트(고치기 전에 실패 확인)",
  },
  {
    version: "1.16.2",
    date: "2026-12-25",
    summary:
      '배포 워크플로가 운영에 올리지 못했는데도 초록색 성공으로만 보이던 것을 고쳤습니다. 화면과 기능은 그대로입니다. 수정: deploy.yml이 Cloudflare 시크릿이 없어 배포를 건너뛰면 경고 표시와 실행 요약("배포 건너뜀")을 남김. 예전에는 로그 한 줄뿐이라 Actions 목록에서는 정상 배포와 구분되지 않았음(2026-12-24 감사 지적) 추가: 올린 뒤 쇼핑몰·어드민 운영 주소가 응답하는지 확인하는 단계(다섯 번까지 다시 시도). 응답하지 않으면 배포 작업이 실패함',
  },
  {
    version: "1.16.1",
    date: "2026-12-23",
    summary:
      "쇼핑몰·어드민의 모든 페이지에서 브라우저 콘솔에 남던 보안 헤더 경고를 없앴습니다. 화면과 기능은 그대로입니다. 수정: 두 앱의 Permissions-Policy에서 browsing-topics=()를 뺌. Chrome이 Topics API를 걷어 내 이 기능을 모르는 기능으로 보고 모든 페이지에 Unrecognized feature: 'browsing-topics' 경고를 남겼음(운영 주소에서 확인). 정적 데모의 _headers도 같은 값을 씀 시험: apps/shop/src/_app/sec…",
  },
  {
    version: "1.16.0",
    date: "2026-12-22",
    summary:
      "모든 카테고리에 신상품을 더해 상품이 292개에서 420개가 됐습니다. 모니터에는 포터블·보조 모니터를 넣었습니다. 추가: 신상품 131개(packages/catalog/src/newProducts.ts). 35개 카테고리마다 3~13개씩, 2024~2026년에 나온 유명 모델을 검색으로 골라 사양을 넣음(가격·재고·평점은 가상). 모니터는 포터블·보조 모니터 10개와 QD-OLED 1개(한성컴퓨터 TFX156T 포함), PC 부품은 라이젠 9850X3D·9950X3D, 코어 울트라 285K, …",
  },
  {
    version: "1.15.1",
    date: "2026-12-22",
    summary:
      "의존성을 갱신했습니다. 화면과 동작은 그대로입니다. 변경: 의존성 갱신(Dependabot #112·#111·#86 내용을 ryushin01 커밋으로 반영). next·eslint-config-next 16.5.3, @sentry/browser 11.28.0, @electric-sql/pglite 0.6.3, unocss·@unocss/postcss 66.14.0, vite 8.4.4, jsdom 31.3.0, @playwright/test 1.66.1, @lhci/cli 0.18.0, shar…",
  },
  {
    version: "1.15.0",
    date: "2026-12-22",
    summary:
      "상품 사진을 폴더에 넣고 명령 하나만 돌리면 교체되게 했습니다. 화면은 그대로입니다. 추가: pnpm photos(scripts/sync-photos.mjs). 저장소 맨 위 gear-photos/<slug>/의 1.png, 2.png…(png·jpg·webp)를 투명 WebP(긴 변 최대 1600px)로 바꿔 apps/shop/public/art/에 두고 사진 목록을 다시 만듦. 원본이 그대로면 다시 변환하지 않고, 폴더를 지우면 그 사진을 지워 SVG로 돌아감 추가: 폴더 이름 표 gear-…",
  },
  {
    version: "1.14.1",
    date: "2026-12-14",
    summary:
      "다른 탭에서 브라우저 저장소를 통째로 비웠을 때 장바구니·비교 목록이 예전 값으로 남던 문제를 고쳤습니다. 수정: 다른 탭이 localStorage.clear()로 저장소를 비우면 storage 이벤트의 key가 null로 오는데, 로컬 스토어(createLocalStore)가 자기 키와 다르다고 보고 무시해 이 탭의 장바구니·비교 목록·최근 본 상품·최근 검색어가 예전 값으로 남던 문제. key가 null이면 다시 읽음(실패 테스트 추가) 변경: 카탈로그 컨텍스트를 useContext 대신 R…",
  },
  {
    version: "1.14.0",
    date: "2026-12-10",
    summary:
      "사진 상품 그림의 흰 배경을 지워 투명하게 바꿨습니다. 어두운 HUD 화면 위에 흰 사각형 없이 제품만 보입니다. 변경: 사진 그림이 있는 49개 상품의 그림 150장(apps/shop/public/art/.webp)을 배경 없는 투명 WebP로 바꿈. 파일 이름·형식·구도 등록(photoArtViews)은 그대로라 코드는 바뀌지 않음. 바닥 그림자도 배경으로 보고 함께 지워짐 변경: 흰색 제품이 배경으로 오인된 3장(기가바이트 4090 Aero 2번, PS5 Pro 대표, 삼성 Neo G9 5…",
  },
];
