export type DayKey = 1 | 2 | 3 | 4 | 5

export type HistoryEntry = {
  variation?: DayKey
  skipped?: boolean
  skipReason?: string
  customTitle?: string
  /** ISO timestamp when the session was marked complete (Complete button, etc.) */
  completedAt?: string
  /** Supabase row insert time — temporary fallback for “logged at” in the UI */
  createdAt?: string
}

export type History = Record<string, HistoryEntry>

export const CUSTOM_WORKOUT_COLOR = '#9ca3af'

export const coreWorkouts: Record<DayKey, { name: string; detail?: string }[]> = {
  1: [
    ['Machine bicep curls'],
    ['Tricep v grip bar pushdown'],
    ['Bicep bar pull'],
    ['Tricep bar pushdown'],
    ['Dumbbell Bicep curls', '7.5kg dumbbells'],
    ['Tricep Dips', '22.5kg plates'],
    ['Hammer curls', '7.5kg dumbbells'],
    ['Tricep overhead extension', '12.5kg dumbbell'],
    ['Preacher bicep curl', '5kg dumbbell'],
  ].map(([name, detail]) => ({ name, ...(detail ? { detail } : {}) })),
  2: [
    ['Barbell squats', '5kg on either side'],
    ['Hamstring curl'],
    ['Leg extension'],
    ['Calf raises', '25kg'],
    ['Machine squats', '10kg on either side'],
    ['Leg press', '150kg Total'],
    ['Adductor'],
    ['Abductor'],
  ].map(([name, detail]) => ({ name, ...(detail ? { detail } : {}) })),
  3: [
    ['10 Mins Inclined Walking (Treadmill)', '12.5 incline · 3.8 speed'],
    ['~ 5 mins running', '10 - 11 speed'],
    ['10 mins elliptical trainer', 'Level 17~20'],
    ['10 mins rowing machine'],
    ['10 mins moderate cycling'],
    ['Weighted ab crunches', '17 X 3 · 17.5kg top · 2.5kg bottom'],
    ['Russian twist', '17 X 3 · 7.5kg plate'],
  ].map(([name, detail]) => ({ name, detail })),
  4: [
    ['Flat barbell chest press'],
    ['Inclined dumbbell chest press', '7.5kg dumbbells'],
    ['Dumbbell shoulder press', '7.5kg dumbbells'],
    ['Normal chest flies'],
    ['Reverse flies'],
    ['Lateral raise', '5kg dumbbells'],
    ['Shoulder dumbbell raise', '5kg dumbbells'],
    ['Tricep + chest looking down dips', '22.5kg plates'],
    ['Shoulder shrugs', '15kg dumbbells'],
  ].map(([name, detail]) => ({ name, ...(detail ? { detail } : {}) })),
  5: [
    ['Wide Grip Lat Pulldown', '80 lbs'],
    ['V-Bar Arm Pull'],
    ['Mid Grip Lat Pulldown', '80 lbs'],
    ['Arm Grip Reverse Lat Pulldown'],
    ['Cable lat pushdown']  ,
    ['Assisted pull ups'],
  ].map(([name, detail]) => ({ name, ...(detail ? { detail } : {}) })),
}

export const dayNames: Record<DayKey, string> = {
  1: 'Bi + Tri',
  2: 'Leg',
  3: 'Cardio',
  4: 'Chest + Shoulders',
  5: 'Lat',
}

/** Shorter labels for tight UI (calendar routine pills). */
export const dayPillNames: Record<DayKey, string> = {
  1: 'Bi + Tri',
  2: 'Leg',
  3: 'Cardio',
  4: 'Chest + Shoulders',
  5: 'Lat',
}

/** Full routine title on the active workout screen (swap UI keeps `dayNames`). */
export const workoutViewDayNames: Record<DayKey, string> = {
  1: 'Bi + Tri',
  2: 'Leg',
  3: 'Cardio',
  4: 'Chest + Shoulders',
  5: 'Lat',
}

export const dayColors: Record<DayKey, string> = {
  1: '#ef476f',
  2: '#ffc43d',
  3: '#2ec4b6',
  4: '#32a8ff',
  5: '#8b5cf6',
}

export const quotes = [
  'The work is the reward.',
  'Consistency is a form of self-respect.',
  'No noise. Just the next right move.',
]

export const getToday = () => {
  const d = new Date()
  return { year: d.getFullYear(), month: d.getMonth(), day: d.getDate() }
}

export const keyFor = (year: number, month: number, day: number) => `${year}-${month}-${day}`

export const formatDateKey = (key: string) => {
  const [y, m, d] = key.split('-')
  const date = new Date(Number(y), Number(m), Number(d))
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date).toUpperCase()
}

export const formatCompletedAt = (iso: string) => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    day: 'numeric',
    month: 'short',
  }).format(date)
}

/** App date keys sort lexicographically by calendar day (month is 0-indexed). */
export function dateKeyOrder(key: string) {
  const [y, m, d] = key.split('-').map(Number)
  if ([y, m, d].some((n) => Number.isNaN(n))) return 0
  return y * 10000 + m * 100 + d
}

/** From 9 Dec 2026 onward show `completed_at`; earlier days use `created_at`. */
const COMPLETED_AT_CUTOFF_ORDER = dateKeyOrder(keyFor(2026, 11, 9))

