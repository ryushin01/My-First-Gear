"use client";
import { useEffect, useState, type FormEvent } from "react";

type SubmitLock = { tryLock(): boolean; release(): void };

function createSubmitLock(): SubmitLock {
  let locked = false;
  return {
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
  const [lock] = useState(createSubmitLock);
  return lock;
}

/**
 * form action(useActionState)용 잠금. 제출이 진행 중이면 다음 제출을 막고, 결과가 오면 푼다.
 * keepLockedOnSuccess: 성공 뒤 화면을 떠나는 폼은 성공했을 때 잠금을 유지한다.
 */
export function useActionFormLock<S extends { ok: boolean } | null>(state: S, keepLockedOnSuccess = false) {
  const lock = useSubmitLock();
  useEffect(() => {
    if (!state) return;
    if (state.ok && keepLockedOnSuccess) return;
    lock.release();
  }, [lock, state, keepLockedOnSuccess]);
  return (event: FormEvent<HTMLFormElement>) => {
    if (!lock.tryLock()) event.preventDefault();
  };
}
