/** 이 기기의 소유 회원 표식을 저장하는 저장소 키 */
const KEY = "mfg:member-owner";

/**
 * 저장소를 쓸 수 없으면(사생활 보호 모드, 용량 초과 등) 이 탭에서 마지막으로 적은 값을 쓴다.
 * 읽지 못한 표식을 손님(null)으로 보면 이전 회원의 값을 새 회원 계정에 합칠 수 있기 때문이다.
 */
/** 저장소가 막혔을 때 쓰는 메모리 값 */
let memoryOwner: string | null = null;
/** 저장소를 쓸 수 있는지 */
let storageOk = true;

/**
 * 이 기기의 장바구니·견적이 어느 회원 것인지(서버 값과 합친 회원의 표식). 손님 값이면 null.
 * 로그아웃하지 않고 다른 회원으로 로그인하거나, 세션이 끝난 뒤 다른 사람이 로그인할 때
 * 이전 회원의 값을 그 사람 계정에 합치지 않으려고 둔다.
 */
export function readDeviceOwner(): string | null {
  // 저장소가 막혔으면 메모리 값을 쓴다.
  if (!storageOk) return memoryOwner;
  try {
    // 저장소에서 읽는다.
    return window.localStorage.getItem(KEY);
  } catch {
    // 읽다가 실패하면 막힌 것으로 기록하고 메모리 값을 쓴다.
    storageOk = false;
    return memoryOwner;
  }
}

/** 표식을 적는다. 비회원(null)이면 지운다. */
export function writeDeviceOwner(owner: string | null) {
  // 메모리에도 항상 적어 둔다.
  memoryOwner = owner;
  try {
    if (owner) window.localStorage.setItem(KEY, owner);
    else window.localStorage.removeItem(KEY);
  } catch {
    // 저장소에 쓰지 못하면 막힌 것으로 기록한다.
    storageOk = false;
  }
}
