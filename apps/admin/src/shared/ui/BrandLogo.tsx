// Next 이미지 컴포넌트
import Image from "next/image";

/** Vercel 무료 이미지 최적화 한도(402)로 로고가 깨지지 않게, 작은 원본 파일을 최적화 없이 그대로 보낸다. */
export function BrandLogo({ alt, size, className }: { alt: string; size: number; className?: string }) {
  // unoptimized로 /_next/image를 거치지 않고 /brand/logo.png를 바로 가리킨다.
  return <Image src="/brand/logo.png" alt={alt} width={size} height={size} className={className} unoptimized />;
}
