import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  MessageSquare,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { SportId, SportMastery, SportModule } from "../types/sports";

interface QuizStudioProps {
  sport: SportModule;
  mastery: SportMastery;
  onRecordAnswer: (sportId: SportId, isCorrect: boolean) => void;
  onFinishQuiz: (sportId: SportId, score: number, total: number) => void;
  onAskTutor: (sportId: SportId, prompt: string, context: string) => void;
  onBackToLearn: () => void;
}

export function QuizStudio({
  sport,
  mastery,
  onRecordAnswer,
  onFinishQuiz,
  onAskTutor,
  onBackToLearn,
}: QuizStudioProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const [aiFeedback, setAiFeedback] = useState<string>("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string>("");

  const questions = sport.quizzes;
  const currentQ = questions[currentIndex];
  const hasAnswered = selectedOption !== null;
  const isCorrect = hasAnswered && selectedOption === currentQ.correctIndex;

  const handleSelectOption = (optionIdx: number) => {
    if (hasAnswered) return;
    setSelectedOption(optionIdx);
    const correct = optionIdx === currentQ.correctIndex;
    if (correct) {
      setScore((prev) => prev + 1);
    }
    onRecordAnswer(sport.id, correct);
    setAiFeedback("");
    setAiError("");
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setAiFeedback("");
      setAiError("");
    } else {
      setFinished(true);
      onFinishQuiz(sport.id, score, questions.length);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
    setAiFeedback("");
    setAiError("");
  };

  const handleRequestAiFeedback = async () => {
    if (!hasAnswered || aiLoading) return;
    setAiLoading(true);
    setAiError("");
    try {
      const res = await fetch("/api/tutor/quiz-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sportName: sport.name,
          question: `${currentQ.situation} ${currentQ.question}`,
          selectedOption: currentQ.options[selectedOption],
          correctOption: currentQ.options[currentQ.correctIndex],
          isCorrect,
          baseExplanation: currentQ.explanation,
        }),
      });
      const data = (await res.json()) as { feedback?: string; error?: string };
      if (!res.ok || data.error) {
        throw new Error(data.error || "피드백을 불러오지 못했습니다.");
      }
      setAiFeedback(data.feedback ?? "");
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "피드백 생성 중 오류가 발생했습니다."
      );
    } finally {
      setAiLoading(false);
    }
  };

  if (finished) {
    const accuracy = Math.round((score / questions.length) * 100);
    const earnedXp = score * 20 + (score === questions.length ? 30 : 0);

    return (
      <section className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-8 space-y-6">
        <div className="space-y-2 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-sky-700">{sport.name} 규칙 퀴즈 완료</span>
            <span aria-hidden="true">·</span>
            <span>총 {questions.length}문항</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            {score === questions.length
              ? "완벽한 심판 실력입니다!"
              : score >= 3
              ? "핵심 규칙을 잘 이해하고 있습니다."
              : "코트 도면을 다시 살펴보면 금방 익힐 수 있습니다."}
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-4 border-b border-slate-100 pb-6">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs text-slate-500">맞힌 문항</p>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {score} / {questions.length}
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs text-slate-500">정답률</p>
            <p className="mt-1 font-mono text-2xl font-bold text-sky-700 tabular-nums">
              {accuracy}%
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs text-slate-500">획득 경험치</p>
            <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
              +{earnedXp} XP
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            다시 풀기
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToLearn}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              코트 규칙 복습하기
            </button>
            <button
              type="button"
              onClick={() =>
                onAskTutor(
                  sport.id,
                  `${sport.name} 규칙 퀴즈에서 ${score}/${questions.length}점을 받았어요. ${sport.name} 경기에서 학생들이 가장 많이 헷갈리는 판정 2가지를 정리해 주세요.`,
                  `${sport.name} 퀴즈 결과 복습`
                )
              }
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              AI 코치 총평 듣기
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Quiz Progress Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-sky-700">{sport.name} 규칙 퀴즈</span>
            <span aria-hidden="true">·</span>
            <span>{currentQ.ruleTag}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              최고 기록 {mastery.bestQuizScore}/{questions.length}
            </span>
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            실전 판정 확인 퀴즈
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
            문항 {currentIndex + 1} / {questions.length}
          </span>
          <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-sky-600 transition-[width] duration-200"
              style={{
                width: `${((currentIndex + 1) / questions.length) * 100}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Question Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
        <div className="space-y-3">
          <p className="rounded-lg bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 border border-slate-200/80">
            <span className="font-semibold text-slate-900">경기 상황: </span>
            {currentQ.situation}
          </p>
          <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">
            {currentQ.question}
          </h2>
        </div>

        {/* Options */}
        <div className="space-y-2.5">
          {currentQ.options.map((opt, idx) => {
            const isChosen = selectedOption === idx;
            const isAnswer = idx === currentQ.correctIndex;

            let optionStyle =
              "border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50";
            if (hasAnswered) {
              if (isAnswer) {
                optionStyle =
                  "border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold";
              } else if (isChosen) {
                optionStyle = "border-red-500 bg-red-50 text-red-950";
              } else {
                optionStyle = "border-slate-200 bg-slate-50 text-slate-400";
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={hasAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3.5 text-left text-sm transition-colors ${
                  !hasAnswered ? "cursor-pointer" : "cursor-default"
                } ${optionStyle}`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold text-slate-500">
                    {idx + 1}.
                  </span>
                  <span>{opt}</span>
                </div>
                {hasAnswered && isAnswer && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    정답
                  </span>
                )}
                {hasAnswered && isChosen && !isAnswer && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 shrink-0">
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    선택한 오답
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Explanation & Live AI Feedback */}
        {hasAnswered && (
          <div className="space-y-4 border-t border-slate-100 pt-5">
            <div
              className={`rounded-lg border p-4 text-sm leading-relaxed ${
                isCorrect
                  ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                  : "border-red-200 bg-red-50 text-red-950"
              }`}
            >
              <div className="mb-1 flex items-center justify-between text-xs font-bold">
                <span>
                  {isCorrect
                    ? "정답입니다! (+20 XP)"
                    : "아쉽지만 오답입니다. 정답 해설을 확인하세요."}
                </span>
                <span className="font-mono">{currentQ.ruleTag}</span>
              </div>
              <p className="text-sm leading-relaxed">{currentQ.explanation}</p>
            </div>

            {/* Real-time AI Feedback Section */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <Sparkles className="h-4 w-4 text-sky-600" aria-hidden="true" />
                  <span>실시간 AI 코치 맞춤 피드백</span>
                </div>
                {!aiFeedback && (
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={handleRequestAiFeedback}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-50 disabled:opacity-60 cursor-pointer"
                  >
                    {aiLoading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        코치 피드백 생성 중...
                      </>
                    ) : (
                      "내 답안에 대한 AI 코치 피드백 받기"
                    )}
                  </button>
                )}
              </div>

              {aiError && (
                <p className="text-xs text-red-700">{aiError}</p>
              )}

              {aiFeedback && (
                <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                  {aiFeedback}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() =>
                  onAskTutor(
                    sport.id,
                    `퀴즈 문제 "${currentQ.situation} ${currentQ.question}"에서 왜 정답이 "${currentQ.options[currentQ.correctIndex]}"인지 실전 경기 팁과 함께 더 물어보고 싶어요.`,
                    currentQ.ruleTag
                  )
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800 cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                AI 튜터 채팅에서 이어서 질문하기
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
              >
                {currentIndex + 1 < questions.length ? "다음 문항" : "결과 확인하기"}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
