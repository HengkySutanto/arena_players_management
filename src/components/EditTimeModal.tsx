import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';

interface EditTimeModalProps {
  isOpen: boolean;
  playerName: string;
  currentTimeSeconds: number;
  onSave: (newTimeSeconds: number) => void;
  onCancel: () => void;
}

export function EditTimeModal({
  isOpen,
  playerName,
  currentTimeSeconds,
  onSave,
  onCancel,
}: EditTimeModalProps) {
  const [minutes, setMinutes] = useState(Math.floor(currentTimeSeconds / 60));
  const [seconds, setSeconds] = useState(currentTimeSeconds % 60);

  // Update local state when modal opens with new player data
  useEffect(() => {
    if (isOpen) {
      setMinutes(Math.floor(currentTimeSeconds / 60));
      setSeconds(currentTimeSeconds % 60);
    }
  }, [isOpen, currentTimeSeconds]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onCancel();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onCancel]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    // Validate inputs
    const mins = Math.max(0, Math.floor(minutes));
    const secs = Math.max(0, Math.min(59, Math.floor(seconds)));
    const totalSeconds = mins * 60 + secs;

    if (totalSeconds < 0) {
      return; // Invalid time
    }

    onSave(totalSeconds);
    onCancel();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>Edit Remaining Time</h3>
        <p>Set new remaining time for {playerName}</p>

        <form onSubmit={handleSubmit}>
          <div className="form-row" style={{ display: 'flex', gap: '1rem' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label htmlFor="editMinutes">Minutes</label>
              <input
                id="editMinutes"
                type="number"
                min="0"
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
                required
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label htmlFor="editSeconds">Seconds</label>
              <input
                id="editSeconds"
                type="number"
                min="0"
                max="59"
                value={seconds}
                onChange={(e) => setSeconds(Number(e.target.value))}
                required
              />
            </div>
          </div>

          <div className="modal-actions">
            <button type="submit" className="button-primary">
              Save Time
            </button>
            <button type="button" onClick={onCancel} className="button-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

