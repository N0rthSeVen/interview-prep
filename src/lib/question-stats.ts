export type QuestionStats = {
  attemptCount: number;
  avgScore: number | null;
  latestScore: number | null;
};

export function computeQuestionStats(
  attemptsNewestFirst: { score: number }[]
): QuestionStats {
  const count = attemptsNewestFirst.length;
  const avg =
    count > 0
      ? Math.round(
          (attemptsNewestFirst.reduce((sum, a) => sum + a.score, 0) / count) * 10
        ) / 10
      : null;
  return {
    attemptCount: count,
    avgScore: avg,
    latestScore: count > 0 ? attemptsNewestFirst[0].score : null,
  };
}
