export type SportId =
  | "basketball"
  | "volleyball"
  | "soccer"
  | "badminton"
  | "baseball";

export type AppSection = "learn" | "quiz" | "tutor" | "achievements";

export interface CourtZone {
  id: string;
  name: string;
  shortLabel: string;
  dimension: string;
  ruleSummary: string;
  keyPoints: string[];
  commonFoul: string;
}

export interface CoreRuleItem {
  id: string;
  title: string;
  category: "득점" | "반칙" | "경기운영" | "포지션";
  summary: string;
  example: string;
}

export interface QuizQuestion {
  id: string;
  sportId: SportId;
  situation: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  ruleTag: string;
}

export interface SportModule {
  id: SportId;
  name: string;
  englishName: string;
  categoryMeta: string;
  playersCount: string;
  scoringUnit: string;
  courtImagePath: string;
  courtImageCaption: string;
  overview: string;
  zones: CourtZone[];
  coreRules: CoreRuleItem[];
  quickPrompts: string[];
  quizzes: QuizQuestion[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sportId?: SportId;
  createdAt: number;
}

export interface SportMastery {
  exploredZoneIds: string[];
  completedSimulation: boolean;
  bestQuizScore: number;
  quizzesCompleted: number;
}

export interface StudentProgress {
  studentName: string;
  xp: number;
  totalQuestionsAsked: number;
  totalQuizCorrect: number;
  totalQuizAttempted: number;
  unlockedBadgeIds: string[];
  sports: Record<SportId, SportMastery>;
}

export interface LevelInfo {
  level: number;
  title: string;
  minXp: number;
  nextXp: number | null;
  description: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  conditionLabel: string;
  xpBonus: number;
  check: (progress: StudentProgress) => boolean;
}
