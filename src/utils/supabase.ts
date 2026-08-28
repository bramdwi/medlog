import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { 
  FamilyGroup, 
  UserProfile, 
  Medication, 
  DoseSchedule, 
  DoseLog, 
  MedicationCategory, 
  StockTransaction,
  CaregiverNudge 
} from '../types';

const SUPABASE_CONFIG_KEY = 'medlog_supabase_config_v1';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export function loadSupabaseConfig(): SupabaseConfig {
  try {
    const raw = localStorage.getItem(SUPABASE_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.url && parsed.anonKey) return parsed;
    }
  } catch {
    // fallback
  }

  const env = (import.meta as any).env || {};
  return {
    url: env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || 'https://xnfqxohqwxrffawlvato.supabase.co',
    anonKey: env.VITE_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_KaaaHTRWR7rYxL0xB2xm7A_-uqzjs-Z',
  };
}

export function saveSupabaseConfig(config: SupabaseConfig) {
  localStorage.setItem(SUPABASE_CONFIG_KEY, JSON.stringify(config));
  initSupabaseClient();
}

let supabaseInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!supabaseInstance) {
    initSupabaseClient();
  }
  return supabaseInstance;
}

export function initSupabaseClient(): SupabaseClient | null {
  const config = loadSupabaseConfig();
  if (config.url && config.anonKey) {
    try {
      supabaseInstance = createClient(config.url, config.anonKey, {
        auth: { persistSession: false },
        realtime: {
          params: {
            eventsPerSecond: 10,
          },
        },
      });
      return supabaseInstance;
    } catch (err) {
      console.warn('Failed to initialize Supabase client:', err);
      supabaseInstance = null;
      return null;
    }
  }
  supabaseInstance = null;
  return null;
}

/**
 * Generate a strong, readable family invite code suggestion like FAM-8K92
 */
export function generateFamilyInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Cloud Sync State Data Structure
 */
export interface FamilySyncData {
  familyGroup: FamilyGroup;
  profiles: UserProfile[];
  categories: MedicationCategory[];
  medications: Medication[];
  schedules: DoseSchedule[];
  logs: DoseLog[];
  stockTransactions: StockTransaction[];
  updatedAt: string;
}

const LOCAL_RELAY_KEY_PREFIX = 'medlog_family_relay_';

/**
 * Upload entire local family dataset to Cloud / Local Relay
 */
export async function uploadFamilyData(data: FamilySyncData): Promise<boolean> {
  const client = getSupabaseClient();

  // 1. Always backup to local relay for instant local testing/P2P simulation
  try {
    const relayPayload = { ...data, updatedAt: new Date().toISOString() };
    localStorage.setItem(`${LOCAL_RELAY_KEY_PREFIX}${data.familyGroup.inviteCode.toUpperCase()}`, JSON.stringify(relayPayload));
  } catch (e) {
    console.warn('Relay storage error:', e);
  }

  // 2. If Supabase is connected, sync to Postgres database
  if (client) {
    try {
      const { error } = await client
        .from('family_sync_vault')
        .upsert({
          invite_code: data.familyGroup.inviteCode.toUpperCase(),
          family_id: data.familyGroup.id,
          payload: data,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'invite_code' });

      if (error) {
        console.error('Supabase sync error:', error);
        if (error.code === 'PGRST205' || error.message?.includes('does not exist')) {
          throw new Error('Tabel database "family_sync_vault" belum dibuat di Supabase. Silakan jalankan script SQL di dashboard Supabase Anda.');
        }
        throw new Error(`Gagal menyimpan ke cloud Supabase: ${error.message}`);
      }
      return true;
    } catch (err: any) {
      console.error('Supabase upload exception:', err);
      throw err;
    }
  }

  return true;
}

/**
 * Download family dataset using Invite Code (e.g. MED-8891)
 */
