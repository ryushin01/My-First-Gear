// 로컬·데모용 Postgres. PGlite(WASM Postgres)를 pg-gateway로 감싸 일반 Postgres처럼 TCP로 접속한다.
// 개발 스크립트(scripts/local-db.mjs, Node가 타입을 지워 바로 실행)와 앱의 데모 DB(client.ts)가 함께 쓴다.
// Node가 그대로 읽을 수 있도록 지울 수 있는 타입 문법만 쓰고, 타입만 가져올 때는 `import type`을 쓴다.
import { existsSync, readFileSync } from "node:fs";
import { createServer, type Socket } from "node:net";
import { join } from "node:path";
import type { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

/** 띄운 DB의 접속 주소와 끄는 함수. */
export type LocalDb = { url: string; stop: () => Promise<void> };

/** 서버 버전 문자열을 물어본다(예: "17.4"). */
async function serverVersionOf(db: PGlite): Promise<string> {
  const { rows } = await db.query<{ server_version: string }>("show server_version");
  return rows[0]?.server_version ?? "";
}

/**
 * PGlite를 연다. PostgreSQL 주 버전이 다른 PGlite로 만든 폴더는 열 수 없어서(PGlite를 올렸을 때),
 * "PGlite failed to initialize properly" 대신 어느 버전 폴더인지와 할 일을 알려 준다.
 */
async function openPglite(directory: string | undefined): Promise<PGlite> {
  // PGlite는 크므로 필요할 때 동적으로 불러온다.
  const { PGlite } = await import("@electric-sql/pglite");
  try {
    return await PGlite.create(directory ? { dataDir: directory } : undefined);
  } catch (error) {
    const versionFile = directory ? join(directory, "PG_VERSION") : "";
    // 버전 파일이 없으면 다른 원인이라 원래 오류를 그대로 던진다.
    if (!versionFile || !existsSync(versionFile)) throw error;
    const made = readFileSync(versionFile, "utf8").trim();
    // 임시 인스턴스를 띄워 지금 버전을 알아낸 뒤 닫는다.
    const probe = await PGlite.create();
    const now = (await serverVersionOf(probe)).split(".")[0];
    await probe.close();
    if (made === now) throw error;
    throw new Error(
      `[local-db] ${directory}는 PostgreSQL ${made}에서 만든 폴더라 PostgreSQL ${now}인 지금 PGlite로 열 수 없습니다. ` +
        "폴더를 지우고 다시 실행하면 새로 만들고 마이그레이션을 적용합니다(로컬에서 넣은 주문·상담 등은 지워집니다).",
      { cause: error },
    );
  }
}

/** 마이그레이션(시드 상품·데모 회원 포함)을 적용한다. 운영 배포(scripts/migrate.mjs)와 같은 Drizzle 마이그레이터다. */
async function applyMigrations(connectionString: string, migrationsFolder: string) {
  const pool = new pg.Pool({ connectionString, max: 1 });
  try {
    await migrate(drizzle(pool), { migrationsFolder });
  } finally {
    await pool.end();
  }
}

/** 로컬 DB를 띄우고 마이그레이션을 적용한다. directory를 주면 파일로 남기고, 없으면 메모리에서만 쓴다. */
export async function startPgliteServer({ directory, migrationsFolder }: { directory?: string; migrationsFolder: string }): Promise<LocalDb> {
  const { fromNodeSocket } = await import("pg-gateway/node");
  const db = await openPglite(directory);
  // 접속하는 클라이언트에 알리는 서버 버전. PGlite를 올리면 함께 바뀌도록 실제 값을 쓴다.
  const serverVersion = `${await serverVersionOf(db)} (pglite)`;
  // 열린 연결을 기억해 두었다가 끌 때 함께 닫는다.
  const sockets = new Set<Socket>();
  const server = createServer((socket) => {
    sockets.add(socket);
    socket.on("close", () => sockets.delete(socket));
    fromNodeSocket(socket, {
      // 로컬이라 비밀번호 없이 받는다(trust). 127.0.0.1에서만 열린다.
      serverVersion,
      auth: { method: "trust" },
      async onMessage(data, { isAuthenticated }) {
        // 인증이 끝난 뒤의 메시지만 PGlite에 그대로 넘긴다.
        if (!isAuthenticated) return;
        return db.execProtocolRaw(data);
      },
    }).catch((error: unknown) => {
      // 연결이 갑자기 끊긴 오류(ECONNRESET)는 정상적인 종료라 조용히 넘긴다.
      if (!(error instanceof Error && error.message.includes("ECONNRESET"))) console.error("[local-db]", error);
    });
  });
  // 포트 0은 "비어 있는 포트를 운영체제가 골라 달라"는 뜻이다.
  const port = await new Promise<number>((resolve) =>
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve(typeof address === "object" && address ? address.port : 0);
    }),
  );
  // 사용자·DB 이름은 PGlite 기본값이다.
  const url = `postgres://postgres@127.0.0.1:${port}/postgres`;
  await applyMigrations(url, migrationsFolder);
  return {
    url,
    async stop() {
      for (const socket of sockets) socket.destroy();
      await new Promise<void>((resolve) => server.close(() => resolve()));
      await db.close();
    },
  };
}
