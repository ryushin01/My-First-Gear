// build 엔티티의 공개 API
// 견적 상태 저장소의 읽기·쓰기 함수와 훅(부품 고르기, 서비스 켜기, 되돌리기, 공유받은 견적 적용 등)
export {
  applySharedBuild,
  clearPart,
  dismissPreviousBuild,
  forgetBuild,
  onBuildChange,
  readBuild,
  replaceBuild,
  resetBuild,
  restorePreviousBuild,
  sameBuild,
  selectPart,
  toBuild,
  toggleService,
  useBuildState,
  usePreviousBuild,
} from "./model/build";
// 견적 주소 인코딩·디코딩
export { decodeBuild, encodeBuild } from "./model/codec";
// 견적 요약 계산
export { summarizeBuild } from "./model/summary";
// 견적 요약 타입
export type { BuildSummary } from "./model/summary";
