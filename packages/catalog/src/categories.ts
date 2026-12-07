// 카테고리 목록과 찾기 도우미. 순서가 곧 메뉴 순서이자 채널 번호(CH 01, 02, ...)다.
import type { Category, CategoryGroup, CategoryId } from "./types";

/** 대분류 목록. 메뉴에 이 순서대로 나온다. */
export const categoryGroups: CategoryGroup[] = [
  { id: "pc-parts", name: "PC 부품", code: "PC PARTS" },
  { id: "peripherals", name: "주변기기", code: "PERIPHERALS" },
  { id: "desk-setup", name: "데스크 셋업", code: "DESK SETUP" },
  { id: "computers", name: "컴퓨터", code: "COMPUTERS" },
  { id: "electronics", name: "전자제품", code: "ELECTRONICS" },
  { id: "audio", name: "오디오", code: "AUDIO" },
  { id: "music", name: "악기", code: "MUSIC" },
  { id: "play", name: "게임", code: "PLAY" },
  { id: "ride", name: "탈것", code: "RIDE" },
  { id: "watch", name: "시계", code: "WATCH" },
  { id: "outdoor", name: "아웃도어", code: "OUTDOOR" },
];

/** 소분류 목록. 앞에서부터 채널 번호가 붙으므로, 새 카테고리는 끝에 붙인다. */
export const categories: Category[] = [
  { id: "cpu", group: "pc-parts", name: "CPU", code: "CPU" },
  { id: "mainboard", group: "pc-parts", name: "메인보드", code: "MAINBOARD" },
  { id: "memory", group: "pc-parts", name: "메모리", code: "MEMORY" },
  { id: "gpu", group: "pc-parts", name: "그래픽카드", code: "GPU" },
  { id: "storage", group: "pc-parts", name: "SSD", code: "STORAGE" },
  { id: "psu", group: "pc-parts", name: "파워", code: "PSU" },
  { id: "case", group: "pc-parts", name: "케이스", code: "CASE" },
  { id: "cooler", group: "pc-parts", name: "쿨러", code: "COOLER" },
  { id: "keyboard", group: "peripherals", name: "키보드", code: "KEYBOARD" },
  { id: "monitor", group: "peripherals", name: "게이밍 모니터", code: "MONITOR", aliases: ["디스플레이", "display"] },
  { id: "mouse", group: "peripherals", name: "마우스", code: "MOUSE" },
  { id: "chair", group: "desk-setup", name: "의자", code: "CHAIR", aliases: ["체어", "chair"] },
  { id: "desk", group: "desk-setup", name: "책상", code: "DESK", aliases: ["데스크", "desk"] },
  { id: "monitor-arm", group: "desk-setup", name: "모니터암", code: "MONITOR ARM" },
  { id: "lighting", group: "desk-setup", name: "조명", code: "LIGHTING", aliases: ["라이트", "램프", "light"] },
  { id: "laptop", group: "computers", name: "노트북", code: "LAPTOP" },
  { id: "dap", group: "audio", name: "DAP", code: "DAP" },
  { id: "earphone", group: "audio", name: "이어폰", code: "EARPHONE" },
  { id: "headphone", group: "audio", name: "헤드폰", code: "HEADPHONE" },
  { id: "speaker", group: "audio", name: "스피커", code: "SPEAKER", aliases: ["speaker"] },
  { id: "microphone", group: "audio", name: "마이크", code: "MIC", aliases: ["마이크로폰", "mic"] },
  { id: "console", group: "play", name: "게임기", code: "CONSOLE" },
  { id: "bicycle", group: "ride", name: "자전거", code: "BICYCLE" },
  { id: "motorcycle", group: "ride", name: "모터사이클", code: "MOTORCYCLE" },
  { id: "car", group: "ride", name: "자동차", code: "CAR" },
  { id: "watch", group: "watch", name: "시계", code: "WATCH" },
  { id: "camping", group: "outdoor", name: "캠핑", code: "CAMPING", aliases: ["camping"] },
  // 1.1.0에서 더한 카테고리. 채널 번호가 바뀌지 않게 뒤에 붙인다.
  { id: "riser", group: "pc-parts", name: "라이저 킷", code: "RISER", aliases: ["라이저 케이블", "riser"] },
  { id: "os", group: "pc-parts", name: "OS", code: "OS", aliases: ["운영체제", "operating system"] },
  { id: "desktop", group: "computers", name: "데스크톱", code: "DESKTOP", aliases: ["데스크탑", "desktop"] },
  { id: "amp-dac", group: "audio", name: "DAC·앰프", code: "DAC/AMP", aliases: ["dac", "amp"] },
  { id: "instrument", group: "music", name: "악기", code: "INSTRUMENT", aliases: ["instrument"] },
  { id: "electronics", group: "electronics", name: "전자제품", code: "ELECTRONICS", aliases: ["가전", "electronics"] },
  { id: "furniture", group: "desk-setup", name: "선반·가구", code: "FURNITURE", aliases: ["가구", "furniture"] },
  { id: "desk-accessory", group: "desk-setup", name: "데스크 소품", code: "ACCESSORY", aliases: ["소품", "accessory"] },
];

/** id로 빨리 찾으려고 Map을 미리 만든다. */
const byId = new Map(categories.map((category) => [category.id, category]));

/** id로 카테고리를 찾는다. 타입상 있는 id만 받으므로 못 찾으면 코드 오류라 던진다. */
export function getCategory(id: CategoryId): Category {
  const category = byId.get(id);
  if (!category) throw new Error(`Unknown category: ${id}`);
  return category;
}

/** 문자열이 카테고리 id인지 확인하는 타입 가드. 주소에서 온 값을 좁힐 때 쓴다. */
export function isCategoryId(value: string): value is CategoryId {
  return categories.some((category) => category.id === value);
}

/** 채널 번호. 카테고리 순서대로 01부터 붙인다(padStart로 두 자리). */
export function channelOf(id: CategoryId): string {
  return String(categories.findIndex((category) => category.id === id) + 1).padStart(2, "0");
}
