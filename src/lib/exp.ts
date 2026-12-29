// ============================================================
// EXP & Level 계산 시스템
// ============================================================
import type { CharacterLevel, CharacterStats } from "@/types";

// EXP 설정값 (나중에 여기서만 수정하면 됨)
const EXP_CONFIG = {
  workout_per_record: 30,   // 운동 1회당 EXP
  study_todo: 5,            // Study TODO 생성
  study_finish: 20,         // Study FINISH 완료
  portfolio_post: 50,       // 포트폴리오 1개 등록
  opic_practice: 10,        // 오픽 질문 1개 끝까지 연습
  consistency_bonus: 10,    // 연속 기록 보너스 (일당)
};

const BASE_EXP = 100; // 레벨 1 → 2에 필요한 EXP
const EXP_MULTIPLIER = 1.3; // 레벨업마다 필요 EXP 배수

// 레벨에 따른 필요 EXP 계산
export function calcRequiredExp(level: number): number {
  return Math.floor(BASE_EXP * Math.pow(EXP_MULTIPLIER, level - 1));
}

// 총 EXP → 레벨 + 현재 EXP 변환
export function calcLevel(totalExp: number): CharacterLevel {
  let level = 1;
  let remaining = totalExp;

  while (true) {
    const required = calcRequiredExp(level);
    if (remaining < required) break;
    remaining -= required;
    level++;
  }

  return {
    level,
    current_exp: remaining,
    max_exp: calcRequiredExp(level),
    total_exp: totalExp,
  };
}

// 각 활동 EXP 계산
export function calcWorkoutExp(recordCount: number): number {
  return recordCount * EXP_CONFIG.workout_per_record;
}

export function calcStudyExp(finishCount: number, todoCount: number): number {
  return finishCount * EXP_CONFIG.study_finish + todoCount * EXP_CONFIG.study_todo;
}

export function calcPortfolioExp(postCount: number): number {
  return postCount * EXP_CONFIG.portfolio_post;
}

export function calcOpicExp(doneCount: number): number {
  return doneCount * EXP_CONFIG.opic_practice;
}

// 연속 기록일 계산 (운동 날짜 배열 기반)
export function calcConsistencyStreak(dates: string[]): number {
  if (dates.length === 0) return 0;

  const sorted = [...dates].sort().reverse(); // 최신순
  const today = new Date().toISOString().split("T")[0];

  let streak = 0;
  let cursor = new Date(today);

  for (const date of sorted) {
    const d = cursor.toISOString().split("T")[0];
    if (date === d) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

// Stats 0~100 정규화 (UI progress bar용)
export function normalizeStats(raw: number, max: number): number {
  return Math.min(Math.floor((raw / max) * 100), 100);
}

// 전체 stats 계산
export function calcStats(params: {
  workoutCount: number;
  studyFinishCount: number;
  studyTodoCount: number;
  portfolioCount: number;
  streakDays: number;
}): CharacterStats {
  return {
    strength: normalizeStats(params.workoutCount, 50),
    intelligence: normalizeStats(params.studyFinishCount, 30),
    skills: normalizeStats(params.portfolioCount, 10),
    consistency: normalizeStats(params.streakDays, 30),
  };
}
