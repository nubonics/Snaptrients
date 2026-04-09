export type MatchMealInput = {
  fileName?: string;
  currentMealId?: string;
  meals?: Array<{
    id: string;
    name: string;
    category?: string;
    ingredients?: string[];
    confidenceHint?: string;
  }>;
};

export type MatchMealOutput = {
  topMealId: string;
  confidence: number;
  reason: string;
  alternatives: Array<{
    mealId: string;
    confidence: number;
  }>;
};

export function scoreMealMatch(input: MatchMealInput): MatchMealOutput {
  const meals = input.meals ?? [];

  if (meals.length === 0) {
    throw new Error("No meals provided.");
  }

  const fileName = (input.fileName ?? "").toLowerCase();

  const scored = meals
    .map((meal, index) => {
      let score = 40 - index * 3;

      const searchText = [meal.name, meal.category, ...(meal.ingredients ?? []), meal.confidenceHint]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      for (const token of fileName.split(/[^a-z0-9]+/)) {
        if (token && searchText.includes(token)) {
          score += 12;
        }
      }

      if (input.currentMealId === meal.id) {
        score += 18;
      }

      return {
        mealId: meal.id,
        confidence: Math.max(25, Math.min(97, score)),
      };
    })
    .sort((a, b) => b.confidence - a.confidence);

  const [top, ...rest] = scored;

  return {
    topMealId: top.mealId,
    confidence: top.confidence,
    reason:
      "Current scaffold uses filename and known meal metadata. Replace this with real vision matching next.",
    alternatives: rest.slice(0, 2),
  };
}
