// ============================================================
// Global Types for heezzing.quest
// ============================================================

// ---------- Auth ----------
export type UserRole = "admin" | "guest";

export interface SessionUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: UserRole;
}

// ---------- Profile ----------
export interface Profile {
  id: number;
  name: string;
  intro: string;
  email: string;
  github: string;
  about: string;
  avatar_url: string;
  updated_at: string;
}

// ---------- Stats ----------
export interface CharacterStats {
  strength: number;     // Workout EXP
  intelligence: number; // Study EXP
  skills: number;       // Portfolio EXP
  consistency: number;  // 꾸준함 점수 (연속 기록일수 기반)
}

export interface CharacterLevel {
  level: number;
  current_exp: number;
  max_exp: number;       // 다음 레벨까지 필요 EXP
  total_exp: number;
}

// ---------- Workout ----------

// 운동 부위 목록 (순서 고정)
export const MUSCLE_GROUPS = ["하체", "가슴&어깨", "등", "유산소", "복근", "폼롤러"] as const;
export type MuscleGroup = typeof MUSCLE_GROUPS[number];

// 부위별 색상
export const MUSCLE_COLORS: Record<MuscleGroup, string> = {
  "하체":    "#f97316", // orange
  "가슴&어깨": "#ef4444", // red
  "등":      "#3b82f6", // blue
  "유산소":  "#22c55e", // green
  "복근":    "#a855f7", // purple
  "폼롤러":  "#eab308", // yellow
};

// 웨이트 운동 한 줄
export interface WeightExercise {
  type: "weight";
  name: string;
  weight: string; // kg (비워도 됨)
  reps: string;   // 횟수
  sets: string;   // 세트
}

// 유산소 운동 한 줄
export interface CardioExercise {
  type: "cardio";
  name: string;
  minutes: string; // 분
}

export type Exercise = WeightExercise | CardioExercise;

export type WorkoutType = "personal" | "pt";

export interface WorkoutPost {
  id: number;
  date: string;              // YYYY-MM-DD
  workout_type: WorkoutType; // 개인운동 | PT
  muscles: string;           // JSON: MuscleGroup[]
  exercises: string;         // JSON: Exercise[]
  content: string;           // 메모 (선택)
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export type WorkoutPostInput = Omit<WorkoutPost, "id" | "created_at" | "updated_at">;

// ---------- Portfolio ----------
export interface PortfolioPost {
  id: number;
  title: string;
  description: string;
  image_url?: string;
  tech_stack: string;    // JSON array string: '["Next.js","TypeScript"]'
  github_url?: string;
  demo_url?: string;
  created_at: string;
  updated_at: string;
}

export type PortfolioPostInput = Omit<PortfolioPost, "id" | "created_at" | "updated_at">;

// ---------- Study ----------
export type StudyStatus = "TODO" | "ING" | "FINISH";

export const TASK_COLORS = [
  "#22c55e", // green
  "#3b82f6", // blue
  "#a855f7", // purple
  "#ef4444", // red
  "#f97316", // orange
  "#eab308", // yellow
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#f59e0b", // amber
  "#6366f1", // indigo
] as const;

export interface ChecklistItem {
  text: string;
  checked: boolean;
}

export interface StudyTask {
  id: number;
  title: string;
  description: string;
  checklist: string;   // JSON: ChecklistItem[]
  status: StudyStatus;
  priority: number;    // 1=최고, 99=미지정
  start_date: string;  // YYYY-MM-DD
  end_date: string;    // YYYY-MM-DD
  color: string;       // hex
  date: string;        // 하위 호환용 (= start_date)
  created_at: string;
  updated_at: string;
}

export type StudyTaskInput = Omit<StudyTask, "id" | "created_at" | "updated_at">;

// ---------- Daily ----------
// Daily tasks share the same structure as Study tasks
export type DailyTask = StudyTask;
export type DailyTaskInput = StudyTaskInput;

// ---------- OPIc ----------
export interface OpicPractice {
  id: number;
  qid: string;
  first_text: string;
  first_secs: number;
  take: string;
  second_text: string;
  second_secs: number;
  done: number;         // 0 | 1
  practiced_on: string; // YYYY-MM-DD (한국 기준)
  created_at: string;
}

// ---------- API Response ----------
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
