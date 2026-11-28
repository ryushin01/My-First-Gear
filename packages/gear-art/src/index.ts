// 브라우저에서 쓰는 것: 그림 파일을 이미지로 받는 GearArt와 홈 조립 장면의 Torque 부품. 그림 코드는 "./server"에 있다.
export { artFileUrl, GearArt } from "./GearArt";
export type { GearArtValue } from "./types";
export { TORQUE_TOP_RADIATOR, TORQUE_TRAY, TorqueBack, TorqueFront } from "./models/torque";
export type { ArtView, ArtViewSet } from "./views";
export { artViewSetOf, DEFAULT_PRIMARY_LABEL, splitViewFileName, viewFileName } from "./views";
