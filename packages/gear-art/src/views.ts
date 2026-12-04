// 상품 그림의 여러 구도(앞/뒤/옆/세부 등) 등록부. 모델 코드를 가져오지 않아 브라우저에서도 쓸 수 있다.
// 절차는 docs/art-views.md.

/** 대표 그림이 아닌 구도 하나 */
export type ArtView = {
  /** 구도 id: 소문자·숫자·하이픈(`--` 없음). 그림 주소 `/art/<slug>--<id>.svg`와 모델 키 `<모델 키>--<id>`에 들어간다. */
  readonly id: string;
  /** 화면에 보이는 한국어 이름(예: "후면") */
  readonly label: string;
};

export type ArtViewSet = {
  /** 대표 그림(기본 구도)의 이름. 없으면 "대표" */
  readonly primaryLabel?: string;
  /** 대표 그림 말고 더 있는 구도(보이는 순서) */
  readonly views: readonly ArtView[];
};

/** 구도 id와 상품 slug·모델 키 사이를 가르는 구분자. 상품 slug·구도 id에는 들어갈 수 없다. */
export const VIEW_SEPARATOR = "--";

export const DEFAULT_PRIMARY_LABEL = "대표";

/** 구도 id 규칙: 소문자·숫자를 하이픈으로 이은 것(`--`·앞뒤 하이픈 없음) */
export const VIEW_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * 구도가 더 있는 상품의 대표 모델 키별 구도 목록. 구도 모델의 키는 `<대표 모델 키>--<구도 id>`다.
 * 여기 적은 구도마다 `deviceModels` 등에 같은 키의 모델이 있어야 하고(artFile.test가 검사), 그 반대도 같다.
 */
export const artViews: Readonly<Record<string, ArtViewSet>> = {
  "phoenix-keyboard": { primaryLabel: "앞면", views: [{ id: "rear", label: "후면" }] },
};

/** 구도 모델 키(`<대표 모델 키>--<구도 id>`) */
export const viewModelKey = (model: string, viewId: string) => `${model}${VIEW_SEPARATOR}${viewId}`;

/** 구도 그림 파일의 이름 부분(`<slug>--<구도 id>`) */
export const viewFileName = (slug: string, viewId: string) => `${slug}${VIEW_SEPARATOR}${viewId}`;

/** 파일 이름 부분을 상품 slug와 구도 id로 가른다. 구도가 아니면 viewId는 null */
export function splitViewFileName(name: string): { slug: string; viewId: string | null } {
  const at = name.lastIndexOf(VIEW_SEPARATOR);
  if (at < 0) return { slug: name, viewId: null };
  return { slug: name.slice(0, at), viewId: name.slice(at + VIEW_SEPARATOR.length) };
}

/** 이 대표 모델의 구도 목록. 등록이 없으면 null */
export function artViewSetOf(model: string | undefined, registry: Readonly<Record<string, ArtViewSet>> = artViews): ArtViewSet | null {
  return model !== undefined && Object.hasOwn(registry, model) ? (registry[model] ?? null) : null;
}

/** 이 대표 모델에 등록된 구도 하나. 없으면 null */
export function findArtView(model: string | undefined, viewId: string, registry: Readonly<Record<string, ArtViewSet>> = artViews): ArtView | null {
  return artViewSetOf(model, registry)?.views.find((view) => view.id === viewId) ?? null;
}
