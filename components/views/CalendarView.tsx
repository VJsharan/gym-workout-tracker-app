'use client'

import React from 'react'
import { ChevronLeft } from 'lucide-react'
import { Calendar } from '@/components/Calendar'
import {
  CUSTOM_WORKOUT_COLOR,
  DayKey,
  History,
  dayColors,
  dayNames,
  dayPillNames,
  formatDateKey,
  loggedAtLabel,
} from '@/lib/workout-data'

function RoutinePillRow({
  activeVariation,
  compareVariation,
  onSelect,
  onCustom,
}: {
  activeVariation?: DayKey
  compareVariation?: DayKey
  onSelect: (v: DayKey) => void
  onCustom: () => void
}) {
  const isActive = (v: DayKey) =>
    compareVariation !== undefined ? compareVariation === v : activeVariation === v

  return (
    <div className="routine-pill-row">
      {([1, 2, 3, 4, 5] as DayKey[]).map((v) => (
        <button
          key={v}
          className={`routine-pill ${isActive(v) ? 'active' : ''}`}
          style={{
            borderColor: dayColors[v],
            backgroundColor: isActive(v) ? dayColors[v] : 'transparent',
            color: isActive(v) ? '#000' : '#fff',
          }}
          onClick={() => onSelect(v)}
        >
          {dayPillNames[v]}
        </button>
      ))}
      <button
        type="button"
        className="routine-pill routine-pill-custom"
        style={{
          borderColor: CUSTOM_WORKOUT_COLOR,
          backgroundColor: 'transparent',
          color: '#fff',
        }}
        onClick={onCustom}
        aria-label="Log custom activity"
      >
        +
      </button>
    </div>
  )
}

export interface CalendarViewProps {
  calendarDate: { year: number; month: number }
  selectedKey: string
  todayKey: string
  selectedDate: { year: number; month: number; day: number }
  today: { year: number; month: number; day: number }
  history: History
  queuedVariation: DayKey
  activeVariation: DayKey
  onSelectDate: (year: number, month: number, day: number) => void
  onMonthChange: (year: number, month: number) => void
  onSelectVariation: (variation: DayKey) => void
  onBackToHome: () => void
  onOpenWorkoutSession: () => void
  onDirectLogWorkout: (variation: DayKey) => void
  onHandleSkip: () => void
  onClearEntry: (key: string) => void
  onOpenCustomWorkout: () => void
}

