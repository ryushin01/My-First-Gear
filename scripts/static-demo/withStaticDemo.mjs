// 정적 데모 빌드(MFG_STATIC_DEMO=1): 서버 없이 Cloudflare Workers(정적 자산)에 올리는 브라우저 데모.
// 서버 코드는 지우지 않고, 빌드할 때만 아래처럼 바꿔 끼운다(데모 모드가 꺼지면 원래 서버 빌드 그대로).
// - output: "export"로 정적 파일만 만든다.
// - 라우트 파일 `*.dynamic.ts(x)`(요청이 필요한 라우트·proxy)는 서버 빌드에만 넣는다(pageExtensions).
// - 소스·라우트 파일 옆에 `<이름>.demo.ts(x)`가 있으면 그 파일로 바꿔 끼운다(FSD 슬라이스 공개 API 뒤에서 갈라짐).
// - "use server"·"use cache" 지시어를 지워 서버 액션 본문이 브라우저에서 돌게 하고,
//   next/headers·next/cache·next/server·server-only·node:crypto는 브라우저용 대역으로 바꾼다.
// - DB(@mfg/db)는 client.demo.ts가 브라우저 PGlite(IndexedDB)에 마이그레이션·시드를 적용해 쓴다.
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const shim = (name) => join(here, "shims", name);

export const STATIC_DEMO = process.env.MFG_STATIC_DEMO === "1";

/** 서버 배포에서만 쓰는 라우트(`route.dynamic.ts`, `proxy.dynamic.ts`)는 정적 데모 빌드에서 뺀다. */
const SERVER_PAGE_EXTENSIONS = ["tsx", "ts", "dynamic.tsx", "dynamic.ts"];
const DEMO_PAGE_EXTENSIONS = ["tsx", "ts"];

class DemoReplacementPlugin {
  apply(compiler) {
    compiler.hooks.normalModuleFactory.tap("DemoReplacementPlugin", (factory) => {
      factory.hooks.afterResolve.tap("DemoReplacementPlugin", (data) => {
        const resource = data.createData?.resource;
        if (!resource || resource.includes("node_modules")) return;
        const [path, ...query] = resource.split("?");
        const match = /^(.*)\.(tsx?)$/.exec(path);
        if (!match || match[1].endsWith(".demo")) return;
        const demo = [`${match[1]}.demo.ts`, `${match[1]}.demo.tsx`].find((file) => existsSync(file));
        // 데모 파일이 원래 파일을 가져올 때(원래 서버 컴포넌트를 브라우저에서 돌릴 때)는 바꾸지 않는다.
        if (!demo || data.contextInfo?.issuer?.split("?")[0] === demo) return;
        // 모듈 식별자(request)까지 바꿔야 원래 파일과 다른 모듈로 남는다.
        for (const key of ["request", "userRequest", "rawRequest"]) {
          if (typeof data.createData[key] === "string") data.createData[key] = data.createData[key].replace(path, demo);
        }
        data.createData.resource = [demo, ...query].join("?");
        if (data.createData.resourceResolveData) data.createData.resourceResolveData.path = demo;
      });
    });
  }
}

/** @param {import("next").NextConfig} config */
export function withStaticDemo(config) {
  if (!STATIC_DEMO) return { ...config, pageExtensions: SERVER_PAGE_EXTENSIONS };
  // 정적 내보내기에서 쓸 수 없는 설정(응답 헤더는 Workers 정적 자산의 _headers 파일로 옮김)은 뺀다.
  // Cache Components도 끈다(정적 파일에는 쓸 데가 없고, 정적 내보내기에 필요한 라우트 설정 dynamic을 막음).
  const {
    headers: _headers,
    serverExternalPackages: _external,
    outputFileTracingIncludes: _tracing,
    cacheComponents: _cacheComponents,
    partialPrefetching: _partialPrefetching,
    ...rest
  } = config;
  return {
    ...rest,
    output: "export",
    images: { ...config.images, unoptimized: true },
    pageExtensions: DEMO_PAGE_EXTENSIONS,
    env: { ...config.env, NEXT_PUBLIC_MFG_STATIC_DEMO: "1" },
    transpilePackages: [...(config.transpilePackages ?? []), "@electric-sql/pglite"],
    webpack(webpackConfig, options) {
      const result = config.webpack ? config.webpack(webpackConfig, options) : webpackConfig;
      result.module.rules.unshift(
        {
          test: /\.(ts|tsx)$/,
          exclude: /node_modules/,
          enforce: "pre",
          use: [{ loader: join(here, "strip-directives-loader.cjs") }],
        },
        // 마이그레이션 SQL을 문자열로 번들에 넣는다(브라우저 PGlite에 적용).
        { test: /packages[\\/]db[\\/]migrations[\\/].*\.sql$/, type: "asset/source" },
      );
      result.resolve.alias = {
        ...result.resolve.alias,
        "mfg-demo-shim/server-only$": shim("empty.js"),
        "mfg-demo-shim/next/headers$": shim("next-headers.js"),
        "mfg-demo-shim/next/cache$": shim("next-cache.js"),
        "mfg-demo-shim/next/server$": shim("next-server.js"),
        "mfg-demo-shim/node:crypto$": shim("node-crypto.js"),
        // 브라우저 번들의 Buffer(Next가 ProvidePlugin으로 넣음)에 base64url을 더한다.
        ...(!options.isServer && {
          buffer$: shim("buffer.js"),
          "mfg-real-buffer$": createRequire(join(process.cwd(), "package.json")).resolve("next/dist/compiled/buffer"),
        }),
      };
      result.plugins.push(new DemoReplacementPlugin());
      if (!options.isServer) {
        // PGlite는 Node에서만 쓰는 모듈(node:fs 등)을 조건부로 가져온다. 브라우저 번들에서는 빈 모듈로 둔다.
        result.plugins.push(
          new options.webpack.NormalModuleReplacementPlugin(/^node:/, (resource) => {
            resource.request = resource.request.replace(/^node:/, "");
          }),
        );
        result.resolve.fallback = { ...result.resolve.fallback, fs: false, module: false, path: false, url: false, crypto: false };
      }
      return result;
    },
  };
}
