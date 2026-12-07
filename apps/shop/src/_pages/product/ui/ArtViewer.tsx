// 클릭·키 입력을 쓰는 클라이언트 컴포넌트
"use client";

// 상태·참조 훅과 키보드 이벤트 타입
import { useRef, useState, type KeyboardEvent } from "react";
// 대표 이름 기본값, 그림, 구도 파일 이름 함수와 타입
import { DEFAULT_PRIMARY_LABEL, GearArt, viewFileName, type ArtView } from "@mfg/gear-art";
// 그림 화면 전환
import { ArtTransition } from "@/entities/product";

/** 썸네일 크기(40px) */
const THUMB = 40;

/**
 * 상품 그림 갤러리. 큰 그림 하나(선택한 구도)와, 구도가 둘 이상(대표 + 더 있는 구도)일 때만 썸네일 줄을 보인다.
 * 구도가 하나뿐이면 큰 그림만 나와 예전과 똑같다.
 * 썸네일은 그 구도의 그림 파일을 작게 보여 주는 버튼이고 상태를 aria-pressed로 알리며, Tab·Enter·Space와 좌우 화살표로 쓴다.
 * 바뀐 뒤에는 role="status"로 어느 구도가 보이는지 알린다.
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
  // 대표 그림과 더 있는 구도를 한 목록으로 만든다. id가 null이면 대표 그림
  const options: readonly { id: string | null; label: string }[] = [{ id: null, label: primaryLabel }, ...views];
  // 선택한 구도(처음에는 대표)
  const [selected, setSelected] = useState<string | null>(null);
  // 바뀐 뒤 알릴 문구
  const [message, setMessage] = useState("");
  // 썸네일 버튼들(화살표 키로 옮길 때 쓴다)
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  // 구도가 둘 이상인지
  const multiple = options.length > 1;
  // 선택한 구도의 항목
  const current = options.find((option) => option.id === selected) ?? options[0];
  // 구도의 그림 파일 이름(대표는 slug 그대로)
  const fileOf = (id: string | null) => (id === null ? slug : viewFileName(slug, id));

  // 좌우 화살표로 썸네일 사이를 옮긴다(처음과 끝은 이어진다).
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    thumbs.current[(index + step + options.length) % options.length]?.focus();
  };

  return (
    <>
      {/* 큰 그림은 목록 카드의 그림과 이어지게 감싼다. */}
      <ArtTransition slug={slug}>
        <GearArt
          slug={fileOf(current.id)}
          // 구도가 여럿이면 구도 이름을 그림 설명에 넣는다.
          label={multiple ? `${name} ${current.label}` : `${name} 그림`}
          className={multiple ? "h-[68%] w-[68%] -translate-y-4" : "h-4/5 w-4/5"}
          priority
        />
      </ArtTransition>
      {/* 구도가 여럿일 때만 썸네일 줄을 보인다. */}
      {multiple && (
        // 이름을 가진 버튼 묶음
        <div role="group" aria-label="그림 구도" className="absolute right-4 bottom-10 left-4 flex justify-center gap-2 overflow-x-auto">
          {options.map((option, index) => (
            <button
              key={option.id ?? "primary"}
              ref={(el) => {
                // React 19: ref 콜백이 정리 함수를 돌려주면 버튼이 사라질 때 불러 준다.
                thumbs.current[index] = el;
                return () => {
                  thumbs.current[index] = null;
                };
              }}
              type="button"
              // 버튼 이름에 상품과 구도를 넣는다.
              aria-label={`${name} ${option.label} 보기`}
              // 선택한 구도의 버튼만 눌림 상태다.
              aria-pressed={current.id === option.id}
              onKeyDown={(event) => onKeyDown(event, index)}
              // 누르면 구도를 바꾸고 안내 문구를 정한다.
              onClick={() => {
                setSelected(option.id);
                setMessage(`${option.label} 그림을 보여 줍니다.`);
              }}
              className="flex min-h-11 min-w-11 shrink-0 flex-col items-center gap-0.5 rounded-md border border-white/30 px-2 py-1 text-[11px] hover:border-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream aria-pressed:border-cream aria-pressed:bg-cream aria-pressed:text-ink"
              // 썸네일: 고정 크기로 자리를 잡아 화면이 밀리지 않고, 화면에 다가올 때 받는다. 장식이라 이름은 버튼이 맡는다.
            >
              <GearArt slug={fileOf(option.id)} width={THUMB} height={THUMB} className="size-10 rounded-sm bg-black" />
              <span aria-hidden="true">{option.label}</span>
            </button>
          ))}
        </div>
      )}
      {/* 바뀐 구도를 보조기기에만 알린다. */}
      {multiple && (
        <p role="status" className="sr-only">
          {message}
        </p>
      )}
    </>
  );
}
