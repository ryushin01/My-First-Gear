// 정적 데모 빌드에서 "서버 컴포넌트가 하던 일"을 브라우저에서 대신 하는 훅.
// 서버 컴포넌트는 async 함수로 DB를 읽고 화면을 돌려준다. 정적 데모에는 서버가 없으므로, 같은 async 함수를
// 브라우저에서 돌리고(DB는 브라우저 PGlite) 결과 화면을 상태에 담아 그린다.
// "use client": 이 파일은 브라우저에서 도는 클라이언트 코드라는 표시. 훅(useState 등)은 클라이언트에서만 쓸 수 있다.
"use client";
import { useEffect, useEffectEvent, useState, type ReactNode } from "react";

/**
 * 정적 데모 빌드에서 데이터를 바꾼 액션이 보내는 이벤트(scripts/static-demo/shims/next-cache.js의 갱신 함수).
 * 서버라면 revalidatePath로 캐시를 지워 다시 그리지만, 브라우저에서는 이 이벤트를 듣고 다시 그린다.
 */
export const DEMO_CHANGE_EVENT = "mfg-demo-change";

/** 상태는 세 가지 중 하나다: 아직 결과 없음(null), 화면(node), 오류(error). 둘이 동시에 있지 않게 타입으로 막는다. */
type State = { node: ReactNode; error?: undefined } | { node?: undefined; error: unknown } | null;

/**
 * 서버 컴포넌트처럼 비동기로 화면을 만드는 함수를 브라우저에서 돌려 그린다(정적 데모 빌드에서 서버 대신).
 * 데이터를 바꾼 액션이 데모 변경 이벤트를 보내면 다시 그린다. 그리는 중 던진 오류(Next의 redirect·notFound 포함)는
 * 렌더링 중에 다시 던져 가장 가까운 경계(Next의 리다이렉트·404 경계, 오류 화면)가 처리하게 한다.
 * key가 바뀌면(예: 주소의 검색 조건) 다시 그린다. 처음 결과가 오기 전에는 undefined를 돌려준다.
 */
export function useClientRender(render: () => Promise<ReactNode>, key: string): ReactNode | undefined {
  const [state, setState] = useState<State>(null);
  // useEffectEvent(React 19.2+): 이펙트 안에서 "가장 최근 render 함수"를 부르게 해 주는 함수를 만든다.
  // render는 렌더마다 새 함수라 의존성에 넣으면 이펙트가 매번 다시 돈다. 이펙트 이벤트는 의존성에 넣지 않아도 늘 최신 값을 본다.
  const renderLatest = useEffectEvent(() => render());

  // key가 바뀔 때만 다시 돈다. 돌 때마다 결과를 다시 받고 데모 변경 이벤트를 다시 듣는다.
  useEffect(() => {
    // AbortController 하나로 "이 이펙트가 끝났다"를 표시한다. 리스너 해제와 늦게 온 결과 버리기를 함께 맡는다.
    const controller = new AbortController();
    const run = () => {
      // 결과가 오기 전에 이펙트가 정리됐으면(signal.aborted) 상태를 바꾸지 않는다. ||는 앞이 true면 뒤를 실행하지 않는다.
      renderLatest().then(
        (node) => controller.signal.aborted || setState({ node }),
        (error: unknown) => controller.signal.aborted || setState({ error }),
      );
    };
    // 처음 한 번 바로 그린다.
    run();
    // { signal }을 넘기면 controller.abort() 때 리스너가 저절로 떨어진다(removeEventListener를 따로 부르지 않아도 됨).
    window.addEventListener(DEMO_CHANGE_EVENT, run, { signal: controller.signal });
    // 정리 함수: key가 바뀌거나 화면이 사라지면 리스너를 떼고, 진행 중인 결과를 버리게 한다.
    return () => controller.abort();
  }, [key]);

  // 오류를 상태로만 들고 있으면 경계가 모르므로, 렌더 중에 다시 던져 가장 가까운 오류 경계가 그리게 한다.
  if (state && "error" in state && state.error !== undefined) throw state.error;
  // 결과가 아직 없으면 undefined. 부르는 쪽이 대체 화면(로딩)을 고른다.
  return state?.node;
}
