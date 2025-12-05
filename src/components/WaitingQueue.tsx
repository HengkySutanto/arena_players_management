import { type WaitingPlayer, activePlayersService, waitingQueueService } from '../lib/localStorage';
import toast from 'react-hot-toast';

// =============================================================================
// ORIGINAL SUPABASE IMPORTS - PRESERVED FOR FUTURE USE
// Uncomment these when re-enabling Supabase:
// import type { WaitingPlayer } from '../lib/supabase';
// import { supabase } from '../lib/supabase';
// =============================================================================

interface WaitingQueueProps {
  queue: WaitingPlayer[];
  maxCapacity: number;
  activeCount: number;
  onUpdate: () => void;
}

export function WaitingQueue({ queue, maxCapacity, activeCount, onUpdate }: WaitingQueueProps) {
  const canStartPlaying = activeCount < maxCapacity;

  // localStorage implementation
  const handleStartPlaying = (player: WaitingPlayer) => {
    if (!canStartPlaying) {
      toast.error('Arena is at full capacity');
      return;
    }

    try {
      const durationInSeconds = player.play_duration * 60;

      // Add player to active players
      activePlayersService.insert({
        player_name: player.player_name,
        play_duration: durationInSeconds,
        remaining_time: durationInSeconds,
        is_paused: true,
      });

      // Remove from waiting queue
      waitingQueueService.delete(player.id);

      // Reorder remaining queue positions
      waitingQueueService.reorderPositions();

      toast.success(`${player.player_name} started playing!`);
      onUpdate();
    } catch (error) {
      toast.error('Failed to start player');
      console.error(error);
    }
  };

  // localStorage implementation
  const handleRemoveFromQueue = (player: WaitingPlayer) => {
    try {
      // Remove from waiting queue
      waitingQueueService.delete(player.id);

      // Reorder remaining queue positions
      waitingQueueService.reorderPositions();

      toast.success(`${player.player_name} removed from queue`);
      onUpdate();
    } catch (error) {
      toast.error('Failed to remove player from queue');
      console.error(error);
    }
  };

  // =============================================================================
  // ORIGINAL SUPABASE HANDLERS - PRESERVED FOR FUTURE USE
  // Uncomment when re-enabling Supabase:
  //
  // const handleStartPlaying = async (player: WaitingPlayer) => {
  //   if (!canStartPlaying) {
  //     toast.error('Arena is at full capacity');
  //     return;
  //   }
  //
  //   try {
  //     const durationInSeconds = player.play_duration * 60;
  //     await supabase.from('active_players').insert({
  //       player_name: player.player_name,
  //       play_duration: durationInSeconds,
  //       remaining_time: durationInSeconds,
  //       is_paused: false,
  //     });
  //
  //     await supabase.from('waiting_queue').delete().eq('id', player.id);
  //
  //     const { data: remainingQueue } = await supabase
  //       .from('waiting_queue')
  //       .select('*')
  //       .order('queue_position', { ascending: true });
  //
  //     if (remainingQueue) {
  //       for (let i = 0; i < remainingQueue.length; i++) {
  //         await supabase
  //           .from('waiting_queue')
  //           .update({ queue_position: i + 1 })
  //           .eq('id', remainingQueue[i].id);
  //       }
  //     }
  //
  //     toast.success(`${player.player_name} started playing!`);
  //     onUpdate();
  //   } catch (error) {
  //     toast.error('Failed to start player');
  //     console.error(error);
  //   }
  // };
  //
  // const handleRemoveFromQueue = async (player: WaitingPlayer) => {
  //   try {
  //     await supabase.from('waiting_queue').delete().eq('id', player.id);
  //
  //     const { data: remainingQueue } = await supabase
  //       .from('waiting_queue')
  //       .select('*')
  //       .order('queue_position', { ascending: true });
  //
  //     if (remainingQueue) {
  //       for (let i = 0; i < remainingQueue.length; i++) {
  //         await supabase
  //           .from('waiting_queue')
  //           .update({ queue_position: i + 1 })
  //           .eq('id', remainingQueue[i].id);
  //       }
  //     }
  //
  //     toast.success(`${player.player_name} removed from queue`);
  //     onUpdate();
  //   } catch (error) {
  //     toast.error('Failed to remove player from queue');
  //     console.error(error);
  //   }
  // };
  // =============================================================================

  return (
    <div className="waiting-queue-section">
      <h2>Waiting Queue</h2>
      <div className="queue-list">
        {queue.length === 0 ? (
          <div className="empty-state">
            <p>No players in the waiting queue</p>
          </div>
        ) : (
          queue.map((player) => (
            <div key={player.id} className="queue-card">
              <div className="queue-header">
                <span className="queue-position">#{player.queue_position}</span>
                <h3>{player.player_name}</h3>
                
                {!canStartPlaying && (
                    <div className="queue-status">
                    <span className="status-waiting">Waiting for available slot</span>
                    </div>
                )}
              </div>

              <div className="queue-info">
                <span className="queue-label">Play Duration:</span>
                <span className="queue-value">{player.play_duration} min</span>
              </div>

              <div className="queue-actions">
                <button
                  onClick={() => handleStartPlaying(player)}
                  className="button-success"
                  disabled={!canStartPlaying}
                >
                  Start Playing
                </button>
                <button
                  onClick={() => handleRemoveFromQueue(player)}
                  className="button-secondary"
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
