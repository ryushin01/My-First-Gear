// 어드민 화면용 표시 형식 함수
/** 숫자를 천 단위 쉼표로 쓰는 한국식 형식 */
const won = new Intl.NumberFormat("ko-KR");
/** 날짜·시간을 한국 표준시로 "2026. 12. 8. 오후 3:04"처럼 쓰는 형식 */
const dateTime = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Seoul" });

/** 원 단위 금액: 12,000원 */
export const formatWon = (value: number) => `${won.format(value)}원`;
/** Date 또는 날짜 문자열을 날짜·시간 글자로 */
export const formatDateTime = (value: Date | string) => dateTime.format(new Date(value));
