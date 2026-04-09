"use client";

import Image from "next/image";
import { ChangeEvent, useMemo, useState } from "react";

type PortionPreset = {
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
};

type UploadState = {
  fileName: string;
  imageUrl: string;
  mealId: string;
  portionLabel: string;
};

const mealLibrary: Meal[] = [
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
      { label: "Small", multiplier: 0.75, grams: 320 },
      { label: "Medium", multiplier: 1, grams: 420 },
      { label: "Large", multiplier: 1.25, grams: 520 },
    ],
    baselineShots: 7,
    confidenceHint: "Very strong repeat meal, bowl shape and color are consistent.",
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
      { label: "Small", multiplier: 0.8, grams: 190 },
      { label: "Medium", multiplier: 1, grams: 250 },
      { label: "Large", multiplier: 1.3, grams: 330 },
    ],
    baselineShots: 5,
    confidenceHint: "High confidence if berry pattern is visible from the top.",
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
      { label: "Small", multiplier: 0.8, grams: 360 },
      { label: "Medium", multiplier: 1, grams: 450 },
      { label: "Large", multiplier: 1.2, grams: 540 },
    ],
    baselineShots: 9,
    confidenceHint: "Best recognized when photographed in your normal prep container.",
  },
];

const nutrientGaps = [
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

export default function Home() {
  const [selectedMealId, setSelectedMealId] = useState(mealLibrary[0].id);
  const [selectedPortionLabel, setSelectedPortionLabel] = useState(
    mealLibrary[0].portionPresets[1].label,
  );
  const [uploads, setUploads] = useState<UploadState[]>([]);

  const selectedMeal = useMemo(
    () => mealLibrary.find((meal) => meal.id === selectedMealId) ?? mealLibrary[0],
    [selectedMealId],
  );

  const selectedPortion = useMemo(
    () =>
      selectedMeal.portionPresets.find(
        (preset) => preset.label === selectedPortionLabel,
      ) ?? selectedMeal.portionPresets[0],
    [selectedMeal, selectedPortionLabel],
  );

  const estimatedMacros = useMemo(() => {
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
    const meal = mealLibrary.find((item) => item.id === mealId);
    setSelectedMealId(mealId);
    if (meal) {
      setSelectedPortionLabel(meal.portionPresets[1]?.label ?? meal.portionPresets[0].label);
    }
  }

  function handlePhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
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
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#1f3a2f_0%,#0c1511_48%,#050806_100%)] text-zinc-50">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-5 py-8 sm:px-8 lg:px-12">
        <section className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-start">
          <div className="space-y-6 rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-2xl shadow-black/25 backdrop-blur sm:p-7">
            <div className="inline-flex items-center rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-xs font-medium uppercase tracking-wide text-emerald-200">
              Personal food recognition prototype
            </div>

            <div className="space-y-4">
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
                Build a food app around your repeat meals, not around the entire internet.
              </h1>
              <p className="max-w-3xl text-base leading-7 text-zinc-300 sm:text-lg">
                You take the photo, the app matches your usual meal, estimates the portion, and prepares a clean Cronometer entry. That is much more realistic than generic food AI.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <StatCard label="Recognition target" value="Your repeat meals" />
              <StatCard label="Logging mode" value="Review before sync" />
              <StatCard label="Main payoff" value="See nutrient gaps fast" />
            </div>

            <div className="rounded-3xl border border-white/10 bg-black/25 p-5">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-zinc-300">How this should work</p>
                  <h2 className="text-2xl font-semibold">Simple, trainable, and yours</h2>
                </div>
                <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-medium text-emerald-200">
                  MVP shape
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
                  {mealLibrary.map((meal) => (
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
                    <option key={preset.label} value={preset.label}>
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
                  For now this stores a local preview. Next step is real analysis and persistence.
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
                    <h3 className="text-xl font-semibold text-white">{selectedMeal.name}</h3>
                  </div>
                  <span className="rounded-full bg-white/8 px-3 py-1 text-xs text-zinc-200">
                    {selectedMeal.baselineShots} baselines
                  </span>
                </div>

                <p className="mt-2 text-sm leading-6 text-zinc-400">{selectedMeal.confidenceHint}</p>

                <div className="mt-4 grid grid-cols-4 gap-2 text-sm text-zinc-300">
                  <MiniMetric label="Cal" value={String(estimatedMacros.calories)} />
                  <MiniMetric label="Protein" value={`${estimatedMacros.protein}g`} />
                  <MiniMetric label="Carbs" value={`${estimatedMacros.carbs}g`} />
                  <MiniMetric label="Fat" value={`${estimatedMacros.fat}g`} />
                </div>

                <div className="mt-4 rounded-2xl border border-white/8 bg-white/4 p-4">
                  <p className="text-xs uppercase tracking-wide text-zinc-500">Cronometer mapping</p>
                  <p className="mt-2 font-medium text-white">{selectedMeal.cronometerLabel}</p>
                  <p className="mt-1 text-sm text-zinc-400">
                    Portion preset: {selectedPortion.label}, about {selectedPortion.grams}g
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {selectedMeal.ingredients.map((ingredient) => (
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
          <div className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-xl shadow-black/20 backdrop-blur">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-zinc-300">Personal library</p>
                <h2 className="text-2xl font-semibold">Baseline meals and portions</h2>
              </div>
              <span className="text-xs text-zinc-400">Start with 10 to 20 meals</span>
            </div>

            <div className="space-y-3">
              {mealLibrary.map((meal) => (
                <div key={meal.id} className="rounded-2xl border border-white/8 bg-black/25 p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-medium text-white">{meal.name}</h3>
                        <span className="rounded-full bg-white/8 px-2.5 py-1 text-[11px] uppercase tracking-wide text-zinc-300">
                          {meal.category}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-zinc-400">{meal.notes}</p>
                    </div>
                    <div className="rounded-2xl border border-white/8 bg-white/4 px-3 py-2 text-xs text-zinc-300">
                      {meal.baselineShots} baseline photos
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
                            key={`${meal.id}-${preset.label}`}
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

          <div className="space-y-6">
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
                  title="1. Save meal library locally"
                  detail="Persist meals, baseline shots, and portion presets so the app survives refreshes."
                />
                <BuildStep
                  title="2. Add image analysis endpoint"
                  detail="Use a vision model to propose the best meal match from your known foods."
                />
                <BuildStep
                  title="3. Add manual correction flow"
                  detail="Let you quickly fix a wrong match or edit ingredients before syncing anything."
                />
                <BuildStep
                  title="4. Wire Cronometer sync"
                  detail="Use an API if possible, otherwise browser automation as the practical fallback."
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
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
