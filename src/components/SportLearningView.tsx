import { useState } from "react";
import {
  BookOpen,
  Check,
  Compass,
  Image as ImageIcon,
  MessageSquare,
  Play,
  SlidersHorizontal,
} from "lucide-react";
import type {
  SportId,
  SportMastery,
  SportModule,
} from "../types/sports";
import {
  InteractiveCourtCanvas,
  type SimulationVisualState,
} from "./InteractiveCourtCanvas";
import { SportSimulatorControls } from "./SportSimulatorControls";

interface SportLearningViewProps {
  sport: SportModule;
  mastery: SportMastery;
  onExploreZone: (sportId: SportId, zoneId: string) => void;
  onCompleteSimulation: (sportId: SportId) => void;
  onAskTutor: (sportId: SportId, prompt: string, context: string) => void;
  onStartQuiz: () => void;
}

const DEFAULT_SIM_STATE: SimulationVisualState = {
  bbPaintSeconds: 2.0,
  bbShotSeconds: 10,
  bbCrossedHalf: true,
  vbRotationStep: 0,
  vbTouchStep: 0,
  scDefenderX: 55,
  scAttackerX: 48,
  scRestartType: "open-play",
  bdFormat: "doubles",
  bdServerScore: 4,
  bsRunner1: true,
  bsRunner2: false,
  bsRunner3: false,
};

