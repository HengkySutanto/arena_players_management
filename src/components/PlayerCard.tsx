import { useState, useEffect, useRef } from 'react';
import { type ActivePlayer, activePlayersService, waitingQueueService } from '../lib/localStorage';
import toast from 'react-hot-toast';
import { ConfirmModal } from './ConfirmModal';
import { ExtendTimeModal } from './ExtendTimeModal';
import { EditTimeModal } from './EditTimeModal';

// =============================================================================
// ORIGINAL SUPABASE IMPORTS - PRESERVED FOR FUTURE USE
// Uncomment these when re-enabling Supabase:
// import type { ActivePlayer } from '../lib/supabase';
// import { supabase } from '../lib/supabase';
// =============================================================================

interface PlayerCardProps {
  player: ActivePlayer;
  onUpdate: () => void;
}

export function PlayerCard({ player, onUpdate }: PlayerCardProps) {
  const [remainingTime, setRemainingTime] = useState(player.remaining_time);
  const [isPaused, setIsPaused] = useState(player.is_paused);
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'pause' | 'play' | 'stop' | 'remove' | null>(null);
  const [showExtend, setShowExtend] = useState(false);
  const [showEditTime, setShowEditTime] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const hasNotifiedRef = useRef(false);

  useEffect(() => {
    setRemainingTime(player.remaining_time);
    setIsPaused(player.is_paused);
  }, [player]);

  useEffect(() => {
    if (!isPaused && remainingTime > 0) {
      intervalRef.current = window.setInterval(() => {
        setRemainingTime((prev) => {
          const newTime = Math.max(0, prev - 1);

          if (newTime === 0 && !hasNotifiedRef.current) {
            toast.error(`Time's up for ${player.player_name}!`, {
              duration: 5000,
              icon: '⏰',
            });
            hasNotifiedRef.current = true;
          }

          updatePlayerTime(newTime);
          return newTime;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPaused, player.id, player.player_name]);

  // localStorage implementation
  const updatePlayerTime = (newTime: number) => {
    try {
      activePlayersService.update(player.id, {
        remaining_time: newTime,
      });
    } catch (error) {
      console.error('Failed to update player time:', error);
    }
  };

  // localStorage implementation
  const handlePausePlay = (action: 'pause' | 'play') => {
    try {
      const newPausedState = action === 'pause';
      activePlayersService.update(player.id, { is_paused: newPausedState });

      setIsPaused(newPausedState);
      toast.success(`Timer ${action === 'pause' ? 'paused' : 'resumed'} for ${player.player_name}`);
      onUpdate();
    } catch (error) {
      toast.error('Failed to update timer');
      console.error(error);
    }
  };

  // localStorage implementation
  const handleStop = () => {
    try {
      // Remove the player from active players
      activePlayersService.delete(player.id);

      // Get the next player from waiting queue
      const queue = waitingQueueService.getAll();
      const nextInQueue = queue[0]; // First in queue (sorted by position)

      if (nextInQueue) {
        const durationInSeconds = nextInQueue.play_duration * 60;
        // Add next player to active
        activePlayersService.insert({
          player_name: nextInQueue.player_name,
          play_duration: durationInSeconds,
          remaining_time: durationInSeconds,
          is_paused: false,
        });

        // Remove from waiting queue
        waitingQueueService.delete(nextInQueue.id);

        // Reorder remaining queue positions
        waitingQueueService.reorderPositions();

        toast.success(`${nextInQueue.player_name} moved to arena!`);
      }

      toast.success(`${player.player_name} removed from arena`);
      onUpdate();
    } catch (error) {
      toast.error('Failed to remove player');
      console.error(error);
    }
  };

  // localStorage implementation
  const handleExtend = (additionalMinutes: number) => {
    try {
      const additionalSeconds = additionalMinutes * 60;
      const newRemainingTime = remainingTime + additionalSeconds;

      activePlayersService.update(player.id, {
        remaining_time: newRemainingTime,
        play_duration: player.play_duration + additionalSeconds,
      });

      setRemainingTime(newRemainingTime);
      hasNotifiedRef.current = false;
      toast.success(`Added ${additionalMinutes} minutes for ${player.player_name}`);
      onUpdate();
    } catch (error) {
      toast.error('Failed to extend time');
      console.error(error);
    }
  };

  // localStorage implementation - Remove player WITHOUT promoting from queue
  const handleRemoveWithoutPromotion = () => {
    try {
      // Only remove the player, do NOT move next player from queue
      activePlayersService.delete(player.id);

      toast.success(`${player.player_name} removed from arena (no queue promotion)`);
      onUpdate();
    } catch (error) {
      toast.error('Failed to remove player');
      console.error(error);
    }
  };

  // =============================================================================
  // ORIGINAL SUPABASE handleRemoveWithoutPromotion - PRESERVED FOR FUTURE USE
  // Uncomment when re-enabling Supabase:
  //
  // const handleRemoveWithoutPromotion = async () => {
  //   try {
  //     await supabase.from('active_players').delete().eq('id', player.id);
  //     toast.success(`${player.player_name} removed from arena (no queue promotion)`);
  //     onUpdate();
  //   } catch (error) {
  //     toast.error('Failed to remove player');
  //     console.error(error);
  //   }
  // };
  // =============================================================================

  // localStorage implementation - Edit remaining time to a specific value
  const handleEditTime = (newTimeSeconds: number) => {
    try {
      // Validate the time value
      if (newTimeSeconds < 0) {
        toast.error('Time must be a positive number');
        return;
      }

      activePlayersService.update(player.id, {
        remaining_time: newTimeSeconds,
      });

      setRemainingTime(newTimeSeconds);
      // Reset notification flag if time was set to a positive value
      if (newTimeSeconds > 0) {
        hasNotifiedRef.current = false;
      }

      const mins = Math.floor(newTimeSeconds / 60);
      const secs = newTimeSeconds % 60;
      toast.success(`Time updated to ${mins}:${secs.toString().padStart(2, '0')} for ${player.player_name}`);
      onUpdate();
    } catch (error) {
      toast.error('Failed to update time');
      console.error(error);
    }
  };

  // =============================================================================
  // ORIGINAL SUPABASE handleEditTime - PRESERVED FOR FUTURE USE
  // Uncomment when re-enabling Supabase:
  //
  // const handleEditTime = async (newTimeSeconds: number) => {
  //   try {
  //     if (newTimeSeconds < 0) {
  //       toast.error('Time must be a positive number');
  //       return;
  //     }
  //
  //     await supabase
  //       .from('active_players')
  //       .update({
  //         remaining_time: newTimeSeconds,
  //         last_updated: new Date().toISOString(),
  //       })
  //       .eq('id', player.id);
  //
  //     setRemainingTime(newTimeSeconds);
  //     if (newTimeSeconds > 0) {
  //       hasNotifiedRef.current = false;
  //     }
  //
  //     const mins = Math.floor(newTimeSeconds / 60);
  //     const secs = newTimeSeconds % 60;
  //     toast.success(`Time updated to ${mins}:${secs.toString().padStart(2, '0')} for ${player.player_name}`);
  //     onUpdate();
  //   } catch (error) {
  //     toast.error('Failed to update time');
  //     console.error(error);
  //   }
  // };
  // =============================================================================

  const openConfirm = (action: 'pause' | 'play' | 'stop' | 'remove') => {
    setConfirmAction(action);
    setShowConfirm(true);
  };

  const handleConfirm = () => {
    if (confirmAction === 'stop') {
      handleStop();
    } else if (confirmAction === 'remove') {
      handleRemoveWithoutPromotion();
    } else if (confirmAction === 'pause' || confirmAction === 'play') {
      handlePausePlay(confirmAction);
    }
    setShowConfirm(false);
    setConfirmAction(null);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusClass = () => {
    if (remainingTime <= 0) return 'status-red';
    if (remainingTime <= 180) return 'status-yellow';
    return 'status-green';
  };

  const getConfirmMessage = () => {
    if (confirmAction === 'pause') return `Pause timer for ${player.player_name}?`;
    if (confirmAction === 'play') return `Resume timer for ${player.player_name}?`;
    if (confirmAction === 'stop') return `Remove ${player.player_name} from arena and promote next player from queue?`;
    if (confirmAction === 'remove') return `Remove ${player.player_name} from arena WITHOUT promoting next player from queue?`;
    return '';
  };

  return (
    <>
      <div className={`player-card ${getStatusClass()}`}>
        <div className="player-header">
          <h3>{player.player_name}</h3>
          <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
            {isPaused && <span className="paused-badge">PAUSED</span>}

            {/* Remove player button - available when timer is running */}
            <button
                onClick={() => openConfirm('remove')}
                className="button-outline-danger"
                style={{ fontSize: '0.55rem', padding: '0.25rem 0.45rem', borderRadius: '999px' }}
                title="Remove without promoting next player from queue"
            >
                X
            </button>
          </div>
        </div>

        <div className="player-timer">
          <span className="timer-label">Time Remaining:</span>
          <span className="timer-value">{formatTime(remainingTime)}</span>
        </div>

        <div className="player-actions">
          {remainingTime > 0 ? (
            <>
              {isPaused ? (
                <button onClick={() => openConfirm('play')} className="button-success">
                  Play
                </button>
              ) : (
                <button onClick={() => openConfirm('pause')} className="button-warning">
                  Pause
                </button>
              )}
              {/* Edit Time button - available when timer is running */}
              <button onClick={() => setShowEditTime(true)} className="button-secondary">
                Edit Time
              </button>
            </>
          ) : (
            <>
              <button onClick={() => openConfirm('stop')} className="button-danger">
                Stop Playing
              </button>
              <button onClick={() => setShowExtend(true)} className="button-primary">
                Extend Play
              </button>
            </>
          )}
        </div>

        {/* Secondary actions row - always visible */}
        <div className="player-secondary-actions" style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
          {remainingTime <= 0 && (
            <button
              onClick={() => setShowEditTime(true)}
              className="button-secondary"
              style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
            >
              Edit Time
            </button>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        message={getConfirmMessage()}
        onConfirm={handleConfirm}
        onCancel={() => setShowConfirm(false)}
      />

      <ExtendTimeModal
        isOpen={showExtend}
        playerName={player.player_name}
        onExtend={handleExtend}
        onCancel={() => setShowExtend(false)}
      />

      <EditTimeModal
        isOpen={showEditTime}
        playerName={player.player_name}
        currentTimeSeconds={remainingTime}
        onSave={handleEditTime}
        onCancel={() => setShowEditTime(false)}
      />
    </>
  );
}
