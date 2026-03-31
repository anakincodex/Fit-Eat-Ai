/**
 * GOAL ENGINE: Intelligent fitness exercise prescription based on user goal, progress, and weight
 * Implements periodization, progressive overload, and dynamic difficulty scaling
 */

// =============== 1. INTENSITY TIER BASED ON PROGRESS ===============
export const getIntensityTier = (progressPercent) => {
  if (progressPercent >= 70) return "expert" // Late stage: push hard
  if (progressPercent >= 30) return "intermediate" // Mid stage: balanced
  return "beginner" // Early stage: foundation
}

// =============== 2. PROGRESSIVE OVERLOAD TARGETS ===============
export const getProgressionTargets = (goal, workoutStreak) => {
  const baseConfig = {
    "weight-loss": {
      exercises: 5,
      sets: [3, 3, 4], // beginner, intermediate, expert
      reps: [15, 12, 10],
      restSeconds: [45, 60, 45],
      categories: ["cardio", "strength"], // Mix both
      calorieMultiplier: 1.2, // Higher burn
    },
    "muscle-gain": {
      exercises: 6,
      sets: [3, 4, 5],
      reps: [10, 8, 6],
      restSeconds: [90, 120, 120],
      categories: ["strength", "powerlifting"],
      calorieMultiplier: 1.0,
    },
    maintain: {
      exercises: 5,
      sets: [3, 3, 4],
      reps: [12, 10, 8],
      restSeconds: [60, 75, 90],
      categories: ["strength", "cardio"],
      calorieMultiplier: 0.9,
    },
  }

  const config = baseConfig[goal] || baseConfig.maintain
  
  // Progressive overload: add 1 rep per 4 completed workouts
  const repBonus = Math.floor(workoutStreak / 4)
  
  return {
    ...config,
    reps: config.reps.map(r => r + repBonus),
    workoutStreak
  }
}

// =============== 3. PERIODIZATION SPLITS (7-day cycle) ===============
export const getSplitForDay = (dayOfWeek) => {
  const splits = {
    0: "rest", // Sun
    1: "upper", // Mon
    2: "lower", // Tue
    3: "push", // Wed
    4: "pull", // Thu
    5: "legs", // Fri
    6: "full_body", // Sat
  }
  return splits[dayOfWeek] || "rest"
}

// =============== 4. MUSCLE GROUP MAPPING FOR SPLITS ===============
export const getMusclesForSplit = (split) => {
  const muscleMap = {
    upper: ["chest", "back", "shoulders", "biceps", "triceps", "neck", "lats", "forearms"],
    lower: ["glutes", "hamstrings", "quadriceps", "calves", "adductors", "abductors"],
    push: ["chest", "shoulders", "triceps", "forearms"],
    pull: ["back", "biceps", "lats", "traps", "neck", "middle_back"],
    legs: ["glutes", "hamstrings", "quadriceps", "calves", "adductors"],
    full_body: ["chest", "back", "shoulders", "legs", "biceps", "triceps", "glutes"],
    rest: [],
  }
  return muscleMap[split] || []
}

// =============== 5. DIFFICULTY FILTER BASED ON USER PROGRESSION ===============
export const filterExercisesByDifficulty = (exercises, intensityTier, split) => {
  if (split === "rest") return []
  
  const musclesNeeded = getMusclesForSplit(split)
  
  const matchesMuscle = (ex) =>
    ex.primaryMuscles?.some(m => musclesNeeded.includes(m)) ||
    ex.secondaryMuscles?.some(m => musclesNeeded.includes(m))

  // Try exact intensity match first
  let results = exercises.filter(ex => ex.level === intensityTier && matchesMuscle(ex))

  // ✅ Fallback: if no results, broaden to adjacent difficulty levels so the workout never comes back empty
  if (results.length === 0) {
    const fallbackOrder = {
      beginner:     ["intermediate", "expert"],
      intermediate: ["beginner", "expert"],
      expert:       ["intermediate", "beginner"],
    }
    const fallbacks = fallbackOrder[intensityTier] || ["beginner", "intermediate", "expert"]
    for (const level of fallbacks) {
      results = exercises.filter(ex => ex.level === level && matchesMuscle(ex))
      if (results.length > 0) break
    }
  }

  return results
}

