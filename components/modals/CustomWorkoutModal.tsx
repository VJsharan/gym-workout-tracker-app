'use client'

import React from 'react'

export interface CustomWorkoutModalProps {
  isOpen: boolean
  titleInput: string
  onChangeTitle: (value: string) => void
  onSubmit: () => void
  onClose: () => void
}

export function CustomWorkoutModal({
  isOpen,
  titleInput,
  onChangeTitle,
  onSubmit,
  onClose,
}: CustomWorkoutModalProps) {
  if (!isOpen) return null

  return (
    <div className="brutalist-overlay">
      <div
        className="brutalist-modal compact-prompt"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className="skip-prompt-header">CUSTOM DAY</h2>
        <p className="skip-prompt-desc">What did you do today?</p>
        <input
          autoFocus
          className="brutalist-input"
          value={titleInput}
          onChange={(e) => onChangeTitle(e.target.value)}
          placeholder="Light cardio, walking…"
          onKeyDown={(e) => {
            if (e.key === 'Enter') onSubmit()
          }}
        />
        <div className="brutalist-actions">
          <button type="button" className="black-btn" onClick={onSubmit}>
            Log day
          </button>
          <button type="button" className="transparent-btn" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}