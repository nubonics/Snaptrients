const foodLibrary = [
  {
    name: "Turkey chili bowl",
    confidence: "94% match",
    notes: "Matches prior bowl shape, bean texture, and ground turkey color.",
    macros: { calories: 540, protein: "38g", carbs: "42g", fat: "24g" },
    nutrients: ["Iron", "Potassium", "Fiber", "Vitamin B12"],
  },
  {
    name: "Greek yogurt, berries, and honey",
    confidence: "91% match",
    notes: "Detected the same bowl, berry mix, and portion profile from your baseline.",
    macros: { calories: 310, protein: "19g", carbs: "34g", fat: "9g" },
    nutrients: ["Calcium", "Protein", "Vitamin C"],
  },
  {
    name: "Chicken, rice, and broccoli",
    confidence: "89% match",
    notes: "Close to your usual prep container meal, portion size estimated from tray geometry.",
    macros: { calories: 620, protein: "46g", carbs: "58g", fat: "16g" },
    nutrients: ["Vitamin A", "Vitamin C", "Magnesium"],
  },
];

const gaps = [
  { label: "Fiber", status: "Low today", detail: "You are trending below target. Add berries, beans, greens, or chia." },
  { label: "Potassium", status: "Watch this", detail: "Mostly missing on days without potatoes, yogurt, or fruit." },
  { label: "Omega-3", status: "Usually low", detail: "Could improve with salmon, sardines, chia, flax, or walnuts." },
];

const flow = [
  "Take a photo in the app",
  "Match it against your personal food library",
  "Estimate portion based on your saved baseline meals",
  "Prepare a Cronometer-ready entry",
  "Let you confirm before writing anything",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#1f3a2f_0%,#0c1511_48%,#050806_100%)] text-zinc-50">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-10 sm:px-10 lg:px-12">
        <section className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <div className="space-y-6 rounded-[2rem] border border-white/10 bg-white/6 p-7 shadow-2xl shadow-black/25 backdrop-blur">
            <div className="inline-flex items-center rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-xs font-medium tracking-wide text-emerald-200 uppercase">
              Personal food recognition prototype
            </div>
            <div className="space-y-4">
              <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
                Snap meals, match your usual foods, then send clean entries to Cronometer.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-zinc-300 sm:text-lg">
                This is the right approach for you because you eat the same things often. We do not need a perfect universal food AI, we need a very good model of your food.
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
                  <p className="text-sm font-medium text-zinc-300">How this version should work</p>
                  <h2 className="text-2xl font-semibold">Simple, trainable, and yours</h2>
                </div>
                <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-medium text-emerald-200">
                  MVP shape
                </span>
              </div>
              <ol className="space-y-3">
                {flow.map((step, index) => (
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

          <div className="space-y-6">
            <section className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-xl shadow-black/20 backdrop-blur">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-300">Latest photo result</p>
                  <h2 className="text-2xl font-semibold">Detected from your baseline</h2>
                </div>
                <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-xs text-emerald-200">
                  ready to review
                </span>
              </div>

              <div className="rounded-3xl border border-dashed border-white/15 bg-gradient-to-br from-zinc-900 to-zinc-950 p-4">
                <div className="flex aspect-[4/3] items-center justify-center rounded-[1.5rem] border border-white/8 bg-[linear-gradient(145deg,#33231a,#18120e_55%,#10100d)] text-center">
                  <div className="space-y-3 px-6">
                    <div className="mx-auto h-16 w-16 rounded-2xl bg-emerald-400/10 ring-1 ring-emerald-300/20" />
                    <p className="text-sm text-zinc-400">Food photo placeholder</p>
                    <p className="text-base text-zinc-200">Phone upload, portion estimate, and meal match preview go here.</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-xl shadow-black/20 backdrop-blur">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-300">Known foods</p>
                  <h2 className="text-2xl font-semibold">Personal library</h2>
                </div>
                <span className="text-xs text-zinc-400">Start with 10 to 20 meals</span>
              </div>

              <div className="space-y-3">
                {foodLibrary.map((item) => (
                  <div key={item.name} className="rounded-2xl border border-white/8 bg-black/25 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-medium text-white">{item.name}</h3>
                        <p className="mt-1 text-sm leading-6 text-zinc-400">{item.notes}</p>
                      </div>
                      <span className="rounded-full bg-white/8 px-3 py-1 text-xs text-zinc-200">{item.confidence}</span>
                    </div>
                    <div className="mt-4 grid grid-cols-4 gap-2 text-sm text-zinc-300">
                      <MiniMetric label="Cal" value={String(item.macros.calories)} />
                      <MiniMetric label="Protein" value={item.macros.protein} />
                      <MiniMetric label="Carbs" value={item.macros.carbs} />
                      <MiniMetric label="Fat" value={item.macros.fat} />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {item.nutrients.map((nutrient) => (
                        <span
                          key={nutrient}
                          className="rounded-full border border-emerald-300/15 bg-emerald-300/10 px-2.5 py-1 text-xs text-emerald-100"
                        >
                          {nutrient}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-xl shadow-black/20 backdrop-blur">
            <p className="text-sm text-zinc-300">Why this matters</p>
            <h2 className="mt-1 text-2xl font-semibold">Nutrition gaps you actually care about</h2>
            <div className="mt-5 space-y-3">
              {gaps.map((gap) => (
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
            <h2 className="mt-1 text-2xl font-semibold">What we should add next</h2>
            <div className="mt-5 grid gap-3">
              <BuildStep
                title="1. Baseline meal capture"
                detail="Upload a few photos per repeat meal, then attach the exact Cronometer food entry once."
              />
              <BuildStep
                title="2. Portion tuning"
                detail="Let you save small, medium, and large versions of the same meal so guesses get less sloppy."
              />
              <BuildStep
                title="3. Confirmation screen"
                detail="Show the matched meal, portion, and nutrients before anything gets synced."
              />
              <BuildStep
                title="4. Cronometer integration"
                detail="Use API access if available, otherwise browser automation as the practical fallback."
              />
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
