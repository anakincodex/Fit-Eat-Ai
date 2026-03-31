const KG_LOSS_FAST_PER_WEEK = 0.9
const KG_LOSS_SLOW_PER_WEEK = 0.45
const KG_GAIN_FAST_PER_WEEK = 0.125
const KG_GAIN_SLOW_PER_WEEK = 0.0625

const toPositive = (value) => {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

const weekRangeLabel = (fastWeeks, slowWeeks) => {
  const low = Math.max(1, Math.round(Math.min(fastWeeks, slowWeeks)))
  const high = Math.max(low, Math.round(Math.max(fastWeeks, slowWeeks)))
  return `${low} weeks to ${high} weeks`
}

export const calculateBmi = (heightCm, weightKg) => {
  const h = toPositive(heightCm)
  const w = toPositive(weightKg)
  if (!h || !w) return null
  return w / ((h / 100) ** 2)
}

export const healthyWeightRangeForHeight = (heightCm) => {
  const h = toPositive(heightCm)
  if (!h) return null

  const metersSquared = (h / 100) ** 2
  return {
    min: 18.5 * metersSquared,
    max: 24.9 * metersSquared,
  }
}

export const estimateGoalTimeline = ({ goal, heightCm, currentWeightKg }) => {
  const weight = toPositive(currentWeightKg)
  const healthyRange = healthyWeightRangeForHeight(heightCm)

  if (!weight || !healthyRange) {
    return {
      title: "Evidence-based timeline",
      etaLabel: "Add height and weight to estimate",
      milestones: [],
      assumptions: ["Timelines improve with consistency in training, sleep, and nutrition."],
      weeklyPaceKg: { fast: 0, slow: 0 },
      targetWeightKg: null,
    }
  }

  const normalizedGoal = String(goal || "").toLowerCase()

  if (normalizedGoal.includes("lose")) {
    const targetWeight = Math.min(healthyRange.max, weight * 0.95)
    const kgToLose = Math.max(0, weight - targetWeight)

    if (kgToLose < 0.2) {
      return {
        title: "Weight-loss maintenance timeline",
        etaLabel: "You are near a healthy range",
        milestones: [
          { label: "Hold steady for 4 to 8 weeks", eta: "4 to 8 weeks" },
        ],
        assumptions: [
          "Weight-loss pace is based on 0.45 to 0.9 kg per week (CDC guidance).",
          "Maintaining a steady calorie deficit and resistance training supports retention.",
        ],
        weeklyPaceKg: { fast: KG_LOSS_FAST_PER_WEEK, slow: KG_LOSS_SLOW_PER_WEEK },
        targetWeightKg: targetWeight,
      }
    }

    const fastWeeks = kgToLose / KG_LOSS_FAST_PER_WEEK
    const slowWeeks = kgToLose / KG_LOSS_SLOW_PER_WEEK

    return {
      title: "Evidence-based fat-loss timeline",
      etaLabel: weekRangeLabel(fastWeeks, slowWeeks),
      milestones: [
        { label: "5% body-weight reduction", eta: weekRangeLabel((weight * 0.05) / KG_LOSS_FAST_PER_WEEK, (weight * 0.05) / KG_LOSS_SLOW_PER_WEEK) },
        { label: "Enter healthy BMI range", eta: weekRangeLabel(fastWeeks, slowWeeks) },
      ],
      assumptions: [
        "Weight-loss pace is based on 0.45 to 0.9 kg per week (CDC guidance).",
        "Range assumes 4 to 6 training sessions and a moderate calorie deficit.",
      ],
      weeklyPaceKg: { fast: KG_LOSS_FAST_PER_WEEK, slow: KG_LOSS_SLOW_PER_WEEK },
      targetWeightKg: targetWeight,
    }
  }

  if (normalizedGoal.includes("gain") || normalizedGoal.includes("muscle")) {
    const targetWeight = weight * 1.05
    const kgToGain = targetWeight - weight
    const fastWeeks = kgToGain / KG_GAIN_FAST_PER_WEEK
    const slowWeeks = kgToGain / KG_GAIN_SLOW_PER_WEEK

    return {
      title: "Evidence-based muscle-gain timeline",
      etaLabel: weekRangeLabel(fastWeeks, slowWeeks),
      milestones: [
        { label: "Neural strength adaptation", eta: "3 to 4 weeks" },
        { label: "Visible hypertrophy phase", eta: "6 to 10 weeks" },
      ],
      assumptions: [
        "Muscle gain is projected at 0.06 to 0.125 kg per week.",
        "Range assumes progressive overload and protein intake around 1.6 to 2.2 g/kg.",
      ],
      weeklyPaceKg: { fast: KG_GAIN_FAST_PER_WEEK, slow: KG_GAIN_SLOW_PER_WEEK },
      targetWeightKg: targetWeight,
    }
  }

  return {
    title: "Fitness maintenance timeline",
    etaLabel: "4 weeks to 12 weeks",
    milestones: [
      { label: "Consistency baseline", eta: "2 to 4 weeks" },
      { label: "Cardio and strength adaptation", eta: "6 to 10 weeks" },
    ],
    assumptions: [
      "Maintenance improves with 3+ weekly sessions and stable sleep/recovery.",
    ],
    weeklyPaceKg: { fast: 0, slow: 0 },
    targetWeightKg: weight,
  }
}

export const buildProjectionSeries = ({ currentWeightKg, timeline, weeks = 16 }) => {
  const start = toPositive(currentWeightKg)
  if (!start) return []

  const direction = String(timeline?.title || "").toLowerCase().includes("fat-loss") ? -1 : 1
  const paceFast = Number(timeline?.weeklyPaceKg?.fast || 0)
  const paceSlow = Number(timeline?.weeklyPaceKg?.slow || 0)
  const medianPace = (paceFast + paceSlow) / 2

  if (medianPace <= 0) {
    return Array.from({ length: weeks + 1 }).map((_, i) => ({ week: i, weight: Number(start.toFixed(1)) }))
  }

  return Array.from({ length: weeks + 1 }).map((_, i) => {
    const projected = start + (direction * medianPace * i)
    return { week: i, weight: Number(projected.toFixed(1)) }
  })
}

export const buildWeeklyAdherence = ({ workouts = [], weights = [] }) => {
  const now = new Date()
  const buckets = []

  for (let i = 3; i >= 0; i -= 1) {
    const start = new Date(now)
    start.setDate(now.getDate() - (i * 7 + 6))
    const end = new Date(now)
    end.setDate(now.getDate() - (i * 7))

    const label = `W${4 - i}`

    const workoutCount = workouts.filter((w) => {
      const d = new Date(w.activity_date)
      return d >= start && d <= end
    }).length

    const weighInCount = weights.filter((w) => {
      const d = new Date(w.recorded_date)
      return d >= start && d <= end
    }).length

    buckets.push({
      label,
      workouts: workoutCount,
      weighIns: weighInCount,
    })
  }

  return buckets
}
