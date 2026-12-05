"use client";

// 정적 데모 빌드: DB가 브라우저에 있으므로 원래 서버 페이지(InquiriesPage.tsx)를 브라우저에서 돌려 그린다.
import { clientPage } from "@/shared/ui/static-demo";
import { InquiriesPage as render } from "./InquiriesPage";

export const InquiriesPage = clientPage(render, () => undefined);
