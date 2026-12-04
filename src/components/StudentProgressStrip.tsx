import { Award } from "lucide-react";
import { SPORTS_DATA } from "../data/sportsData";
import { getLevelInfo } from "../data/gamification";
import type { AppSection, SportId, StudentProgress } from "../types/sports";

interface StudentProgressStripProps {
  progress: StudentProgress;
  selectedSport: SportId;
  activeSection: AppSection;
  onSelectSport: (sportId: SportId) => void;
  onOpenAchievements: () => void;
}

export function StudentProgressStrip({
  progress,
  selectedSport,
  activeSection,
  onSelectSport,
  onOpenAchievements,
}: StudentProgressStripProps) {
  const { current, progressPercent, xpToNext } = getLevelInfo(progress.xp);
  const showSportTabs = activeSection === "learn" || activeSection === "quiz";

  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-6 py-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Sport selector tabs */}
        {showSportTabs ? (
          <div
            role="tablist"
            aria-label="체육 종목 선택"
            className="flex items-center gap-1 overflow-x-auto bg-slate-100 p-1 rounded-lg"
          >
            {SPORTS_DATA.map((sport) => {
              const isSelected = selectedSport === sport.id;
              return (
                <button
                  key={sport.id}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => onSelectSport(sport.id)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? "bg-white text-slate-900 shadow-xs font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {sport.name}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="text-sm text-slate-600">
            <span className="font-semibold text-slate-900">
              {progress.studentName}
            </span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>5대 종목 체육 규칙 마스터 과정</span>
          </div>
        )}

        {/* Compact Student Level & XP Meter */}
        <button
          type="button"
          onClick={onOpenAchievements}
          className="flex items-center gap-4 text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 rounded-md py-1"
          title="내 성취도 및 배지 보기"
        >
          <div className="flex items-center gap-2 text-xs text-slate-700 whitespace-nowrap shrink-0">
            <Award className="h-4 w-4 text-sky-600" aria-hidden="true" />
            <span className="font-semibold text-slate-900">
              Lv.{current.level} {current.title}
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="font-mono font-medium text-sky-700 tabular-nums">
              {progress.xp} XP
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="h-2 w-28 sm:w-36 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-sky-600 transition-[width] duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="font-mono text-[11px] text-slate-500 tabular-nums whitespace-nowrap">
              {current.nextXp !== null ? `다음 -${xpToNext}` : "최고 등급"}
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}
