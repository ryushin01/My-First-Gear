// Next 이미지 컴포넌트
import Image from "next/image";

/** 로고(트로피 아이콘). 이름은 감싼 링크의 aria-label이 제공합니다. */
export function Wordmark() {
  // 이름은 링크가 제공하므로 alt를 비워 두고(장식), 44px 크기로 그린다.
  return <Image src="/brand/logo.png" alt="" width={44} height={44} className="block size-11" />;
}
