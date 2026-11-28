// 서버 전용: 그림 코드(종류별 선 그림, 실사풍 그림)를 싣는다. 공유 이미지와 정적 그림 파일을 만들 때 쓴다.
// 브라우저 컴포넌트는 "@mfg/gear-art"의 GearArt로 미리 만든 그림 파일을 받는다.
export { drawings } from "./drawings";
export { GearArtSvg } from "./GearArtSvg";
import { models } from "./models";
export { models };

/** 후면 그림 모델의 키(앞면 키 + "-rear") */
export const rearModelKey = (model: string) => `${model}-rear`;

/** 이 앞면 그림 모델에 짝이 되는 후면 그림이 있는지 */
export const hasRearView = (model: string | undefined): model is string => model !== undefined && Object.hasOwn(models, rearModelKey(model));
