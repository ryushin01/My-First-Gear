// 상품 조회와 상품 목록
import { getProductBySlug, products } from "@mfg/catalog";
// 그림 구도 등록부와 파일 이름 함수
import { artViewSetOf, findArtView, isPhotoArtFile, splitViewFileName, viewFileName, viewModelKey } from "@mfg/gear-art/server";
// 상품 그림을 SVG 글자로 만드는 함수
import { artSvg } from "@/shared/lib/art";

/**
 * 상품 그림 파일(/art/<slug>.svg, 다른 구도는 /art/<slug>--<구도 id>.svg)을 미리 만드는 라우트.
 * 빌드할 때 상품마다 SVG 파일을 미리 만들어 브라우저는 이미지로 받는다(GearArt).
 */
export function generateStaticParams() {
  return products.flatMap((product) => [
    // 사진 그림 상품은 public/art의 WebP를 쓰므로 SVG를 미리 만들지 않는다. 그 밖의 상품마다 대표 그림 파일 하나와
    ...(isPhotoArtFile(product.slug) ? [] : [{ file: `${product.slug}.svg` }]),
    // 구도가 등록된 상품은 구도마다 파일을 미리 만든다.
    ...(artViewSetOf(product.art.model)?.views ?? []).map((view) => ({ file: `${viewFileName(product.slug, view.id)}.svg` })),
  ]);
}

/** 상품 그림 파일 내용. 없는 상품이거나 등록되지 않은 구도면 null */
export function productArtSvg(name: string): string | null {
  // 파일 이름을 상품 slug와 구도 id로 나눈다.
  const { slug, viewId } = splitViewFileName(name);
  // 상품이 없으면 null
  const product = getProductBySlug(slug);
  if (!product) return null;
  // 구도가 없으면 대표 그림을 그린다.
  if (viewId === null) return artSvg(product.art);
  // 구도가 있으면 등록된 구도일 때만 그 구도 모델로 그리고, 아니면 null
  const model = product.art.model;
  return model !== undefined && findArtView(model, viewId) ? artSvg({ ...product.art, model: viewModelKey(model, viewId) }) : null;
}

/** 요청된 파일을 돌려주는 GET */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  // 주소의 파일 이름을 읽어
  const { file } = await params;
  // ".svg"로 끝나는 이름만 처리한다.
  const svg = file.endsWith(".svg") ? productArtSvg(file.slice(0, -".svg".length)) : null;
  // 그림이 없으면 404
  if (!svg) return new Response("Not found", { status: 404 });
  // SVG로 답한다.
  return new Response(svg, {
    headers: {
      // SVG 형식이라고 알린다.
      // 그림을 고치면 같은 주소의 내용이 바뀌므로 하루만 그대로 쓰고 뒤에서 새로 받는다.
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
