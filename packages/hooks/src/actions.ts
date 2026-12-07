// 서버 액션(Server Action)을 클라이언트에서 부를 때 쓰는 안전장치.
// 서버 액션은 브라우저에서 보통 함수처럼 부르지만, 실제로는 네트워크 요청이다. 그래서 연결이 끊기거나 서버가 던지면
// await 자리에서 예외가 터진다. 이 파일은 그 예외를 "실패 결과 객체"로 바꿔 화면이 늘 같은 모양의 값을 받게 한다.
/** 실패했을 때 화면에 보여 줄 기본 안내 문구. 쇼핑몰·어드민이 같은 문장을 쓴다. */
export const ACTION_FAILED_MESSAGE = "요청을 처리하지 못했습니다. 연결을 확인하고 잠시 후 다시 시도해 주세요.";

/** 실패 결과의 모양. ok가 false인 객체라 성공 결과({ ok: true, ... })와 if (result.ok)로 구별할 수 있다(구별된 유니온). */
export type ActionFailure = { ok: false; message: string };

/** Next의 redirect()·notFound()가 던지는 신호인지 확인한다. 실패로 바꾸지 않고 그대로 던져 Next가 처리하게 한다. */
function isNavigationSignal(error: unknown): boolean {
  // unknown 값은 먼저 "객체이고, null이 아니고, digest 속성이 있다"를 하나씩 확인해야 안전하게 읽을 수 있다.
  if (typeof error !== "object" || error === null || !("digest" in error)) return false;
  // in 검사로 digest가 있는 것은 알았으니, 그 값만 꺼낸다. 값의 타입은 아직 모르므로 unknown으로 둔다.
  const { digest } = error as { digest: unknown };
  // Next 내부 신호는 digest가 NEXT_REDIRECT·NEXT_HTTP_ERROR_FALLBACK·NEXT_NOT_FOUND로 시작한다.
  return typeof digest === "string" && /^NEXT_(REDIRECT|HTTP_ERROR_FALLBACK|NOT_FOUND)/.test(digest);
}

/**
 * 서버 액션을 직접 부를 때 쓴다. 액션이 던지거나 요청이 실패하면 onFail의 값(기본: ActionFailure)을 돌려준다.
 * 그대로 두면 await가 던져 잠금·진행 상태가 풀리지 않고, 전환(startTransition) 안에서는 오류 경계까지 올라간다.
 * 폼 액션(useActionState)은 감싸지 않는다. 서버 액션을 그대로 넘겨야 JS를 받기 전에도 제출되므로, 폼 액션은 서버에서 예외를 잡아 실패 상태로 돌려준다.
 * 아래 세 줄은 함수 오버로드다. 위 두 줄은 "부르는 쪽이 보는 모양"이고, 마지막 줄이 실제 구현이다.
 * onFail이 없으면 반환 타입이 T | ActionFailure, 있으면 T | F가 되어 부르는 쪽이 정확한 타입을 받는다.
 */
export async function callAction<T>(run: () => Promise<T>): Promise<T | ActionFailure>;
export async function callAction<T, F>(run: () => Promise<T>, onFail: (error: unknown) => F): Promise<T | F>;
export async function callAction<T, F>(run: () => Promise<T>, onFail?: (error: unknown) => F): Promise<T | F | ActionFailure> {
  // try 안의 await에서 생긴 예외만 catch로 잡힌다. return run()처럼 await 없이 돌려주면 잡히지 않으니 주의.
  try {
    return await run();
  } catch (error) {
    // 화면 이동 신호는 다시 던진다.
    if (isNavigationSignal(error)) throw error;
    // 개발자가 원인을 볼 수 있게 콘솔에는 남긴다(사용자에게는 아래 안내 문구만 보인다).
    console.error("[action]", error);
    // onFail을 줬으면 그 값을, 아니면 기본 실패 객체를 돌려준다.
    return onFail ? onFail(error) : { ok: false, message: ACTION_FAILED_MESSAGE };
  }
}
