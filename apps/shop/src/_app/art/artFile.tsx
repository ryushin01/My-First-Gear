import { getProductBySlug, products } from "@mfg/catalog";
import { artViewSetOf, findArtView, splitViewFileName, viewFileName, viewModelKey } from "@mfg/gear-art/server";
import { artSvg } from "@/shared/lib/art";

/**
 * 상품 그림 파일(/art/<slug>.svg, 다른 구도는 /art/<slug>--<구도 id>.svg)을 미리 만드는 라우트.
 * 빌드할 때 상품마다 SVG 파일을 미리 만들어 브라우저는 이미지로 받는다(GearArt).
 */
export function generateStaticParams() {
  return products.flatMap((product) => [
    { file: `${product.slug}.svg` },
    // 구도가 등록된 상품은 구도마다 파일을 미리 만든다.
    ...(artViewSetOf(product.art.model)?.views ?? []).map((view) => ({ file: `${viewFileName(product.slug, view.id)}.svg` })),
  ]);
}

/** 상품 그림 파일 내용. 없는 상품이거나 등록되지 않은 구도면 null */
export function productArtSvg(name: string): string | null {
  const { slug, viewId } = splitViewFileName(name);
  const product = getProductBySlug(slug);
  if (!product) return null;
  if (viewId === null) return artSvg(product.art);
  const model = product.art.model;
  return model !== undefined && findArtView(model, viewId) ? artSvg({ ...product.art, model: viewModelKey(model, viewId) }) : null;
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const svg = file.endsWith(".svg") ? productArtSvg(file.slice(0, -".svg".length)) : null;
  if (!svg) return new Response("Not found", { status: 404 });
  return new Response(svg, {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      // 그림을 고치면 같은 주소의 내용이 바뀌므로 하루만 그대로 쓰고 뒤에서 새로 받는다.
      "cache-control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
