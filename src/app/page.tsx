"use client";

import Image from "next/image";
import { ChangeEvent, useEffect, useMemo, useState } from "react";

type PortionPreset = {
  id: string;
  label: string;
  multiplier: number;
  grams: number;
};

type Meal = {
  id: string;
  name: string;
  category: string;
  notes: string;
  cronometerLabel: string;
  ingredients: string[];
  nutrients: string[];
  macros: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  portionPresets: PortionPreset[];
  baselineShots: number;
  confidenceHint: string;
  gallery: string[];
};

type NutrientGap = {
  label: string;
  status: string;
  detail: string;
};

type UploadState = {
  fileName: string;
  imageUrl: string;
  mealId: string;
  portionLabel: string;
};

type MealDraft = {
  name: string;
  category: string;
  notes: string;
  cronometerLabel: string;
  ingredients: string;
  nutrients: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  confidenceHint: string;
  smallGrams: string;
  mediumGrams: string;
  largeGrams: string;
};

type MatchResult = {
  topMealId: string;
  confidence: number;
  reason: string;
  alternatives: Array<{
    mealId: string;
    confidence: number;
  }>;
};

const STORAGE_KEY = "cronometer-photo-helper.meals.v1";
const PLACEHOLDER_GALLERY = [
  "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1200&q=80",
];

const defaultMeals: Meal[] = [
  {
    id: "turkey-chili-bowl",
    name: "Turkey chili bowl",
    category: "Dinner",
    notes: "Ground turkey, beans, tomato base, topped the same way most weeks.",
    cronometerLabel: "Turkey chili, homemade",
    ingredients: ["Ground turkey", "Black beans", "Tomatoes", "Onion", "Olive oil"],
    nutrients: ["Iron", "Potassium", "Fiber", "Vitamin B12"],
    macros: { calories: 540, protein: 38, carbs: 42, fat: 24 },
    portionPresets: [
      { id: "small", label: "Small", multiplier: 0.75, grams: 320 },
      { id: "medium", label: "Medium", multiplier: 1, grams: 420 },
      { id: "large", label: "Large", multiplier: 1.25, grams: 520 },
    ],
    baselineShots: 7,
    confidenceHint: "Very strong repeat meal, bowl shape and color are consistent.",
    gallery: [PLACEHOLDER_GALLERY[0]],
  },
  {
    id: "yogurt-berries-honey",
    name: "Greek yogurt, berries, and honey",
    category: "Breakfast",
    notes: "Usually the same bowl and topping pattern, easy to recognize visually.",
    cronometerLabel: "Greek yogurt bowl",
    ingredients: ["Greek yogurt", "Blueberries", "Strawberries", "Honey"],
    nutrients: ["Calcium", "Protein", "Vitamin C"],
    macros: { calories: 310, protein: 19, carbs: 34, fat: 9 },
    portionPresets: [
      { id: "small", label: "Small", multiplier: 0.8, grams: 190 },
      { id: "medium", label: "Medium", multiplier: 1, grams: 250 },
      { id: "large", label: "Large", multiplier: 1.3, grams: 330 },
    ],
    baselineShots: 5,
    confidenceHint: "High confidence if berry pattern is visible from the top.",
    gallery: [PLACEHOLDER_GALLERY[1]],
  },
  {
    id: "chicken-rice-broccoli",
    name: "Chicken, rice, and broccoli",
    category: "Meal prep",
    notes: "Tray geometry helps portion estimates more than the food itself.",
    cronometerLabel: "Chicken rice broccoli meal prep",
    ingredients: ["Chicken breast", "White rice", "Broccoli", "Olive oil", "Seasoning"],
    nutrients: ["Vitamin A", "Vitamin C", "Magnesium"],
    macros: { calories: 620, protein: 46, carbs: 58, fat: 16 },
    portionPresets: [
      { id: "small", label: "Small", multiplier: 0.8, grams: 360 },
      { id: "medium", label: "Medium", multiplier: 1, grams: 450 },
      { id: "large", label: "Large", multiplier: 1.2, grams: 540 },
    ],
    baselineShots: 9,
    confidenceHint: "Best recognized when photographed in your normal prep container.",
    gallery: [PLACEHOLDER_GALLERY[2]],
  },
];

