// 회원 저장 모으기와 로그아웃 전 동기화 시험
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMemberSaver, flushMemberSaves, setMemberSyncHandler } from "./saves";

// 회원 저장 모으기
describe("회원 저장 모으기", () => {
  // 가짜 타이머를 쓰고 끝나면 진짜로 되돌린다.
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  // 바뀐 뒤 0.8초 동안 더 바뀌지 않으면 한 번만 저장한다.
  it("바뀐 뒤 0.8초 동안 더 바뀌지 않으면 한 번만 저장한다", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const saver = createMemberSaver(save);
    // 바뀌었다고 알리고 0.5초 뒤 또 바뀌면
    saver.schedule();
    await vi.advanceTimersByTimeAsync(500);
    saver.schedule();
    // 처음 알림에서 0.8초가 지나도 다시 알렸으니 아직 저장하지 않고
    await vi.advanceTimersByTimeAsync(799);
    expect(save).not.toHaveBeenCalled();
    // 마지막 알림에서 0.8초가 되면
    await vi.advanceTimersByTimeAsync(1);
    // 한 번만 저장한다.
    expect(save).toHaveBeenCalledTimes(1);
  });

  // flush는 기다리지 않고 바로 보내고, 보낼 것이 없으면 다시 보내지 않는다.
  it("flush는 기다리지 않고 바로 보내고, 보낼 것이 없으면 다시 보내지 않는다", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const saver = createMemberSaver(save);
    saver.schedule();
    // 바로 보내고 true
    await expect(saver.flush()).resolves.toBe(true);
    // 보낼 것이 없으면 또 보내지 않고 true
    await expect(saver.flush()).resolves.toBe(true);
    await vi.advanceTimersByTimeAsync(1000);
    // 저장은 한 번뿐이다.
    expect(save).toHaveBeenCalledTimes(1);
  });

  // 저장에 실패하면 false를 돌려주고, 다음에 다시 보낸다.
  it("저장에 실패하면 false를 돌려주고, 다음에 다시 보낸다", async () => {
    // 처음에는 실패하고 그 뒤는 성공하는 저장
    const save = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(undefined);
    const saver = createMemberSaver(save);
    saver.schedule();
    // 실패하면 false
    await expect(saver.flush()).resolves.toBe(false);
    // 다음에는 다시 보내 true
    await expect(saver.flush()).resolves.toBe(true);
    expect(save).toHaveBeenCalledTimes(2);
  });

  // 보내는 사이 또 바뀌면 그것까지 보낸 뒤에 끝난다.
  it("보내는 사이 또 바뀌면 그것까지 보낸 뒤에 끝난다", async () => {
    // 응답을 시험이 직접 끝낼 수 있게 보관한다.
    const resolvers: Array<() => void> = [];
    const save = vi.fn(() => new Promise<void>((resolve) => resolvers.push(resolve)));
    const saver = createMemberSaver(save);
    saver.schedule();
    // flush를 시작하고(끝났는지 기록)
    let done: boolean | null = null;
    const flushed = saver.flush().then((ok) => (done = ok));
    await vi.advanceTimersByTimeAsync(0);
    // 저장이 한 번 시작되었다.
    expect(save).toHaveBeenCalledTimes(1);
    // 보내는 사이 또 바뀌었다
    saver.schedule();
    // 첫 저장이 끝나면
    resolvers[0]();
    await vi.advanceTimersByTimeAsync(0);
    // 아직 끝나지 않고(다시 보내는 중)
    expect(done).toBeNull();
    // 저장이 두 번째로 시작되었다.
    expect(save).toHaveBeenCalledTimes(2);
    // 두 번째가 끝나면
    resolvers[1]();
    await flushed;
    // flush가 true로 끝난다.
    expect(done).toBe(true);
    await vi.advanceTimersByTimeAsync(1000);
    // 타이머로 한 번 더 보내지 않는다
    expect(save).toHaveBeenCalledTimes(2);
  });

  // cancel하면 남은 저장을 버린다.
  it("cancel하면 남은 저장을 버린다", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const saver = createMemberSaver(save);
    saver.schedule();
    // 취소하면
    saver.cancel();
    await vi.advanceTimersByTimeAsync(1000);
    // flush는 보낼 것이 없어 true이고
    await expect(saver.flush()).resolves.toBe(true);
    // 저장은 불리지 않는다.
    expect(save).not.toHaveBeenCalled();
  });

  // 보내는 중에 cancel하면 그 저장이 실패해도 다시 보내지 않는다.
  it("보내는 중에 cancel하면 그 저장이 실패해도 다시 보내지 않는다", async () => {
    // 시험이 저장을 실패시킬 수 있게 보관한다.
    let fail = () => {};
    const save = vi.fn(() => new Promise<void>((_, reject) => (fail = () => reject(new Error("offline")))));
    const saver = createMemberSaver(save);
    saver.schedule();
    // flush를 시작해 저장이 진행 중일 때
    const flushed = saver.flush();
    await vi.advanceTimersByTimeAsync(0);
    // 취소하고
    saver.cancel();
    // 저장을 실패시키면
    fail();
    // 이번 flush는 false로 끝나지만
    await expect(flushed).resolves.toBe(false);
    // 다음 flush는 보낼 것이 없어 true이고
    await expect(saver.flush()).resolves.toBe(true);
    // 저장은 한 번만 불렸다(다시 보내지 않는다).
    expect(save).toHaveBeenCalledTimes(1);
  });

  // 보내는 중이면 끝날 때까지 기다린다.
  it("보내는 중이면 끝날 때까지 기다린다", async () => {
    let finish = () => {};
    const save = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const saver = createMemberSaver(save);
    saver.schedule();
    // 타이머가 저장을 시작했다
    await vi.advanceTimersByTimeAsync(800);
    let done = false;
    // 그때 flush를 부르면
    const flushed = saver.flush().then((ok) => (done = ok));
    await vi.advanceTimersByTimeAsync(0);
    // 저장이 끝나기 전에는 끝나지 않고
    expect(done).toBe(false);
    // 끝나면
    finish();
    await flushed;
    // true로 끝난다.
    expect(done).toBe(true);
    expect(save).toHaveBeenCalledTimes(1);
  });
});

// 로그아웃 전 동기화
describe("로그아웃 전 동기화", () => {
  // 시험마다 등록한 동기화 동작을 지운다.
  afterEach(() => setMemberSyncHandler(null));

  // 회원 동기화가 없으면 맞출 것이 없다.
  it("회원 동기화가 없으면 맞출 것이 없다", async () => {
    await expect(flushMemberSaves()).resolves.toBe(true);
  });

  // 회원 동기화의 결과를 돌려주고, 던지면 받지 못한 것으로 본다.
  it("회원 동기화의 결과를 돌려주고, 던지면 받지 못한 것으로 본다", async () => {
    setMemberSyncHandler(async () => false);
    await expect(flushMemberSaves()).resolves.toBe(false);
    setMemberSyncHandler(async () => {
      throw new Error("offline");
    });
    await expect(flushMemberSaves()).resolves.toBe(false);
  });
});
