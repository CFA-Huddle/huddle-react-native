export const MOCK_SHIFT_DATES = [new Date(2026, 1, 21), new Date(2026, 1, 18)];

export const MOCK_SHIFT_FEEDBACK = [
  "Great work!",
  "Eeman did a great job on Primary. She was very communicative and never forgot to call back pans. There was one small accuracy error (pickles on a no pickle sandwich), however, she is showing lots of improvement. Great job, Eeman!",
];

export function getMockTrainingProgress(moduleId: string) {
  let hash = 0;
  for (let i = 0; i < moduleId.length; i += 1) {
    hash += moduleId.charCodeAt(i) * (i + 1);
  }
  return hash % 101;
}

export function getMockCompletedTaskIds(taskIds: string[], moduleId: string) {
  if (taskIds.length === 0) return [];
  const count = Math.round(
    (getMockTrainingProgress(moduleId) / 100) * taskIds.length,
  );
  return taskIds.slice(0, count);
}
