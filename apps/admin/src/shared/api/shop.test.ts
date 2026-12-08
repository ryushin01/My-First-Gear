// 쇼핑몰 캐시 갱신 요청 시험
// 서버 액션에서만 쓰는 코드라 실제 Node HTTP 서버로 요청을 받아 확인한다.
import { createServer, type IncomingHttpHeaders, type Server } from "node:http";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { revalidateShop } from "./shop";

/** 서버가 받은 요청 하나의 모양 */
type Received = { method?: string; url?: string; headers: IncomingHttpHeaders; body: string };

/** 시험용 서버, 주소, 받은 요청 목록, 응답 코드 */
let server: Server;
let baseUrl: string;
let received: Received[];
let status: number;

// 시험마다 목록을 비우고 응답을 200으로 되돌린 뒤
beforeEach(async () => {
  received = [];
  status = 200;
  // 요청을 받아 내용을 기록하고 JSON으로 답하는 서버를 만든다.
  server = createServer((req, res) => {
    let body = "";
    req.on("data", (chunk: Buffer) => (body += chunk.toString()));
    req.on("end", () => {
      received.push({ method: req.method, url: req.url, headers: req.headers, body });
      res.writeHead(status, { "content-type": "application/json" }).end("{}");
    });
  });
  // 빈 포트(0)에 열어
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  // 열린 주소를 읽어 시험이 쓸 주소로 삼는다.
  const address = server.address();
  if (address === null || typeof address === "string") throw new Error("테스트 서버 주소를 얻지 못했습니다.");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

// 시험이 끝나면 환경 변수·가짜 함수를 되돌리고 서버를 닫는다.
afterEach(async () => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

describe("쇼핑몰 캐시 갱신 요청", () => {
  // 비밀값 헤더와 태그를 JSON으로 담아 /api/revalidate에 POST한다.
  it("비밀값 헤더와 태그를 JSON으로 담아 /api/revalidate에 POST한다", async () => {
    vi.stubEnv("MFG_SHOP_URL", baseUrl);
    vi.stubEnv("MFG_REVALIDATE_SECRET", "local-secret");
    await revalidateShop(["community:p-1"]);
    expect(received).toHaveLength(1);
    const [request] = received;
    expect(request.method).toBe("POST");
    expect(request.url).toBe("/api/revalidate");
    expect(request.headers["x-revalidate-secret"]).toBe("local-secret");
    expect(request.headers["content-type"]).toContain("application/json");
    expect(JSON.parse(request.body)).toEqual({ tags: ["community:p-1"] });
  });

  // 태그가 없으면 빈 객체를 보낸다.
  it("태그가 없으면 빈 객체를 보낸다", async () => {
    vi.stubEnv("MFG_SHOP_URL", baseUrl);
    vi.stubEnv("MFG_REVALIDATE_SECRET", "local-secret");
    await revalidateShop();
    expect(JSON.parse(received[0].body)).toEqual({});
  });

  // 주소나 비밀값이 없으면(로컬) 요청하지 않는다.
  it("주소나 비밀값이 없으면(로컬) 요청하지 않는다", async () => {
    vi.stubEnv("MFG_SHOP_URL", baseUrl);
    vi.stubEnv("MFG_REVALIDATE_SECRET", "");
    await revalidateShop();
    expect(received).toHaveLength(0);
  });

  // 쇼핑몰이 오류 응답을 주어도 예외 없이 넘어간다(기존 fetch와 같음).
  it("쇼핑몰이 오류 응답을 주어도 예외 없이 넘어간다(기존 fetch와 같음)", async () => {
    vi.stubEnv("MFG_SHOP_URL", baseUrl);
    vi.stubEnv("MFG_REVALIDATE_SECRET", "wrong");
    // 서버가 401로 답하게 하고
    status = 401;
    // 오류 로그가 찍히지 않아야 한다.
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(revalidateShop()).resolves.toBeUndefined();
    expect(received).toHaveLength(1);
    expect(log).not.toHaveBeenCalled();
  });

  // 쇼핑몰에 연결하지 못하면 오류를 남기고 예외를 던지지 않는다.
  // 1번 포트는 열려 있지 않아 연결이 거절된다.
  it("쇼핑몰에 연결하지 못하면 오류를 남기고 예외를 던지지 않는다", async () => {
    vi.stubEnv("MFG_SHOP_URL", "http://127.0.0.1:1");
    vi.stubEnv("MFG_REVALIDATE_SECRET", "local-secret");
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(revalidateShop()).resolves.toBeUndefined();
    expect(log).toHaveBeenCalledWith("[admin] 쇼핑몰 캐시를 갱신하지 못했습니다.", expect.anything());
  });
});