const nutrientGaps: NutrientGap[] = [
  {
    label: "Fiber",
    status: "Low today",
    detail: "You are trending below target. Add berries, beans, greens, or chia.",
  },
  {
    label: "Potassium",
    status: "Watch this",
    detail: "Mostly missing on days without potatoes, yogurt, fruit, or legumes.",
  },
  {
    label: "Omega-3",
    status: "Usually low",
    detail: "Could improve with salmon, sardines, chia, flax, or walnuts.",
  },
];

const appFlow = [
  "Take a photo in the app",
  "Match it against your personal meal library",
  "Estimate the portion from your saved baselines",
  "Prepare a Cronometer-ready entry",
  "Let you confirm before anything gets written",
];

const emptyDraft: MealDraft = {
  name: "",
  category: "",
  notes: "",
  cronometerLabel: "",
  ingredients: "",
  nutrients: "",
  calories: "",
  protein: "",
  carbs: "",
  fat: "",
  confidenceHint: "",
  smallGrams: "",
  mediumGrams: "",
  largeGrams: "",
};

export default function Home() {
  const [meals, setMeals] = useState<Meal[]>(defaultMeals);
  const [selectedMealId, setSelectedMealId] = useState(defaultMeals[0].id);
  const [selectedPortionLabel, setSelectedPortionLabel] = useState(
    defaultMeals[0].portionPresets[1].label,
  );
  const [uploads, setUploads] = useState<UploadState[]>([]);
  const [draft, setDraft] = useState<MealDraft>(emptyDraft);
  const [editingMealId, setEditingMealId] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [matchStatus, setMatchStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Meal[];
        if (parsed.length > 0) {
          setMeals(parsed);
          setSelectedMealId(parsed[0].id);
          setSelectedPortionLabel(parsed[0].portionPresets[1]?.label ?? parsed[0].portionPresets[0].label);
        }
      }
    } catch {
      // Keep defaults if storage is unavailable or invalid.
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(meals));
  }, [isHydrated, meals]);

  const selectedMeal = useMemo(
    () => meals.find((meal) => meal.id === selectedMealId) ?? meals[0],
    [meals, selectedMealId],
  );

  const selectedPortion = useMemo(() => {
    if (!selectedMeal) {
      return undefined;
    }
    return (
      selectedMeal.portionPresets.find(
        (preset) => preset.label === selectedPortionLabel,
      ) ?? selectedMeal.portionPresets[0]
    );
  }, [selectedMeal, selectedPortionLabel]);

  const estimatedMacros = useMemo(() => {
    if (!selectedMeal || !selectedPortion) {
      return { calories: 0, protein: 0, carbs: 0, fat: 0 };
    }
    const multiplier = selectedPortion.multiplier;
    return {
      calories: Math.round(selectedMeal.macros.calories * multiplier),
      protein: Math.round(selectedMeal.macros.protein * multiplier),
      carbs: Math.round(selectedMeal.macros.carbs * multiplier),
      fat: Math.round(selectedMeal.macros.fat * multiplier),
    };
  }, [selectedMeal, selectedPortion]);

  const latestUpload = uploads[0];

  function handleMealChange(mealId: string) {
    const meal = meals.find((item) => item.id === mealId);
    setSelectedMealId(mealId);
    setMatchResult(null);
    setMatchStatus("idle");
    if (meal) {
      setSelectedPortionLabel(meal.portionPresets[1]?.label ?? meal.portionPresets[0].label);
    }
  }

  async function handlePhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !selectedMeal || !selectedPortion) {
      return;
    }

    const imageUrl = URL.createObjectURL(file);
    setUploads((current) => [
      {
        fileName: file.name,
        imageUrl,
        mealId: selectedMeal.id,
        portionLabel: selectedPortion.label,
      },
      ...current,
    ]);

    setMeals((currentMeals) =>
      currentMeals.map((meal) =>
        meal.id === selectedMeal.id
          ? {
              ...meal,
              baselineShots: meal.baselineShots + 1,
              gallery: [imageUrl, ...meal.gallery].slice(0, 8),
            }
          : meal,
      ),
    );

    await runMatcher(file.name, selectedMeal.id);
  }

  async function runMatcher(fileName: string, currentMealId: string) {
    setMatchStatus("loading");
    setMatchResult(null);

    try {
      const response = await fetch("/api/match-meal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileName,
          currentMealId,
          meals: meals.map((meal) => ({
            id: meal.id,
            name: meal.name,
            category: meal.category,
            ingredients: meal.ingredients,
            confidenceHint: meal.confidenceHint,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Match request failed");
      }

      const result = (await response.json()) as MatchResult;
      setMatchResult(result);
      setMatchStatus("ready");
      setSelectedMealId(result.topMealId);
    } catch {
      setMatchStatus("error");
    }
  }

  function handleDraftChange(field: keyof MealDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function startEditingMeal(meal: Meal) {
    setEditingMealId(meal.id);
    setDraft({
      name: meal.name,
      category: meal.category,
      notes: meal.notes,
      cronometerLabel: meal.cronometerLabel,
      ingredients: meal.ingredients.join(", "),
      nutrients: meal.nutrients.join(", "),
      calories: String(meal.macros.calories),
      protein: String(meal.macros.protein),
      carbs: String(meal.macros.carbs),
      fat: String(meal.macros.fat),
      confidenceHint: meal.confidenceHint,
      smallGrams: String(meal.portionPresets.find((preset) => preset.label === "Small")?.grams ?? ""),
      mediumGrams: String(meal.portionPresets.find((preset) => preset.label === "Medium")?.grams ?? ""),
      largeGrams: String(meal.portionPresets.find((preset) => preset.label === "Large")?.grams ?? ""),
    });
  }

  function resetDraft() {
    setDraft(emptyDraft);
    setEditingMealId(null);
  }

  function handleSaveMeal() {
    const name = draft.name.trim();
    if (!name) {
      return;
    }

    const portionValues = [
      { id: "small", label: "Small", grams: Number(draft.smallGrams) || 0, multiplier: 0.8 },
      { id: "medium", label: "Medium", grams: Number(draft.mediumGrams) || 0, multiplier: 1 },
      { id: "large", label: "Large", grams: Number(draft.largeGrams) || 0, multiplier: 1.2 },
    ].filter((preset) => preset.grams > 0);

    const nextMeal: Meal = {
      id: editingMealId ?? slugify(name),
      name,
      category: draft.category.trim() || "Custom",
      notes: draft.notes.trim() || "Added from your custom meal library.",
      cronometerLabel: draft.cronometerLabel.trim() || name,
      ingredients: splitList(draft.ingredients),
      nutrients: splitList(draft.nutrients),
      macros: {
        calories: Number(draft.calories) || 0,
        protein: Number(draft.protein) || 0,
        carbs: Number(draft.carbs) || 0,
        fat: Number(draft.fat) || 0,
      },
      portionPresets:
        portionValues.length > 0
          ? portionValues
          : [{ id: "medium", label: "Medium", grams: 250, multiplier: 1 }],
      baselineShots: editingMealId
        ? meals.find((meal) => meal.id === editingMealId)?.baselineShots ?? 0
        : 0,
      confidenceHint:
        draft.confidenceHint.trim() ||
        "Confidence will improve once you add a few baseline photos for this meal.",
      gallery: editingMealId
        ? meals.find((meal) => meal.id === editingMealId)?.gallery ?? []
        : [],
    };

    setMeals((current) => {
      if (editingMealId) {
        return current.map((meal) => (meal.id === editingMealId ? nextMeal : meal));
      }
      return [nextMeal, ...current.filter((meal) => meal.id !== nextMeal.id)];
    });

    setSelectedMealId(nextMeal.id);
    setSelectedPortionLabel(nextMeal.portionPresets[0].label);
    resetDraft();
  }

  function handleDeleteMeal(mealId: string) {
    const remainingMeals = meals.filter((meal) => meal.id !== mealId);
    if (remainingMeals.length === 0) {
      return;
    }

    setMeals(remainingMeals);

    if (selectedMealId === mealId) {
      setSelectedMealId(remainingMeals[0].id);
      setSelectedPortionLabel(
        remainingMeals[0].portionPresets[1]?.label ?? remainingMeals[0].portionPresets[0].label,
      );
    }

    if (editingMealId === mealId) {
      resetDraft();
    }
  }

  function handleRemoveGalleryImage(mealId: string, imageUrl: string) {
    setMeals((current) =>
      current.map((meal) => {
        if (meal.id !== mealId) {
          return meal;
        }
        const nextGallery = meal.gallery.filter((image) => image !== imageUrl);
        return {
          ...meal,
          gallery: nextGallery,
          baselineShots: nextGallery.length,
        };
      }),
    );
  }

  if (!selectedMeal || !selectedPortion) {
    return null;
  }

  const matchedMeal = matchResult
    ? meals.find((meal) => meal.id === matchResult.topMealId) ?? selectedMeal
    : selectedMeal;

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#1f3a2f_0%,#0c1511_48%,#050806_100%)] text-zinc-50">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-5 py-8 sm:px-8 lg:px-12">
        <section className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-start">
          <div className="space-y-6 rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-2xl shadow-black/25 backdrop-blur sm:p-7">
            <div className="inline-flex items-center rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-xs font-medium uppercase tracking-wide text-emerald-200">
              Local-first personal food recognition
            </div>

            <div className="space-y-4">
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
                Turn your repeat meals into a trainable food library that can feed Cronometer.
              </h1>
              <p className="max-w-3xl text-base leading-7 text-zinc-300 sm:text-lg">
                The app now supports meal creation, editing, deletion, gallery cleanup, and a first-pass matcher API scaffold so we can start replacing manual selection with real meal suggestions.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <StatCard label="Saved meals" value={String(meals.length)} />
              <StatCard label="Storage mode" value="Local-first" />
              <StatCard label="Matcher status" value={matchStatus === "idle" ? "Ready" : matchStatus} />
            </div>

            <div className="rounded-3xl border border-white/10 bg-black/25 p-5">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-zinc-300">How this should work</p>
                  <h2 className="text-2xl font-semibold">Simple, trainable, and yours</h2>
                </div>
                <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-medium text-emerald-200">
                  local-first MVP
                </span>
              </div>
              <ol className="space-y-3">
                {appFlow.map((step, index) => (
                  <li
                    key={step}
                    className="flex items-start gap-3 rounded-2xl border border-white/8 bg-white/4 px-4 py-3"
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-400/20 text-sm font-semibold text-emerald-200">
                      {index + 1}
                    </span>
                    <span className="text-sm leading-6 text-zinc-200">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <section className="space-y-6 rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-2xl shadow-black/25 backdrop-blur sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-zinc-300">Live workflow mock</p>
                <h2 className="text-2xl font-semibold">Photo upload and review</h2>
              </div>
              <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-xs text-emerald-200">
                phone friendly
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2">
                <span className="text-sm font-medium text-zinc-200">Meal to match</span>
                <select
                  value={selectedMeal.id}
                  onChange={(event) => handleMealChange(event.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none ring-0 transition focus:border-emerald-300/30"
                >
                  {meals.map((meal) => (
                    <option key={meal.id} value={meal.id}>
                      {meal.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-zinc-200">Portion preset</span>
                <select
                  value={selectedPortion.label}
                  onChange={(event) => setSelectedPortionLabel(event.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none ring-0 transition focus:border-emerald-300/30"
                >
                  {selectedMeal.portionPresets.map((preset) => (
                    <option key={preset.id} value={preset.label}>
                      {preset.label} · {preset.grams}g
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[1.75rem] border border-dashed border-emerald-300/20 bg-black/25 px-6 py-8 text-center transition hover:border-emerald-300/40 hover:bg-black/30">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-400/10 ring-1 ring-emerald-300/20">
                <span className="text-2xl">📷</span>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-white">Take or upload a meal photo</p>
                <p className="text-sm leading-6 text-zinc-400">
                  Uploading now adds the image to the selected meal gallery and pings the first-pass matcher scaffold.
                </p>
              </div>
              <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs text-emerald-100">
                Tap to choose image
              </span>
              <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhotoUpload} />
            </label>

            <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="rounded-3xl border border-white/10 bg-black/25 p-4">
                <p className="text-sm text-zinc-300">Latest upload</p>
                <div className="mt-3 overflow-hidden rounded-[1.5rem] border border-white/8 bg-zinc-950">
                  {latestUpload ? (
                    <Image
                      src={latestUpload.imageUrl}
                      alt="Uploaded meal"
                      width={1200}
                      height={900}
                      unoptimized
                      className="aspect-[4/3] w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center bg-[linear-gradient(145deg,#33231a,#18120e_55%,#10100d)] px-6 text-center text-sm text-zinc-400">
                      No photo yet. Your latest meal preview will show here.
                    </div>
                  )}
                </div>
                <div className="mt-3 text-sm text-zinc-400">
                  {latestUpload ? latestUpload.fileName : "Waiting for your first baseline photo."}
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-black/25 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-zinc-300">Review before sync</p>
                    <h3 className="text-xl font-semibold text-white">{matchedMeal.name}</h3>
                  </div>
                  <span className="rounded-full bg-white/8 px-3 py-1 text-xs text-zinc-200">
                    {matchedMeal.baselineShots} baselines
                  </span>
                </div>

                <p className="mt-2 text-sm leading-6 text-zinc-400">{matchedMeal.confidenceHint}</p>

                {matchResult && (
                  <div className="mt-4 rounded-2xl border border-emerald-300/15 bg-emerald-300/10 p-4 text-sm text-emerald-100">
                    <p className="font-medium">Matcher guess: {matchedMeal.name}</p>
                    <p className="mt-1">
                      Confidence {matchResult.confidence}% · {matchResult.reason}
                    </p>
                    {matchResult.alternatives.length > 0 && (
                      <p className="mt-2 text-emerald-50/85">
                        Alternatives: {matchResult.alternatives
                          .map((alt) => {
                            const meal = meals.find((item) => item.id === alt.mealId);
                            return `${meal?.name ?? alt.mealId} (${alt.confidence}%)`;
                          })
                          .join(", ")}
                      </p>
                    )}
                  </div>
                )}

                {matchStatus === "loading" && (
                  <div className="mt-4 rounded-2xl border border-white/8 bg-white/4 p-4 text-sm text-zinc-300">
                    Running first-pass matcher...
                  </div>
                )}

                {matchStatus === "error" && (
                  <div className="mt-4 rounded-2xl border border-rose-300/15 bg-rose-300/10 p-4 text-sm text-rose-100">
                    Match scaffold failed. The upload still saved locally.
                  </div>
                )}

                <div className="mt-4 grid grid-cols-4 gap-2 text-sm text-zinc-300">
                  <MiniMetric label="Cal" value={String(estimatedMacros.calories)} />
                  <MiniMetric label="Protein" value={`${estimatedMacros.protein}g`} />
                  <MiniMetric label="Carbs" value={`${estimatedMacros.carbs}g`} />
                  <MiniMetric label="Fat" value={`${estimatedMacros.fat}g`} />
                </div>

                <div className="mt-4 rounded-2xl border border-white/8 bg-white/4 p-4">
                  <p className="text-xs uppercase tracking-wide text-zinc-500">Cronometer mapping</p>
                  <p className="mt-2 font-medium text-white">{matchedMeal.cronometerLabel}</p>
                  <p className="mt-1 text-sm text-zinc-400">
                    Portion preset: {selectedPortion.label}, about {selectedPortion.grams}g
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {matchedMeal.ingredients.map((ingredient) => (
                    <span
                      key={ingredient}
                      className="rounded-full border border-white/10 bg-white/4 px-2.5 py-1 text-xs text-zinc-200"
                    >
                      {ingredient}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex gap-3">
                  <button className="rounded-full bg-emerald-400 px-4 py-2 text-sm font-medium text-emerald-950 transition hover:bg-emerald-300">
                    Confirm draft
                  </button>
                  <button className="rounded-full border border-white/10 bg-white/4 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/8">
                    Edit before sync
                  </button>
                </div>
              </div>
            </div>
          </section>
        </section>

        <section className="mt-8 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            <div className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-xl shadow-black/20 backdrop-blur">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-zinc-300">Meal library</p>
                  <h2 className="text-2xl font-semibold">
                    {editingMealId ? "Edit meal" : "Create and manage your baseline meals"}
                  </h2>
                </div>
                <span className="text-xs text-zinc-400">Saved in this browser</span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <InputCard label="Meal name" value={draft.name} onChange={(value) => handleDraftChange("name", value)} placeholder="Salmon rice bowl" />
                <InputCard label="Category" value={draft.category} onChange={(value) => handleDraftChange("category", value)} placeholder="Lunch" />
                <InputCard label="Cronometer label" value={draft.cronometerLabel} onChange={(value) => handleDraftChange("cronometerLabel", value)} placeholder="Salmon bowl, homemade" />
                <InputCard label="Confidence hint" value={draft.confidenceHint} onChange={(value) => handleDraftChange("confidenceHint", value)} placeholder="Recognizable by black tray and salmon color" />
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <InputCard label="Ingredients, comma separated" value={draft.ingredients} onChange={(value) => handleDraftChange("ingredients", value)} placeholder="Salmon, rice, cucumber, avocado" />
                <InputCard label="Key nutrients, comma separated" value={draft.nutrients} onChange={(value) => handleDraftChange("nutrients", value)} placeholder="Omega-3, protein, potassium" />
              </div>

              <div className="mt-3">
                <TextAreaCard label="Notes" value={draft.notes} onChange={(value) => handleDraftChange("notes", value)} placeholder="Usual bowl with sesame seeds and soy-free sauce." />
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-4">
                <InputCard label="Calories" value={draft.calories} onChange={(value) => handleDraftChange("calories", value)} placeholder="540" type="number" />
                <InputCard label="Protein" value={draft.protein} onChange={(value) => handleDraftChange("protein", value)} placeholder="38" type="number" />
                <InputCard label="Carbs" value={draft.carbs} onChange={(value) => handleDraftChange("carbs", value)} placeholder="42" type="number" />
                <InputCard label="Fat" value={draft.fat} onChange={(value) => handleDraftChange("fat", value)} placeholder="24" type="number" />
              </div>

              <div className="mt-4">
                <p className="text-sm font-medium text-zinc-200">Portion presets in grams</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <InputCard label="Small" value={draft.smallGrams} onChange={(value) => handleDraftChange("smallGrams", value)} placeholder="220" type="number" />
                  <InputCard label="Medium" value={draft.mediumGrams} onChange={(value) => handleDraftChange("mediumGrams", value)} placeholder="300" type="number" />
                  <InputCard label="Large" value={draft.largeGrams} onChange={(value) => handleDraftChange("largeGrams", value)} placeholder="420" type="number" />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  onClick={handleSaveMeal}
                  className="rounded-full bg-emerald-400 px-4 py-2 text-sm font-medium text-emerald-950 transition hover:bg-emerald-300"
                >
                  {editingMealId ? "Save changes" : "Save meal to library"}
                </button>
                <button
                  onClick={resetDraft}
                  className="rounded-full border border-white/10 bg-white/4 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/8"
                >
                  {editingMealId ? "Cancel edit" : "Clear form"}
                </button>
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-xl shadow-black/20 backdrop-blur">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-zinc-300">Personal library</p>
                  <h2 className="text-2xl font-semibold">Meals, portions, and controls</h2>
                </div>
                <span className="text-xs text-zinc-400">Edit or delete as you refine your baseline</span>
              </div>

              <div className="space-y-3">
                {meals.map((meal) => (
                  <div
                    key={meal.id}
                    className={`w-full rounded-2xl border p-4 transition ${
                      selectedMeal.id === meal.id
                        ? "border-emerald-300/35 bg-emerald-300/10"
                        : "border-white/8 bg-black/25"
                    }`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <button onClick={() => handleMealChange(meal.id)} className="text-left">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-medium text-white">{meal.name}</h3>
                          <span className="rounded-full bg-white/8 px-2.5 py-1 text-[11px] uppercase tracking-wide text-zinc-300">
                            {meal.category}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-zinc-400">{meal.notes}</p>
                      </button>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => startEditingMeal(meal)}
                          className="rounded-full border border-white/10 bg-white/4 px-3 py-2 text-xs font-medium text-white transition hover:bg-white/8"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteMeal(meal.id)}
                          disabled={meals.length === 1}
                          className="rounded-full border border-rose-300/20 bg-rose-300/10 px-3 py-2 text-xs font-medium text-rose-100 transition hover:bg-rose-300/20 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_1fr]">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-zinc-500">Ingredients</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {meal.ingredients.map((ingredient) => (
                            <span
                              key={ingredient}
                              className="rounded-full border border-white/10 bg-white/4 px-2.5 py-1 text-xs text-zinc-200"
                            >
                              {ingredient}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wide text-zinc-500">Portion presets</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {meal.portionPresets.map((preset) => (
                            <span
                              key={`${meal.id}-${preset.id}`}
                              className="rounded-full border border-emerald-300/15 bg-emerald-300/10 px-2.5 py-1 text-xs text-emerald-100"
                            >
                              {preset.label} · {preset.grams}g
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-xl shadow-black/20 backdrop-blur">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-zinc-300">Baseline gallery</p>
                  <h2 className="text-2xl font-semibold">Photos for {selectedMeal.name}</h2>
                </div>
                <span className="rounded-full bg-white/8 px-3 py-1 text-xs text-zinc-200">
                  {selectedMeal.gallery.length} saved
                </span>
              </div>

              {selectedMeal.gallery.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {selectedMeal.gallery.map((imageUrl, index) => (
                    <div key={`${selectedMeal.id}-${imageUrl}-${index}`} className="overflow-hidden rounded-[1.5rem] border border-white/8 bg-black/25">
                      <Image
                        src={imageUrl}
                        alt={`${selectedMeal.name} baseline ${index + 1}`}
                        width={1200}
                        height={900}
                        unoptimized
                        className="aspect-[4/3] w-full object-cover"
                      />
                      <div className="flex items-center justify-between border-t border-white/8 px-3 py-2 text-xs text-zinc-300">
                        <span>Baseline {index + 1}</span>
                        <button
                          onClick={() => handleRemoveGalleryImage(selectedMeal.id, imageUrl)}
                          className="rounded-full border border-rose-300/20 bg-rose-300/10 px-2.5 py-1 text-rose-100 transition hover:bg-rose-300/20"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-black/25 px-5 py-8 text-center text-sm text-zinc-400">
                  No baseline shots yet. Upload a few photos of this meal from your usual angles.
                </div>
              )}
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-xl shadow-black/20 backdrop-blur">
              <p className="text-sm text-zinc-300">Why this matters</p>
              <h2 className="mt-1 text-2xl font-semibold">Nutrition gaps you actually care about</h2>
              <div className="mt-5 space-y-3">
                {nutrientGaps.map((gap) => (
                  <div key={gap.label} className="rounded-2xl border border-white/8 bg-black/25 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="font-medium">{gap.label}</h3>
                      <span className="rounded-full bg-amber-300/15 px-3 py-1 text-xs text-amber-100">
                        {gap.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-zinc-400">{gap.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-xl shadow-black/20 backdrop-blur">
              <p className="text-sm text-zinc-300">Recommended build order</p>
              <h2 className="mt-1 text-2xl font-semibold">What comes next</h2>
              <div className="mt-5 grid gap-3">
                <BuildStep
                  title="1. Replace mock matcher with real vision"
                  detail="The API route is scaffolded. Next we swap in a vision model that compares uploaded images against your known foods."
                />
                <BuildStep
                  title="2. Add portion correction flow"
                  detail="Once the match is suggested, let you nudge the portion up or down before syncing."
                />
                <BuildStep
                  title="3. Add Cronometer sync"
                  detail="Use an API if possible, otherwise browser automation as the practical fallback."
                />
                <BuildStep
                  title="4. Add user auth and cloud storage"
                  detail="If you want this on your phone long term, we should move beyond browser-only local storage."
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function InputCard({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="space-y-2">
      <span className="text-sm font-medium text-zinc-200">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        type={type}
        className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-300/30"
      />
    </label>
  );
}

function TextAreaCard({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="space-y-2">
      <span className="text-sm font-medium text-zinc-200">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={4}
        className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-300/30"
      />
    </label>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-black/20 p-4">
      <p className="text-xs uppercase tracking-wide text-zinc-400">{label}</p>
      <p className="mt-2 text-lg font-medium text-white">{value}</p>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/4 p-2 text-center">
      <p className="text-[11px] uppercase tracking-wide text-zinc-500">{label}</p>
      <p className="mt-1 font-medium text-zinc-100">{value}</p>
    </div>
  );
}

function BuildStep({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-black/25 p-4">
      <h3 className="font-medium text-white">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-zinc-400">{detail}</p>
    </div>
  );
}

function splitList(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}
