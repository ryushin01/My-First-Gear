// 상품 카탈로그의 타입 모음. 값은 없고 모양만 정의하므로 빌드 결과(JS)에는 남지 않는다.
// "a" | "b"처럼 글자 값을 |로 이은 타입(유니온)은 정해진 값만 들어오게 막아 오타를 타입 검사에서 잡는다.
/** 상품 그림 종류. @mfg/gear-art가 종류별로 SVG를 그린다. */
export type ArtKind =
  | "cpu"
  | "mainboard"
  | "memory"
  | "gpu"
  | "storage"
  | "psu"
  | "case"
  | "cooler"
  | "keyboard"
  | "monitor"
  | "laptop"
  | "dap"
  | "earphone"
  | "headphone"
  | "console"
  | "bicycle"
  | "motorcycle"
  | "car"
  | "watch"
  | "tent"
  | "mouse"
  | "speaker"
  | "microphone"
  | "chair"
  | "desk"
  | "monitor-arm"
  | "lamp"
  | "riser"
  | "os"
  | "synth"
  | "tv"
  | "tablet"
  | "amp"
  | "shelf"
  | "accessory";

/** 상품 그림을 고르는 값. 종류(kind)와 색, 모양 변형, 실사풍 모델 키. */
export type GearArt = {
  kind: ArtKind;
  // 강조 색. 그림의 포인트와 테이프 표지 색으로 쓴다.
  accent: string;
  // 같은 종류 안에서 모양을 바꾸는 값(예: 자동차의 sedan, supercar)
  variant?: string;
  // 실사풍 그림 키(상품 slug). @mfg/gear-art에 그림이 있으면 그것을 쓴다.
  model?: string;
};

/** 카테고리 묶음(대분류). 메뉴와 목록 화면의 큰 갈래다. */
export type CategoryGroupId =
  "pc-parts" | "peripherals" | "computers" | "electronics" | "audio" | "music" | "play" | "ride" | "watch" | "outdoor" | "desk-setup";

/** 카테고리(소분류). 주소 /gear/<id>에 그대로 쓰인다. */
export type CategoryId =
  | "cpu"
  | "mainboard"
  | "memory"
  | "gpu"
  | "storage"
  | "psu"
  | "case"
  | "cooler"
  | "keyboard"
  | "monitor"
  | "laptop"
  | "dap"
  | "earphone"
  | "headphone"
  | "console"
  | "bicycle"
  | "motorcycle"
  | "car"
  | "watch"
  | "camping"
  | "mouse"
  | "speaker"
  | "microphone"
  | "chair"
  | "desk"
  | "monitor-arm"
  | "lighting"
  | "riser"
  | "os"
  | "desktop"
  | "amp-dac"
  | "instrument"
  | "electronics"
  | "furniture"
  | "desk-accessory";

/** 카테고리 한 개. */
export type Category = {
  id: CategoryId;
  group: CategoryGroupId;
  name: string;
  // 테이프 라벨과 채널 번호에 쓰는 짧은 영문 이름
  code: string;
  // 카테고리 전체를 부르는 다른 이름(예: 의자 → 체어). 일부 상품만 가리키는 말은 넣지 않는다.
  aliases?: string[];
};

/** 카테고리 묶음 한 개. */
export type CategoryGroup = {
  id: CategoryGroupId;
  name: string;
  code: string;
};

/** CPU·메인보드 소켓 규격. 서로 같아야 꽂힌다. */
export type Socket = "AM5" | "LGA1851" | "LGA1700" | "sTR5";
/** 스레드리퍼(sTR5)는 레지스터드 메모리(RDIMM)만 받는다. */
export type MemoryType = "DDR5" | "DDR5 RDIMM";
/** 메인보드 크기 규격. CEB(12×10.5인치, 워크스테이션 보드)는 E-ATX보다 작아 E-ATX를 받는 케이스에도 들어간다. */
export type BoardFormFactor = "E-ATX" | "CEB" | "ATX" | "mATX" | "ITX";
/** 파워 크기 규격. */
export type PsuFormFactor = "ATX" | "SFX";

/**
 * PC 견적에서 호환성을 따질 때 쓰는 부품 값.
 * part 값으로 어느 부품인지 구별되는 유니온(구별된 유니온)이다. if (c.part === "gpu") 안에서는 lengthMm 등을 바로 읽을 수 있다.
 */
export type PartCompat =
  | { part: "cpu"; socket: Socket; memoryType: MemoryType; tdp: number; integratedGraphics: boolean }
  | { part: "mainboard"; socket: Socket; memoryType: MemoryType; formFactor: BoardFormFactor; memorySlots: number }
  | { part: "memory"; memoryType: MemoryType; modules: number; capacityGb: number }
  | { part: "gpu"; lengthMm: number; tdp: number; powerConnector: "8pin" | "12V-2x6"; slots: number }
  | { part: "storage"; interface: "NVMe" | "SATA" }
  | { part: "psu"; wattage: number; formFactor: PsuFormFactor; has12V2x6: boolean }
  | {
      part: "case";
      boards: BoardFormFactor[];
      maxGpuLengthMm: number;
      maxCoolerHeightMm: number;
      maxGpuSlots: number;
      psuFormFactors: PsuFormFactor[];
    }
  | { part: "cooler"; sockets: Socket[]; type: "air" | "liquid"; heightMm: number; tdpRating: number };

/** 부품 종류 이름만 모은 타입("cpu" | "mainboard" | ...). 위 유니온에서 자동으로 뽑아 둘이 어긋나지 않는다. */
export type PartKind = PartCompat["part"];

/** 상세 화면의 사양 표 한 줄. */
export type Spec = { label: string; value: string };

/** cart: 장바구니로 구매, consult: 상담 신청(자동차, 모터사이클처럼 고가 상품) */
export type PurchaseMode = "cart" | "consult";

/** 상품 한 개. ?가 붙은 속성은 없을 수도 있다. */
export type Product = {
  // DB·장바구니가 쓰는 고유 id.
  id: string;
  // 주소에 쓰는 이름(/product/<slug>).
  slug: string;
  name: string;
  // 영문 이름(영어 병기). 이름에 한글이 있는 상품에 붙는다(english.ts).
  nameEn?: string;
  brand: string;
  // 브랜드 영문 표기. 브랜드 이름이 한글일 때만 붙는다(english.ts).
  brandEn?: string;
  categoryId: CategoryId;
  // 판매가(원). 가상 가격이다.
  price: number;
  // 정가(원). 할인이 있을 때만
  listPrice?: number;
  // 재고 수량. 0이면 품절.
  stock: number;
  purchaseMode: PurchaseMode;
  art: GearArt;
  // 테이프 표지와 목록에 쓰는 한 줄 소개
  tagline: string;
  description: string;
  specs: Spec[];
  // PC 부품만: 호환성 검사에 쓰는 값.
  compat?: PartCompat;
  rating: number;
  reviewCount: number;
  // 판매량 순위(작을수록 많이 팔림)
  salesRank: number;
  // 출시일. V에서 가져온 상품처럼 출시일을 모르면 비워 둔다.
  releasedAt?: string;
  // 홈 캐러셀에 싣는 추천 상품인지.
  featured?: boolean;
  // 놓는 자리(가로 × 세로, cm). V 배치도에 넘길 때 쓴다.
  footprint?: { widthCm: number; depthCm: number };
  // 같은 제품이 있는 V 배치도 모델 id. 있으면 상품 화면에서 V로 이어 준다.
  vModelId?: string;
  // "v"면 V 배치도 카탈로그에서 가져온 상품
  source?: "v";
};
