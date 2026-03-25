// ============================================================
// 날짜 유틸 함수
// ============================================================

// 오늘 날짜 YYYY-MM-DD
export function today(): string {
  return new Date().toISOString().split("T")[0];
}

// Date 객체 → YYYY-MM-DD
export function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

// YYYY-MM-DD → M월 D일 표시
export function displayDate(dateStr: string): string {
  const [, month, day] = dateStr.split("-");
  return `${parseInt(month)}월 ${parseInt(day)}일`;
}

// 이번 달 날짜 배열 생성 (캘린더용)
export function getMonthDays(year: number, month: number): Date[] {
  const days: Date[] = [];
  const first = new Date(year, month - 1, 1);
  const last = new Date(year, month, 0);

  for (let d = new Date(first); d <= last; d.setDate(d.getDate() + 1)) {
    days.push(new Date(d));
  }
  return days;
}

// 달력 그리드용 (빈 칸 포함, 42칸)
export function getCalendarGrid(year: number, month: number): (Date | null)[] {
  const days = getMonthDays(year, month);
  const startWeekday = new Date(year, month - 1, 1).getDay(); // 0=일요일
  const grid: (Date | null)[] = Array(startWeekday).fill(null);
  grid.push(...days);

  // 6주 완성 (42칸)
  while (grid.length < 42) grid.push(null);
  return grid;
}
