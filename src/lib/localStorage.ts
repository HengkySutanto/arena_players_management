/**
 * localStorage Data Service
 * Replaces Supabase database operations with localStorage equivalents.
 * Maintains the same data structures and interfaces as the original Supabase implementation.
 */

// Re-export interfaces from supabase.ts for compatibility
export interface ActivePlayer {
  id: string;
  player_name: string;
  play_duration: number;
  remaining_time: number;
  is_paused: boolean;
  started_at: string;
  last_updated: string;
  created_at: string;
}

export interface WaitingPlayer {
  id: string;
  player_name: string;
  play_duration: number;
  queue_position: number;
  created_at: string;
}

export interface ArenaSettings {
  id: string;
  max_capacity: number;
  updated_at: string;
}

// Storage keys
const STORAGE_KEYS = {
  ACTIVE_PLAYERS: 'trampoline_active_players',
  WAITING_QUEUE: 'trampoline_waiting_queue',
  ARENA_SETTINGS: 'trampoline_arena_settings',
} as const;

// Custom event name for data changes (replaces Supabase real-time)
export const DATA_CHANGE_EVENT = 'trampoline_data_change';

// Helper to generate UUID-like IDs
const generateId = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// Helper to dispatch data change events (replaces Supabase real-time subscriptions)
const dispatchDataChange = (table: string) => {
  window.dispatchEvent(new CustomEvent(DATA_CHANGE_EVENT, { detail: { table } }));
};

// Generic localStorage helpers
const getStorageData = <T>(key: string, defaultValue: T): T => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const setStorageData = <T>(key: string, data: T): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

// ==================== ACTIVE PLAYERS ====================

export const activePlayersService = {
  getAll: (): ActivePlayer[] => {
    const players = getStorageData<ActivePlayer[]>(STORAGE_KEYS.ACTIVE_PLAYERS, []);
    return players.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  },

  insert: (player: Omit<ActivePlayer, 'id' | 'started_at' | 'last_updated' | 'created_at'>): ActivePlayer => {
    const players = getStorageData<ActivePlayer[]>(STORAGE_KEYS.ACTIVE_PLAYERS, []);
    const now = new Date().toISOString();
    const newPlayer: ActivePlayer = {
      ...player,
      id: generateId(),
      started_at: now,
      last_updated: now,
      created_at: now,
    };
    players.push(newPlayer);
    setStorageData(STORAGE_KEYS.ACTIVE_PLAYERS, players);
    dispatchDataChange('active_players');
    return newPlayer;
  },

  update: (id: string, updates: Partial<ActivePlayer>): void => {
    const players = getStorageData<ActivePlayer[]>(STORAGE_KEYS.ACTIVE_PLAYERS, []);
    const index = players.findIndex(p => p.id === id);
    if (index !== -1) {
      players[index] = { ...players[index], ...updates, last_updated: new Date().toISOString() };
      setStorageData(STORAGE_KEYS.ACTIVE_PLAYERS, players);
      dispatchDataChange('active_players');
    }
  },

  delete: (id: string): void => {
    const players = getStorageData<ActivePlayer[]>(STORAGE_KEYS.ACTIVE_PLAYERS, []);
    const filtered = players.filter(p => p.id !== id);
    setStorageData(STORAGE_KEYS.ACTIVE_PLAYERS, filtered);
    dispatchDataChange('active_players');
  },
};

// ==================== WAITING QUEUE ====================

export const waitingQueueService = {
  getAll: (): WaitingPlayer[] => {
    const queue = getStorageData<WaitingPlayer[]>(STORAGE_KEYS.WAITING_QUEUE, []);
    return queue.sort((a, b) => a.queue_position - b.queue_position);
  },

  getNextPosition: (): number => {
    const queue = getStorageData<WaitingPlayer[]>(STORAGE_KEYS.WAITING_QUEUE, []);
    if (queue.length === 0) return 1;
    return Math.max(...queue.map(p => p.queue_position)) + 1;
  },

  insert: (player: Omit<WaitingPlayer, 'id' | 'created_at'>): WaitingPlayer => {
    const queue = getStorageData<WaitingPlayer[]>(STORAGE_KEYS.WAITING_QUEUE, []);
    const newPlayer: WaitingPlayer = {
      ...player,
      id: generateId(),
      created_at: new Date().toISOString(),
    };
    queue.push(newPlayer);
    setStorageData(STORAGE_KEYS.WAITING_QUEUE, queue);
    dispatchDataChange('waiting_queue');
    return newPlayer;
  },

  update: (id: string, updates: Partial<WaitingPlayer>): void => {
    const queue = getStorageData<WaitingPlayer[]>(STORAGE_KEYS.WAITING_QUEUE, []);
    const index = queue.findIndex(p => p.id === id);
    if (index !== -1) {
      queue[index] = { ...queue[index], ...updates };
      setStorageData(STORAGE_KEYS.WAITING_QUEUE, queue);
      dispatchDataChange('waiting_queue');
    }
  },

  delete: (id: string): void => {
    const queue = getStorageData<WaitingPlayer[]>(STORAGE_KEYS.WAITING_QUEUE, []);
    const filtered = queue.filter(p => p.id !== id);
    setStorageData(STORAGE_KEYS.WAITING_QUEUE, filtered);
    dispatchDataChange('waiting_queue');
  },

  reorderPositions: (): void => {
    const queue = waitingQueueService.getAll();
    queue.forEach((player, index) => {
      player.queue_position = index + 1;
    });
    setStorageData(STORAGE_KEYS.WAITING_QUEUE, queue);
    dispatchDataChange('waiting_queue');
  },
};

// ==================== ARENA SETTINGS ====================

export const arenaSettingsService = {
  get: (): ArenaSettings | null => {
    return getStorageData<ArenaSettings | null>(STORAGE_KEYS.ARENA_SETTINGS, null);
  },

  upsert: (settings: Partial<ArenaSettings> & { max_capacity: number }): ArenaSettings => {
    const existing = arenaSettingsService.get();
    const now = new Date().toISOString();

    const newSettings: ArenaSettings = {
      id: existing?.id || generateId(),
      max_capacity: settings.max_capacity,
      updated_at: now,
    };

    setStorageData(STORAGE_KEYS.ARENA_SETTINGS, newSettings);
    dispatchDataChange('arena_settings');
    return newSettings;
  },

  update: (id: string, updates: Partial<ArenaSettings>): void => {
    const existing = arenaSettingsService.get();
    if (existing && existing.id === id) {
      const updated = { ...existing, ...updates, updated_at: new Date().toISOString() };
      setStorageData(STORAGE_KEYS.ARENA_SETTINGS, updated);
      dispatchDataChange('arena_settings');
    }
  },
};

// ==================== SUBSCRIPTION HELPER ====================
// Replaces Supabase real-time subscriptions with custom event listeners

export type DataChangeCallback = () => void;

export const subscribeToDataChanges = (
  tables: ('active_players' | 'waiting_queue' | 'arena_settings')[],
  callback: DataChangeCallback
): (() => void) => {
  const handler = (event: Event) => {
    const customEvent = event as CustomEvent<{ table: string }>;
    if (tables.includes(customEvent.detail.table as typeof tables[number])) {
      callback();
    }
  };

  window.addEventListener(DATA_CHANGE_EVENT, handler);

  // Return unsubscribe function
  return () => {
    window.removeEventListener(DATA_CHANGE_EVENT, handler);
  };
};

