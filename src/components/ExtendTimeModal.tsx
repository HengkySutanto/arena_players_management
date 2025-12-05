import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';

interface ExtendTimeModalProps {
  isOpen: boolean;
  playerName: string;
  onExtend: (minutes: number) => void;
  onCancel: () => void;
}

export function ExtendTimeModal({ isOpen, playerName, onExtend, onCancel }: ExtendTimeModalProps) {
  const [minutes, setMinutes] = useState(15);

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
    if (minutes > 0) {
      onExtend(minutes);
      setMinutes(15);
      onCancel();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>Extend Play Time</h3>
        <p>Add extra time for {playerName}</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="extraTime">Add Extra Time (minutes)</label>
            <input
              id="extraTime"
              type="number"
              min="1"
              value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value))}
              required
            />
          </div>

          <div className="modal-actions">
            <button type="submit" className="button-primary">
              Add Time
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
