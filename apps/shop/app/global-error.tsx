// 루트 레이아웃까지 실패했을 때 보이는 전역 오류 화면. 클라이언트 컴포넌트여야 한다.
// 클라이언트 컴포넌트 표시
"use client";

// 실제 화면은 _app/errors에 있다.
export { GlobalErrorScreen as default } from "@/_app/errors/GlobalErrorScreen";
