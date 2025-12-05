import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { CapacitySettings } from '../components/CapacitySettings';
import { RegistrationForm } from '../components/RegistrationForm';
import { ActivePlayersList } from '../components/ActivePlayersList';
import { WaitingQueue } from '../components/WaitingQueue';
import {
  type ActivePlayer,
  type WaitingPlayer,
  type ArenaSettings,
  activePlayersService,
  waitingQueueService,
  arenaSettingsService,
  subscribeToDataChanges,
} from '../lib/localStorage';

// =============================================================================
// ORIGINAL SUPABASE IMPORTS - PRESERVED FOR FUTURE USE
// Uncomment these when re-enabling Supabase:
// import { useAuth } from '../contexts/AuthContext';
// import type { ActivePlayer, WaitingPlayer, ArenaSettings } from '../lib/supabase';
// import { supabase } from '../lib/supabase';
// =============================================================================

export function Dashboard() {
  const [activePlayers, setActivePlayers] = useState<ActivePlayer[]>([]);
  const [waitingQueue, setWaitingQueue] = useState<WaitingPlayer[]>([]);
  const [settings, setSettings] = useState<ArenaSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    const unsubscribe = subscribeToChanges();
    return () => unsubscribe();
  }, []);

  // Load data from localStorage
  const loadData = () => {
    try {
      const settingsData = arenaSettingsService.get();
      const activeData = activePlayersService.getAll();
      const queueData = waitingQueueService.getAll();

      setSettings(settingsData);
      setActivePlayers(activeData);
      setWaitingQueue(queueData);
    } catch (error) {
      toast.error('Failed to load data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Subscribe to localStorage changes (replaces Supabase real-time)
  const subscribeToChanges = () => {
    return subscribeToDataChanges(
      ['active_players', 'waiting_queue', 'arena_settings'],
      loadData
    );
  };

  // =============================================================================
  // ORIGINAL SUPABASE SUBSCRIPTION CODE - PRESERVED FOR FUTURE USE
  // Uncomment this when re-enabling Supabase:
  //
  // const subscribeToChanges = () => {
  //   const activeChannel = supabase
  //     .channel('active_players_changes')
  //     .on('postgres_changes', { event: '*', schema: 'public', table: 'active_players' }, () => {
  //       loadData();
  //     })
  //     .subscribe();
  //
  //   const queueChannel = supabase
  //     .channel('waiting_queue_changes')
  //     .on('postgres_changes', { event: '*', schema: 'public', table: 'waiting_queue' }, () => {
  //       loadData();
  //     })
  //     .subscribe();
  //
  //   const settingsChannel = supabase
  //     .channel('settings_changes')
  //     .on('postgres_changes', { event: '*', schema: 'public', table: 'arena_settings' }, () => {
  //       loadData();
  //     })
  //     .subscribe();
  //
  //   return () => {
  //     activeChannel.unsubscribe();
  //     queueChannel.unsubscribe();
  //     settingsChannel.unsubscribe();
  //   };
  // };
  // =============================================================================

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Trampoline Arena Dashboard</h1>
          <p>Player Management System</p>
        </div>
        {/* =============================================================================
         * LOGOUT BUTTON - DISABLED (Authentication removed)
         * Uncomment when re-enabling Supabase authentication:
         *
         * <button onClick={handleLogout} className="logout-button">
         *   Logout
         * </button>
         * ============================================================================= */}
      </header>

      <div className="dashboard-content">
        <CapacitySettings
          settings={settings}
          activeCount={activePlayers.length}
          onUpdate={loadData}
        />

        <div className="dashboard-main">
          <aside className="dashboard-sidebar">
            <RegistrationForm
              maxCapacity={settings?.max_capacity || 10}
              activeCount={activePlayers.length}
              onPlayerAdded={loadData}
            />
          </aside>

          <main className="dashboard-panels">
            <ActivePlayersList
              players={activePlayers}
              onUpdate={loadData}
            />

            <WaitingQueue
              queue={waitingQueue}
              maxCapacity={settings?.max_capacity || 10}
              activeCount={activePlayers.length}
              onUpdate={loadData}
            />
          </main>
        </div>
      </div>
    </div>
  );
}
