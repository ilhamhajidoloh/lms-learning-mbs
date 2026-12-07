import React from "react";
import type { QuizQuestion } from "../../context/UserContext";
import { calculateQuestionScore, getQuestionCorrectIndices } from "@/lib/quizScoring";
import { lg } from "../../components/ledger";

interface QuizReviewItemProps {
  question: QuizQuestion;
  questionIndex: number;
  studentAnswer: number | number[] | string | Record<number, number> | undefined;
  showCorrectAnswer: boolean;
  showScore?: boolean;
  earnedPoints?: number;
  isTeacher?: boolean;
  teacherComment?: string;
}

export function QuizReviewItem({
  question,
  questionIndex,
  studentAnswer,
  showCorrectAnswer,
  showScore = true,
  earnedPoints,
  isTeacher = false,
  teacherComment,
}: QuizReviewItemProps) {
  const qType = question.questionType || "multiple_choice";
  const pts = question.points !== undefined ? question.points : 1;

  const scoreResult = calculateQuestionScore(question, studentAnswer);
  const hasManualScore = typeof earnedPoints === "number" && Number.isFinite(earnedPoints);
  const displayEarned = hasManualScore ? earnedPoints : scoreResult.score;
  const isGraded = hasManualScore || scoreResult.isCorrect !== null;

  const isCorrect = scoreResult.isCorrect !== null
    ? scoreResult.isCorrect
    : (hasManualScore ? displayEarned >= pts : null);

  const isPartial = scoreResult.isPartial || (hasManualScore && displayEarned > 0 && displayEarned < pts);

  let answerDisplay = scoreResult.studentAnswerText;
  let correctAnswerDisplay = scoreResult.correctAnswerText;

  if (qType === "essay") {
    if (typeof studentAnswer === "string") {
      answerDisplay = studentAnswer || "ไม่ได้ตอบ";
    }
    correctAnswerDisplay = question.correctAnswer
      ? `แนวทางเฉลย: ${question.correctAnswer}`
      : (isGraded ? `ผู้สอนตรวจให้คะแนนแล้ว (${displayEarned.toFixed(2)} / ${pts} คะแนน)` : "รอผู้สอนตรวจให้คะแนน");
  } else if (qType === "fill_blank" && !question.correctAnswer?.trim()) {
    correctAnswerDisplay = isGraded
      ? `ผู้สอนตรวจให้คะแนนแล้ว (${displayEarned.toFixed(2)} / ${pts} คะแนน)`
      : "รอผู้สอนตรวจให้คะแนน";
  }

  // Marked-paper cues: a glyph and a word as well as a colour.
  const marked = showCorrectAnswer && isGraded;
  const outcome = !marked
    ? null
    : isCorrect
      ? { glyph: "✓", label: "ถูกต้อง", color: lg.accent }
      : isPartial
        ? { glyph: "◐", label: "ได้คะแนนบางส่วน", color: lg.ink2 }
        : { glyph: "✗", label: "ไม่ถูกต้อง", color: lg.danger };

  const typeLabel =
    qType === "multiple_choice"
      ? (getQuestionCorrectIndices(question).length > 1 ? "ปรนัย (หลายคำตอบ)" : "ปรนัย")
      : qType === "fill_blank"
        ? "เติมคำ"
        : qType === "matching"
          ? "จับคู่"
          : "อัตนัย";

  return (
    <article
      className="lg-enter space-y-4 p-5"
      style={{
        backgroundColor: lg.surface,
        border: `1px solid ${lg.line}`,
        borderLeft: `3px solid ${outcome ? outcome.color : lg.line}`,
        borderRadius: 6,
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="num text-[13px] font-medium" style={{ color: lg.accent }}>
            ข้อ {String(questionIndex + 1).padStart(2, "0")}
          </span>
          <span className="num rounded-[3px] px-1.5 text-xs" style={{ border: `1px solid ${lg.line}`, color: lg.ink2 }}>
            {typeLabel}
          </span>
        </div>
        <div className="num flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
          {outcome && (
            <span style={{ color: outcome.color, fontWeight: 500 }}>
              <span aria-hidden="true">{outcome.glyph} </span>{outcome.label}
            </span>
          )}
          {!isGraded && !isTeacher && <span style={{ color: lg.muted }}>รอผู้สอนตรวจ</span>}
          {showScore && (
            <span style={{ color: lg.ink2 }}>
              {isGraded
                ? `${displayEarned.toFixed(2)} / ${pts} คะแนน`
                : isTeacher
                  ? `${pts} คะแนน`
                  : `รอตรวจ / ${pts} คะแนน`}
            </span>
          )}
        </div>
      </div>

      <h3 className="m-0 text-[17px] font-normal leading-relaxed" style={{ color: lg.ink }}>
        {question.question}
      </h3>

      {/* Student answer */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="num m-0 text-xs" style={{ color: lg.muted }}>
            {isTeacher ? "คำตอบที่นักเรียนส่ง" : "คำตอบของคุณ"}
          </p>
          {showCorrectAnswer && scoreResult.detailText && (
            <span className="num text-xs" style={{ color: lg.ink2 }}>{scoreResult.detailText}</span>
          )}
        </div>
        {qType === "essay" ? (
          <div
            className="mt-1.5 whitespace-pre-wrap px-3 py-2.5 text-[15px] leading-relaxed"
            style={{ border: `1px solid ${lg.lineSoft}`, borderRadius: 4, backgroundColor: lg.ground, color: lg.ink }}
          >
            {typeof studentAnswer === "string" && studentAnswer.trim()
              ? studentAnswer
              : <em style={{ color: lg.muted }}>ไม่ได้ตอบ</em>}
          </div>
        ) : (
          <p
            className="mb-0 mt-1 text-[15px]"
            style={{ color: outcome ? outcome.color : lg.ink2, fontWeight: outcome ? 500 : 400 }}
          >
            {answerDisplay}
          </p>
        )}
      </div>

      {/* Matching breakdown */}
      {qType === "matching" && typeof studentAnswer === "object" && !Array.isArray(studentAnswer) && question.matchingPairs && (
        <div>
          <p className="num m-0 pb-1 text-xs" style={{ color: lg.muted }}>
            {showCorrectAnswer ? "รายละเอียดการจับคู่" : "คู่ที่คุณเลือก"}
          </p>
          <div style={{ borderTop: `1px solid ${lg.ink}` }}>
            {question.matchingPairs.map((pair, i) => {
              const userMatchedRight = studentAnswer[i];
              const pairCorrect = userMatchedRight === i;
              const matchedRight = typeof userMatchedRight === "number"
                ? question.matchingPairs![userMatchedRight]?.right
                : undefined;
              const pairColor = !showCorrectAnswer ? lg.ink2 : pairCorrect ? lg.accent : lg.danger;

              return (
                <div
                  key={i}
                  className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2 text-sm"
                  style={{ borderBottom: `1px solid ${lg.lineSoft}`, color: pairColor }}
                >
                  <span>
                    {showCorrectAnswer && <span aria-hidden="true" className="num mr-2">{pairCorrect ? "✓" : "✗"}</span>}
                    <span className="num mr-2" style={{ color: lg.muted }}>{i + 1}</span>
                    {pair.left} <span aria-hidden="true">→</span> {matchedRight ?? "ไม่ได้จับคู่"}
                  </span>
                  {showCorrectAnswer && !pairCorrect && (
                    <span className="num text-xs" style={{ color: lg.ink2 }}>เฉลย: {pair.right}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Correct answer */}
      {showCorrectAnswer && qType !== "matching" && (
        <div>
          <p className="num m-0 text-xs" style={{ color: lg.muted }}>
            {qType === "essay" ? "แนวทางคำตอบ / เกณฑ์เฉลย" : "คำตอบที่ถูกต้อง"}
          </p>
          <p className="mb-0 mt-1 text-[15px] font-medium" style={{ color: lg.accent }}>{correctAnswerDisplay}</p>
        </div>
      )}

      {/* Explanation */}
      {showCorrectAnswer && question.explanation && (
        <div className="px-4 py-3" style={{ borderLeft: `2px solid ${lg.accent}`, backgroundColor: lg.selected }}>
          <p className="num m-0 text-xs" style={{ color: lg.accent }}>คำอธิบายเฉลย</p>
          <p className="mb-0 mt-1 whitespace-pre-wrap text-sm leading-relaxed" style={{ color: lg.ink2 }}>
            {question.explanation}
          </p>
        </div>
      )}

      {/* Teacher per-question comment */}
      {teacherComment && teacherComment.trim() && (
        <div className="px-4 py-3" style={{ borderLeft: `2px solid ${lg.ink}`, backgroundColor: lg.ground }}>
          <p className="num m-0 text-xs font-medium" style={{ color: lg.ink }}>ความคิดเห็นจากผู้สอน</p>
          <p className="mb-0 mt-1 whitespace-pre-wrap text-sm leading-relaxed" style={{ color: lg.ink2 }}>
            {teacherComment}
          </p>
        </div>
      )}
    </article>
  );
}
