// 중복 제출을 막는 잠금 훅 두 가지.
// 버튼을 빠르게 두 번 누르면 첫 클릭의 상태 변경(isPending 등)이 화면에 반영되기 전에 두 번째 클릭이 들어온다.
// 그래서 React 상태 대신, 렌더와 상관없이 바로 바뀌는 보통 변수로 잠근다.
"use client";
import { useEffect, useState, type FormEvent } from "react";

/** 잠금 객체의 모양. tryLock은 "잠겨 있지 않으면 잠그고 true", release는 "푼다". */
type SubmitLock = { tryLock(): boolean; release(): void };

/** 잠금 객체를 만드는 함수. locked는 클로저(함수가 기억하는 바깥 변수)라 렌더와 상관없이 값이 유지된다. */
function createSubmitLock(): SubmitLock {
  let locked = false;
  return {
    // 이미 잠겨 있으면 false를 돌려 부르는 쪽이 제출을 그만두게 한다.
    tryLock() {
      if (locked) return false;
      locked = true;
      return true;
    },
    release() {
      locked = false;
    },
  };
}

/**
 * 중복 제출 잠금. 상태(isPending 등)는 다음 렌더에야 바뀌어 빠른 연속 클릭을 못 막으므로 렌더와 상관없는 값으로 잠근다.
 * - tryLock(): 잠겨 있지 않으면 잠그고 true
 * - release(): 잠금 해제 (실패했을 때, 또는 다시 제출할 수 있어야 할 때)
 */
export function useSubmitLock(): SubmitLock {
  // useState에 함수를 넘기면 첫 렌더에 한 번만 불러 초기값을 만든다(지연 초기화). 그 뒤로는 늘 같은 객체를 돌려준다.
  // setter는 쓰지 않으므로 받지 않는다. 같은 객체라 이펙트 의존성에 넣어도 다시 돌지 않는다.
  const [lock] = useState(createSubmitLock);
  return lock;
}

/**
 * form action(useActionState)용 잠금. 제출이 진행 중이면 다음 제출을 막고, 결과가 오면 푼다.
 * keepLockedOnSuccess: 성공 뒤 화면을 떠나는 폼은 성공했을 때 잠금을 유지한다.
 * S extends ...: 상태 타입은 폼마다 다르지만 적어도 ok 속성이 있거나 null이어야 한다는 제약.
 */
export function useActionFormLock<S extends { ok: boolean } | null>(state: S, keepLockedOnSuccess = false) {
  const lock = useSubmitLock();
  // 새 결과(state)가 올 때마다 잠금을 풀지 판단한다.
  useEffect(() => {
    // 아직 결과가 없으면(첫 렌더) 할 일이 없다.
    if (!state) return;
    // 성공 뒤 떠나는 폼은 풀지 않는다(이동하는 사이 또 누르는 것을 막음).
    if (state.ok && keepLockedOnSuccess) return;
    lock.release();
  }, [lock, state, keepLockedOnSuccess]);
  // form의 onSubmit에 그대로 넣는 함수를 돌려준다. 잠겨 있으면 preventDefault로 이번 제출을 취소한다.
  return (event: FormEvent<HTMLFormElement>) => {
    if (!lock.tryLock()) event.preventDefault();
  };
}
