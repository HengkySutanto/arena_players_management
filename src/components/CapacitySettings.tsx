import { useState } from 'react';
import { type ArenaSettings, arenaSettingsService } from '../lib/localStorage';
import toast from 'react-hot-toast';

// =============================================================================
// ORIGINAL SUPABASE IMPORTS - PRESERVED FOR FUTURE USE
// Uncomment these when re-enabling Supabase:
// import type { ArenaSettings } from '../lib/supabase';
// import { supabase } from '../lib/supabase';
// =============================================================================

interface CapacitySettingsProps {
  settings: ArenaSettings | null;
  activeCount: number;
  onUpdate: () => void;
}

export function CapacitySettings({ settings, activeCount, onUpdate }: CapacitySettingsProps) {
  const [editing, setEditing] = useState(false);
  const [capacity, setCapacity] = useState(settings?.max_capacity || 10);
  const [loading, setLoading] = useState(false);

  const handleSave = () => {
    if (capacity < 1) {
      toast.error('Capacity must be at least 1');
      return;
    }

    if (capacity < activeCount) {
      toast.error(`Capacity cannot be less than current active players (${activeCount})`);
      return;
    }

    setLoading(true);
    try {
      // localStorage implementation
      if (settings) {
        arenaSettingsService.update(settings.id, { max_capacity: capacity });
      } else {
        arenaSettingsService.upsert({ max_capacity: capacity });
      }

      toast.success('Capacity updated successfully');
      setEditing(false);
      onUpdate();
    } catch (error) {
      toast.error('Failed to update capacity');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // =============================================================================
  // ORIGINAL SUPABASE handleSave - PRESERVED FOR FUTURE USE
  // Uncomment when re-enabling Supabase:
  //
  // const handleSave = async () => {
  //   if (capacity < 1) {
  //     toast.error('Capacity must be at least 1');
  //     return;
  //   }
  //
  //   if (capacity < activeCount) {
  //     toast.error(`Capacity cannot be less than current active players (${activeCount})`);
  //     return;
  //   }
  //
  //   setLoading(true);
  //   try {
  //     if (settings) {
  //       await supabase
  //         .from('arena_settings')
  //         .update({ max_capacity: capacity, updated_at: new Date().toISOString() })
  //         .eq('id', settings.id);
  //     } else {
  //       await supabase.from('arena_settings').insert({ max_capacity: capacity });
  //     }
  //
  //     toast.success('Capacity updated successfully');
  //     setEditing(false);
  //     onUpdate();
  //   } catch (error) {
  //     toast.error('Failed to update capacity');
  //     console.error(error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  // =============================================================================

  const handleCancel = () => {
    setCapacity(settings?.max_capacity || 10);
    setEditing(false);
  };

  return (
    <div className="capacity-settings">
      <div className="capacity-content">
        <div className="capacity-info">
          <h2>Arena Capacity</h2>
          {editing ? (
            <div className="capacity-edit">
              <label htmlFor="capacity">Maximum Players:</label>
              <input
                id="capacity"
                type="number"
                min="1"
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="capacity-input"
              />
            </div>
          ) : (
            <div className="capacity-display">
              <span className="capacity-value">{settings?.max_capacity || 10}</span>
              <span className="capacity-label">maximum players</span>
            </div>
          )}
        </div>

        <div className="capacity-actions">
          {editing ? (
            <>
              <button onClick={handleSave} className="button-primary" disabled={loading}>
                {loading ? 'Saving...' : 'Save'}
              </button>
              <button onClick={handleCancel} className="button-secondary" disabled={loading}>
                Cancel
              </button>
            </>
          ) : (
            <button onClick={() => setEditing(true)} className="button-primary">
              Edit
            </button>
          )}
        </div>
      </div>

      <div className="capacity-status">
        <span>Currently Active:</span>
        <span className="status-badge">{activeCount} / {settings?.max_capacity || 10}</span>
      </div>
    </div>
  );
}
