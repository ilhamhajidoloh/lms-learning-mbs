import React, { useState } from "react";
import { Check } from "lucide-react";
import type { QuizQuestion } from "../../context/UserContext";
import { getQuestionCorrectIndices, getStudentSelectedIndices } from "@/lib/quizScoring";
import { lg, inputClass, inputStyle } from "../../components/ledger";

interface QuizQuestionRendererProps {
  question: QuizQuestion;
  questionIndex?: number;
  userAnswer: number | number[] | string | Record<number, number> | undefined;
  onAnswerChange: (answer: number | number[] | string | Record<number, number>) => void;
}

interface MatchingOption {
  text: string;
  originalIndex: number;
}

function shuffleWithoutOriginalPositions(items: string[]): MatchingOption[] {
  const original = items.map((text, originalIndex) => ({ text, originalIndex }));
  if (original.length < 2) return original;

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const shuffled = [...original];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    if (shuffled.every((item, index) => item.originalIndex !== index)) return shuffled;
  }

  // A rotation is a guaranteed fallback that leaves no option in its original position.
  return [...original.slice(1), original[0]];
}

/** Answer-sheet mark: a circle (pick one) or a square (pick several), filled when chosen. */
function Bubble({ label, selected, square }: { label?: string; selected: boolean; square?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="num inline-flex h-7 w-7 shrink-0 items-center justify-center text-[13px] transition-colors"
      style={{
        borderRadius: square ? 4 : 999,
        border: `1.5px solid ${selected ? lg.ink : lg.line}`,
        backgroundColor: selected ? lg.ink : "transparent",
        color: selected ? lg.onInk : lg.ink2,
      }}
    >
      {square ? (selected ? <Check className="h-4 w-4" strokeWidth={2.4} /> : null) : label}
    </span>
  );
}

const choiceStyle = (selected: boolean): React.CSSProperties => ({
  border: `1px solid ${selected ? lg.ink : lg.line}`,
  borderRadius: 4,
  backgroundColor: selected ? lg.selected : lg.surface,
  boxShadow: selected ? `inset 3px 0 0 ${lg.accent}` : undefined,
});

