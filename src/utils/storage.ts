import { 
  UserProfile, 
  MedicationCategory, 
  Medication, 
  DoseSchedule, 
  DoseLog, 
  StockTransaction, 
  NotificationSettings,
  FamilyGroup 
} from '../types';

const STORAGE_KEYS = {
  FAMILY_GROUP: 'meditrack_family_group_v2',
  STANDALONE_MODE: 'meditrack_standalone_mode_v2',
  PROFILES: 'meditrack_profiles_v2',
  ACTIVE_PROFILE_ID: 'meditrack_active_profile_id_v2',
  CATEGORIES: 'meditrack_categories_v2',
  MEDICATIONS: 'meditrack_medications_v2',
  SCHEDULES: 'meditrack_schedules_v2',
  LOGS: 'meditrack_logs_v2',
  STOCK_TRANSACTIONS: 'meditrack_stock_transactions_v2',
  SETTINGS: 'meditrack_settings_v2',
};

export const DEFAULT_SETTINGS: NotificationSettings = {
  soundEnabled: true,
  browserNotificationsEnabled: true,
  reminderAdvanceMinutes: 0,
};

export const DEFAULT_PROFILES: UserProfile[] = [
  {
    id: 'profile-1',
    name: 'Pengguna Utama',
    relationship: 'Saya',
    avatarColor: 'blue',
    avatarEmoji: 'M',
    isPrimary: true,
    createdAt: new Date().toISOString(),
  },
];

export const DEFAULT_CATEGORIES: MedicationCategory[] = [
  {
    id: 'cat-cardio',
    name: 'Jantung & Tekanan Darah',
    description: 'Obat rutin untuk menjaga kestabilan sirkulasi dan tensi darah.',
    color: 'rose',
    iconEmoji: 'Heart',
    isCustom: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cat-vitamins',
    name: 'Vitamin & Suplemen Imun',
    description: 'Suplemen nutrisi harian, kalsium, dan vitamin pendukung daya tahan tubuh.',
    color: 'amber',
    iconEmoji: 'Herb',
    isCustom: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cat-digestive',
    name: 'Lambung & Pencernaan',
    description: 'Obat maag, antasida, dan pencegah asam lambung.',
    color: 'teal',
    iconEmoji: 'Shield',
    isCustom: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cat-antibiotics',
    name: 'Antibiotik & Infeksi',
    description: 'Obat resep jangka pendek yang harus dihabiskan tuntas.',
    color: 'blue',
    iconEmoji: 'Pill',
    isCustom: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cat-painkiller',
    name: 'Pereda Demam & Nyeri',
    description: 'Obat simtomatik pereda sakit kepala, demam, atau pegal.',
    color: 'indigo',
    iconEmoji: 'Bolt',
    isCustom: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cat-diabetes',
    name: 'Diabetes & Gula Darah',
    description: 'Obat pengontrol kadar glukosa darah harian.',
    color: 'emerald',
    iconEmoji: 'Blood',
    isCustom: false,
    createdAt: new Date().toISOString(),
  },
];

const INITIAL_MEDICATIONS: Medication[] = [];

const INITIAL_SCHEDULES: DoseSchedule[] = [];

// Family Group Sync
export function loadFamilyGroup(): FamilyGroup | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FAMILY_GROUP);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveFamilyGroup(family: FamilyGroup | null) {
  if (!family) {
    localStorage.removeItem(STORAGE_KEYS.FAMILY_GROUP);
  } else {
    localStorage.setItem(STORAGE_KEYS.FAMILY_GROUP, JSON.stringify(family));
  }
}

// User Profiles
export function loadProfiles(): UserProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(DEFAULT_PROFILES));
      return DEFAULT_PROFILES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PROFILES;
  } catch {
    return DEFAULT_PROFILES;
  }
}

export function saveProfiles(profiles: UserProfile[]) {
  localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
}

export function loadActiveProfileId(): string {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_PROFILE_ID);
    if (!raw) {
      const defaultId = DEFAULT_PROFILES[0].id;
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, defaultId);
      return defaultId;
    }
    return raw;
  } catch {
    return DEFAULT_PROFILES[0].id;
  }
}

export function saveActiveProfileId(profileId: string) {
  localStorage.setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, profileId);
}

// Categories
export function loadCategories(): MedicationCategory[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
      return DEFAULT_CATEGORIES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CATEGORIES;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export function saveCategories(categories: MedicationCategory[]) {
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
}

// Medications
export function loadMedications(): Medication[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MEDICATIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.MEDICATIONS, JSON.stringify(INITIAL_MEDICATIONS));
      return INITIAL_MEDICATIONS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_MEDICATIONS;
  }
}

export function saveMedications(meds: Medication[]) {
  localStorage.setItem(STORAGE_KEYS.MEDICATIONS, JSON.stringify(meds));
}

// Schedules
export function loadSchedules(): DoseSchedule[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SCHEDULES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.SCHEDULES, JSON.stringify(INITIAL_SCHEDULES));
      return INITIAL_SCHEDULES;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_SCHEDULES;
  }
}

export function saveSchedules(schedules: DoseSchedule[]) {
  localStorage.setItem(STORAGE_KEYS.SCHEDULES, JSON.stringify(schedules));
}

// Logs
export function loadLogs(): DoseLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LOGS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify([]));
      return [];
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveLogs(logs: DoseLog[]) {
  localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
}

// Stock Transactions
export function loadStockTransactions(): StockTransaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STOCK_TRANSACTIONS);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveStockTransactions(txs: StockTransaction[]) {
  localStorage.setItem(STORAGE_KEYS.STOCK_TRANSACTIONS, JSON.stringify(txs));
}

// Settings
export function loadSettings(): NotificationSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: NotificationSettings) {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

// Standalone Mode (Solo usage without family group)
export function loadStandaloneMode(): boolean {
  return localStorage.getItem(STORAGE_KEYS.STANDALONE_MODE) === 'true';
}

export function saveStandaloneMode(enabled: boolean) {
  if (enabled) {
    localStorage.setItem(STORAGE_KEYS.STANDALONE_MODE, 'true');
  } else {
    localStorage.removeItem(STORAGE_KEYS.STANDALONE_MODE);
  }
}
