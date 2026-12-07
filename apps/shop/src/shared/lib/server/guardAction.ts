// 서버에서만 쓰이게 하는 표시
import "server-only";
// Next의 redirect·notFound 신호인지 가려 다시 던지는 함수
import { unstable_rethrow } from "next/navigation";
/**
 * 폼 액션에서 예상하지 못한 오류(DB 연결 끊김 등)를 실패 상태로 바꾼다. 서버 로그에는 label과 함께 남긴다.
 * 그대로 던지면 화면 전체가 오류 화면으로 바뀌므로, 입력값을 돌려주는 실패 상태(onFail)로 응답한다.
 * Next의 redirect()·notFound() 신호는 그대로 던진다.
 */

export async function guardAction<T>(label: string, run: () => Promise<T>, onFail: () => T): Promise<T> {
  // 정상이면 액션 결과를 그대로 돌려준다.
  try {
    return await run();
  } catch (error) {
    // redirect 같은 Next 신호는 여기서 삼키지 않고 다시 던진다.
    unstable_rethrow(error);
    // 진짜 오류는 이름표와 함께 서버 로그에 남기고
    console.error(`[${label}]`, error);
    // 호출한 쪽이 정한 실패 상태를 돌려준다.
    return onFail();
  }
}
