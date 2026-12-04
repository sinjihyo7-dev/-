import { useEffect, useState } from "react";
import { Award, X } from "lucide-react";
import { AchievementHub } from "./components/AchievementHub";
import { AITutorPanel } from "./components/AITutorPanel";
import { Header } from "./components/Header";
import { QuizStudio } from "./components/QuizStudio";
import { SportLearningView } from "./components/SportLearningView";
import { StudentProgressStrip } from "./components/StudentProgressStrip";
import {
  createInitialProgress,
  evaluateBadgesAndBonus,
  getLevelInfo,
  loadStudentProgress,
  saveStudentProgress,
} from "./data/gamification";
import { SPORTS_MAP } from "./data/sportsData";
import type { AppSection, SportId, StudentProgress } from "./types/sports";

interface ToastNotice {
  id: number;
  title: string;
  detail: string;
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>("learn");
  const [selectedSport, setSelectedSport] = useState<SportId>("basketball");
  const [progress, setProgress] = useState<StudentProgress>(() =>
    loadStudentProgress()
  );
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [pendingTutorPrompt, setPendingTutorPrompt] = useState<{
    sportId: SportId;
    prompt: string;
    context: string;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    saveStudentProgress(progress);
  }, [progress]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const applyProgressUpdate = (
    updater: (prev: StudentProgress) => StudentProgress
  ) => {
    setProgress((prev) => {
      const prevLevel = getLevelInfo(prev.xp).current.level;
      const draft = updater(prev);
      const { updated, newlyUnlocked } = evaluateBadgesAndBonus(draft);
      const nextLevelInfo = getLevelInfo(updated.xp).current;

      if (nextLevelInfo.level > prevLevel) {
        setToast({
          id: Date.now(),
          title: `레벨 업! Lv.${nextLevelInfo.level} ${nextLevelInfo.title}`,
          detail:
            newlyUnlocked.length > 0
              ? `배지 '${newlyUnlocked[0].title}' 달성 보너스가 함께 지급되었습니다.`
              : nextLevelInfo.description,
        });
      } else if (newlyUnlocked.length > 0) {
        setToast({
          id: Date.now(),
          title: `성취 배지 획득: ${newlyUnlocked[0].title}`,
          detail: `+${newlyUnlocked[0].xpBonus} XP 보너스를 얻었습니다.`,
        });
      }

      return updated;
    });
  };

  const handleExploreZone = (sportId: SportId, zoneId: string) => {
    applyProgressUpdate((prev) => {
      const sportMastery = prev.sports[sportId];
      if (sportMastery.exploredZoneIds.includes(zoneId)) {
        return prev;
      }
      return {
        ...prev,
        xp: prev.xp + 10,
        sports: {
          ...prev.sports,
          [sportId]: {
            ...sportMastery,
            exploredZoneIds: [...sportMastery.exploredZoneIds, zoneId],
          },
        },
      };
    });
  };

  const handleCompleteSimulation = (sportId: SportId) => {
    applyProgressUpdate((prev) => {
      const sportMastery = prev.sports[sportId];
      if (sportMastery.completedSimulation) {
        return prev;
      }
      return {
        ...prev,
        xp: prev.xp + 25,
        sports: {
          ...prev.sports,
          [sportId]: {
            ...sportMastery,
            completedSimulation: true,
          },
        },
      };
    });
  };

  const handleRecordQuizAnswer = (_sportId: SportId, isCorrect: boolean) => {
    applyProgressUpdate((prev) => ({
      ...prev,
      xp: prev.xp + (isCorrect ? 20 : 5),
      totalQuizAttempted: prev.totalQuizAttempted + 1,
      totalQuizCorrect: prev.totalQuizCorrect + (isCorrect ? 1 : 0),
    }));
  };

  const handleFinishQuiz = (sportId: SportId, score: number, total: number) => {
    const perfectBonus = score === total ? 30 : 0;
    applyProgressUpdate((prev) => {
      const sportMastery = prev.sports[sportId];
      return {
        ...prev,
        xp: prev.xp + perfectBonus,
        sports: {
          ...prev.sports,
          [sportId]: {
            ...sportMastery,
            quizzesCompleted: sportMastery.quizzesCompleted + 1,
            bestQuizScore: Math.max(sportMastery.bestQuizScore, score),
          },
        },
      };
    });
  };

  const handleAskTutor = (sportId: SportId, prompt: string, context: string) => {
    setSelectedSport(sportId);
    setPendingTutorPrompt({
      sportId,
      prompt,
      context,
      nonce: Date.now(),
    });
    setActiveSection("tutor");
  };

  const handleTutorQuestionSent = () => {
    applyProgressUpdate((prev) => ({
      ...prev,
      xp: prev.xp + 10,
      totalQuestionsAsked: prev.totalQuestionsAsked + 1,
    }));
  };

  const handleUpdateName = (name: string) => {
    setProgress((prev) => ({ ...prev, studentName: name }));
  };

  const handleResetProgress = () => {
    const fresh = createInitialProgress();
    setProgress(fresh);
    saveStudentProgress(fresh);
  };

  const currentSport = SPORTS_MAP[selectedSport];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header activeSection={activeSection} onNavigate={setActiveSection} />

      <StudentProgressStrip
        progress={progress}
        selectedSport={selectedSport}
        activeSection={activeSection}
        onSelectSport={setSelectedSport}
        onOpenAchievements={() => setActiveSection("achievements")}
      />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-6 py-8">
        {activeSection === "learn" && (
          <SportLearningView
            key={selectedSport}
            sport={currentSport}
            mastery={progress.sports[selectedSport]}
            onExploreZone={handleExploreZone}
            onCompleteSimulation={handleCompleteSimulation}
            onAskTutor={handleAskTutor}
            onStartQuiz={() => setActiveSection("quiz")}
          />
        )}

        {activeSection === "quiz" && (
          <QuizStudio
            key={selectedSport}
            sport={currentSport}
            mastery={progress.sports[selectedSport]}
            onRecordAnswer={handleRecordQuizAnswer}
            onFinishQuiz={handleFinishQuiz}
            onAskTutor={handleAskTutor}
            onBackToLearn={() => setActiveSection("learn")}
          />
        )}

        {activeSection === "tutor" && (
          <AITutorPanel
            selectedSport={selectedSport}
            pendingPrompt={pendingTutorPrompt}
            onSelectSport={setSelectedSport}
            onClearPending={() => setPendingTutorPrompt(null)}
            onQuestionSent={handleTutorQuestionSent}
          />
        )}

        {activeSection === "achievements" && (
          <AchievementHub
            progress={progress}
            onUpdateName={handleUpdateName}
            onResetProgress={handleResetProgress}
            onGoToSport={(sportId, mode) => {
              setSelectedSport(sportId);
              setActiveSection(mode);
            }}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-6 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>스포룰즈 체육교실 · 체육 수업 종목별 규칙 인터랙티브 학습</span>
          <span>농구 · 배구 · 축구 · 배드민턴 · 야구·티볼</span>
        </div>
      </footer>

      {/* Level-up / Badge Achievement Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-xl border border-sky-200 bg-white p-4 shadow-lg"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
            <Award className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="flex-1 space-y-0.5 text-xs">
            <p className="font-bold text-slate-900">{toast.title}</p>
            <p className="text-slate-600 leading-relaxed">{toast.detail}</p>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="알림 닫기"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
