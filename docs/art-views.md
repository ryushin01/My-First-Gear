# 제품 그림 구도 추가하는 법

상품 상세는 대표 그림 하나가 기본이고, 앞/뒤/옆/세부 같은 **다른 구도**를 더하면 그림 아래쪽에 구도 선택 버튼(`role="group"` `aria-label="그림 구도"` 안의 `aria-pressed` 버튼)이 나타납니다. 대표 포함 구도가 둘 이상일 때만 보이고, 하나뿐인 상품에는 버튼이 없습니다. 첫 적용은 피닉스 키보드 후면(1.10.0)입니다.

## 이름 규칙

| 대상 | 규칙 | 예 |
|---|---|---|
| 구도 id | 소문자·숫자·하이픈, `--` 없음(`VIEW_ID_PATTERN`) | `rear`, `close-up` |
| 구도 모델 키 | `<대표 모델 키>--<구도 id>` | `phoenix-keyboard--rear` |
| 그림 주소 | 대표 `/art/<slug>.svg`, 그 외 `/art/<slug>--<구도 id>.svg` | `/art/phoenix-keyboard--rear.svg` |

상품 slug에는 `--`가 들어가지 않습니다(`artFile.test`가 검사). 그래서 주소의 마지막 `--`로 slug와 구도 id를 나눕니다(`splitViewFileName`). 등록되지 않은 구도는 404입니다.

## 더하는 순서

1. **모델 파일**: `packages/gear-art/src/models/<이름>.tsx`에 `export function …(): ReactNode`로 그립니다. 같은 화면에 여러 번 나와도 id가 겹치지 않게 그라데이션 id에 구도마다 다른 접두사를 씁니다(예: `phx-rear-`). 로고·상표 문양·글자(`<text>`)는 넣지 않습니다.
2. **모델 등록**: `models/devices.tsx` 등의 모델 표에 `"<대표 모델 키>--<구도 id>": 함수`로 넣습니다.
3. **구도 등록**: `packages/gear-art/src/views.ts`의 `artViews`에 라벨을 더합니다.

   ```ts
   "phoenix-keyboard": { primaryLabel: "앞면", views: [{ id: "rear", label: "후면" }] },
   ```

   `primaryLabel`(대표 그림 이름, 없으면 "대표")과 `views`(보이는 순서)를 적습니다. 구도가 많으면 `views`에 줄줄이 더하면 되고 버튼은 줄바꿈됩니다.
4. **테스트**: `pnpm --filter shop test`. `artFile.test`가 모델과 등록부의 짝(등록부에만 있거나 모델에만 있거나 대표 모델이 없으면 실패), 정적 생성 파일 목록, 주소 404를 검사합니다. 새 구도의 그림 파일이 SVG로 내려오고 상세에서 바뀌는지는 E2E(`apps/shop/e2e/shop.spec.ts`)에 상품 하나를 더해 확인합니다.

## 동작

- **갤러리:** 상품 상세의 그림 영역은 큰 그림 하나(선택한 구도)와 그 아래 **썸네일 줄**입니다. 썸네일은 구도마다 하나로, 그 구도의 그림 파일을 40px로 보여 주는 `<button type="button">`입니다(접근 가능한 이름 "<상품명> <구도 라벨> 보기", `aria-pressed`로 선택 표시, 이미지는 `loading="lazy"`·고정 크기로 화면이 밀리지 않음). 순서는 대표(`primaryLabel`) → `views` 순서이고, 썸네일 아래 글자가 `label`입니다. 구도가 많으면 줄이 가로로 스크롤됩니다. 목록·검색·장바구니·추천 카드는 대표 구도만 씁니다.
- **키보드:** Tab으로 썸네일에 들어가 Enter·Space로 고르고, 좌우 화살표로 썸네일 사이를 옮깁니다(끝에서 처음으로 돌아감).

- 쇼핑몰이 빌드할 때 `generateStaticParams`가 등록부의 (상품, 구도)마다 SVG를 미리 만듭니다. 그림 코드는 서버 전용이라 브라우저 번들은 그대로입니다(등록부 `views.ts`는 모델 코드를 가져오지 않아 클라이언트가 읽습니다).
- 썸네일을 누르면 큰 그림의 주소와 `alt`("<상품명> <라벨>")가 바뀌고 `role="status"`에 "<라벨> 그림을 보여 줍니다."가 나옵니다. 썸네일 버튼은 44px 이상이며 `:focus-visible` 외곽선을 보입니다.
- 구도 그림은 `/art/` 주소라 서비스 워커의 런타임 캐시에 들어가므로, 한 번 본 구도는 오프라인 재방문에서도 뜹니다.

## 사진 그림

일부 상품(1.13.0부터, 51개)은 SVG 대신 사진을 씁니다. 위의 모델·`artViews` 등록 없이 아래만 하면 됩니다.

1. **그림 파일**: 생성 이미지에서 배경을 지워 **투명 WebP**로 줄여 `apps/shop/public/art/<slug>.webp`(구도는 `<slug>--2.webp`, `<slug>--3.webp`)에 둡니다. 어두운 화면 위에 올라가므로 흰 바탕이 남지 않게 합니다(1.14.0에서 150장을 이렇게 바꿈).
2. **등록**: `packages/gear-art/src/views.ts`의 `photoArtViews`에 slug를 더합니다. 구도 이름은 `1`(대표), `2`, `3`입니다. 등록된 상품은 SVG 대표 그림을 만들지 않고, 그림 주소의 확장자는 `.webp`가 됩니다(`isPhotoArtFile`).
3. **테스트**: `pnpm --filter shop test`와 E2E(`apps/shop/e2e/shop.spec.ts`의 피닉스 키보드 갤러리). 갤러리 이름은 상품 이름을 씁니다(예: "Phoenix Keyboard TKL 2 보기").

배경 지우기는 저장소에 도구를 넣지 않고 임시 환경에서 합니다(예: Python 가상환경에 `rembg`, 모델 `isnet-general-use`). 흰색 제품(흰 박스·본체)이 배경으로 오인되어 구멍이 나면 `u2net`으로 다시 지워 보고, 결과는 어두운 배경 위에서 눈으로 확인합니다. 파일 용량은 같은 화질의 불투명 WebP보다 커집니다(150장 합계 4.7 → 8.5 MB).

### 이미지만 넣어 교체하기 (폴더 이름 표)

상품 이미지를 새로 구했을 때의 순서입니다. 폴더 이름(slug)·이름·현재 그림·파일 경로는 [`docs/product-images.csv`](product-images.csv)(엑셀에서 열림, 단위 테스트 `imageTable.test.ts`가 카탈로그에서 만들고 낡으면 실패)에 있습니다.

- **이미 사진인 상품(표의 "사진")**: `apps/shop/public/art/<slug>.webp`(구도는 `<slug>--2.webp`, `<slug>--3.webp`)를 같은 이름의 파일로 바꾸면 끝입니다. 코드 수정이 없습니다.
- **SVG인 상품(표의 "SVG")**: 같은 이름으로 WebP를 넣고 `views.ts`의 `photoArtViews`에 slug를 한 줄 더하면 SVG 대신 사진이 쓰입니다. 구도 목록이 번들(브라우저 코드)에 들어가는 구조라 폴더만 보고 자동으로 알 수는 없습니다(번들 예산 때문).
- **PNG·JPG로 받았다면** 투명 WebP로 바꿔야 합니다(위 1번의 방법, 도구는 임시 환경에서만 사용). 파일 이름 규칙은 `<slug>.webp`입니다.
- 표를 새로 만들려면 `pnpm --filter shop exec vitest run -u imageTable`을 실행합니다.