export function SportLearningView({
  sport,
  mastery,
  onExploreZone,
  onCompleteSimulation,
  onAskTutor,
  onStartQuiz,
}: SportLearningViewProps) {
  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    sport.zones[0]?.id ?? ""
  );
  const [stageMode, setStageMode] = useState<"zones" | "simulator">("zones");
  const [showIllustratedModal, setShowIllustratedModal] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [simState, setSimState] =
    useState<SimulationVisualState>(DEFAULT_SIM_STATE);

  // Sync selected zone when switching sports
  const activeZone =
    sport.zones.find((z) => z.id === selectedZoneId) ?? sport.zones[0];

  const handleSelectZone = (zoneId: string) => {
    setSelectedZoneId(zoneId);
    onExploreZone(sport.id, zoneId);
  };

  const handleSimChange = (patch: Partial<SimulationVisualState>) => {
    setSimState((prev) => ({ ...prev, ...patch }));
  };

  const exploredCount = mastery.exploredZoneIds.length;
  const totalZones = sport.zones.length;

  return (
    <div className="space-y-10">
      {/* Sport Header & Clean Unboxed Metadata */}
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-sky-700">{sport.englishName}</span>
            <span aria-hidden="true">·</span>
            <span>{sport.categoryMeta}</span>
            <span aria-hidden="true">·</span>
            <span>{sport.playersCount}</span>
            <span aria-hidden="true">·</span>
            <span>득점 기준: {sport.scoringUnit}</span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
            {sport.name} 코트와 핵심 규칙 탐험
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            {sport.overview}
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right text-xs text-slate-600">
            <p className="font-mono font-semibold text-slate-900 tabular-nums">
              구역 탐험 {exploredCount} / {totalZones}
            </p>
            <p className="mt-0.5 text-slate-500">
              {mastery.completedSimulation
                ? "시뮬레이션 체험 완료"
                : "시뮬레이터 미체험"}
            </p>
          </div>
          <button
            type="button"
            onClick={onStartQuiz}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            {sport.name} 퀴즈 풀기
          </button>
        </div>
      </section>

      {/* Two-Zone Educational Sandbox */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left Zone: Interactive Stage (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  {stageMode === "zones"
                    ? "인터랙티브 경기장 구역 도면"
                    : `${sport.name} 규칙 실시간 시뮬레이터`}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {stageMode === "zones"
                    ? "도면 위 구역이나 라벨을 클릭하면 해당 라인의 규칙이 표시됩니다."
                    : "오른쪽 조절기로 선수 위치와 상황을 바꿔 판정 변화를 확인하세요."}
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setStageMode("zones")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    stageMode === "zones"
                      ? "bg-white text-slate-900 shadow-xs font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  구역 도면
                </button>
                <button
                  type="button"
                  onClick={() => setStageMode("simulator")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    stageMode === "simulator"
                      ? "bg-white text-slate-900 shadow-xs font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  규칙 시뮬레이터
                </button>
              </div>
            </div>

            <InteractiveCourtCanvas
              sportId={sport.id}
              selectedZoneId={activeZone.id}
              exploredZoneIds={mastery.exploredZoneIds}
              mode={stageMode}
              simState={simState}
              onSelectZone={(id) => {
                handleSelectZone(id);
                if (stageMode !== "zones") setStageMode("zones");
              }}
            />

            {/* Quick Zone Selector Buttons */}
            <div className="mt-4 flex flex-wrap gap-2">
              {sport.zones.map((zone) => {
                const active = activeZone.id === zone.id && stageMode === "zones";
                const explored = mastery.exploredZoneIds.includes(zone.id);
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => {
                      setStageMode("zones");
                      handleSelectZone(zone.id);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? "border-sky-600 bg-sky-50 text-sky-900 font-semibold"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {explored && (
                      <Check
                        className="h-3 w-3 text-emerald-600"
                        aria-hidden="true"
                      />
                    )}
                    {zone.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Illustrated Court Visual Reference Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <ImageIcon className="h-4 w-4 text-sky-600" aria-hidden="true" />
                <span>실제 경기장 입체 시각 자료</span>
              </div>
              <button
                type="button"
                onClick={() => setShowIllustratedModal(true)}
                className="text-xs font-medium text-sky-700 hover:text-sky-800 underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                크게 보기
              </button>
            </div>
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100 aspect-video">
              {!imgError ? (
                <img
                  src={sport.courtImagePath}
                  alt={sport.courtImageCaption}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-6 text-center">
                  <ImageIcon className="h-8 w-8 text-slate-400" aria-hidden="true" />
                  <p className="mt-2 text-xs font-medium text-slate-600">
                    {sport.courtImageCaption}
                  </p>
                </div>
              )}
            </div>
            <p className="mt-2.5 text-xs text-slate-500">
              {sport.courtImageCaption}
            </p>
          </div>
        </div>

        {/* Right Zone: Control & Concept Deck (5 cols) */}
        <aside className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-6">
          {stageMode === "zones" ? (
            <>
              <div className="space-y-2 border-b border-slate-100 pb-4">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>선택된 코트 구역</span>
                  <span className="font-mono">{activeZone.dimension}</span>
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  {activeZone.name}
                </h3>
                <p className="text-sm leading-relaxed text-slate-700">
                  {activeZone.ruleSummary}
                </p>
              </div>

              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-slate-900">
                  수업 핵심 체크포인트
                </h4>
                <ul className="space-y-2 text-sm leading-relaxed text-slate-700">
                  {activeZone.keyPoints.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-semibold text-sky-700 mt-1">
                        0{idx + 1}.
                      </span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
                <p className="font-semibold text-amber-900">
                  자주 발생하는 반칙 & 실수
                </p>
                <p className="mt-1">{activeZone.commonFoul}</p>
              </div>

              <div className="pt-1 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onAskTutor(
                      sport.id,
                      `${sport.name}의 '${activeZone.name}' 규칙이 실제 경기에서 어떻게 적용되는지 예시를 들어 더 자세히 알려주세요.`,
                      `${activeZone.name}: ${activeZone.ruleSummary}`
                    )
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-semibold text-sky-800 hover:bg-sky-100 transition-colors cursor-pointer"
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  이 구역 규칙 AI 코치에게 질문하기
                </button>
                <button
                  type="button"
                  onClick={() => setStageMode("simulator")}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  시뮬레이터로 직접 조작해 보기
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1 border-b border-slate-100 pb-4">
                <span className="text-xs font-medium text-sky-700">
                  인터랙티브 규칙 실험실
                </span>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  {sport.name} 판정 시뮬레이터
                </h3>
                <p className="text-xs leading-relaxed text-slate-500">
                  수치를 조절하거나 버튼을 눌러 실제 경기 상황에서 심판 판정이 어떻게 달라지는지 확인하세요.
                </p>
              </div>

              <SportSimulatorControls
                sportId={sport.id}
                simState={simState}
                onChange={handleSimChange}
                onInteract={() => onCompleteSimulation(sport.id)}
              />

              <div className="border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() =>
                    onAskTutor(
                      sport.id,
                      `${sport.name} 시뮬레이터를 조작해 보았는데, 심판이 이 규칙을 판정할 때 가장 먼저 보는 기준이 무엇인가요?`,
                      `${sport.name} 인터랙티브 시뮬레이션 학습`
                    )
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-semibold text-sky-800 hover:bg-sky-100 transition-colors cursor-pointer"
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  판정 기준 AI 코치에게 물어보기
                </button>
              </div>
            </>
          )}
        </aside>
      </section>

      {/* Core Rules Section */}
      <section className="space-y-5 border-t border-slate-200 pt-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-sky-700" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-slate-900">
              {sport.name} 필수 경기 규정 4가지
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            실제 체육 수업에서 자주 나오는 핵심 규칙
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {sport.coreRules.map((rule, index) => (
            <article
              key={rule.id}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-sky-700">
                  0{index + 1}. {rule.category}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onAskTutor(
                      sport.id,
                      `${sport.name}의 '${rule.title}' 규칙을 실제 경기 예시와 함께 쉽게 설명해 주세요.`,
                      `${rule.title}: ${rule.summary}`
                    )
                  }
                  className="text-xs font-medium text-slate-600 hover:text-sky-700 underline underline-offset-4 cursor-pointer"
                >
                  AI 설명 듣기
                </button>
              </div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {rule.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-700">
                {rule.summary}
              </p>
              <p className="border-t border-slate-100 pt-2.5 text-xs leading-relaxed text-slate-500">
                <span className="font-semibold text-slate-700">실전 예시: </span>
                {rule.example}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Enlarged Visual Modal */}
      {showIllustratedModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${sport.name} 입체 시각 자료 확대`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
          onClick={() => setShowIllustratedModal(false)}
        >
          <div
            className="w-full max-w-4xl rounded-xl border border-slate-200 bg-white p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-900">
                {sport.courtImageCaption}
              </h3>
              <button
                type="button"
                onClick={() => setShowIllustratedModal(false)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                닫기
              </button>
            </div>
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100 aspect-video">
              <img
                src={sport.courtImagePath}
                alt={sport.courtImageCaption}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
