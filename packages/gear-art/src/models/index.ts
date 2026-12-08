// 상품별 실사풍 그림 모음. 종류별 파일의 표를 하나로 합친다.
// 그림 반환 타입
import type { ReactNode } from "react";
// 책상 용품
import { deskModels } from "./desk";
// 기기(오디오·노트북 등)
import { deviceModels } from "./devices";
// 캠핑·아웃도어
import { outdoorModels } from "./outdoor";
// PC 부품
import { pcModels } from "./pc";
// 고가 상품
import { premiumModels } from "./premium";
// 탈것
import { vehicleModels } from "./vehicles";
// 시계
import { watchModels } from "./watches";

/** 상품별 실사풍 그림 (키: 상품 slug). 없으면 종류별 선 그림을 쓴다. */
export const models: Record<string, () => ReactNode> = {
  // 같은 키가 겹치면 뒤에 있는 것이 이긴다.
  ...pcModels,
  ...premiumModels,
  ...deviceModels,
  ...vehicleModels,
  ...watchModels,
  ...outdoorModels,
  ...deskModels,
};
