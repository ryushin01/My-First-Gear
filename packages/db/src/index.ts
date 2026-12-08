// @mfg/db 패키지의 공개 API. 연결, 스키마, 질의 함수를 여기서만 내보낸다.
// 서버 전용 코드(DB 접속)가 들어 있어 브라우저 번들에 들어가지 않게 서버 컴포넌트·서버 액션에서만 가져온다.
// 연결과 DB 모드(설정한 DB / 데모 DB / 없음) 관련.
export { createDb, databaseMode, demoDatabaseEnabled, getDb, hasDatabase, resolveConnectionString, warmDemoDb } from "./client";
export type { DatabaseMode, Db } from "./client";
// 스키마(테이블 정의)와 상태 값 목록(orderStatuses 등)은 모두 내보낸다.
export * from "./schema";
// 상품 판매 정보(가격·재고·노출).
export { applyMerch, listMerch, seedMerch, updateMerch } from "./merch";
export type { Merch, MerchPatch } from "./merch";
// 주문.
export {
  dashboardStats,
  findOrderForBuyer,
  getOrder,
  listOrders,
  CANCELLABLE,
  cancelOrderByUser,
  OrderError,
  placeOrder,
  updateOrderStatus,
} from "./orders";
export type { Order, OrderEvent, OrderLine, OrderWithLines, PlaceOrderInput, StatusChange } from "./orders";
// 상담 신청.
export { createConsult, listConsults, updateConsultStatus } from "./consults";
export type { ConsultRequest } from "./consults";
// 데모 데이터 초기화와 첫 주문 시드.
export { resetDemoData } from "./reset";
export { seedDemoOrders } from "./demoOrders";
// Auth.js 어댑터.
export { authUsersView, createAuthAdapter } from "./authAdapter";
// 회원 가입·로그인·비밀번호.
export { authenticate, AuthError, createUser, getUser, hashPassword, listMembers, verifyPassword } from "./auth";
export type { PublicUser } from "./auth";
// 후기·질문·문의.
export {
  answerInquiry,
  answerQuestion,
  CommunityError,
  countUnanswered,
  createInquiry,
  createQuestion,
  createReview,
  listInquiriesByUser,
  listInquiriesForAdmin,
  listQuestions,
  listQuestionsForAdmin,
  listReviews,
  maskName,
  reviewStats,
} from "./community";
// 로그인 시도 제한(무차별 대입 방지)의 타입.
export type { AttemptKind, RateLimit } from "./member";
// 마이페이지: 주문 목록, 찜, 저장한 견적.
export { deleteSavedBuild, isWished, listOrdersByUser, listSavedBuilds, listWishlist, saveBuild, toggleWish } from "./mypage";
// 데모 회원 정보.
export { DEMO_MEMBER } from "./seed";
// 세션, 회원 장바구니·견적 동기화, 재입고 알림, 시도 제한.
export {
  attemptKey,
  cancelRestock,
  createSession,
  deleteSession,
  getMemberState,
  getSessionMember,
  getSessionUser,
  hasRestockRequest,
  isLockedOut,
  listRestockByUser,
  LOGIN_MAX_FAILURES,
  LOGIN_WINDOW_MINUTES,
  purgeStaleRecords,
  RATE_LIMITS,
  recordAttempt,
  releaseAttempt,
  reserveAttempt,
  requestRestock,
  restockCounts,
  saveMemberBuild,
  saveMemberCart,
} from "./member";
