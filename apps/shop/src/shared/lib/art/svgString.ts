// React 요소 판별 도구
import { Fragment, isValidElement, type ReactNode } from "react";

/** SVG 속성 중 카멜 표기를 그대로 두는 것 */
const KEEP = new Set(["viewBox", "preserveAspectRatio"]);
/** 속성 이름 바꾸기: className은 class로, 카멜 표기는 하이픈 표기로(viewBox 등은 그대로) */
const attrName = (key: string) => (key === "className" ? "class" : KEEP.has(key) ? key : key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`));
/** 속성 값 이스케이프(&, ", <) */
const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/**
 * 상품 그림(React SVG 요소)을 SVG 문자열로 바꾼다.
 * OG 이미지는 서버 컴포넌트 그래프라 react-dom/server를 쓸 수 없어 직접 직렬화한다.
 */
export function toSvgString(node: ReactNode): string {
  // 비어 있는 값은 빈 글자
  if (node === null || node === undefined || typeof node === "boolean") return "";
  // 글자·숫자는 이스케이프해서 그대로
  if (typeof node === "string" || typeof node === "number") return escape(String(node));
  // 배열은 하나씩 바꿔 이어 붙인다.
  if (Array.isArray(node)) return node.map(toSvgString).join("");
  // React 요소가 아니면 빈 글자
  if (!isValidElement(node)) return "";
  // 속성과 자식을 나눈다.
  const { children, ...props } = node.props as Record<string, unknown> & { children?: ReactNode };
  // Fragment는 자식만 바꾼다.
  if (node.type === Fragment) return toSvgString(children);
  // 함수 컴포넌트는 직접 호출해 그 결과를 바꾼다.
  if (typeof node.type === "function") return toSvgString((node.type as (p: unknown) => ReactNode)(node.props));
  // 속성 목록을 만든다: key, 빈 값, 함수 값(이벤트 처리기)은 뺀다.
  const attrs = Object.entries(props)
    .filter(([key, value]) => key !== "key" && value !== undefined && value !== null && value !== false && typeof value !== "function")
    .map(([key, value]) => ` ${attrName(key)}="${escape(String(value))}"`)
    .join("");
  // 여는 태그, 자식, 닫는 태그를 이어 붙인다.
  return `<${String(node.type)}${attrs}>${toSvgString(children)}</${String(node.type)}>`;
}
