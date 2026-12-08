"use client";
import { useEffect, useEffectEvent, useState, type ReactNode } from "react";

/** 정적 데모 빌드에서 데이터를 바꾼 액션이 보내는 이벤트(scripts/static-demo/shims/next-cache.js의 갱신 함수). */
export const DEMO_CHANGE_EVENT = "mfg-demo-change";

type State = { node: ReactNode; error?: undefined } | { node?: undefined; error: unknown } | null;

/**
 * 서버 컴포넌트처럼 비동기로 화면을 만드는 함수를 브라우저에서 돌려 그린다(정적 데모 빌드에서 서버 대신).
 * 데이터를 바꾼 액션이 데모 변경 이벤트를 보내면 다시 그린다. 그리는 중 던진 오류(Next의 redirect·notFound 포함)는
 * 렌더링 중에 다시 던져 가장 가까운 경계(Next의 리다이렉트·404 경계, 오류 화면)가 처리하게 한다.
 * key가 바뀌면(예: 주소의 검색 조건) 다시 그린다. 처음 결과가 오기 전에는 undefined를 돌려준다.
 */
export function useClientRender(render: () => Promise<ReactNode>, key: string): ReactNode | undefined {
  const [state, setState] = useState<State>(null);
  const renderLatest = useEffectEvent(() => render());

  useEffect(() => {
    const controller = new AbortController();
    const run = () => {
      renderLatest().then(
        (node) => controller.signal.aborted || setState({ node }),
        (error: unknown) => controller.signal.aborted || setState({ error }),
      );
    };
    run();
    window.addEventListener(DEMO_CHANGE_EVENT, run, { signal: controller.signal });
    return () => controller.abort();
  }, [key]);

  if (state && "error" in state && state.error !== undefined) throw state.error;
  return state?.node;
}
