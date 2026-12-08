'use client'

import React from 'react'

export interface RestTimerModalProps {
  rest: number
  onClose: () => void
  onStartOneMinute: () => void
}

export function RestTimerModal({ rest, onClose, onStartOneMinute }: RestTimerModalProps) {
  if (rest <= 0) return null

  return (
    <div className="rest-overlay" onClick={onClose}>
      <div className="rest-timer-box" onClick={(event) => event.stopPropagation()}>
        <div className="rest-timer-core">
          <span className="rest-timer-tag">REST</span>
          <div className="rest-timer-giant">
            <strong>{rest}</strong>
          </div>
          <span className="rest-timer-unit">seconds</span>
        </div>
        <div className="rest-timer-pill-slot" aria-hidden={rest > 30}>
          <button
            type="button"
            className={`rest-overlay-duration-pill ${rest > 30 ? 'is-collapsed' : ''}`}
            tabIndex={rest > 30 ? -1 : 0}
            onClick={(event) => {
              event.stopPropagation()
              if (rest > 30) return
              onStartOneMinute()
            }}
          >
            1 Min
          </button>
        </div>
      </div>
      <p className="rest-tap-hint">TAP ANYWHERE TO CLOSE</p>
    </div>
  )
}