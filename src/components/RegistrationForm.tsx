import { useState } from 'react';
import type { FormEvent } from 'react';
import { activePlayersService, waitingQueueService } from '../lib/localStorage';
import toast from 'react-hot-toast';

// =============================================================================
// ORIGINAL SUPABASE IMPORTS - PRESERVED FOR FUTURE USE
// Uncomment these when re-enabling Supabase:
// import { supabase } from '../lib/supabase';
// =============================================================================

interface RegistrationFormProps {
    maxCapacity: number;
    activeCount: number;
    onPlayerAdded: () => void;
}

export function RegistrationForm({ maxCapacity, activeCount, onPlayerAdded }: RegistrationFormProps) {
    const [playerName, setPlayerName] = useState('');
    const [playDuration, setPlayDuration] = useState(15);
    const [loading, setLoading] = useState(false);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();

        if (!playerName.trim()) {
            toast.error('Please enter a player name');
            return;
        }

        if (playDuration < 1) {
            toast.error('Play duration must be at least 1 minute');
            return;
        }

        setLoading(true);

        try {
            if (waitingQueueService.getAll().length > 0) {
                // localStorage implementation
                const nextPosition = waitingQueueService.getNextPosition();
                waitingQueueService.insert({
                    player_name: playerName,
                    play_duration: playDuration,
                    queue_position: nextPosition,
                });

                toast.success(`${playerName} added to waiting queue`);
                setPlayerName('');
                setPlayDuration(15);
                onPlayerAdded();
                return;
            }
            
            const hasSpace = activeCount < maxCapacity;

            if (hasSpace) {
                const durationInSeconds = playDuration * 60;
                // localStorage implementation
                activePlayersService.insert({
                    player_name: playerName,
                    play_duration: durationInSeconds,
                    remaining_time: durationInSeconds,
                    is_paused: true,
                });

                toast.success(`${playerName} added to arena!`);
            } else {
                // localStorage implementation
                const nextPosition = waitingQueueService.getNextPosition();
                waitingQueueService.insert({
                    player_name: playerName,
                    play_duration: playDuration,
                    queue_position: nextPosition,
                });

                toast.success(`${playerName} added to waiting queue`);
            }

            setPlayerName('');
            setPlayDuration(15);
            onPlayerAdded();
        } catch (error) {
            toast.error('Failed to register player');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // =============================================================================
    // ORIGINAL SUPABASE handleSubmit - PRESERVED FOR FUTURE USE
    // Uncomment when re-enabling Supabase:
    //
    // const handleSubmit = async (e: FormEvent) => {
    //   e.preventDefault();
    //
    //   if (!playerName.trim()) {
    //     toast.error('Please enter a player name');
    //     return;
    //   }
    //
    //   if (playDuration < 1) {
    //     toast.error('Play duration must be at least 1 minute');
    //     return;
    //   }
    //
    //   setLoading(true);
    //
    //   try {
    //     const hasSpace = activeCount < maxCapacity;
    //
    //     if (hasSpace) {
    //       const durationInSeconds = playDuration * 60;
    //       await supabase.from('active_players').insert({
    //         player_name: playerName,
    //         play_duration: durationInSeconds,
    //         remaining_time: durationInSeconds,
    //         is_paused: false,
    //       });
    //
    //       toast.success(`${playerName} added to arena!`);
    //     } else {
    //       const { data: queueData } = await supabase
    //         .from('waiting_queue')
    //         .select('queue_position')
    //         .order('queue_position', { ascending: false })
    //         .limit(1)
    //         .maybeSingle();
    //
    //       const nextPosition = queueData ? queueData.queue_position + 1 : 1;
    //
    //       await supabase.from('waiting_queue').insert({
    //         player_name: playerName,
    //         play_duration: playDuration,
    //         queue_position: nextPosition,
    //       });
    //
    //       toast.success(`${playerName} added to waiting queue`);
    //     }
    //
    //     setPlayerName('');
    //     setPlayDuration(15);
    //     onPlayerAdded();
    //   } catch (error) {
    //     toast.error('Failed to register player');
    //     console.error(error);
    //   } finally {
    //     setLoading(false);
    //   }
    // };
    // =============================================================================

    return (
        <div className="registration-form">
            <h2>Register New Player</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="playerName">Player Name</label>
                    <input
                        id="playerName"
                        type="text"
                        value={playerName}
                        onChange={(e) => setPlayerName(e.target.value)}
                        placeholder="Enter player name"
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="playDuration">Play Duration (minutes)</label>
                    <input
                        id="playDuration"
                        type="number"
                        min="1"
                        value={playDuration}
                        onChange={(e) => setPlayDuration(Number(e.target.value))}
                        required
                    />
                </div>

                <button type="submit" className="button-primary button-block" disabled={loading}>
                    {loading ? 'Adding...' : 'Add to List'}
                </button>

                <div className="form-info">
                    {activeCount >= maxCapacity && (
                        <p className="info-warning">Arena is full. New players will be added to the waiting queue.</p>
                    )}
                </div>
            </form>
        </div>
    );
}
