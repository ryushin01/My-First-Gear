// DB 스키마(Drizzle). 테이블 정의, 상태 값 목록, 테이블 사이의 관계를 한곳에 모았다.
// 스키마를 바꾸면 pnpm --filter @mfg/db db:generate로 새 마이그레이션을 만들어 함께 커밋한다.
// 테이블 사이의 관계 정의(relations)와 SQL 조각(sql)
import { relations, sql } from "drizzle-orm";
// 열 종류별 생성 함수와 인덱스·기본 키 함수
import { boolean, date, index, integer, jsonb, pgTable, primaryKey, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

/** 상품 판매 정보 표(product_merch) */
export const productMerch = pgTable("product_merch", {
  // 상품 id는 카탈로그 코드의 id와 같은 문자열이다.
  productId: text("product_id").primaryKey(),
  // 지금 판매가(원)
  price: integer("price").notNull(),
  // 정가. 있으면 할인 표시를 한다.
  listPrice: integer("list_price"),
  // 재고 수량
  stock: integer("stock").notNull(),
  // 메인에 내세울 상품인지
  featured: boolean("featured").notNull().default(false),
  // 쇼핑몰에 보이는지(어드민에서 숨길 수 있음)
  visible: boolean("visible").notNull().default(true),
  // 마지막으로 바꾼 시각
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** 회원 표(users) */
export const users = pgTable("users", {
  // 자동으로 늘어나는 정수 id. 주문·후기 같은 쇼핑몰 표는 이 값을 가리킨다.
  id: serial("id").primaryKey(),
  // Auth.js 표가 가리키는 문자열 id. 새 회원이면 DB가 무작위 uuid를 만들어 넣는다.
  authId: text("auth_id")
    .notNull()
    .unique()
    .default(sql`gen_random_uuid()::text`),
  // 로그인 이메일(중복 불가)
  email: text("email").notNull().unique(),
  // 이메일 인증 시각(Auth.js 열)
  emailVerified: timestamp("email_verified", { withTimezone: true, mode: "date" }),
  // 화면에 보일 이름
  name: text("name").notNull(),
  // 프로필 이미지 주소(Auth.js 열)
  image: text("image"),
  // scrypt 해시. 비어 있으면 비밀번호 로그인 불가
  passwordHash: text("password_hash"),
  // 가입 시각
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** 주문 상태 값 목록(결제 완료 → 준비 → 조립 → 배송 → 완료, 취소). 어드민 화면과 질의가 같은 목록을 쓴다. */
export const orderStatuses = ["paid", "preparing", "assembling", "shipped", "delivered", "cancelled"] as const;
/** 목록에서 뽑은 문자열 유니온 타입 */
export type OrderStatus = (typeof orderStatuses)[number];

/** 주문 표(orders) */
export const orders = pgTable(
  "orders",
  {
    // 주문 번호(문자열)
    id: text("id").primaryKey(),
    // 주문한 회원. 비회원 주문은 비어 있고, 회원이 지워져도 주문은 남긴다(set null).
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    // 현재 상태. 값은 orderStatuses 중 하나
    status: text("status").$type<OrderStatus>().notNull().default("paid"),
    // 받는 사람 정보(이름·전화·이메일·주소·요청 사항)
    buyerName: text("buyer_name").notNull(),
    buyerPhone: text("buyer_phone").notNull(),
    buyerEmail: text("buyer_email").notNull().default(""),
    address: text("address").notNull(),
    memo: text("memo").notNull().default(""),
    // 결제 수단
    payment: text("payment").notNull(),
    // 상품 합계, 배송비, 총액(원)
    subtotal: integer("subtotal").notNull(),
    shipping: integer("shipping").notNull(),
    total: integer("total").notNull(),
    // PC 조립 서비스를 신청했는지
    assembly: boolean("assembly").notNull().default(false),
    // 결제 화면이 만든 제출 번호. 응답이 끊겨 다시 결제해도 같은 번호면 주문을 다시 만들지 않는다.
    submissionId: text("submission_id").unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  // 최신 주문 목록과 회원별 주문 조회가 빠르도록 인덱스를 둔다.
  (table) => [index("orders_created_at_idx").on(table.createdAt), index("orders_user_id_idx").on(table.userId)],
);

/** 주문 상품 줄 표(order_lines) */
export const orderLines = pgTable(
  "order_lines",
  {
    id: serial("id").primaryKey(),
    // 어느 주문의 줄인지. 주문이 지워지면 줄도 함께 지운다.
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    // 상품 id와 주문 당시의 이름·가격(나중에 상품이 바뀌어도 주문 내역은 그대로)
    itemId: text("item_id").notNull(),
    name: text("name").notNull(),
    price: integer("price").notNull(),
    // 수량
    quantity: integer("quantity").notNull(),
  },
  // 주문별로 줄을 빨리 찾는 인덱스
  (table) => [index("order_lines_order_id_idx").on(table.orderId)],
);

/** 주문 → 줄, 이력, 회원 관계(질의에서 한 번에 불러올 때 쓴다) */
export const ordersRelations = relations(orders, ({ many, one }) => ({
  lines: many(orderLines),
  events: many(orderEvents),
  user: one(users, { fields: [orders.userId], references: [users.id] }),
}));
/** 줄 → 주문 관계 */
export const orderLinesRelations = relations(orderLines, ({ one }) => ({
  order: one(orders, { fields: [orderLines.orderId], references: [orders.id] }),
}));

/** 상담 신청 상태 값 목록(신규, 연락함, 종료) */
export const consultStatuses = ["new", "contacted", "closed"] as const;
export type ConsultStatus = (typeof consultStatuses)[number];

/** 상담 신청 표(consult_requests) */
export const consultRequests = pgTable("consult_requests", {
  id: serial("id").primaryKey(),
  // 문의 대상 상품(없을 수 있음)
  productSlug: text("product_slug"),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  // 희망 상담 날짜
  preferredDate: date("preferred_date"),
  message: text("message").notNull().default(""),
  status: text("status").$type<ConsultStatus>().notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
/** 상품 후기. 회원 한 명이 상품마다 하나만 쓴다. */

export const reviews = pgTable(
  "reviews",
  {
    id: serial("id").primaryKey(),
    productId: text("product_id").notNull(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // 별점(1~5는 질의 함수에서 검사)
    rating: integer("rating").notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  // 회원·상품 조합을 유일하게 하고, 상품별 후기 조회용 인덱스를 둔다.
  (table) => [uniqueIndex("reviews_user_product_idx").on(table.userId, table.productId), index("reviews_product_idx").on(table.productId)],
);
/** 상품 Q&A. 답변은 어드민이 단다. */

export const questions = pgTable(
  "questions",
  {
    id: serial("id").primaryKey(),
    productId: text("product_id").notNull(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    // 답변은 달리기 전까지 비어 있다.
    answer: text("answer"),
    answeredAt: timestamp("answered_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("questions_product_idx").on(table.productId)],
);

/** 1:1 문의 분류 값 목록(주문, 배송, 조립, A/S, 기타) */
export const inquiryCategories = ["order", "delivery", "assembly", "as", "etc"] as const;
export type InquiryCategory = (typeof inquiryCategories)[number];
/** 1:1 문의. 작성한 회원과 어드민만 본다. */

export const inquiries = pgTable(
  "inquiries",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    category: text("category").$type<InquiryCategory>().notNull(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    answer: text("answer"),
    answeredAt: timestamp("answered_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("inquiries_user_idx").on(table.userId)],
);

/** 찜 목록 표(wishlists) */
export const wishlists = pgTable(
  "wishlists",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: text("product_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  // 회원·상품 조합 자체가 기본 키라 같은 상품을 두 번 찜할 수 없다.
  (table) => [primaryKey({ columns: [table.userId, table.productId] })],
);
/** 저장한 PC 견적. encoded는 /build?b= 주소에 쓰는 값과 같다. */

export const savedBuilds = pgTable(
  "saved_builds",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    // 견적을 주소에 담은 문자열
    encoded: text("encoded").notNull(),
    total: integer("total").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("saved_builds_user_idx").on(table.userId)],
);

/** 회원 → 주문 관계 */
export const usersRelations = relations(users, ({ many }) => ({ orders: many(orders) }));
/** 후기·질문·문의 → 작성자 관계 */
export const reviewsRelations = relations(reviews, ({ one }) => ({ user: one(users, { fields: [reviews.userId], references: [users.id] }) }));
export const questionsRelations = relations(questions, ({ one }) => ({ user: one(users, { fields: [questions.userId], references: [users.id] }) }));
export const inquiriesRelations = relations(inquiries, ({ one }) => ({ user: one(users, { fields: [inquiries.userId], references: [users.id] }) }));
/** 회원의 장바구니와 PC 견적. 로그인하면 다른 기기에서도 이어서 쓴다. */

/** 장바구니 한 줄: 상품 id와 수량 */
export type StoredCartLine = { productId: string; quantity: number };
/** PC 견적: 부품 종류별 상품 id와 선택한 서비스 목록 */
export type StoredBuild = { parts: Record<string, string>; services: string[] };

/** 회원 상태 표(member_states). 회원당 한 행 */
export const memberStates = pgTable("member_states", {
  userId: integer("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  // 장바구니(JSON, 기본은 빈 배열)
  cart: jsonb("cart").$type<StoredCartLine[]>().notNull().default([]),
  // PC 견적(JSON, 없을 수 있음)
  build: jsonb("build").$type<StoredBuild | null>(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
/**
 * 1.8.x까지 쓰던 로그인 세션. 1.9.0부터는 auth_sessions를 쓰고 이 테이블에는 새 행을 넣지 않는다.
 * 배포하는 동안 이전 배포가 계속 읽을 수 있게 이번 버전에서는 남겨 두고(남은 행은 7일 안에 만료되어 정리됨) 다음 버전에서 지운다.
 */

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("sessions_user_idx").on(table.userId)],
);
/** 시도 기록(로그인·비회원 주문 조회·상담 신청·가입 제한). key는 "member:이메일|IP", "lookup:IP" 같은 문자열의 해시다. */

export const loginAttempts = pgTable(
  "login_attempts",
  {
    id: serial("id").primaryKey(),
    key: text("key").notNull(),
    // 성공했는지 여부
    ok: boolean("ok").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  // 같은 key의 최근 기록을 빨리 세려고 (key, 시각) 인덱스를 둔다.
  (table) => [index("login_attempts_key_idx").on(table.key, table.createdAt)],
);
/** 재입고 알림 신청 */

export const restockRequests = pgTable(
  "restock_requests",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: text("product_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.productId] })],
);
/** 주문 상태 이력 (배송 단계 타임라인) */

export const orderEvents = pgTable(
  "order_events",
  {
    id: serial("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    // 그 시점에 바뀐 상태
    status: text("status").$type<OrderStatus>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("order_events_order_idx").on(table.orderId)],
);

/** 이력 → 주문 관계 */
export const orderEventsRelations = relations(orderEvents, ({ one }) => ({
  order: one(orders, { fields: [orderEvents.orderId], references: [orders.id] }),
}));
/**
 * Auth.js(@auth/drizzle-adapter) 테이블. 열 이름(TS 키)은 어댑터가 정한 이름을 따른다.
 * 비밀번호 로그인(Credentials)은 JWT 세션이라 어댑터가 쓰지 않고, 로그아웃·데모 초기화로 바로 끊을 수 있게
 * 로그인마다 auth_sessions에 행을 하나 두고 JWT에는 그 토큰만 담는다(entities/member/api/auth.ts).
 * 외부 로그인 계정(OAuth). 지금은 공급자를 넣지 않아 비어 있다.
 */

export const authAccounts = pgTable(
  "auth_accounts",
  {
    // users.authId(문자열)를 가리킨다. 정수 id가 아니다.
    userId: text("user_id")
      .notNull()
      .references(() => users.authId, { onDelete: "cascade" }),
    type: text("type").$type<"email" | "oauth" | "oidc" | "webauthn">().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    // 아래 토큰·만료 열은 어댑터가 정한 snake_case 이름을 그대로 쓴다.
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (table) => [primaryKey({ columns: [table.provider, table.providerAccountId] }), index("auth_accounts_user_idx").on(table.userId)],
);
/** 로그인 세션. 행을 지우면 그 세션의 JWT 쿠키는 바로 무효가 된다. */

export const authSessions = pgTable(
  "auth_sessions",
  {
    sessionToken: text("session_token").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.authId, { onDelete: "cascade" }),
    expires: timestamp("expires", { withTimezone: true, mode: "date" }).notNull(),
  },
  (table) => [index("auth_sessions_user_idx").on(table.userId)],
);
/** 이메일 인증 토큰(Auth.js). 지금은 메일 발송을 하지 않아 비어 있다. */

export const authVerificationTokens = pgTable(
  "auth_verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { withTimezone: true, mode: "date" }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.identifier, table.token] })],
);
