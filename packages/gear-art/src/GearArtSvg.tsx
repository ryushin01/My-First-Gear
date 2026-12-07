// 상품 그림을 SVG로 바로 그리는 서버 전용 컴포넌트
// SVG 속성 타입
import type { SVGProps } from "react";
// 종류별 선 그림 표
import { drawings } from "./drawings";
// 상품별 실사풍 그림 표
import { models } from "./models";
// 그림 값 타입
import type { GearArtValue } from "./types";

/** SVG 속성에서 children을 뺀 것에 그림 값과 설명을 더한다. */
type GearArtSvgProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  // 그림 값(kind·accent·variant·model)
  art: GearArtValue;
  // 그림 설명
  label?: string;
};
/**
 * 상품 그림을 SVG로 바로 그린다(서버 전용: 공유 이미지, 정적 그림 파일).
 * 실사풍 그림(model)이 있으면 실제 제품 색과 모양으로, 없으면 종류별 선 그림을 currentColor로 그린다.
 * 그림 코드는 크므로 브라우저 번들에 넣지 않는다. 브라우저는 GearArt로 미리 만든 그림 파일을 받는다.
 */

export function GearArtSvg({ art, label, ...props }: GearArtSvgProps) {
  // 표에서 자기 속성만 읽는다("constructor" 같은 물려받은 이름에 걸리지 않게).
  const model = art.model && Object.hasOwn(models, art.model) ? models[art.model] : undefined;
  // 실사풍 그림이 없으면 종류별 선 그림을 찾는다.
  const draw = Object.hasOwn(drawings, art.kind) ? drawings[art.kind] : undefined;
  // 설명이 있으면 이미지 역할과 이름을 주고, 없으면 보조기기에서 숨긴다.
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };

  return (
    // 200×200 좌표계. 선 그림은 currentColor로 그려 글자 색을 따라간다.
    <svg viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...a11y} {...props}>
      {/* 실사풍 그림은 선 없이 면으로, 선 그림은 강조색·변형을 받아 그린다. 둘 다 없으면 빈 네모를 그린다. */}
      {model ? <g stroke="none">{model()}</g> : draw ? draw(art.accent, art.variant) : <rect x="40" y="40" width="120" height="120" rx="8" />}
    </svg>
  );
}
