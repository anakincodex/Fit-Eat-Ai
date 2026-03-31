import { supabase } from './supabase'

const toPositiveNumber = (value) => {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

// =============== USER PROFILE OPERATIONS ===============

export const getUserProfile = async (userId) => {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .single()
  
  if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
    console.error('Error fetching profile:', error)
    return null
  }
  return data
}

export const saveUserProfile = async (userId, profileData) => {
  const { data, error } = await supabase
    .from('user_profiles')
    .upsert({
      id: userId,
      name: profileData.name,
      age: profileData.age,
      gender: profileData.gender,
      height: profileData.height,
      weight: profileData.weight,
      fitness_goal: profileData.fitnessGoal,
      updated_at: new Date()
    })
    .select()

  if (error) {
    console.error('Error saving profile:', error)
    throw error
  }
  return data
}

// =============== WEIGHT HISTORY OPERATIONS ===============

export const addWeightEntry = async (userId, weight, notes = '') => {
  const parsedWeight = toPositiveNumber(weight)
  if (!parsedWeight) {
    throw new Error('Weight must be a positive number')
  }

  const { data, error } = await supabase
    .from('weight_history')
    .insert({
      user_id: userId,
      weight: parsedWeight,
      notes: notes,
      recorded_date: new Date().toISOString().split('T')[0]
    })
    .select()

  if (error) {
    console.error('Error adding weight entry:', error)
    throw error
  }
  return data
}

export const seedInitialWeightHistory = async (userId, weight, notes = 'Initial weight') => {
  const parsedWeight = toPositiveNumber(weight)
  if (!userId || !parsedWeight) return false

  const { data: existingRows, error: checkError } = await supabase
    .from('weight_history')
    .select('id')
    .eq('user_id', userId)
    .limit(1)

  if (checkError) {
    console.error('Error checking existing weight history:', checkError)
    throw checkError
  }

  if (existingRows && existingRows.length > 0) {
    return false
  }

  await addWeightEntry(userId, parsedWeight, notes)
  return true
}

export const getWeightHistory = async (userId, days = 90) => {
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  const { data, error } = await supabase
    .from('weight_history')
    .select('*')
    .eq('user_id', userId)
    .gte('recorded_date', startDate.toISOString().split('T')[0])
    .order('recorded_date', { ascending: true })

  if (error) {
    console.error('Error fetching weight history:', error)
    return []
  }
  return data || []
}

export const getLatestWeight = async (userId) => {
  const { data, error } = await supabase
    .from('weight_history')
    .select('weight, recorded_date')
    .eq('user_id', userId)
    .order('recorded_date', { ascending: false })
    .limit(1)
    .single()

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching latest weight:', error)
    return null
  }
  return data
}

export const getWeightStats = async (userId) => {
  const { data, error } = await supabase
    .from('weight_history')
    .select('weight')
    .eq('user_id', userId)
    .order('recorded_date', { ascending: false })

  if (error || !data || data.length === 0) {
    return { current: 0, min: 0, max: 0, average: 0 }
  }

  const weights = data.map(d => d.weight)
  return {
    current: weights[0],
    min: Math.min(...weights),
    max: Math.max(...weights),
    average: weights.reduce((a, b) => a + b, 0) / weights.length
  }
}

// =============== WORKOUT ACTIVITY OPERATIONS ===============

export const logWorkoutSession = async (userId, sessionData) => {
  // sessionData = { split_type, exercises: [{ name, sets, reps, weight_used }], duration_minutes, calories_burned }
  const { data, error } = await supabase
    .from('workout_activity')
    .insert({
      user_id: userId,
      activity_type: sessionData.split_type || 'general',
      duration_minutes: sessionData.duration_minutes || 0,
      calories_burned: sessionData.calories_burned || 0,
      exercises_data: sessionData.exercises || [],
      split_type: sessionData.split_type,
      activity_date: new Date().toISOString().split('T')[0]
    })
    .select()

  if (error) {
    console.error('Error logging workout session:', error)
    throw error
  }
  return data
}

export const addWorkoutActivity = async (userId, activityData) => {
  const { data, error } = await supabase
    .from('workout_activity')
    .insert({
      user_id: userId,
      activity_type: activityData.type,
      duration_minutes: activityData.duration,
      calories_burned: activityData.calories,
      activity_date: new Date().toISOString().split('T')[0]
    })
    .select()

  if (error) {
    console.error('Error adding workout:', error)
    throw error
  }
  return data
}

export const getWorkoutHistory = async (userId, days = 30) => {
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  const { data, error } = await supabase
    .from('workout_activity')
    .select('*')
    .eq('user_id', userId)
    .gte('activity_date', startDate.toISOString().split('T')[0])
    .order('activity_date', { ascending: false })

  if (error) {
    console.error('Error fetching workout history:', error)
    return []
  }
  return data || []
}

export const getWeeklyStats = async (userId) => {
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - 7)

  const { data, error } = await supabase
    .from('workout_activity')
    .select('*')
    .eq('user_id', userId)
    .gte('activity_date', startDate.toISOString().split('T')[0])

  if (error || !data) return {}

  // Group by day and calculate totals
  const stats = {}
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  
  days.forEach((day, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))
    const dateStr = date.toISOString().split('T')[0]
    stats[day] = data
      .filter(d => d.activity_date === dateStr)
      .reduce((sum, d) => sum + (d.calories_burned || 0), 0)
  })

  return stats
}
