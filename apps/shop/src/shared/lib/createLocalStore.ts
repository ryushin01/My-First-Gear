/**
 * localStorage에 저장하는 작은 외부 스토어. useSyncExternalStore와 함께 쓴다.
 * 저장소를 쓸 수 없는 환경(사생활 보호 모드 등)에서도 메모리 값으로 동작한다.
 * parse: 저장된 값을 검사해 쓸 수 있는 모양으로 정리한다. 쓸 수 없으면 null을 돌려주고, 그러면 초기값을 쓴다.
 * 손상되거나 예전 형식인 값을 그대로 쓰면 첫 렌더에서 던져 화면 전체가 열리지 않는다(머리글의 장바구니 수량 등).
 */
export function createLocalStore<T>(key: string, initial: T, parse: (value: unknown) => T | null) {
  // 지금 값
  let value: T = initial;
  // 저장소에서 읽었는지
  let loaded = false;
  // 값이 바뀌면 알릴 구독자들
  const listeners = new Set<() => void>();

  // 저장소에서 처음 한 번만 읽는다(서버에서는 읽지 않는다).
  function load() {
    if (loaded || typeof window === "undefined") return;
    loaded = true;
    value = initial;
    try {
      // 저장된 글자를 읽어 JSON으로 풀고, 정리 함수로 검사한다(맞지 않으면 초기값).
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        value = parse(parsed) ?? initial;
      }
    } catch {
      // 읽지 못하면 초기값을 쓴다.
    }
  }

  return {
    // 현재 값을 돌려준다.
    get(): T {
      load();
      return value;
    },
    // 서버 렌더링용 값은 항상 초기값이다.
    getServer(): T {
      return initial;
    },
    // 값을 바꾼다. 값 자체 또는 이전 값을 받아 새 값을 돌려주는 함수를 받는다.
    set(next: T | ((prev: T) => T)) {
      load();
      value = typeof next === "function" ? (next as (prev: T) => T)(value) : next;
      // 저장소에 적는다.
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // 저장하지 못해도 이번 화면에서는 값을 유지한다.
      }
      // 구독자에게 알린다.
      listeners.forEach((listener) => listener());
    },
    // 구독을 시작한다.
    subscribe(listener: () => void) {
      listeners.add(listener);
      // 다른 탭에서 같은 키가 바뀌면 다시 읽도록 표시하고 알린다.
      // key가 null이면 저장소를 통째로 비운 것(localStorage.clear)이라 이 키도 지워졌으므로 함께 다시 읽는다.
      const onStorage = (event: StorageEvent) => {
        if (event.key !== null && event.key !== key) return;
        loaded = false;
        listener();
      };
      // AbortController 하나로 리스너를 해제한다.
      const controller = new AbortController();
      window.addEventListener("storage", onStorage, { signal: controller.signal });
      return () => {
        listeners.delete(listener);
        controller.abort();
      };
    },
  };
}

/** 문자열 배열만 받는다. 배열이 아니면 null, 문자열이 아닌 항목은 뺀다. (비교 목록, 최근 본 상품, 최근 검색어) */
export function parseStringList(value: unknown): string[] | null {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : null;
}
