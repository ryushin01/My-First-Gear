import { relations, sql } from "drizzle-orm";
import { boolean, date, index, integer, jsonb, pgTable, primaryKey, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

/**
 * 상품의 판매 정보. 상품 설명, 사양, 그림은 @mfg/catalog 코드에 있고
 * 어드민에서 바꾸는 값(가격, 재고, 노출)만 DB에 둔다.
 */
export const productMerch = pgTable("product_merch", {
  productId: text("product_id").primaryKey(),
  price: integer("price").notNull(),
  listPrice: integer("list_price"),
  stock: integer("stock").notNull(),
  featured: boolean("featured").notNull().default(false),
  visible: boolean("visible").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * 쇼핑몰 회원. 비밀번호는 scrypt 해시로만 저장한다.
 * auth_id·email_verified·image는 Auth.js(Drizzle 어댑터)가 보는 회원 열이다(authTables.ts).
 * 주문·후기 등은 그대로 정수 id를 가리키고, Auth.js 테이블은 문자열 auth_id를 가리킨다.
 * password_hash가 비어 있는 회원은 비밀번호 로그인을 할 수 없다(나중에 OAuth로 가입한 회원 자리).
 */
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  authId: text("auth_id")
    .notNull()
    .unique()
    .default(sql`gen_random_uuid()::text`),
  email: text("email").notNull().unique(),
  emailVerified: timestamp("email_verified", { withTimezone: true, mode: "date" }),
  name: text("name").notNull(),
  image: text("image"),
  passwordHash: text("password_hash"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orderStatuses = ["paid", "preparing", "assembling", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export const orders = pgTable(
  "orders",
  {
    id: text("id").primaryKey(),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    status: text("status").$type<OrderStatus>().notNull().default("paid"),
    buyerName: text("buyer_name").notNull(),
    buyerPhone: text("buyer_phone").notNull(),
    buyerEmail: text("buyer_email").notNull().default(""),
    address: text("address").notNull(),
    memo: text("memo").notNull().default(""),
    payment: text("payment").notNull(),
    subtotal: integer("subtotal").notNull(),
    shipping: integer("shipping").notNull(),
    total: integer("total").notNull(),
    assembly: boolean("assembly").notNull().default(false),
    /** 결제 화면이 만든 제출 번호. 응답이 끊겨 다시 결제해도 같은 번호면 주문을 다시 만들지 않는다. */
    submissionId: text("submission_id").unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("orders_created_at_idx").on(table.createdAt), index("orders_user_id_idx").on(table.userId)],
);

export const orderLines = pgTable(
  "order_lines",
  {
    id: serial("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    itemId: text("item_id").notNull(),
    name: text("name").notNull(),
    price: integer("price").notNull(),
    quantity: integer("quantity").notNull(),
  },
  (table) => [index("order_lines_order_id_idx").on(table.orderId)],
);

export const ordersRelations = relations(orders, ({ many, one }) => ({
  lines: many(orderLines),
  events: many(orderEvents),
  user: one(users, { fields: [orders.userId], references: [users.id] }),
}));
export const orderLinesRelations = relations(orderLines, ({ one }) => ({
  order: one(orders, { fields: [orderLines.orderId], references: [orders.id] }),
}));

export const consultStatuses = ["new", "contacted", "closed"] as const;
export type ConsultStatus = (typeof consultStatuses)[number];

export const consultRequests = pgTable("consult_requests", {
  id: serial("id").primaryKey(),
  productSlug: text("product_slug"),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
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
    rating: integer("rating").notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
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
    answer: text("answer"),
    answeredAt: timestamp("answered_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("questions_product_idx").on(table.productId)],
);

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

export const wishlists = pgTable(
  "wishlists",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: text("product_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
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
    encoded: text("encoded").notNull(),
    total: integer("total").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("saved_builds_user_idx").on(table.userId)],
);

export const usersRelations = relations(users, ({ many }) => ({ orders: many(orders) }));
export const reviewsRelations = relations(reviews, ({ one }) => ({ user: one(users, { fields: [reviews.userId], references: [users.id] }) }));
export const questionsRelations = relations(questions, ({ one }) => ({ user: one(users, { fields: [questions.userId], references: [users.id] }) }));
export const inquiriesRelations = relations(inquiries, ({ one }) => ({ user: one(users, { fields: [inquiries.userId], references: [users.id] }) }));

/** 회원의 장바구니와 PC 견적. 로그인하면 다른 기기에서도 이어서 쓴다. */
export type StoredCartLine = { productId: string; quantity: number };
export type StoredBuild = { parts: Record<string, string>; services: string[] };

export const memberStates = pgTable("member_states", {
  userId: integer("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  cart: jsonb("cart").$type<StoredCartLine[]>().notNull().default([]),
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
    ok: boolean("ok").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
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
    status: text("status").$type<OrderStatus>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("order_events_order_idx").on(table.orderId)],
);

export const orderEventsRelations = relations(orderEvents, ({ one }) => ({
  order: one(orders, { fields: [orderEvents.orderId], references: [orders.id] }),
}));

// Auth.js(@auth/drizzle-adapter) 테이블. 열 이름(TS 키)은 어댑터가 정한 이름을 따른다.
// 비밀번호 로그인(Credentials)은 JWT 세션이라 어댑터가 쓰지 않고, 로그아웃·데모 초기화로 바로 끊을 수 있게
// 로그인마다 auth_sessions에 행을 하나 두고 JWT에는 그 토큰만 담는다(entities/member/api/auth.ts).

/** 외부 로그인 계정(OAuth). 지금은 공급자를 넣지 않아 비어 있다. */
export const authAccounts = pgTable(
  "auth_accounts",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.authId, { onDelete: "cascade" }),
    type: text("type").$type<"email" | "oauth" | "oidc" | "webauthn">().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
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