export function CalendarView({
  calendarDate,
  selectedKey,
  todayKey,
  selectedDate,
  today,
  history,
  queuedVariation,
  activeVariation,
  onSelectDate,
  onMonthChange,
  onSelectVariation,
  onBackToHome,
  onOpenWorkoutSession,
  onDirectLogWorkout,
  onHandleSkip,
  onClearEntry,
  onOpenCustomWorkout,
}: CalendarViewProps) {
  const entry = history[selectedKey]
  const loggedAt = loggedAtLabel(entry, selectedKey)
  const isSelectedToday = selectedKey === todayKey
  const isFuture =
    new Date(selectedDate.year, selectedDate.month, selectedDate.day).getTime() >
    new Date(today.year, today.month, today.day, 23, 59, 59).getTime()

  return (
    <section className="calendar-page">
      <button className="back-link" onClick={onBackToHome}>
        <ChevronLeft size={18} /> Overview
      </button>

      <Calendar
        year={calendarDate.year}
        month={calendarDate.month}
        selected={selectedKey}
        onSelect={onSelectDate}
        onMonthChange={onMonthChange}
        history={history}
        queuedVariation={queuedVariation}
        today={today}
      />

      {entry?.skipped ? (
        <div className="calendar-status-card">
          <div className="status-row">
            <span className="status-badge skip-badge">SKIPPED</span>
            <span className="status-penalty">Penalty: ₹25.20</span>
          </div>
          <p className="status-detail">
            {entry.skipReason ? `"${entry.skipReason}"` : 'No skip reason logged.'}
            {loggedAt ? ` · Logged at ${loggedAt}` : ''}
          </p>

          <div className="routine-pill-selector">
            <span>Change to routine:</span>
            <RoutinePillRow
              activeVariation={activeVariation}
              onSelect={(v) => {
                onSelectVariation(v)
                onDirectLogWorkout(v)
              }}
              onCustom={onOpenCustomWorkout}
            />
          </div>

          <div className="calendar-actions">
            <button
              className="primary-cta"
              onClick={onOpenWorkoutSession}
              style={{ flex: 1, backgroundColor: dayColors[activeVariation] }}
            >
              Open Session
            </button>
            <button className="outline-cta log-skip-btn" onClick={onHandleSkip} style={{ flex: 1 }}>
              <span className="skip-btn-symbol">✎</span> Edit Reason
            </button>
            <button className="clear-cta" onClick={() => onClearEntry(selectedKey)}>
              Clear
            </button>
          </div>
        </div>
      ) : entry?.customTitle ? (
        <div className="calendar-status-card">
          <div className="status-row">
            <span
              className="status-badge done-badge"
              style={{ backgroundColor: CUSTOM_WORKOUT_COLOR, color: '#171210' }}
            >
              ✓ CUSTOM
            </span>
            <strong className="status-title">{entry.customTitle}</strong>
          </div>
          <p className="status-detail">
            Logged on {formatDateKey(selectedKey)}
            {loggedAt ? ` · ${loggedAt}` : ''}.
          </p>

          <div className="routine-pill-selector">
            <span>Switch to a routine:</span>
            <RoutinePillRow
              onSelect={(v) => {
                onSelectVariation(v)
                onDirectLogWorkout(v)
              }}
              onCustom={onOpenCustomWorkout}
            />
          </div>

          <div className="calendar-actions">
            <button
              className="outline-cta"
              onClick={onOpenCustomWorkout}
              style={{ flex: 1, borderColor: CUSTOM_WORKOUT_COLOR }}
            >
              Edit title
            </button>
            <button className="outline-cta log-skip-btn" onClick={onHandleSkip} style={{ flex: 1 }}>
              <span className="skip-btn-symbol">×</span> Change to Skip
            </button>
            <button className="clear-cta" onClick={() => onClearEntry(selectedKey)}>
              Clear
            </button>
          </div>
        </div>
      ) : entry?.variation ? (
        <div className="calendar-status-card">
          <div className="status-row">
            <span className="status-badge done-badge">✓ COMPLETED</span>
            <strong className="status-title">{dayNames[entry.variation]} Day</strong>
          </div>
          <p className="status-detail">
            Completed session on {formatDateKey(selectedKey)}
            {loggedAt ? ` at ${loggedAt}` : ''}.
          </p>

          <div className="routine-pill-selector">
            <span>Switch routine:</span>
            <RoutinePillRow
              compareVariation={entry.variation}
              onSelect={(v) => {
                onSelectVariation(v)
                onDirectLogWorkout(v)
              }}
              onCustom={onOpenCustomWorkout}
            />
          </div>

          <div className="calendar-actions">
            <button
              className="primary-cta"
              onClick={onOpenWorkoutSession}
              style={{ flex: 1, backgroundColor: dayColors[entry.variation] }}
            >
              View / Redo
            </button>
            <button className="outline-cta log-skip-btn" onClick={onHandleSkip} style={{ flex: 1 }}>
              <span className="skip-btn-symbol">×</span> Change to Skip
            </button>
            <button className="clear-cta" onClick={() => onClearEntry(selectedKey)}>
              Clear
            </button>
          </div>
        </div>
      ) : (
        <div className="calendar-unlogged-card">
          <div className="unlogged-meta">
            <small>
              {isSelectedToday
                ? 'TODAY'
                : isFuture
                ? 'UPCOMING DAY'
                : 'PAST UNLOGGED DAY'}
            </small>
            <strong>Choose Workout or Log Skip</strong>
          </div>

          <div className="routine-pill-selector">
            <span>Choose routine for this day:</span>
            <RoutinePillRow
              activeVariation={activeVariation}
              onSelect={onSelectVariation}
              onCustom={onOpenCustomWorkout}
            />
          </div>

          <div className="calendar-actions">
            <button
              className="primary-cta"
              onClick={() => {
                if (isSelectedToday) {
                  onOpenWorkoutSession()
                } else {
                  onDirectLogWorkout(activeVariation)
                }
              }}
              style={{ flex: 1, backgroundColor: dayColors[activeVariation] }}
            >
              {isSelectedToday
                ? `Start ${dayNames[activeVariation]} day`
                : `Log ${dayNames[activeVariation]} day`}
            </button>
            {!isSelectedToday && !isFuture && (
              <button
                className="outline-cta"
                onClick={onOpenWorkoutSession}
                style={{ flex: 1 }}
              >
                Open Session
              </button>
            )}
            <button className="outline-cta log-skip-btn" onClick={onHandleSkip} style={{ flex: 1 }}>
              <span className="skip-btn-symbol">×</span> Log Skip
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