// =============== 6. WEIGHT-BASED EXERCISE SCALING ===============
export const scaleExerciseIntensity = (exercise, currentWeight, startWeight) => {
  const weightChange = ((currentWeight - startWeight) / startWeight) * 100
  
  // For weight loss: lighter users get slightly higher reps (more endurance)
  // For gain: heavier users get lower reps (more strength)
  const repAdjustment = Math.round(weightChange * 0.5) // ±0.5 reps per 1% weight change
  
  return {
    ...exercise,
    weightClass: currentWeight > startWeight * 1.05 ? "heavy" : currentWeight < startWeight * 0.95 ? "light" : "normal"
  }
}

// =============== 7. COMBINE ALL: GET TODAY'S WORKOUT ===============
export const generateTodaysExercises = (
  allExercises,
  goal,
  progressMetrics,
  workoutStreak,
  currentDate = new Date()
) => {
  console.log("goalEngine: generateTodaysExercises called with", {
    exercisesCount: allExercises?.length,
    goal,
    progressPercent: progressMetrics?.progressPercent,
    workoutStreak
  })

  const dayOfWeek = currentDate.getDay()
  const dayName = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][dayOfWeek]
  
  // Get intensity and targets
  const intensity = getIntensityTier(progressMetrics.progressPercent)
  const targets = getProgressionTargets(goal, workoutStreak)
  const split = getSplitForDay(dayOfWeek)
  
  console.log("goalEngine: Determined", { dayName, split, intensity })
  
  if (split === "rest") {
    const restResult = {
      split,
      dayName,
      intensity,
      progressPercent: Number.isFinite(progressMetrics?.progressPercent) ? progressMetrics.progressPercent : 0,
      exercises: [],
      notes: "🧘 Rest day - focus on recovery, stretch, and meal prep!",
      isRestDay: true,
      totalVolume: 0,
      estimatedCalories: 0
    }
    console.log("goalEngine: Rest day detected, returning:", restResult)
    return restResult
  }
  
  // Filter exercises for split + intensity
  const suitableExercises = filterExercisesByDifficulty(allExercises, intensity, split)
  console.log("goalEngine: Filtered", suitableExercises.length, "suitable exercises for", split, "at", intensity, "level")
  
  if (suitableExercises.length === 0) {
    const noExResult = {
      split,
      dayName,
      intensity,
      progressPercent: Number.isFinite(progressMetrics?.progressPercent) ? progressMetrics.progressPercent : 0,
      exercises: [],
      notes: `No ${intensity} exercises found for ${split} day. Database building...`,
      isRestDay: false,
      totalVolume: 0,
      estimatedCalories: 0
    }
    console.log("goalEngine: No exercises found, returning:", noExResult)
    return noExResult
  }
  
  // Randomize and select N exercises
  const selectedExercises = suitableExercises
    .sort(() => Math.random() - 0.5)
    .slice(0, targets.exercises)
    .map((ex, idx) => {
      const scaled = scaleExerciseIntensity(ex, progressMetrics.currentWeight, progressMetrics.startWeight)
      const tierIndex = intensity === "beginner" ? 0 : intensity === "intermediate" ? 1 : 2
      
      const prescribedSets = targets.sets[tierIndex]
      const prescribedReps = targets.reps[tierIndex]
      const restSeconds = targets.restSeconds[tierIndex]
      
      // Estimate calories based on exercise category
      const CAL_PER_SET = {
        strength: 8,
        cardio: 12,
        stretching: 3,
        plyometrics: 14,
        powerlifting: 10,
        olympic_weightlifting: 10
      }
      const baseCalPerSet = CAL_PER_SET[ex.category] || 8
      const estimatedCaloriesPerSet = baseCalPerSet * targets.calorieMultiplier
      
      // Progressive overload tip every 20 workouts
      const progressTip = workoutStreak % 20 === 0 && workoutStreak > 0 ? "🔥 Milestone! Consider increasing weight by 5-10% this week!" : ""
      
      return {
        ...scaled,
        prescribedSets,
        prescribedReps,
        restSeconds,
        estimatedCaloriesPerSet: Math.round(estimatedCaloriesPerSet),
        progressTip,
        index: idx
      }
    })
  
  const totalVolume = selectedExercises.reduce((sum, ex) => sum + (ex.prescribedSets * ex.prescribedReps), 0)
  const estimatedCalories = Math.round(selectedExercises.reduce((sum, ex) => sum + (ex.prescribedSets * ex.estimatedCaloriesPerSet), 0))
  
  const result = {
    split,
    dayName,
    intensity,
    progressPercent: Number.isFinite(progressMetrics?.progressPercent) ? progressMetrics.progressPercent : 0,
    exercises: selectedExercises,
    isRestDay: false,
    totalVolume,
    estimatedCalories,
    notes: `${split.replace(/_/g, " ").toUpperCase()} day • ${intensity.toUpperCase()} intensity`
  }
  
  console.log("goalEngine: Workout generated successfully with", selectedExercises.length, "exercises")
  return result
}

