"use client";

import React from "react";
import { lg, inputClass, inputStyle } from "../../components/ledger";
import { textareaClass } from "../../components/LedgerModal";
import type { QuizQuestion, QuestionType } from "../../context/UserContext";
import { QuestionTypeSelector } from "./QuestionTypeSelector";

interface QuestionEditorProps {
  question: QuizQuestion;
  index: number;
  canRemove: boolean;
  onRemove: (index: number) => void;
  onUpdateQuestion: (index: number, question: QuizQuestion) => void;
}

export function QuestionEditor({
  question,
  index,
  canRemove,
  onRemove,
  onUpdateQuestion,
}: QuestionEditorProps) {
  const currentOptions =
    question.options && question.options.length >= 2 ? question.options : ["", "", "", ""];

  const currentCorrectIndices: number[] =
    question.correctIndices && Array.isArray(question.correctIndices) && question.correctIndices.length > 0
      ? question.correctIndices
      : question.correctIndex !== undefined && question.correctIndex !== null
      ? [question.correctIndex]
      : [0];

  const handleTypeChange = (type: QuestionType) => {
    let updatedQuestion: QuizQuestion = {
      ...question,
      questionType: type,
      explanation: question.explanation || "",
      points: question.points !== undefined ? question.points : 1,
    };

    if (type === "multiple_choice") {
      updatedQuestion = {
        ...updatedQuestion,
        options: currentOptions,
        correctIndex: currentCorrectIndices[0] ?? 0,
        correctIndices: currentCorrectIndices,
        correctAnswer: undefined,
        matchingPairs: undefined,
      };
    } else if (type === "fill_blank") {
      updatedQuestion = {
        ...updatedQuestion,
        correctAnswer: question.correctAnswer || "",
        options: undefined,
        correctIndex: undefined,
        correctIndices: undefined,
        matchingPairs: undefined,
      };
    } else if (type === "matching") {
      updatedQuestion = {
        ...updatedQuestion,
        matchingPairs: question.matchingPairs || [
          { left: "", right: "" },
          { left: "", right: "" },
        ],
        options: undefined,
        correctIndex: undefined,
        correctIndices: undefined,
        correctAnswer: undefined,
      };
    } else if (type === "essay") {
      updatedQuestion = {
        ...updatedQuestion,
        correctAnswer: question.correctAnswer || "",
        options: undefined,
        correctIndex: undefined,
        correctIndices: undefined,
        matchingPairs: undefined,
      };
    }

    onUpdateQuestion(index, updatedQuestion);
  };

  const handlePointsChange = (pts: number) => {
    onUpdateQuestion(index, { ...question, points: isNaN(pts) ? 1 : pts });
  };

  const handleQuestionTextChange = (text: string) => {
    onUpdateQuestion(index, { ...question, question: text });
  };

  const handleExplanationChange = (text: string) => {
    onUpdateQuestion(index, { ...question, explanation: text });
  };

  const handleOptionChange = (optIndex: number, value: string) => {
    const newOptions = [...currentOptions];
    newOptions[optIndex] = value;
    onUpdateQuestion(index, { ...question, options: newOptions });
  };

  const handleAddOption = () => {
    const newOptions = [...currentOptions, ""];
    onUpdateQuestion(index, { ...question, options: newOptions });
  };

  const handleRemoveOption = (optIndex: number) => {
    if (currentOptions.length <= 2) return;
    const newOptions = currentOptions.filter((_, idx) => idx !== optIndex);
    const adjustedCorrectIndices = currentCorrectIndices
      .filter((cIdx) => cIdx !== optIndex)
      .map((cIdx) => (cIdx > optIndex ? cIdx - 1 : cIdx));

    const finalCorrectIndices = adjustedCorrectIndices.length > 0 ? adjustedCorrectIndices : [0];
    onUpdateQuestion(index, {
      ...question,
      options: newOptions,
      correctIndices: finalCorrectIndices,
      correctIndex: finalCorrectIndices[0] ?? 0,
    });
  };

  const handleToggleCorrectOption = (optIndex: number) => {
    let nextCorrect: number[];
    if (currentCorrectIndices.includes(optIndex)) {
      if (currentCorrectIndices.length > 1) {
        nextCorrect = currentCorrectIndices.filter((i) => i !== optIndex);
      } else {
        return;
      }
    } else {
      nextCorrect = [...currentCorrectIndices, optIndex].sort((a, b) => a - b);
    }

    onUpdateQuestion(index, {
      ...question,
      correctIndices: nextCorrect,
      correctIndex: nextCorrect[0] ?? 0,
    });
  };

  const handleFillBlankAnswerChange = (val: string) => {
    onUpdateQuestion(index, { ...question, correctAnswer: val });
  };

  const handleMatchingPairChange = (pairIndex: number, side: "left" | "right", value: string) => {
    const pairs = [...(question.matchingPairs || [])];
    if (!pairs[pairIndex]) pairs[pairIndex] = { left: "", right: "" };
    pairs[pairIndex] = { ...pairs[pairIndex], [side]: value };
    onUpdateQuestion(index, { ...question, matchingPairs: pairs });
  };

  const handleAddMatchingPair = () => {
    const pairs = [...(question.matchingPairs || []), { left: "", right: "" }];
    onUpdateQuestion(index, { ...question, matchingPairs: pairs });
  };

  const handleRemoveMatchingPair = (pairIndex: number) => {
    const pairs = (question.matchingPairs || []).filter((_, i) => i !== pairIndex);
    onUpdateQuestion(index, { ...question, matchingPairs: pairs });
  };

  const currentType = question.questionType || "multiple_choice";
  const linkBtn = "num cursor-pointer text-xs hover:underline";
  const field = (extra = "") => ({ className: `${inputClass} ${extra}`.trim(), style: inputStyle });

  return (
    <div className="flex flex-col gap-5 text-left">
      {/* Number, points, remove */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3" style={{ borderBottom: `1px solid ${lg.lineSoft}` }}>
        <div className="flex items-baseline gap-3">
          <span className="num text-[13px] font-semibold" style={{ color: lg.accent }}>
            {String(index + 1).padStart(2, "0")}
          </span>
          <h3 className="m-0 text-[17px] font-medium">คำถามข้อที่ {index + 1}</h3>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor={`pts-${index}`} className="text-[13px]" style={{ color: lg.muted }}>
              คะแนน
            </label>
            <input
              id={`pts-${index}`}
              type="number"
              min="0.5"
              step="0.5"
              value={question.points ?? 1}
              onChange={(e) => handlePointsChange(parseFloat(e.target.value))}
              {...field("num !w-20 text-center")}
            />
          </div>
          {canRemove && (
            <button
              type="button"
              onClick={() => onRemove(index)}
              className={linkBtn}
              style={{ color: lg.danger }}
              title="ลบคำถามข้อนี้"
            >
              ลบข้อนี้
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-[13px]" style={{ color: lg.muted }}>
          ประเภทของคำถาม
        </span>
        <QuestionTypeSelector selectedType={currentType} onSelectType={(newType) => handleTypeChange(newType)} />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`q-${index}`} className="text-[13px]" style={{ color: lg.muted }}>
          โจทย์คำถาม *
        </label>
        <textarea
          id={`q-${index}`}
          rows={3}
          value={question.question}
          onChange={(e) => handleQuestionTextChange(e.target.value)}
          placeholder="พิมพ์ข้อความคำถามที่ต้องการถามนักเรียน"
          required
          className={textareaClass}
          style={inputStyle}
        />
      </div>

      {/* Answer body by type */}
      <div className="flex flex-col gap-4 p-4" style={{ border: `1px solid ${lg.line}`, borderRadius: 4, backgroundColor: lg.surface }}>
        {currentType === "multiple_choice" && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px]" style={{ color: lg.muted }}>
                ตัวเลือกคำตอบ — กดตัวอักษรหน้าข้อเพื่อเลือกเป็นคำตอบที่ถูก
              </span>
              <button type="button" onClick={handleAddOption} className={linkBtn} style={{ color: lg.accent }}>
                + เพิ่มตัวเลือก
              </button>
            </div>

            {currentOptions.map((opt, optIdx) => {
              const isCorrect = currentCorrectIndices.includes(optIdx);
              const letter = String.fromCharCode(65 + optIdx);

              return (
                <div key={optIdx} className="flex items-center gap-2.5">
                  <button
                    type="button"
                    aria-pressed={isCorrect}
                    aria-label={`ตัวเลือก ${letter}${isCorrect ? " (คำตอบที่ถูก)" : ""}`}
                    onClick={() => handleToggleCorrectOption(optIdx)}
                    className="num flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center text-sm"
                    style={
                      isCorrect
                        ? { backgroundColor: lg.accent, color: lg.onAccent, border: `1px solid ${lg.accent}`, borderRadius: 4 }
                        : { backgroundColor: lg.surface, color: lg.ink2, border: `1px solid ${lg.line}`, borderRadius: 4 }
                    }
                    title={isCorrect ? "คำตอบที่ถูกต้อง (คลิกเพื่อยกเลิก)" : "คลิกเพื่อให้เป็นคำตอบที่ถูกต้อง"}
                  >
                    {isCorrect ? "✓" : letter}
                  </button>

                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => handleOptionChange(optIdx, e.target.value)}
                    placeholder={`ตัวเลือก ${letter}`}
                    aria-label={`ข้อความตัวเลือก ${letter}`}
                    className={`${inputClass} flex-1`}
                    style={isCorrect ? { ...inputStyle, borderColor: lg.accent } : inputStyle}
                  />

                  {currentOptions.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(optIdx)}
                      className="cursor-pointer px-2 text-lg leading-none"
                      style={{ color: lg.muted }}
                      aria-label={`ลบตัวเลือก ${letter}`}
                      title="ลบตัวเลือกนี้"
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {currentType === "fill_blank" && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`fb-${index}`} className="text-[13px]" style={{ color: lg.muted }}>
              คำตอบที่ถูกต้อง — ระบบตรวจให้ตรงกับข้อความนี้
            </label>
            <input
              id={`fb-${index}`}
              type="text"
              value={question.correctAnswer || ""}
              onChange={(e) => handleFillBlankAnswerChange(e.target.value)}
              placeholder="เช่น 42 หรือ x^2+1"
              {...field("num")}
            />
          </div>
        )}

        {currentType === "matching" && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px]" style={{ color: lg.muted }}>
                คู่จับคู่ (ซ้าย — ขวา)
              </span>
              <button type="button" onClick={handleAddMatchingPair} className={linkBtn} style={{ color: lg.accent }}>
                + เพิ่มคู่
              </button>
            </div>

            {(question.matchingPairs || []).map((pair, pIdx) => (
              <div key={pIdx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={pair.left}
                  onChange={(e) => handleMatchingPairChange(pIdx, "left", e.target.value)}
                  placeholder={`คู่ที่ ${pIdx + 1} (ซ้าย)`}
                  aria-label={`คู่ที่ ${pIdx + 1} ฝั่งซ้าย`}
                  className={`${inputClass} flex-1`}
                  style={inputStyle}
                />
                <span aria-hidden="true" className="num" style={{ color: lg.muted }}>
                  ↔
                </span>
                <input
                  type="text"
                  value={pair.right}
                  onChange={(e) => handleMatchingPairChange(pIdx, "right", e.target.value)}
                  placeholder={`คู่ที่ ${pIdx + 1} (ขวา)`}
                  aria-label={`คู่ที่ ${pIdx + 1} ฝั่งขวา`}
                  className={`${inputClass} flex-1`}
                  style={inputStyle}
                />
                {(question.matchingPairs || []).length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveMatchingPair(pIdx)}
                    className="cursor-pointer px-2 text-lg leading-none"
                    style={{ color: lg.muted }}
                    aria-label={`ลบคู่ที่ ${pIdx + 1}`}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {currentType === "essay" && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`essay-${index}`} className="text-[13px]" style={{ color: lg.muted }}>
              แนวคำตอบ / เกณฑ์การให้คะแนน (สำหรับครูตรวจเอง)
            </label>
            <textarea
              id={`essay-${index}`}
              rows={3}
              value={question.correctAnswer || ""}
              onChange={(e) => handleFillBlankAnswerChange(e.target.value)}
              placeholder="จุดสำคัญที่นักเรียนต้องตอบ หรือเฉลยละเอียดสำหรับครู"
              className={textareaClass}
              style={inputStyle}
            />
          </div>
        )}

        <div className="flex flex-col gap-1.5 pt-3" style={{ borderTop: `1px solid ${lg.lineSoft}` }}>
          <label htmlFor={`expl-${index}`} className="text-[13px]" style={{ color: lg.muted }}>
            คำอธิบายเฉลยละเอียด — แสดงเมื่อเปิดเฉลย
          </label>
          <textarea
            id={`expl-${index}`}
            rows={2}
            value={question.explanation || ""}
            onChange={(e) => handleExplanationChange(e.target.value)}
            placeholder="อธิบายวิธีคิดหรือที่มาของคำตอบ"
            className={textareaClass}
            style={inputStyle}
          />
        </div>
      </div>
    </div>
  );
}
