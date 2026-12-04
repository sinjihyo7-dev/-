import type {
  BadgeDefinition,
  LevelInfo,
  SportId,
  StudentProgress,
} from "../types/sports";

export const LEVELS: LevelInfo[] = [
  {
    level: 1,
    title: "체육 입문자",
    minXp: 0,
    nextXp: 100,
    description: "각 종목의 코트 구조와 기초 규칙을 탐험하기 시작했습니다.",
  },
  {
    level: 2,
    title: "루키 플레이어",
    minXp: 100,
    nextXp: 250,
    description: "주요 라인 판정과 기본 반칙 규정을 실전에 적용할 수 있습니다.",
  },
  {
    level: 3,
    title: "전술 분석가",
    minXp: 250,
    nextXp: 450,
    description: "오프사이드, 로테이션, 포스 아웃 등 상황별 규칙을 꿰뚫고 있습니다.",
  },
  {
    level: 4,
    title: "코트 마스터",
    minXp: 450,
    nextXp: 700,
    description: "여러 종목의 핵심 퀴즈와 시뮬레이션을 능숙하게 소화합니다.",
  },
  {
    level: 5,
    title: "수석 심판관",
    minXp: 700,
    nextXp: 1000,
    description: "실제 체육 수업 경기에서 공정한 판정을 내릴 수 있는 실력입니다.",
  },
  {
    level: 6,
    title: "체육 명예의 전당",
    minXp: 1000,
    nextXp: null,
    description: "5대 종목 규칙을 완벽히 마스터한 최고 등급의 학생 선수입니다.",
  },
];

export const BADGES: BadgeDefinition[] = [
  {
    id: "first-zone",
    title: "코트 탐험가",
    description: "아무 종목의 인터랙티브 코트 구역을 3개 이상 탐색했습니다.",
    conditionLabel: "코트 구역 3개 탐색",
    xpBonus: 20,
    check: (p) =>
      Object.values(p.sports).reduce(
        (sum, s) => sum + s.exploredZoneIds.length,
        0
      ) >= 3,
  },
  {
    id: "sim-pioneer",
    title: "시뮬레이션 파일럿",
    description: "인터랙티브 규칙 시뮬레이터를 2개 종목 이상 직접 조작했습니다.",
    conditionLabel: "2개 종목 시뮬레이션 완료",
    xpBonus: 30,
    check: (p) =>
      Object.values(p.sports).filter((s) => s.completedSimulation).length >= 2,
  },
  {
    id: "quiz-starter",
    title: "첫 휘슬",
    description: "종목 규칙 확인 퀴즈를 1회 이상 완료했습니다.",
    conditionLabel: "퀴즈 1회 완료",
    xpBonus: 25,
    check: (p) =>
      Object.values(p.sports).some((s) => s.quizzesCompleted >= 1),
  },
  {
    id: "perfect-score",
    title: "퍼펙트 판정",
    description: "한 종목의 규칙 퀴즈에서 5문제 만점(5/5)을 달성했습니다.",
    conditionLabel: "종목 퀴즈 5/5 만점",
    xpBonus: 50,
    check: (p) => Object.values(p.sports).some((s) => s.bestQuizScore >= 5),
  },
  {
    id: "curious-learner",
    title: "질문하는 선수",
    description: "실시간 AI 코치에게 종목 규칙 질문을 3회 이상 보냈습니다.",
    conditionLabel: "AI 튜터 질문 3회",
    xpBonus: 25,
    check: (p) => p.totalQuestionsAsked >= 3,
  },
  {
    id: "all-sims",
    title: "규칙 실험실 마스터",
    description: "5개 모든 종목의 인터랙티브 시뮬레이션을 완료했습니다.",
    conditionLabel: "5대 종목 시뮬레이션 완료",
    xpBonus: 60,
    check: (p) =>
      Object.values(p.sports).every((s) => s.completedSimulation),
  },
  {
    id: "all-zones",
    title: "코트 설계도 해독가",
    description: "전체 25개 코트 구역 중 15개 이상을 꼼꼼히 학습했습니다.",
    conditionLabel: "코트 구역 15개 이상 탐색",
    xpBonus: 50,
    check: (p) =>
      Object.values(p.sports).reduce(
        (sum, s) => sum + s.exploredZoneIds.length,
        0
      ) >= 15,
  },
  {
    id: "five-sport-ace",
    title: "5대 종목 올스타",
    description: "5개 종목 모두에서 규칙 퀴즈를 완료했습니다.",
    conditionLabel: "5개 종목 퀴즈 모두 도전",
    xpBonus: 80,
    check: (p) =>
      Object.values(p.sports).every((s) => s.quizzesCompleted >= 1),
  },
];

const STORAGE_KEY = "sporules_pe_progress_v1";

export function createInitialProgress(): StudentProgress {
  const emptySport = () => ({
    exploredZoneIds: [],
    completedSimulation: false,
    bestQuizScore: 0,
    quizzesCompleted: 0,
  });

  return {
    studentName: "체육 탐험가",
    xp: 0,
    totalQuestionsAsked: 0,
    totalQuizCorrect: 0,
    totalQuizAttempted: 0,
    unlockedBadgeIds: [],
    sports: {
      basketball: emptySport(),
      volleyball: emptySport(),
      soccer: emptySport(),
      badminton: emptySport(),
      baseball: emptySport(),
    },
  };
}

export function loadStudentProgress(): StudentProgress {
  if (typeof window === "undefined") {
    return createInitialProgress();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<StudentProgress>;
    const initial = createInitialProgress();
    const sportIds: SportId[] = [
      "basketball",
      "volleyball",
      "soccer",
      "badminton",
      "baseball",
    ];
    const mergedSports = { ...initial.sports };
    for (const id of sportIds) {
      if (parsed.sports?.[id]) {
        mergedSports[id] = {
          ...initial.sports[id],
          ...parsed.sports[id],
        };
      }
    }
    return {
      ...initial,
      ...parsed,
      sports: mergedSports,
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveStudentProgress(progress: StudentProgress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota issues
  }
}

export function getLevelInfo(xp: number): {
  current: LevelInfo;
  progressPercent: number;
  xpToNext: number;
} {
  let current = LEVELS[0];
  for (const lvl of LEVELS) {
    if (xp >= lvl.minXp) {
      current = lvl;
    }
  }
  if (current.nextXp === null) {
    return { current, progressPercent: 100, xpToNext: 0 };
  }
  const span = current.nextXp - current.minXp;
  const gained = xp - current.minXp;
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((gained / span) * 100))
  );
  return {
    current,
    progressPercent,
    xpToNext: Math.max(0, current.nextXp - xp),
  };
}

export function evaluateBadgesAndBonus(progress: StudentProgress): {
  updated: StudentProgress;
  newlyUnlocked: BadgeDefinition[];
} {
  const newlyUnlocked: BadgeDefinition[] = [];
  let bonusXp = 0;
  const unlockedSet = new Set(progress.unlockedBadgeIds);

  for (const badge of BADGES) {
    if (!unlockedSet.has(badge.id) && badge.check(progress)) {
      unlockedSet.add(badge.id);
      newlyUnlocked.push(badge);
      bonusXp += badge.xpBonus;
    }
  }

  if (newlyUnlocked.length === 0) {
    return { updated: progress, newlyUnlocked: [] };
  }

  return {
    updated: {
      ...progress,
      xp: progress.xp + bonusXp,
      unlockedBadgeIds: Array.from(unlockedSet),
    },
    newlyUnlocked,
  };
}
