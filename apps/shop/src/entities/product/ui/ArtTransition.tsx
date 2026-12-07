// 화면 전환 컴포넌트(React 19.3)
import { ViewTransition, type ReactNode } from "react";
/**
 * 상품 그림을 화면 사이에서 이어 준다. 목록 카드와 상세의 그림을 같은 이름으로 감싸면,
 * 카드를 눌러 상세로 갈 때(Next의 화면 이동은 전환이다) 브라우저가 그림을 카드 자리에서 상세 자리로 옮기며 키운다.
 * - share="morph": 짝을 이룬 그림에 morph 클래스를 붙여 CSS(globals.css)로 시간을 맞춘다.
 * - default="none": 짝이 없는 다른 전환(필터 바꾸기 등)에서는 움직이지 않는다.
 * 동작 줄이기·효과 끄기에서는 CSS가 움직임을 끈다. View Transitions를 모르는 브라우저에서는 그냥 바로 바뀐다.
 */

export function ArtTransition({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    // 상품 slug로 만든 이름이 같은 두 그림이 짝이 된다.
    <ViewTransition name={`gear-art-${slug}`} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}
