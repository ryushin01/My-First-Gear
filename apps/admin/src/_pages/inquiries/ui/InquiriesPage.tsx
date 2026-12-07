// 요청 때마다 실행되게 하는 Next 함수
import { connection } from "next/server";
// 상품 이름 찾기
import { getProductById } from "@mfg/catalog";
// 문의·질문 목록 질의
import { getDb, listInquiriesForAdmin, listQuestionsForAdmin } from "@mfg/db";
// 답변 폼
import { AnswerForm } from "./AnswerForm";
// 날짜 표시 형식
import { formatDateTime } from "@/shared/lib";
// 어드민 공통 틀
import { AdminShell } from "@/widgets/admin-shell";

/** 문의 분류 값의 화면 이름 */
const categoryLabel: Record<string, string> = { order: "주문·결제", delivery: "배송", assembly: "조립 서비스", as: "A/S", etc: "기타" };

/** 문의·질문 화면(서버 컴포넌트) */
export async function InquiriesPage() {
  // 요청마다 DB를 읽는다.
  await connection();
  const db = getDb();
  // 두 목록을 동시에 읽는다.
  const [inquiries, questions] = await Promise.all([listInquiriesForAdmin(db), listQuestionsForAdmin(db)]);

  return (
    // 어드민 틀 안에 그린다.
    <AdminShell title="문의" label="Inquiries">
      {/* 1:1 문의 구역 */}
      <section className="mb-6" aria-labelledby="inquiries-title">
        <h2 id="inquiries-title" className="title is-5">
          {/* 제목 옆에 답변 대기 개수를 태그로 보인다. */}
          1:1 문의 <span className="tag is-warning is-light">답변 대기 {inquiries.filter((i) => !i.answer).length}</span>
        </h2>
        {/* 문의가 없으면 안내 문구 */}
        {inquiries.length === 0 ? (
          <p>1:1 문의가 없습니다.</p>
        ) : (
          // 문의마다 박스 하나
          inquiries.map((inquiry) => (
            <article key={inquiry.id} className="box">
              {/* 분류, 작성자(이름·이메일), 작성 시각 */}
              <p className="is-size-7 has-text-grey-dark">
                [{categoryLabel[inquiry.category] ?? inquiry.category}] {inquiry.userName} ({inquiry.userEmail}) · {formatDateTime(inquiry.createdAt)}
              </p>
              {/* 문의 제목 */}
              <h3 className="title is-6 mt-1 mb-2">{inquiry.title}</h3>
              {/* 줄바꿈을 그대로 보인다. */}
              <p className="mb-3" style={{ whiteSpace: "pre-line" }}>
                {inquiry.body}
              </p>
              {/* 답변 폼. 이미 단 답변이 있으면 채워서 보인다. */}
              <AnswerForm kind="inquiry" id={inquiry.id} label={`“${inquiry.title}” 답변`} defaultValue={inquiry.answer} />
            </article>
          ))
        )}
      </section>

      {/* 상품 Q&A 구역 */}
      <section aria-labelledby="questions-title">
        <h2 id="questions-title" className="title is-5">
          상품 Q&amp;A <span className="tag is-warning is-light">답변 대기 {questions.filter((q) => !q.answer).length}</span>
        </h2>
        {/* 질문이 없으면 안내 문구 */}
        {questions.length === 0 ? (
          <p>상품 질문이 없습니다.</p>
        ) : (
          // 질문마다 박스 하나
          questions.map((question) => (
            <article key={question.id} className="box">
              <p className="is-size-7 has-text-grey-dark">
                {/* 상품 이름, 작성자, 작성 시각 */}
                {getProductById(question.productId)?.name ?? question.productId} · {question.userName} · {formatDateTime(question.createdAt)}
              </p>
              {/* 질문 내용 */}
              <p className="my-2">{question.body}</p>
              {/* 답변 폼 */}
              <AnswerForm kind="question" id={question.id} label={`${question.userName}님 질문 답변`} defaultValue={question.answer} />
            </article>
          ))
        )}
      </section>
    </AdminShell>
  );
}
