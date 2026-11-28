"use client";

import { useState } from "react";
import { GearArt } from "@mfg/gear-art";

type View = "front" | "rear";

const LABEL: Record<View, string> = { front: "앞면", rear: "후면" };

/**
 * 상품 그림. 후면 그림이 있는 상품에만 앞면/후면 전환 버튼을 보인다.
 * 버튼은 상태를 aria-pressed로 알리고, 바뀐 뒤에는 role="status"로 어느 면이 보이는지 알려 준다.
 */
export function ArtViewer({ slug, name, rear }: { slug: string; name: string; rear: boolean }) {
  const [view, setView] = useState<View>("front");
  const showing = rear ? view : "front";
  const [message, setMessage] = useState("");
  return (
    <>
      <GearArt
        slug={showing === "rear" ? `${slug}-rear` : slug}
        label={showing === "rear" ? `${name} 후면 그림` : `${name} 그림`}
        className="h-4/5 w-4/5"
        priority
      />
      {rear && (
        <div className="absolute right-4 bottom-3 flex gap-2">
          {(["front", "rear"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={showing === v}
              onClick={() => {
                setView(v);
                setMessage(`${LABEL[v]} 그림을 보여 줍니다.`);
              }}
              className="min-h-11 min-w-11 rounded-md border border-white/30 px-4 text-sm hover:border-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream aria-pressed:border-cream aria-pressed:bg-cream aria-pressed:text-ink"
            >
              {LABEL[v]}
            </button>
          ))}
        </div>
      )}
      {rear && (
        <p role="status" className="sr-only">
          {message}
        </p>
      )}
    </>
  );
}
