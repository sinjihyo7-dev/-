import { useState } from "react";
import { Award, CheckCircle2, Lock, Pencil, RotateCcw } from "lucide-react";
import { BADGES, LEVELS, getLevelInfo } from "../data/gamification";
import { SPORTS_DATA } from "../data/sportsData";
import type { SportId, StudentProgress } from "../types/sports";

interface AchievementHubProps {
  progress: StudentProgress;
  onUpdateName: (name: string) => void;
  onResetProgress: () => void;
  onGoToSport: (sportId: SportId, mode: "learn" | "quiz") => void;
}

export function AchievementHub({
  progress,
  onUpdateName,
  onResetProgress,
  onGoToSport,
}: AchievementHubProps) {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(progress.studentName);
  const [confirmReset, setConfirmReset] = useState(false);

  const { current, progressPercent, xpToNext } = getLevelInfo(progress.xp);

  const totalExploredZones = Object.values(progress.sports).reduce(
    (sum, s) => sum + s.exploredZoneIds.length,
    0
  );
  const totalPossibleZones = SPORTS_DATA.reduce(
    (sum, s) => sum + s.zones.length,
    0
  );
  const quizAccuracy =
    progress.totalQuizAttempted > 0
      ? Math.round(
          (progress.totalQuizCorrect / progress.totalQuizAttempted) * 100
        )
      : 0;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameDraft.trim();
    if (cleaned) {
      onUpdateName(cleaned);
    }
    setEditingName(false);
  };

  return (
    <div className="space-y-10">
      {/* Level & XP Overview Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-sky-700">학생 성취도 리포트</span>
              <span aria-hidden="true">·</span>
              <span>실시간 경험치 및 레벨업 현황</span>
            </div>

            {editingName ? (
              <form onSubmit={handleSaveName} className="flex items-center gap-2">
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  maxLength={20}
                  autoFocus
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-base font-bold text-slate-900 focus:border-sky-600 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  저장
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-2.5">
                <h1 className="font-display text-2xl font-bold text-slate-900">
                  {progress.studentName} · Lv.{current.level} {current.title}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(progress.studentName);
                    setEditingName(true);
                  }}
                  aria-label="학생 이름 수정"
                  className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}

            <p className="text-sm text-slate-600">{current.description}</p>
          </div>

          <div className="w-full md:w-72 space-y-2">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-semibold text-slate-700">레벨업 진행도</span>
              <span className="font-mono font-bold text-sky-700 tabular-nums">
                {progress.xp} XP
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-sky-600 transition-[width] duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono tabular-nums">
              <span>Lv.{current.level} ({current.minXp} XP)</span>
              <span>
                {current.nextXp !== null
                  ? `Lv.${current.level + 1}까지 ${xpToNext} XP`
                  : "최고 레벨 달성"}
              </span>
            </div>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500">코트 구역 탐험</p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
              {totalExploredZones} / {totalPossibleZones}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">퀴즈 누적 정답률</p>
            <p className="mt-1 font-mono text-xl font-bold text-sky-700 tabular-nums">
              {quizAccuracy}%
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">획득 성취 배지</p>
            <p className="mt-1 font-mono text-xl font-bold text-emerald-700 tabular-nums">
              {progress.unlockedBadgeIds.length} / {BADGES.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">AI 코치 질문 횟수</p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
              {progress.totalQuestionsAsked}회
            </p>
          </div>
        </div>
      </section>

      {/* Level Roadmap */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">
          레벨 성장 단계
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {LEVELS.map((lvl) => {
            const reached = progress.xp >= lvl.minXp;
            const isCurrent = current.level === lvl.level;
            return (
              <div
                key={lvl.level}
                className={`rounded-xl border p-4 space-y-1.5 ${
                  isCurrent
                    ? "border-sky-600 bg-sky-50"
                    : reached
                    ? "border-slate-200 bg-white"
                    : "border-slate-200 bg-slate-50/70 opacity-75"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                  <span
                    className={`font-bold ${
                      isCurrent ? "text-sky-700" : "text-slate-700"
                    }`}
                  >
                    Lv.{lvl.level}
                  </span>
                  <span className="text-slate-500">{lvl.minXp}+ XP</span>
                </div>
                <p className="text-sm font-bold text-slate-900">{lvl.title}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Per-Sport Mastery Table */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">
          종목별 학습 달성 현황
        </h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-5 py-3.5">종목</th>
                <th className="px-5 py-3.5">코트 구역 탐험</th>
                <th className="px-5 py-3.5">시뮬레이션 체험</th>
                <th className="px-5 py-3.5">퀴즈 최고 점수</th>
                <th className="px-5 py-3.5 text-right">학습 바로가기</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SPORTS_DATA.map((sport) => {
                const m = progress.sports[sport.id];
                return (
                  <tr key={sport.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4 font-semibold text-slate-900">
                      {sport.name}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-700 tabular-nums">
                      {m.exploredZoneIds.length} / {sport.zones.length} 구역
                    </td>
                    <td className="px-5 py-4 text-xs">
                      {m.completedSimulation ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          완료
                        </span>
                      ) : (
                        <span className="text-slate-400">미체험</span>
                      )}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {m.bestQuizScore} / {sport.quizzes.length}점
                    </td>
                    <td className="px-5 py-4 text-right space-x-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onGoToSport(sport.id, "learn")}
                        className="text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4 cursor-pointer"
                      >
                        규칙 보기
                      </button>
                      <button
                        type="button"
                        onClick={() => onGoToSport(sport.id, "quiz")}
                        className="text-xs font-semibold text-sky-700 hover:text-sky-800 underline underline-offset-4 cursor-pointer"
                      >
                        퀴즈 도전
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Achievement Badges */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900">
            성취 배지 컬렉션
          </h2>
          <span className="text-xs text-slate-500">
            조건을 달성하면 보너스 경험치가 자동 지급됩니다
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BADGES.map((badge) => {
            const unlocked = progress.unlockedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-xl border p-5 space-y-2.5 ${
                  unlocked
                    ? "border-emerald-200 bg-white"
                    : "border-slate-200 bg-slate-50/70"
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <Award className="h-4 w-4" aria-hidden="true" />
                      달성 완료
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-medium text-slate-400">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      미달성
                    </span>
                  )}
                  <span className="font-mono font-semibold text-sky-700 tabular-nums">
                    +{badge.xpBonus} XP
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  {badge.title}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  {badge.description}
                </p>
                <p className="border-t border-slate-100 pt-2 text-[11px] font-medium text-slate-500">
                  조건: {badge.conditionLabel}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Progress Reset */}
      <div className="flex justify-end border-t border-slate-200 pt-6">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-700 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            학습 기록 초기화
          </button>
        ) : (
          <div className="flex items-center gap-3 text-xs">
            <span className="text-slate-600">모든 경험치와 배지 기록을 초기화할까요?</span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700 cursor-pointer"
            >
              초기화 확인
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              취소
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
