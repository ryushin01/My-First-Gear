// 구매 상담 상태의 화면 이름
// DB의 상담 상태 타입
import type { ConsultStatus } from "@mfg/db";

/** 상태 값마다 화면에 보일 이름(새 신청, 연락함, 종료). 모든 상태가 빠짐없이 있어야 타입이 통과한다. */
export const consultStatusLabel: Record<ConsultStatus, string> = { new: "새 신청", contacted: "연락함", closed: "종료" };