export async function downloadFamilyDataByCode(inviteCode: string): Promise<FamilySyncData | null> {
  const cleanCode = inviteCode.trim().toUpperCase();
  const client = getSupabaseClient();

  // 1. Try Supabase cloud first
  if (client) {
    try {
      const { data, error } = await client
        .from('family_sync_vault')
        .select('payload')
        .eq('invite_code', cleanCode)
        .single();

      if (error) {
        if (error.code === 'PGRST205' || error.message?.includes('does not exist')) {
          throw new Error('Tabel database "family_sync_vault" belum dibuat di Supabase. Silakan jalankan script SQL di dashboard Supabase Anda.');
        }
        if (error.code === 'PGRST116') {
          // Row not found
          console.info('Invite code not found in Supabase:', cleanCode);
        } else {
          console.warn('Supabase fetch error:', error);
        }
      } else if (data?.payload) {
        return data.payload as FamilySyncData;
      }
    } catch (err: any) {
      console.warn('Supabase fetch error:', err);
      if (err?.message?.includes('family_sync_vault')) {
        throw err;
      }
    }
  }

  // 2. Fallback to Local Relay storage
  try {
    const raw = localStorage.getItem(`${LOCAL_RELAY_KEY_PREFIX}${cleanCode}`);
    if (raw) {
      return JSON.parse(raw) as FamilySyncData;
    }
  } catch {
    // ignore
  }

  return null;
}

/**
 * Broadcast Realtime Event and Data to all family members
 */
export function broadcastFamilyEvent(
  familyCode: string, 
  event: 'dose_taken' | 'dose_skipped' | 'medicine_updated' | 'caregiver_nudge' | 'family_update',
  payload: any
) {
  const client = getSupabaseClient();
  const cleanCode = familyCode.trim().toUpperCase();

  if (client) {
    try {
      const channel = client.channel(`family-room-${cleanCode}`);
      channel.send({
        type: 'broadcast',
        event,
        payload: {
          ...payload,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      console.warn('Realtime broadcast error:', err);
    }
  }

  // Also trigger window custom event for local tab synchronization
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('medlog-family-event', {
      detail: { event, payload, familyCode: cleanCode }
    }));
  }
}

/**
 * Subscribe to realtime updates for a family group
 */
export function subscribeToFamilyUpdates(
  inviteCode: string,
  onUpdate: (data: FamilySyncData) => void
): () => void {
  const client = getSupabaseClient();
  const cleanCode = inviteCode.trim().toUpperCase();

  if (!client) {
    // Fallback: local window listener
    const localHandler = (e: any) => {
      if (e.detail?.familyCode === cleanCode) {
        downloadFamilyDataByCode(cleanCode).then(fresh => {
          if (fresh) onUpdate(fresh);
        });
      }
    };
    window.addEventListener('medlog-family-event', localHandler);
    return () => window.removeEventListener('medlog-family-event', localHandler);
  }

  try {
    const channel = client.channel(`family-room-${cleanCode}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'family_sync_vault',
          filter: `invite_code=eq.${cleanCode}`,
        },
        (payload: any) => {
          if (payload?.new?.payload) {
            onUpdate(payload.new.payload as FamilySyncData);
          } else {
            downloadFamilyDataByCode(cleanCode).then(fresh => {
              if (fresh) onUpdate(fresh);
            });
          }
        }
      )
      .on(
        'broadcast',
        { event: 'family_update' },
        (payload: any) => {
          if (payload?.payload?.data) {
            onUpdate(payload.payload.data as FamilySyncData);
          } else {
            downloadFamilyDataByCode(cleanCode).then(fresh => {
              if (fresh) onUpdate(fresh);
            });
          }
        }
      )
      .subscribe((status) => {
        console.log(`[Supabase Realtime] Connected to family-room-${cleanCode}, status:`, status);
      });

    const localHandler = (e: any) => {
      if (e.detail?.familyCode === cleanCode) {
        downloadFamilyDataByCode(cleanCode).then(fresh => {
          if (fresh) onUpdate(fresh);
        });
      }
    };
    window.addEventListener('medlog-family-event', localHandler);

    return () => {
      window.removeEventListener('medlog-family-event', localHandler);
      client.removeChannel(channel);
    };
  } catch (err) {
    console.warn('Realtime subscription error:', err);
    return () => {};
  }
}

/**
 * Generate formatted WhatsApp link for caregiver reminder
 */
export function generateWhatsAppReminderLink(
  profileName: string,
  medicationName: string,
  dosage: string,
  scheduledTime: string,
  mealInstructionLabel?: string
): string {
  const message = `Halo ${profileName}, pengingat dari MedLog: Waktunya minum obat *${medicationName}* (${dosage}) untuk jadwal pukul *${scheduledTime} WIB*${mealInstructionLabel ? ` [${mealInstructionLabel}]` : ''}. Semoga lekas sehat!`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