// =============== 8. CALCULATE USER PROGRESS TOWARD GOAL ===============
export const calculateProgressMetrics = (profile, weightHistory) => {
  console.log("goalEngine: calculateProgressMetrics called with", {
    profileGoal: profile?.fitness_goal,
    weightHistoryCount: weightHistory?.length
  })

  if (!weightHistory || weightHistory.length === 0) {
    console.warn("goalEngine: No weight history available")
    return {
      currentWeight: profile?.weight || 0,
      startWeight: profile?.weight || 0,
      goalWeight: profile?.weight || 0,
      progressPercent: 0,
      daysActive: 0,
      status: "No weight history yet"
    }
  }

  const sortedByDate = [...weightHistory].sort((a, b) => 
    new Date(a.recorded_date) - new Date(b.recorded_date)
  )

  const startWeight = sortedByDate[0].weight
  const currentWeight = sortedByDate[sortedByDate.length - 1].weight
  
  // Calculate goal weight based on fitness goal
  let goalWeight
  if (profile?.fitness_goal === "weight-loss") {
    goalWeight = startWeight * 0.85 // 15% loss target
  } else if (profile?.fitness_goal === "muscle-gain") {
    goalWeight = startWeight * 1.10 // 10% gain target
  } else {
    goalWeight = startWeight // No change for maintain
  }
  
  // Calculate progress percent
  let progressPercent = 0
  if (profile?.fitness_goal === "weight-loss") {
    progressPercent = ((startWeight - currentWeight) / (startWeight - goalWeight)) * 100
  } else if (profile?.fitness_goal === "muscle-gain") {
    progressPercent = ((currentWeight - startWeight) / (goalWeight - startWeight)) * 100
  } else {
    progressPercent = 0
  }

  progressPercent = Math.min(100, Math.max(0, progressPercent))
  
  const firstEntryDate = new Date(sortedByDate[0].recorded_date)
  const daysActive = Math.floor((Date.now() - firstEntryDate) / 86400000)
  
  const result = {
    currentWeight,
    startWeight,
    goalWeight,
    progressPercent,
    daysActive,
    weightChangePercent: ((currentWeight - startWeight) / startWeight) * 100,
    status: `${progressPercent.toFixed(0)}% toward goal`
  }
  
  console.log("goalEngine: Progress calculated:", result)
  return result
}

// =============== 9. CALCULATE WORKOUT STREAK ===============
export const calculateWorkoutStreak = (workoutHistory) => {
  if (!workoutHistory || workoutHistory.length === 0) return 0
  
  const sortedByDate = [...workoutHistory].sort((a, b) => 
    new Date(b.activity_date) - new Date(a.activity_date)
  )

  let streak = 0
  const today = new Date().toISOString().split('T')[0]
  
  // Count consecutive workout days from today backwards
  for (let i = 0; i < sortedByDate.length; i++) {
    const expectedDate = new Date()
    expectedDate.setDate(expectedDate.getDate() - streak)
    const expectedDateStr = expectedDate.toISOString().split('T')[0]
    
    if (sortedByDate[i].activity_date === expectedDateStr) {
      streak++
    } else {
      break
    }
  }

  return streak
}

// =============== 10. GET FITNESS GOAL DISPLAY NAME ===============
export const getGoalDisplayName = (goal) => {
  const goalMap = {
    "weight-loss": "Lose Weight",
    "muscle-gain": "Gain Muscle",
    "maintain": "Stay Fit"
  }
  return goalMap[goal] || "Stay Fit"
}