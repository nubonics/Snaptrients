import { describe, expect, it } from "vitest";
import { scoreMealMatch } from "@/lib/matcher";

describe("scoreMealMatch", () => {
  const meals = [
    {
      id: "salmon-bowl",
      name: "Salmon bowl",
      category: "Lunch",
      ingredients: ["Salmon", "Rice", "Avocado"],
      confidenceHint: "Orange salmon in a black bowl",
    },
    {
      id: "yogurt-bowl",
      name: "Greek yogurt bowl",
      category: "Breakfast",
      ingredients: ["Yogurt", "Blueberries"],
      confidenceHint: "White yogurt with berries",
    },
  ];

  it("prefers the current meal when nothing else matches strongly", () => {
    const result = scoreMealMatch({
      fileName: "meal-photo.jpg",
      currentMealId: "yogurt-bowl",
      meals,
    });

    expect(result.topMealId).toBe("yogurt-bowl");
    expect(result.confidence).toBeGreaterThanOrEqual(55);
  });

  it("boosts meals whose metadata matches filename tokens", () => {
    const result = scoreMealMatch({
      fileName: "salmon-avocado-lunch.png",
      meals,
    });

    expect(result.topMealId).toBe("salmon-bowl");
    expect(result.alternatives[0]?.mealId).toBe("yogurt-bowl");
  });

  it("throws when no meals are provided", () => {
    expect(() => scoreMealMatch({ meals: [] })).toThrow("No meals provided.");
  });
});
