import { NextRequest, NextResponse } from "next/server";

type MatchMealRequest = {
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

export async function POST(request: NextRequest) {
  const body = (await request.json()) as MatchMealRequest;
  const meals = body.meals ?? [];

  if (meals.length === 0) {
    return NextResponse.json({ error: "No meals provided." }, { status: 400 });
  }

  const fileName = (body.fileName ?? "").toLowerCase();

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

      if (body.currentMealId === meal.id) {
        score += 18;
      }

      return {
        mealId: meal.id,
        confidence: Math.max(25, Math.min(97, score)),
      };
    })
    .sort((a, b) => b.confidence - a.confidence);

  const [top, ...rest] = scored;

  return NextResponse.json({
    topMealId: top.mealId,
    confidence: top.confidence,
    reason:
      "Current scaffold uses filename and known meal metadata. Replace this with real vision matching next.",
    alternatives: rest.slice(0, 2),
  });
}
