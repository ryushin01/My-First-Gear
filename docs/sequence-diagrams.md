# 시퀀스 다이어그램

My First Gear의 주요 흐름입니다. 쇼핑몰(`apps/shop`)과 어드민(`apps/admin`)이 같은 PostgreSQL(`packages/db`)을 쓰고, 상품 정보와 호환성 규칙은 `packages/catalog`의 순수 TypeScript입니다.

## 1. PC 견적과 호환성 검사

```mermaid
sequenceDiagram
    actor 손님
    participant 견적 as BuildPlanner<br/>(_pages/pc-build)
    participant 상태 as 견적 상태<br/>(entities/build, 주소·브라우저 저장)
    participant 규칙 as checkBuild<br/>(packages/catalog/compatibility)
    participant 액션 as saveBuildAction
    participant DB as PostgreSQL

    손님->>견적: 부품 칸 고르기 (CPU, 메인보드, 메모리 …)
    견적->>상태: 부품 저장
    견적->>규칙: checkBuild(견적)
    규칙-->>견적: 문제 목록 (소켓, 메모리 규격, 보드 크기, 그래픽카드 길이·두께, 전원 커넥터, 쿨러 높이, 파워 용량)
    견적-->>손님: 호환성 결과, 예상 소비 전력, 총액
    손님->>견적: 견적 공유
    견적-->>손님: 견적이 담긴 주소와 공유 이미지(/api/og/build?b=…)
    손님->>견적: 마이페이지에 저장
    견적->>액션: saveBuildAction(이름, 견적, 총액)
    alt 로그인 안 함
        액션-->>견적: 회원만 저장할 수 있다는 안내
    else
        액션->>DB: 저장 (이름 40자, 견적 500자 제한)
        액션-->>견적: 저장 완료
    end
```

## 2. 모의 결제 주문

```mermaid
sequenceDiagram
    actor 손님
    participant 결제 as 결제 화면
    participant 액션 as placeOrderAction<br/>(entities/order)
    participant 주문 as placeOrder<br/>(packages/db/orders)
    participant DB as PostgreSQL
    participant 캐시 as Next 캐시 (merch 태그)

    손님->>결제: 받는 분, 연락처, 주소, 결제 수단
    결제->>액션: 장바구니 줄(최대 50), 구매자, 결제 수단
    액션->>액션: 이름·휴대폰·주소·이메일 형식 검사
    액션->>주문: placeOrder
    주문->>DB: 트랜잭션: 판매 정보 SELECT … FOR UPDATE
    Note over 주문,DB: 화면의 가격이 아니라 DB의 가격·재고로 다시 계산
    alt 판매 중지 / 상담 상품 / 재고 부족
        주문-->>액션: OrderError
        액션-->>결제: 이유 안내
    else
        주문->>DB: 재고 차감, 주문 저장 (조립 서비스 포함)
        주문-->>액션: 주문
        액션->>캐시: updateTag(merch) — 재고가 바뀜
        액션-->>결제: 주문 번호와 총액
    end
```

## 3. 어드민 판매 정보 변경과 쇼핑몰 반영

```mermaid
sequenceDiagram
    actor 운영자
    participant 어드민 as 상품 판매 정보<br/>(admin _pages/products)
    participant 액션 as updateMerchAction
    participant DB as PostgreSQL
    participant 쇼핑몰 as POST /api/revalidate<br/>(shop)
    participant 캐시 as 쇼핑몰 Next 캐시

    운영자->>어드민: 가격·정가·재고·추천·노출 수정
    어드민->>액션: FormData
    액션->>액션: 판매가 1원 이상, 정가 > 판매가, 재고 0 이상 정수
    alt 형식 오류
        액션-->>어드민: 안내와 입력값 유지
    else
        액션->>DB: updateMerch
        액션->>쇼핑몰: x-revalidate-secret 헤더와 함께 요청
        쇼핑몰->>쇼핑몰: 비밀 값 비교 (timingSafeEqual), 허용한 태그만
        쇼핑몰->>캐시: revalidateTag(merch)
        액션-->>어드민: 저장 완료
        Note over 캐시: 다음 쇼핑몰 요청부터 바뀐 가격·재고
    end
```

## 4. 회원 장바구니·견적 동기화

```mermaid
sequenceDiagram
    actor 회원
    participant 동기화 as MemberSync<br/>(widgets/crt-screen)
    participant 저장소 as 브라우저 저장소<br/>(장바구니·견적·기기 주인)
    participant 액션 as loadMemberStateAction<br/>saveMemberCartAction 외
    participant DB as PostgreSQL<br/>(member_states)

    회원->>동기화: 로그인한 채 화면 열기 (회원 표시 쿠키)
    동기화->>액션: loadMemberStateAction
    액션->>DB: 회원 상태 읽기
    액션-->>동기화: 서버 값 (또는 signed-out, DB 없음)
    alt 서버 세션이 끝남
        동기화->>저장소: 이 회원의 값 지우기 (그사이 다른 회원이 로그인했으면 건너뜀)
    else 정상
        동기화->>저장소: 기기 주인이 다른 회원이면 값을 버림
        동기화->>저장소: 장바구니·견적을 합쳐 바꿈 (mergeCart, mergeBuild)
    end
    회원->>저장소: 장바구니·견적 변경
    저장소-->>동기화: 변경 알림
    동기화->>액션: saveMemberCartAction, saveMemberBuildAction (바뀐 뒤 0.8초 모아서)
    액션->>DB: 저장
    동기화->>액션: checkMemberSessionAction (1분에 한 번)
    액션-->>동기화: 세션이 남아 있는지
```

## 5. V 카탈로그 동기화와 배포

```mermaid
sequenceDiagram
    participant 크론 as gear-sync.yml<br/>(매일 03:40 KST)
    participant V as V 피드<br/>(/feed/gear.json)
    participant 저장소 as main 브랜치<br/>(vFeed.ts)
    participant 배포 as deploy.yml
    participant 운영 as Cloudflare Workers<br/>(정적 데모 두 곳)

    크론->>V: 제품 목록 받기
    V-->>크론: JSON
    크론->>크론: vFeed.ts 다시 만들기
    alt 바뀐 것이 없음
        크론-->>크론: 끝
    else 바뀜
        크론->>크론: 타입 검사, 카탈로그·DB 시험
        크론->>크론: sync/v-catalog에 커밋, CI 전체(ci.yml) 검사
        크론->>저장소: 통과하면 필수 검사 check 성공 상태를 남기고 fast-forward로 올림
        크론->>배포: 배포 워크플로 호출
        배포->>운영: pnpm build:demo, pnpm deploy:demo
        운영-->>V: /feed/gear.json (쇼핑몰 제품 목록도 정적 파일로)
    end
```
