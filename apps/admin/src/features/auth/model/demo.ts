/** 포트폴리오 데모용 비밀번호. 운영에서는 MFG_ADMIN_PASSWORD로 바꾼다. */
export const DEMO_PASSWORD_HINT = "demo-admin";

/** 데모 비밀번호를 쓰는 중인지(MFG_ADMIN_PASSWORD가 없거나 데모 값). 이때만 화면에 비밀번호를 알리고 "데모로 둘러보기"를 보인다. */
export function usesDemoPassword(): boolean {
  // 환경 변수가 비었거나 데모 값과 같으면 true
  return !process.env.MFG_ADMIN_PASSWORD || process.env.MFG_ADMIN_PASSWORD === DEMO_PASSWORD_HINT;
}
