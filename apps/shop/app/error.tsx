// 라우트 오류 화면(error boundary). Next가 클라이언트 컴포넌트를 요구한다.
// 클라이언트 컴포넌트 표시
"use client";

// 실제 화면은 _app/errors에 있다.
export { ErrorScreen as default } from "@/_app/errors/ErrorScreen";
