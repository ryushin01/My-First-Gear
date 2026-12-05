import type { Metadata } from "next";
import { Suspense } from "react";
import { CrtScreen } from "@/widgets/crt-screen";
import { MyContent } from "./MyContent";

export const myMetadata: Metadata = { title: "마이페이지", robots: { index: false } };

export function MyPage() {
  return (
    <CrtScreen source="MY CHANNEL">
      <Suspense fallback={<p className="py-24 text-center font-mono text-xs uppercase text-label">Tuning…</p>}>
        <MyContent />
      </Suspense>
    </CrtScreen>
  );
}
