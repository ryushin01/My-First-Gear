"use client";

import { useState } from "react";
import { DEFAULT_PRIMARY_LABEL, GearArt, viewFileName, type ArtView } from "@mfg/gear-art";

/**
 * 상품 그림. 구도가 둘 이상(대표 + 더 있는 구도)일 때만 구도 선택 버튼을 보인다.
 * 버튼은 상태를 aria-pressed로 알리고, 바뀐 뒤에는 role="status"로 어느 구도가 보이는지 알려 준다.
 * `views`는 대표 그림 말고 더 있는 구도(등록부 `artViews`), `primaryLabel`은 대표 그림의 이름이다.
 */
export function ArtViewer({
  slug,
  name,
  views = [],
  primaryLabel = DEFAULT_PRIMARY_LABEL,
}: {
  slug: string;
  name: string;
  views?: readonly ArtView[];
  primaryLabel?: string;
}) {
  // id가 null이면 대표 그림
  const options: readonly { id: string | null; label: string }[] = [{ id: null, label: primaryLabel }, ...views];
  const [selected, setSelected] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const multiple = options.length > 1;
  const current = options.find((option) => option.id === selected) ?? options[0];
  return (
    <>
      <GearArt
        slug={current.id === null ? slug : viewFileName(slug, current.id)}
        label={multiple ? `${name} ${current.label}` : `${name} 그림`}
        className="h-4/5 w-4/5"
        priority
      />
      {multiple && (
        <div role="group" aria-label="그림 구도" className="absolute right-4 bottom-3 flex max-w-[calc(100%-2rem)] flex-wrap justify-end gap-2">
          {options.map((option) => (
            <button
              key={option.id ?? "primary"}
              type="button"
              aria-pressed={current.id === option.id}
              onClick={() => {
                setSelected(option.id);
                setMessage(`${option.label} 구도를 보여 줍니다.`);
              }}
              className="min-h-11 min-w-11 rounded-md border border-white/30 px-4 text-sm hover:border-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream aria-pressed:border-cream aria-pressed:bg-cream aria-pressed:text-ink"
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
      {multiple && (
        <p role="status" className="sr-only">
          {message}
        </p>
      )}
    </>
  );
}