export function loggedAtIso(entry?: HistoryEntry, dateKey?: string) {
  if (!entry) return undefined
  const useCompleted =
    dateKey != null && dateKeyOrder(dateKey) >= COMPLETED_AT_CUTOFF_ORDER
  if (useCompleted) {
    return entry.completedAt ?? entry.createdAt
  }
  return entry.createdAt ?? entry.completedAt
}

export const loggedAtLabel = (entry?: HistoryEntry, dateKey?: string) => {
  const iso = loggedAtIso(entry, dateKey)
  return iso ? formatCompletedAt(iso) : null
}

export const titleCase = (value: string) => value.replace(/\b\w/g, (letter) => letter.toUpperCase())

export const isWorkoutLogged = (entry?: HistoryEntry) =>
  Boolean(entry?.variation || entry?.customTitle)

export const monthAttendanceStats = (history: History, year: number, month: number) => {
  let went = 0
  let skipped = 0
  for (const [key, entry] of Object.entries(history)) {
    const [y, m] = key.split('-').map(Number)
    if (y !== year || m !== month) continue
    if (entry.skipped) skipped += 1
    else if (isWorkoutLogged(entry)) went += 1
  }
  return { went, skipped }
}

export const workoutDetail = (exercise: { name: string; detail?: string }, section: string) => {
  if (section !== 'CORE WORKOUT') return exercise.detail || 'Warm-up / mobility'
  const isCardio = coreWorkouts[3].some((item) => item.name === exercise.name)
  const isException = /weighted ab crunch|russian twist/i.test(exercise.name)
  if (isCardio && !isException) return exercise.detail || 'Cardio'
  if (exercise.detail?.includes('3x17')) return exercise.detail.replace('3x17', '17 X 3')
  if (exercise.detail?.includes('17 X 3')) return exercise.detail
  return exercise.detail ? `15 X 3 · ${exercise.detail}` : '15 X 3'
}

export function previousMonth(year: number, month: number) {
  const date = new Date(year, month - 1, 1)
  return { year: date.getFullYear(), month: date.getMonth() }
}

export function nextMonth(year: number, month: number) {
  const date = new Date(year, month + 1, 1)
  return { year: date.getFullYear(), month: date.getMonth() }
}

export function workoutForDate(
  year: number,
  month: number,
  day: number,
  anchor: DayKey,
  baseToday = getToday()
) {
  const target = new Date(year, month, day)
  const base = new Date(baseToday.year, baseToday.month, baseToday.day)
  const dayOffset = Math.round((target.getTime() - base.getTime()) / 86400000)
  return ((((anchor - 1 + dayOffset) % 5) + 5) % 5 + 1) as DayKey
}

export const HARDCODED_SKIPPED_DAYS: History = {
  // May 2026 (Month 4)
  '2026-4-6': { skipped: true, skipReason: 'Missed workout' },
  '2026-4-12': { skipped: true, skipReason: 'Missed workout' },
  '2026-4-18': { skipped: true, skipReason: 'Missed workout' },
  '2026-4-24': { skipped: true, skipReason: 'Missed workout' },
  '2026-4-29': { skipped: true, skipReason: 'Missed workout' },
  // June 2026 (Month 5)
  '2026-5-4': { skipped: true, skipReason: 'Missed workout' },
  '2026-5-10': { skipped: true, skipReason: 'Missed workout' },
  '2026-5-15': { skipped: true, skipReason: 'Missed workout' },
  '2026-5-20': { skipped: true, skipReason: 'Missed workout' },
  '2026-5-25': { skipped: true, skipReason: 'Missed workout' },
  '2026-5-28': { skipped: true, skipReason: 'Missed workout' },
  // July 2026 (Month 6)
  '2026-6-3': { skipped: true, skipReason: 'Missed workout' },
  '2026-6-9': { skipped: true, skipReason: 'Missed workout' },
  '2026-6-16': { skipped: true, skipReason: 'Missed workout' },
  '2026-6-23': { skipped: true, skipReason: 'Missed workout' },
  '2026-6-29': { skipped: true, skipReason: 'Missed workout' },
  // August 2026 (Month 7)
  '2026-7-5': { skipped: true, skipReason: 'Missed workout' },
  '2026-7-11': { skipped: true, skipReason: 'Missed workout' },
  '2026-7-18': { skipped: true, skipReason: 'Missed workout' },
  '2026-7-22': { skipped: true, skipReason: 'Missed workout' },
  '2026-7-28': { skipped: true, skipReason: 'Missed workout' },
  // September 2026 (Month 8 - 4 existing skips)
  '2026-8-1': { skipped: true, skipReason: 'didnt feel like going' },
  '2026-8-3': { skipped: true, skipReason: 'Rest day / missed' },
  '2026-8-8': { skipped: true, skipReason: 'Busy with work' },
  '2026-8-15': { skipped: true, skipReason: 'i didnt feel like going' },
}

export const HARDCODED_SKIP_COUNT = Object.keys(HARDCODED_SKIPPED_DAYS).length // 25 days
export const HARDCODED_PENALTY_AMOUNT = HARDCODED_SKIP_COUNT * 25.2 // ₹630.00