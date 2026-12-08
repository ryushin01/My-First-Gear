// 상품 그림 컴포넌트. SVG를 코드로 그리지 않고 미리 만든 그림 파일을 <img>로 받는다.
// <img>가 받는 속성 타입
import type { ImgHTMLAttributes } from "react";
// 사진 그림 파일인지 가리는 함수
import { isPhotoArtFile } from "./views";

/** 그림 파일 주소. 사진 그림은 WebP, 나머지는 코드로 그린 SVG다. */
export const artFileUrl = (name: string) => `/art/${encodeURIComponent(name)}.${isPhotoArtFile(name) ? "webp" : "svg"}`;

/** <img> 속성에서 직접 정하는 것(src, alt, children)을 뺀 속성에 아래 속성을 더한다. */
type GearArtProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "children"> & {
  // 상품 slug
  slug: string;
  // 그림 설명(없으면 장식 그림)
  label?: string;
  // 첫 화면 큰 그림인지
  priority?: boolean;
};

/** 크기 기본값은 200×200이고, 나머지 속성(className 등)은 그대로 <img>에 넘긴다. */
export function GearArt({ slug, label, priority = false, width = 200, height = 200, style, ...props }: GearArtProps) {
  return (
    <img
      // 그림 파일 주소
      src={artFileUrl(slug)}
      // 설명이 없으면 빈 alt로 장식 처리
      alt={label ?? ""}
      width={width}
      height={height}
      // 우선 그림이면 즉시, 아니면 화면에 가까워질 때 받는다.
      loading={priority ? "eager" : "lazy"}
      // 디코딩이 화면 그리기를 막지 않게 한다.
      decoding="async"
      // 이미지를 끌어 가지 못하게 한다.
      draggable={false}
      // 비율을 지키며 칸에 맞춘다. 호출하는 쪽 style이 덮어쓸 수 있다.
      style={{ objectFit: "contain", ...style }}
      // 마지막에 두어 호출하는 쪽 속성이 우선한다.
      {...props}
    />
  );
}
