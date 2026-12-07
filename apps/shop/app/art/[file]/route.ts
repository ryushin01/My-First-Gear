// 상품 그림 파일(/art/<이름>.svg) 라우트. 빌드할 때 상품마다 미리 만든다.
// GET과 만들 파일 목록(generateStaticParams)을 _app/art에서 다시 내보낸다.
export { GET, generateStaticParams } from "@/_app/art/artFile";
