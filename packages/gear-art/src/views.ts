// 상품 그림 구도 등록부. 순수 TS라 브라우저·서버 어디서나 가져올 수 있다.
/** 구도 하나의 타입 */
export type ArtView = {
  // 구도 id(주소와 모델 키에 쓰임)
  readonly id: string;
  // 화면에 보일 이름
  readonly label: string;
};

/** 구도가 더 있는 상품의 구도 모음 타입 */
export type ArtViewSet = {
  // 대표 그림 이름(선택)
  readonly primaryLabel?: string;
  // 대표 말고 더 있는 구도들
  readonly views: readonly ArtView[];
};

/** 구도 id와 상품 slug를 이은 구분자("--") */
export const VIEW_SEPARATOR = "--";

/** 대표 그림 이름이 없을 때 쓰는 기본 이름 */
export const DEFAULT_PRIMARY_LABEL = "대표";

/** 구도 id가 맞는 모양인지 검사하는 정규식 */
export const VIEW_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** 구도가 있는 상품의 등록부. 키는 대표 모델 키다. */
export const artViews: Readonly<Record<string, ArtViewSet>> = {
  // 예: 키보드는 앞면(대표)과 후면 두 구도
  "phoenix-keyboard": { primaryLabel: "앞면", views: [{ id: "rear", label: "후면" }] },
};

/** 구도 모델 키를 만든다. */
export const viewModelKey = (model: string, viewId: string) => `${model}${VIEW_SEPARATOR}${viewId}`;

/** 구도 그림 파일 이름(확장자 제외)을 만든다. */
export const viewFileName = (slug: string, viewId: string) => `${slug}${VIEW_SEPARATOR}${viewId}`;

/** 파일 이름을 상품 slug와 구도 id로 나눈다. */
export function splitViewFileName(name: string): { slug: string; viewId: string | null } {
  // 마지막 구분자 위치를 찾아서(slug 안에 하이픈이 있어도 안전)
  const at = name.lastIndexOf(VIEW_SEPARATOR);
  // 구분자가 없으면 대표 그림이다.
  if (at < 0) return { slug: name, viewId: null };
  // 있으면 앞은 slug, 뒤는 구도 id다.
  return { slug: name.slice(0, at), viewId: name.slice(at + VIEW_SEPARATOR.length) };
}

/** 대표 모델의 구도 모음을 찾는다. */
export function artViewSetOf(model: string | undefined, registry: Readonly<Record<string, ArtViewSet>> = artViews): ArtViewSet | null {
  // 물려받은 속성("constructor" 등)에 걸리지 않게 자기 속성만 본다.
  return model !== undefined && Object.hasOwn(registry, model) ? (registry[model] ?? null) : null;
}

/** 구도 id로 구도 하나를 찾는다. */
export function findArtView(model: string | undefined, viewId: string, registry: Readonly<Record<string, ArtViewSet>> = artViews): ArtView | null {
  return artViewSetOf(model, registry)?.views.find((view) => view.id === viewId) ?? null;
}

/**
 * 사진 그림(생성 이미지를 WebP로 줄인 것)이 있는 상품의 구도 등록부. 키는 상품 slug다.
 * 그림 파일은 `apps/shop/public/art/<slug>.webp`, 다른 구도는 `<slug>--<구도 id>.webp`다.
 */
export const photoArtViews: Readonly<Record<string, ArtViewSet>> = {
  "samsung-odyssey-oled-g9-g95sd": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "oframe-feno-1000": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "apple-mac-studio-2025": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "apple-macbook-pro-14": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "apple-macbook-pro-16": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "astell-kern-ak120": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "astell-kern-sp3000": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "astell-kern-zero1": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "asus-rog-astral-rtx-5090-o32g-gaming": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "antec-torque": { primaryLabel: "1", views: [{ id: "2", label: "2" }] },
  "asus-rog-maximus-z690-extreme": { primaryLabel: "1", views: [{ id: "2", label: "2" }] },
  "asus-rog-strix-riser-cable": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "asus-rog-strix-rtx-3090-o24g-gaming": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "asus-rog-thor-1200w-platinum-ii": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "bang-olufsen-a8": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "benq-screenbar-halo-2": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "corsair-dominator-titanium-rgb-ddr5-6600-96gb": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "cougar-conquer": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "ducati-panigale-v4-s": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "ergotron-hx": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "genelec-8020d": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "genesis-g80": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "gigabyte-rtx-4090-aero-oc-24g": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "gskill-trident-z5-rgb-ddr5-6400-96gb": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "gskill-zeta-r5-neo-ddr5-6400-128gb-rdimm": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "herman-miller-aeron": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "hoverpen-2-interstellar": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "ifi-xdsd-gryphon": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "intel-core-i9-12900k": { primaryLabel: "1", views: [{ id: "2", label: "2" }] },
  "jds-labs-element-iii": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "lamborghini-aventador": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "lenovo-legion-y700": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "lg-ultragear-oled-45gx950a": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "logitech-g903-hero": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "microsoft-windows-11-pro": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "nordisk-asgard-12-6": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "nzxt-kraken-z73": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "oframe-barco-1600": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "phoenix-keyboard": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "playstation-5-pro": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "roland-fantom-08": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "samsung-notebook-odyssey": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "samsung-odyssey-ark-55-g97nc": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "samsung-odyssey-neo-g9-57": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "shure-se846": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "shure-sm7db": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "sinn-556-i": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "sk-hynix-platinum-p51-2tb": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "sony-mdr-1a": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "sony-nw-wm1zm2": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
  "strida-lt": {
    primaryLabel: "1",
    views: [
      { id: "2", label: "2" },
      { id: "3", label: "3" },
    ],
  },
};

/** 그림 파일 이름이 사진 그림 파일인지(등록된 상품의 등록된 구도 또는 대표) */
export function isPhotoArtFile(name: string): boolean {
  // 파일 이름을 상품 slug와 구도 id로 나눈다.
  const { slug, viewId } = splitViewFileName(name);
  // 사진 등록부에 없는 상품이면 SVG 그림이다.
  const set = artViewSetOf(slug, photoArtViews);
  if (!set) return false;
  // 대표 그림이거나 등록된 구도면 사진이다.
  return viewId === null || set.views.some((view) => view.id === viewId);
}
