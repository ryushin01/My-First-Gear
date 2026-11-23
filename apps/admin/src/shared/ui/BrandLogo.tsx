import Image from "next/image";

/** Vercel 무료 이미지 최적화 한도(402)로 로고가 깨지지 않게, 작은 원본 파일을 최적화 없이 그대로 보낸다. */
export function BrandLogo({ alt, size, className }: { alt: string; size: number; className?: string }) {
  return <Image src="/brand/logo.png" alt={alt} width={size} height={size} className={className} unoptimized />;
}
