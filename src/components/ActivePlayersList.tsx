import type { ActivePlayer } from '../lib/localStorage';
import { PlayerCard } from './PlayerCard';

// =============================================================================
// ORIGINAL SUPABASE IMPORTS - PRESERVED FOR FUTURE USE
// Uncomment this when re-enabling Supabase:
// import type { ActivePlayer } from '../lib/supabase';
// =============================================================================

interface ActivePlayersListProps {
  players: ActivePlayer[];
  onUpdate: () => void;
}

export function ActivePlayersList({ players, onUpdate }: ActivePlayersListProps) {
  return (
    <div className="active-players-section">
      <h2>Currently Playing ({players.length})</h2>
      <div className="players-list">
        {players.length === 0 ? (
          <div className="empty-state">
            <p>No players currently in the arena</p>
          </div>
        ) : (
          players.map((player) => (
            <PlayerCard key={player.id} player={player} onUpdate={onUpdate} />
          ))
        )}
      </div>
    </div>
  );
}
