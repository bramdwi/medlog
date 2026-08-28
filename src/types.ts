export type MedicationForm = 
  | 'tablet' 
  | 'kapsul' 
  | 'sirup' 
  | 'tetes' 
  | 'salep' 
  | 'injeksi' 
  | 'sachet' 
  | 'inhaler'
  | 'lainnya';

export type MealInstruction = 
  | 'sebelum_makan' 
  | 'sesudah_makan' 
  | 'bersama_makan' 
  | 'perut_kosong' 
  | 'bebas';

export interface FamilyGroup {
  id: string;
  name: string;
  inviteCode: string; // e.g. "MED-8891"
  createdAt: string;
  updatedAt?: string;
  membersCount?: number;
}

export type CloudSyncStatus = 'offline' | 'connecting' | 'synced' | 'syncing' | 'error';

export interface CaregiverNudge {
  id: string;
  familyId: string;
  senderName: string;
  targetProfileName: string;
  medicationName: string;
  scheduledTime: string;
  message: string;
  sentAt: string;
}

export interface UserProfile {
  id: string;
  familyId?: string;
  name: string;
  relationship: string; // e.g. "Saya", "Ibu", "Ayah", "Anak", "Kakek/Nenek", "Pasangan", "Lainnya"
  age?: number;
  avatarColor: string; // blue, emerald, purple, rose, amber, teal, indigo
  avatarEmoji: string; // e.g. 'M', 'F', 'GM', 'GF', 'B', 'G', 'Dr', 'U'
  medicalNotes?: string; // e.g. "Alergi Penisilin, Golongan Darah O"
  isPrimary?: boolean;
  createdAt: string;
}

export interface MedicationCategory {
  id: string;
  familyId?: string;
  name: string;
  description?: string;
  color: string; // blue, emerald, amber, rose, purple, teal, indigo
  iconEmoji: string; // e.g. 'Heart', 'Herb', 'Shield', 'Pill', 'Band', 'Eye', 'Blood', 'Bolt'
  isCustom?: boolean;
  createdAt?: string;
}

export interface Medication {
  id: string;
  familyId?: string;
  profileId: string; // Foreign key to UserProfile
  categoryId?: string; // Foreign key to MedicationCategory
  name: string;
  genericName?: string;
  form: MedicationForm;
  dosage: string; // e.g. "500 mg", "1 tablet", "10 ml"
  mealInstruction: MealInstruction;
  notes?: string;
  indication?: string; // e.g. "Hipertensi", "Demam & Nyeri", "Kolesterol"
  color: string; // teal, indigo, blue, rose, emerald, amber, purple
  currentStock: number;
  stockUnit: string; // tablet, kapsul, ml, botol, sachet
  minStockThreshold: number;
  expiryDate?: string; // YYYY-MM-DD
  refillAmountDefault: number;
  isActive: boolean;
  createdAt: string;
}

export interface DoseSchedule {
  id: string;
  familyId?: string;
  medicationId: string;
  time: string; // "HH:mm" e.g. "08:00"
  daysOfWeek: number[]; // [0,1,2,3,4,5,6] empty = everyday
  doseQuantity: number; // e.g. 1
  label?: string; // "Pagi", "Siang", "Malam", "Sebelum Tidur"
}

export type DoseStatus = 'taken' | 'skipped' | 'missed' | 'pending';

export interface DoseLog {
  id: string;
  familyId?: string;
  profileId?: string; // Associated UserProfile
  medicationId: string;
  scheduleId?: string;
  scheduledDate: string; // "YYYY-MM-DD"
  scheduledTime: string; // "HH:mm"
  actualTime?: string; // ISO string
  status: 'taken' | 'skipped' | 'missed';
  reason?: string;
  quantityTaken: number;
  loggedAt: string;
}

export interface StockTransaction {
  id: string;
  familyId?: string;
  medicationId: string;
  date: string; // ISO string
  type: 'consumed' | 'refill' | 'adjustment' | 'expired';
  amount: number; // positive for refill, negative for consumed
  remainingStock: number;
  note?: string;
}

export interface NotificationSettings {
  soundEnabled: boolean;
  browserNotificationsEnabled: boolean;
  reminderAdvanceMinutes: number; // 0, 5, 10, 15
}

export interface ScheduledDoseItem {
  schedule: DoseSchedule;
  medication: Medication;
  profile?: UserProfile;
  category?: MedicationCategory;
  scheduledDate: string;
  scheduledTime: string;
  status: DoseStatus;
  log?: DoseLog;
  period: 'pagi' | 'siang' | 'sore' | 'malam';
}
