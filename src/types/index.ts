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
export interface WorkoutPost {
  id: number;
  date: string;          // YYYY-MM-DD
  content: string;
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

export interface StudyTask {
  id: number;
  title: string;
  description: string;
  status: StudyStatus;
  date: string;          // YYYY-MM-DD
  created_at: string;
  updated_at: string;
}

export type StudyTaskInput = Omit<StudyTask, "id" | "created_at" | "updated_at">;

// ---------- API Response ----------
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