function MatchingQuestionRenderer({
  question,
  userAnswer,
  onAnswerChange,
}: {
  question: QuizQuestion;
  userAnswer: Record<number, number>;
  onAnswerChange: (answer: Record<number, number>) => void;
}) {
  const leftItems = question.matchingPairs?.map((p) => p.left) || [];
  const rightItems = question.matchingPairs?.map((p) => p.right) || [];

  const [shuffledRight] = useState(() => shuffleWithoutOriginalPositions(rightItems));

  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);

  return (
    <div className="space-y-3">
      <p className="m-0 text-sm" style={{ color: lg.ink2 }}>
        จับคู่รายการซ้ายกับรายการขวา — เลือกซ้ายก่อน แล้วเลือกขวาที่ต้องการ (กดคู่ที่จับแล้วอีกครั้งเพื่อยกเลิก)
      </p>
      <p className="num m-0 text-xs" style={{ color: lg.muted }}>ให้คะแนนตามสัดส่วนคู่ที่ถูกต้อง</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Left column */}
        <div className="space-y-2">
          {leftItems.map((item, idx) => {
            const isMatched = userAnswer[idx] !== undefined;
            const isSelected = selectedLeft === idx;
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={isSelected || isMatched}
                onClick={() => {
                  if (isMatched) {
                    const newAnswer = { ...userAnswer };
                    delete newAnswer[idx];
                    onAnswerChange(newAnswer);
                    setSelectedLeft(null);
                  } else {
                    setSelectedLeft(idx);
                  }
                }}
                className="flex w-full cursor-pointer items-start gap-3 p-3 text-left text-[15px]"
                style={{
                  ...choiceStyle(isSelected || isMatched),
                  outline: isSelected ? `2px solid ${lg.accent}` : undefined,
                  outlineOffset: isSelected ? 1 : undefined,
                }}
              >
                <span className="num w-5 shrink-0 pt-px text-[13px]" style={{ color: lg.muted }}>{idx + 1}</span>
                <span className="min-w-0 flex-1">
                  {item}
                  {isMatched && (
                    <span className="num mt-1 block text-xs" style={{ color: lg.accent }}>
                      → {shuffledRight.find((option) => option.originalIndex === userAnswer[idx])?.text}
                    </span>
                  )}
                  {isSelected && (
                    <span className="num mt-1 block text-xs" style={{ color: lg.accent }}>
                      เลือกรายการทางขวาเพื่อจับคู่
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right column */}
        <div className="space-y-2">
          {shuffledRight.map((item, idx) => {
            const isMatched = Object.values(userAnswer).includes(item.originalIndex);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (selectedLeft !== null && !isMatched) {
                    onAnswerChange({ ...userAnswer, [selectedLeft]: item.originalIndex });
                    setSelectedLeft(null);
                  }
                }}
                disabled={selectedLeft === null}
                className="flex w-full items-start gap-3 p-3 text-left text-[15px] disabled:cursor-default"
                style={{
                  ...choiceStyle(false),
                  cursor: selectedLeft !== null && !isMatched ? "pointer" : "default",
                  opacity: isMatched ? 0.55 : selectedLeft === null ? 0.85 : 1,
                  borderStyle: isMatched ? "dashed" : "solid",
                }}
              >
                <span className="num w-5 shrink-0 pt-px text-[13px]" style={{ color: lg.muted }}>
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="min-w-0 flex-1">
                  {item.text}
                  {isMatched && (
                    <span className="num mt-1 flex items-center gap-1 text-xs" style={{ color: lg.muted }}>
                      <Check className="h-3 w-3" strokeWidth={2} /> จับคู่แล้ว
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function QuizQuestionRenderer({
  question,
  userAnswer,
  onAnswerChange,
}: QuizQuestionRendererProps) {
  const qType = question.questionType || "multiple_choice";

  if (qType === "multiple_choice") {
    const correctIndices = getQuestionCorrectIndices(question);
    const isMultiSelect = correctIndices.length > 1;
    const selectedIndices = getStudentSelectedIndices(userAnswer);

    const handleOptionClick = (oIdx: number) => {
      if (isMultiSelect) {
        let nextSelected: number[];
        if (selectedIndices.includes(oIdx)) {
          nextSelected = selectedIndices.filter((idx) => idx !== oIdx);
        } else {
          nextSelected = [...selectedIndices, oIdx].sort((a, b) => a - b);
        }
        onAnswerChange(nextSelected);
      } else {
        onAnswerChange(oIdx);
      }
    };

    return (
      <div className="space-y-3 text-left">
        {isMultiSelect && (
          <p className="num m-0 text-[13px]" style={{ color: lg.ink2 }}>
            ข้อนี้มีคำตอบที่ถูกต้อง {correctIndices.length} ข้อ — เลือกให้ครบ (ให้คะแนนตามสัดส่วน)
          </p>
        )}

        <div
          role={isMultiSelect ? "group" : "radiogroup"}
          aria-label="ตัวเลือกคำตอบ"
          className="grid grid-cols-1 gap-2"
        >
          {(question.options || []).map((opt, oIdx) => {
            const isSelected = selectedIndices.includes(oIdx);
            return (
              <button
                key={oIdx}
                type="button"
                role={isMultiSelect ? "checkbox" : "radio"}
                aria-checked={isSelected}
                onClick={() => handleOptionClick(oIdx)}
                className="lg-row flex w-full cursor-pointer items-center gap-3.5 px-3.5 py-3 text-left text-[15px] leading-snug"
                style={choiceStyle(isSelected)}
              >
                <Bubble
                  selected={isSelected}
                  square={isMultiSelect}
                  label={String.fromCharCode(65 + oIdx)}
                />
                <span className="min-w-0 flex-1" style={{ color: lg.ink, fontWeight: isSelected ? 500 : 300 }}>
                  {opt}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (qType === "fill_blank") {
    const answerText = typeof userAnswer === "string" ? userAnswer : "";
    return (
      <div className="space-y-1.5 text-left">
        <label htmlFor="quiz-fill-blank" className="num text-xs" style={{ color: lg.muted }}>
          กรอกคำตอบของคุณ
        </label>
        <input
          id="quiz-fill-blank"
          type="text"
          value={answerText}
          onChange={(e) => onAnswerChange(e.target.value)}
          className={`${inputClass} lg-focus`}
          style={{ ...inputStyle, minHeight: 44, fontSize: 16 }}
          placeholder="พิมพ์คำตอบที่นี่"
        />
      </div>
    );
  }

  if (qType === "essay") {
    const answerText = typeof userAnswer === "string" ? userAnswer : "";
    return (
      <div className="space-y-1.5 text-left">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <label htmlFor="quiz-essay" className="num text-xs" style={{ color: lg.muted }}>
            คำตอบ / แสดงวิธีทำของคุณ
          </label>
          <span className="num text-xs" style={{ color: lg.muted }}>อัตนัย · ครูตรวจให้คะแนน</span>
        </div>
        <textarea
          id="quiz-essay"
          rows={8}
          value={answerText}
          onChange={(e) => onAnswerChange(e.target.value)}
          className={`${inputClass} lg-focus py-2.5 leading-relaxed`}
          style={{ ...inputStyle, fontSize: 16 }}
          placeholder="พิมพ์คำตอบ แสดงวิธีคิด หรืออธิบายคำตอบของคุณที่นี่"
        />
      </div>
    );
  }

  if (qType === "matching") {
    const matchingAnswer = typeof userAnswer === "object" && !Array.isArray(userAnswer) && userAnswer !== null
      ? (userAnswer as Record<number, number>)
      : {};
    return (
      <MatchingQuestionRenderer
        question={question}
        userAnswer={matchingAnswer}
        onAnswerChange={onAnswerChange}
      />
    );
  }

  return null;
}
