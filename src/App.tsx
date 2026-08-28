/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Medication, 
  DoseSchedule, 
  DoseLog, 
  StockTransaction, 
  NotificationSettings, 
  ScheduledDoseItem,
  UserProfile,
  MedicationCategory,
  FamilyGroup,
  CloudSyncStatus
} from './types';
import { 
  loadMedications, 
  saveMedications, 
  loadSchedules, 
  saveSchedules, 
  loadLogs, 
  saveLogs, 
  loadStockTransactions, 
  saveStockTransactions, 
  loadSettings, 
  saveSettings,
  loadProfiles,
  saveProfiles,
  loadActiveProfileId,
  saveActiveProfileId,
  loadCategories,
  saveCategories,
  loadFamilyGroup,
  saveFamilyGroup
} from './utils/storage';
import { 
  getTodayDateString, 
  getPeriodFromTime, 
  triggerConfetti 
} from './utils/helpers';
import { sound } from './utils/audio';
import { sendMedicationNotification } from './utils/notification';
import { 
  uploadFamilyData, 
  downloadFamilyDataByCode, 
  broadcastFamilyEvent,
  subscribeToFamilyUpdates,
  FamilySyncData,
  getSupabaseClient 
} from './utils/supabase';

import { Navbar } from './components/Navbar';
import { StockAlertBanner } from './components/StockAlertBanner';
import { TodaySchedule } from './components/TodaySchedule';
import { MedicationList } from './components/MedicationList';
import { HistoryAnalytics } from './components/HistoryAnalytics';
import { MedicationModal } from './components/MedicationModal';
import { ActiveReminderModal } from './components/ActiveReminderModal';
import { ProfileModal } from './components/ProfileModal';
import { CategoryModal } from './components/CategoryModal';
import { FamilyConnectModal } from './components/FamilyConnectModal';
import { InstallPwaModal } from './components/InstallPwaModal';

export default function App() {
  // Family Group & Cloud Sync state
  const [familyGroup, setFamilyGroup] = useState<FamilyGroup | null>(() => loadFamilyGroup());
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>(() => loadFamilyGroup() ? 'synced' : 'offline');
  const [isFamilyConnectModalOpen, setIsFamilyConnectModalOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);

  // Sync ref to prevent infinite echo loops
  const isIncomingSyncRef = React.useRef(false);
  const uploadTimeoutRef = React.useRef<any>(null);

  // Profiles & Categories state
  const [profiles, setProfiles] = useState<UserProfile[]>(() => loadProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string>(() => loadActiveProfileId());
  const [categories, setCategories] = useState<MedicationCategory[]>(() => loadCategories());

  // Medication, schedules, logs, stock transactions, settings state
  const [medications, setMedications] = useState<Medication[]>(() => loadMedications());
  const [schedules, setSchedules] = useState<DoseSchedule[]>(() => loadSchedules());
  const [logs, setLogs] = useState<DoseLog[]>(() => loadLogs());
  const [stockTransactions, setStockTransactions] = useState<StockTransaction[]>(() => loadStockTransactions());
  const [settings, setSettings] = useState<NotificationSettings>(() => loadSettings());

  // Navigation & Modals
  const [activeTab, setActiveTab] = useState<'schedule' | 'medications' | 'history'>('schedule');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingMedication, setEditingMedication] = useState<Medication | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  
  // In-app active reminder popup
  const [activeReminderDose, setActiveReminderDose] = useState<ScheduledDoseItem | null>(null);
  const [notifiedSlots, setNotifiedSlots] = useState<Set<string>>(new Set());

  // Helper to apply incoming cloud state
  const applyCloudData = useCallback((fresh: FamilySyncData) => {
    if (!fresh) return;
    isIncomingSyncRef.current = true;
    if (fresh.profiles && fresh.profiles.length > 0) setProfiles(fresh.profiles);
    if (fresh.categories && fresh.categories.length > 0) setCategories(fresh.categories);
    if (fresh.medications) setMedications(fresh.medications);
    if (fresh.schedules) setSchedules(fresh.schedules);
    if (fresh.logs) setLogs(fresh.logs);
    if (fresh.stockTransactions) setStockTransactions(fresh.stockTransactions);
    setSyncStatus('synced');
  }, []);

  // Synchronize state changes to localStorage and Auto-Upload to Cloud
  useEffect(() => {
    saveProfiles(profiles);
  }, [profiles]);

  useEffect(() => {
    saveActiveProfileId(activeProfileId);
  }, [activeProfileId]);

  useEffect(() => {
    saveCategories(categories);
  }, [categories]);

  useEffect(() => {
    saveMedications(medications);
  }, [medications]);

  useEffect(() => {
    saveSchedules(schedules);
  }, [schedules]);

  useEffect(() => {
    saveLogs(logs);
  }, [logs]);

  useEffect(() => {
    saveStockTransactions(stockTransactions);
  }, [stockTransactions]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveFamilyGroup(familyGroup);
  }, [familyGroup]);

  // Continuous Auto-Sync effect whenever data changes
  useEffect(() => {
    if (!familyGroup) return;

    if (isIncomingSyncRef.current) {
      isIncomingSyncRef.current = false;
      return;
    }

    if (uploadTimeoutRef.current) {
      clearTimeout(uploadTimeoutRef.current);
    }

    uploadTimeoutRef.current = setTimeout(async () => {
      setSyncStatus('syncing');
      const payload: FamilySyncData = {
        familyGroup,
        profiles,
        categories,
        medications,
        schedules,
        logs,
        stockTransactions,
        updatedAt: new Date().toISOString(),
      };

      try {
        await uploadFamilyData(payload);
        broadcastFamilyEvent(familyGroup.inviteCode, 'family_update', { data: payload });
        setSyncStatus('synced');
      } catch (err) {
        console.warn('Auto-sync error:', err);
        setSyncStatus('error');
      }
    }, 500);

    return () => {
      if (uploadTimeoutRef.current) clearTimeout(uploadTimeoutRef.current);
    };
  }, [profiles, categories, medications, schedules, logs, stockTransactions, familyGroup]);

  // Realtime Subscription & Initial Fetch on Mount
  useEffect(() => {
    if (!familyGroup) {
      setSyncStatus('offline');
      return;
    }

    // 1. Fetch fresh data immediately when loading app
    downloadFamilyDataByCode(familyGroup.inviteCode)
      .then(fresh => {
        if (fresh) applyCloudData(fresh);
      })
      .catch(e => console.warn('Initial cloud sync fetch failed:', e));

    // 2. Realtime WebSocket listener
    const unsubscribe = subscribeToFamilyUpdates(familyGroup.inviteCode, (fresh) => {
      applyCloudData(fresh);
    });

    // 3. Heartbeat polling every 10 seconds for ultra reliability on mobile
    const heartbeat = setInterval(() => {
      if (typeof document !== 'undefined' && !document.hidden) {
        downloadFamilyDataByCode(familyGroup.inviteCode).then(fresh => {
          if (fresh) applyCloudData(fresh);
        });
      }
    }, 10000);

    return () => {
      unsubscribe();
      clearInterval(heartbeat);
    };
  }, [familyGroup?.inviteCode, applyCloudData]);

  // Family Group Cloud Actions
  const handleCreateFamily = async (familyName: string, inviteCode: string) => {
    const newGroup: FamilyGroup = {
      id: `fam-${Date.now()}`,
      name: familyName,
      inviteCode,
      createdAt: new Date().toISOString(),
    };

    setFamilyGroup(newGroup);
    setSyncStatus('syncing');

    const payload: FamilySyncData = {
      familyGroup: newGroup,
      profiles,
      categories,
      medications,
      schedules,
      logs,
      stockTransactions,
      updatedAt: new Date().toISOString(),
    };

    await uploadFamilyData(payload);
    broadcastFamilyEvent(inviteCode, 'family_update', { data: payload });
    setSyncStatus('synced');
  };

  const handleJoinFamily = async (inviteCode: string): Promise<boolean> => {
    setSyncStatus('syncing');
    const cloudData = await downloadFamilyDataByCode(inviteCode);
    if (!cloudData) {
      setSyncStatus('error');
      return false;
    }

    // Replace local state with downloaded family dataset
    setFamilyGroup(cloudData.familyGroup);
    applyCloudData(cloudData);
    if (cloudData.profiles?.[0]?.id) setActiveProfileId(cloudData.profiles[0].id);

    setSyncStatus('synced');
    return true;
  };

  const handleLeaveFamily = () => {
    setFamilyGroup(null);
    saveFamilyGroup(null);
    setSyncStatus('offline');
  };

  const handleManualSync = async () => {
    if (!familyGroup) return;
    setSyncStatus('syncing');
    
    // First download latest from cloud
    const cloudData = await downloadFamilyDataByCode(familyGroup.inviteCode);
    if (cloudData) {
      applyCloudData(cloudData);
    } else {
      // If not yet present, upload local data
      await uploadFamilyData({
        familyGroup,
        profiles,
        categories,
        medications,
        schedules,
        logs,
        stockTransactions,
        updatedAt: new Date().toISOString(),
      });
    }
    setSyncStatus('synced');
  };

  // Build today's schedule items list
  const todayStr = getTodayDateString();
  const todayDayOfWeek = new Date().getDay();

  const todayScheduledItems: ScheduledDoseItem[] = useMemo(() => {
    const activeMedsMap = new Map(medications.filter(m => m.isActive).map(m => [m.id, m]));
    
    // Filter schedules active today
    const relevantSchedules = schedules.filter(s => {
      if (!activeMedsMap.has(s.medicationId)) return false;
      return s.daysOfWeek.length === 0 || s.daysOfWeek.includes(todayDayOfWeek);
    });

    const items: ScheduledDoseItem[] = relevantSchedules.map(schedule => {
      const medication = activeMedsMap.get(schedule.medicationId)!;
      
      // Find if there is an existing log for today for this medication & schedule
      const existingLog = logs.find(
        l => l.medicationId === schedule.medicationId &&
             l.scheduledDate === todayStr &&
             (l.scheduleId === schedule.id || l.scheduledTime === schedule.time)
      );

      const status = existingLog ? existingLog.status : 'pending';
      const period = getPeriodFromTime(schedule.time);

      return {
        schedule,
        medication,
        scheduledDate: todayStr,
        scheduledTime: schedule.time,
        status,
        log: existingLog,
        period,
      };
    });

    // Sort chronologically
    return items.sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
  }, [medications, schedules, logs, todayStr, todayDayOfWeek]);

  // Low stock calculation across all active meds
  const lowStockMeds = useMemo(() => {
    return medications.filter(m => m.isActive && m.currentStock <= m.minStockThreshold);
  }, [medications]);

  const pendingDoseCount = useMemo(() => {
    return todayScheduledItems.filter(i => i.status === 'pending').length;
  }, [todayScheduledItems]);

  // Automatic Notification & Ticker Loop (checks every 20 seconds)
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const currentHours = String(now.getHours()).padStart(2, '0');
      const currentMins = String(now.getMinutes()).padStart(2, '0');
      const currentHHmm = `${currentHours}:${currentMins}`;

      todayScheduledItems.forEach(item => {
        const slotKey = `${todayStr}-${item.schedule.id}-${item.scheduledTime}`;

        // Trigger if time matches and hasn't been notified yet and is still pending
        if (item.status === 'pending' && item.scheduledTime === currentHHmm && !notifiedSlots.has(slotKey)) {
          setNotifiedSlots(prev => new Set(prev).add(slotKey));

          // Trigger Sound if enabled
          if (settings.soundEnabled) {
            sound.playReminderChime();
          }

          // Trigger Browser Notification
          if (settings.browserNotificationsEnabled) {
            const memberProfile = profiles.find(p => p.id === item.medication.profileId);
            const memberPrefix = memberProfile ? `[${memberProfile.name}] ` : '';

            sendMedicationNotification({
              title: `Waktunya Minum Obat: ${memberPrefix}${item.medication.name}`,
              body: `Dosis: ${item.schedule.doseQuantity}x (${item.medication.dosage}) - ${item.scheduledTime} WIB. Klik untuk membuka aplikasi.`,
              medicationName: item.medication.name,
            });
          }

          // Show in-app alert modal
          setActiveReminderDose(item);
        }
      });
    };

    checkReminders();
    const interval = setInterval(checkReminders, 20000);
    return () => clearInterval(interval);
  }, [todayScheduledItems, todayStr, notifiedSlots, settings, profiles]);

  // Take Scheduled Dose Handler
  const handleTakeDose = useCallback((item: ScheduledDoseItem) => {
    const nowISO = new Date().toISOString();
    const qtyToDeduct = item.schedule.doseQuantity || 1;

    // 1. Create or update log
    const newLog: DoseLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      profileId: item.medication.profileId || activeProfileId,
      medicationId: item.medication.id,
      scheduleId: item.schedule.id,
      scheduledDate: item.scheduledDate,
      scheduledTime: item.scheduledTime,
      actualTime: nowISO,
      status: 'taken',
      quantityTaken: qtyToDeduct,
      loggedAt: nowISO,
    };

    setLogs(prev => {
      // Remove any existing pending/old log for this specific slot
      const filtered = prev.filter(
        l => !(l.medicationId === item.medication.id && l.scheduledDate === item.scheduledDate && l.scheduledTime === item.scheduledTime)
      );
      return [newLog, ...filtered];
    });

    // 2. Decrement medication stock
    let updatedStock = item.medication.currentStock;
    setMedications(prev =>
      prev.map(m => {
        if (m.id === item.medication.id) {
          updatedStock = Math.max(0, m.currentStock - qtyToDeduct);
          return { ...m, currentStock: updatedStock };
        }
        return m;
      })
    );

    // 3. Record stock transaction
    const newTx: StockTransaction = {
      id: `tx-${Date.now()}`,
      medicationId: item.medication.id,
      date: nowISO,
      type: 'consumed',
      amount: -qtyToDeduct,
      remainingStock: updatedStock,
      note: `Konsumsi dosis pukul ${item.scheduledTime} WIB`,
    };
    setStockTransactions(prev => [newTx, ...prev]);

    // 4. Effects: sound & confetti & family sync broadcast
    if (settings.soundEnabled) {
      sound.playSuccessChime();
    }
    triggerConfetti();

    if (familyGroup) {
      broadcastFamilyEvent(familyGroup.inviteCode, 'dose_taken', {
        profileId: item.medication.profileId,
        medicationName: item.medication.name,
      });
    }
  }, [activeProfileId, settings.soundEnabled, familyGroup]);

  // Skip Scheduled Dose Handler
  const handleSkipDose = useCallback((item: ScheduledDoseItem, reason: string) => {
    const nowISO = new Date().toISOString();
    const newLog: DoseLog = {
      id: `log-${Date.now()}`,
      profileId: item.medication.profileId || activeProfileId,
      medicationId: item.medication.id,
      scheduleId: item.schedule.id,
      scheduledDate: item.scheduledDate,
      scheduledTime: item.scheduledTime,
      status: 'skipped',
      reason: reason || 'Dilewati',
      quantityTaken: 0,
      loggedAt: nowISO,
    };

    setLogs(prev => {
      const filtered = prev.filter(
        l => !(l.medicationId === item.medication.id && l.scheduledDate === item.scheduledDate && l.scheduledTime === item.scheduledTime)
      );
      return [newLog, ...filtered];
    });

    if (familyGroup) {
      broadcastFamilyEvent(familyGroup.inviteCode, 'dose_skipped', {
        profileId: item.medication.profileId,
        medicationName: item.medication.name,
        reason,
      });
    }
  }, [activeProfileId, familyGroup]);

  // Reset dose status back to pending
  const handleResetDose = useCallback((item: ScheduledDoseItem) => {
    if (!item.log) return;

    // If it was taken, restore the consumed stock
    if (item.log.status === 'taken' && item.log.quantityTaken > 0) {
      const restoredQty = item.log.quantityTaken;
      setMedications(prev =>
        prev.map(m => {
          if (m.id === item.medication.id) {
            return { ...m, currentStock: m.currentStock + restoredQty };
          }
          return m;
        })
      );

      const restoreTx: StockTransaction = {
        id: `tx-res-${Date.now()}`,
        medicationId: item.medication.id,
        date: new Date().toISOString(),
        type: 'adjustment',
        amount: restoredQty,
        remainingStock: item.medication.currentStock + restoredQty,
        note: `Pembatalan status minum obat (${item.scheduledTime} WIB)`,
      };
      setStockTransactions(prev => [restoreTx, ...prev]);
    }

    // Remove log entry
    setLogs(prev => prev.filter(l => l.id !== item.log!.id));
  }, []);

  // Unscheduled (PRN) dose intake
  const handleTakeUnscheduledDose = useCallback((medId: string, quantity: number, note: string) => {
    const now = new Date();
    const nowISO = now.toISOString();
    const currentHHmm = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const targetMed = medications.find(m => m.id === medId);
    if (!targetMed) return;

    const newLog: DoseLog = {
      id: `log-prn-${Date.now()}`,
      profileId: targetMed.profileId || activeProfileId,
      medicationId: medId,
      scheduledDate: todayStr,
      scheduledTime: currentHHmm,
      actualTime: nowISO,
      status: 'taken',
      reason: note || 'Dosis ekstra di luar jadwal rutin',
      quantityTaken: quantity,
      loggedAt: nowISO,
    };
    setLogs(prev => [newLog, ...prev]);

    const updatedStock = Math.max(0, targetMed.currentStock - quantity);
    setMedications(prev =>
      prev.map(m => (m.id === medId ? { ...m, currentStock: updatedStock } : m))
    );

    const newTx: StockTransaction = {
      id: `tx-prn-${Date.now()}`,
      medicationId: medId,
      date: nowISO,
      type: 'consumed',
      amount: -quantity,
      remainingStock: updatedStock,
      note: note || 'Konsumsi obat ekstra (PRN)',
    };
    setStockTransactions(prev => [newTx, ...prev]);

    if (settings.soundEnabled) {
      sound.playSuccessChime();
    }
    triggerConfetti();
  }, [medications, todayStr, activeProfileId, settings.soundEnabled]);

  // Refill Stock Action
  const handleRefillStock = useCallback((medId: string, amount: number, note?: string) => {
    const nowISO = new Date().toISOString();
    let newStock = 0;

    setMedications(prev =>
      prev.map(m => {
        if (m.id === medId) {
          newStock = m.currentStock + amount;
          return { ...m, currentStock: newStock };
        }
        return m;
      })
    );

    const newTx: StockTransaction = {
      id: `tx-refill-${Date.now()}`,
      medicationId: medId,
      date: nowISO,
      type: 'refill',
      amount: amount,
      remainingStock: newStock,
      note: note || `Isi ulang stok +${amount}`,
    };
    setStockTransactions(prev => [newTx, ...prev]);

    if (settings.soundEnabled) {
      sound.playSuccessChime();
    }
  }, [settings.soundEnabled]);

  // Save Medication & Schedules
  const handleSaveMedication = useCallback((
    medData: Partial<Medication>,
    schedulesData: Array<{ time: string; label: string; quantity: number }>
  ) => {
    const nowISO = new Date().toISOString();

    if (editingMedication) {
      // Edit existing
      const updatedMed: Medication = {
        ...editingMedication,
        ...medData,
        profileId: medData.profileId || editingMedication.profileId || activeProfileId,
        categoryId: medData.categoryId || editingMedication.categoryId,
      } as Medication;

      setMedications(prev => prev.map(m => (m.id === editingMedication.id ? updatedMed : m)));

      // Replace schedules for this medication
      const newSchedules: DoseSchedule[] = schedulesData.map((s, idx) => ({
        id: `sch-${updatedMed.id}-${idx}-${Date.now()}`,
        medicationId: updatedMed.id,
        time: s.time,
        label: s.label,
        doseQuantity: s.quantity,
        daysOfWeek: [],
      }));

      setSchedules(prev => [
        ...prev.filter(s => s.medicationId !== editingMedication.id),
        ...newSchedules,
      ]);
    } else {
      // Create new
      const newId = `med-${Date.now()}`;
      const newMed: Medication = {
        id: newId,
        profileId: medData.profileId || activeProfileId,
        categoryId: medData.categoryId || categories[0]?.id,
        name: medData.name || 'Obat Baru',
        genericName: medData.genericName,
        form: medData.form || 'tablet',
        dosage: medData.dosage || '1 tablet',
        mealInstruction: medData.mealInstruction || 'sesudah_makan',
        indication: medData.indication,
        notes: medData.notes,
        color: medData.color || 'blue',
        currentStock: medData.currentStock ?? 30,
        stockUnit: medData.stockUnit || 'tablet',
        minStockThreshold: medData.minStockThreshold ?? 7,
        expiryDate: medData.expiryDate,
        refillAmountDefault: medData.refillAmountDefault ?? 30,
        isActive: true,
        createdAt: nowISO,
      };

      setMedications(prev => [newMed, ...prev]);

      // Add schedules
      const newSchedules: DoseSchedule[] = schedulesData.map((s, idx) => ({
        id: `sch-${newId}-${idx}-${Date.now()}`,
        medicationId: newId,
        time: s.time,
        label: s.label,
        doseQuantity: s.quantity,
        daysOfWeek: [],
      }));

      setSchedules(prev => [...prev, ...newSchedules]);

      // Record initial stock transaction
      const initialTx: StockTransaction = {
        id: `tx-init-${Date.now()}`,
        medicationId: newId,
        date: nowISO,
        type: 'refill',
        amount: newMed.currentStock,
        remainingStock: newMed.currentStock,
        note: 'Stok awal pendaftaran obat',
      };
      setStockTransactions(prev => [initialTx, ...prev]);
    }

    setEditingMedication(null);
    setIsAddModalOpen(false);
  }, [editingMedication, activeProfileId, categories]);

  // Delete Medication
  const handleDeleteMedication = useCallback((medId: string) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus obat ini beserta jadwalnya?')) {
      setMedications(prev => prev.filter(m => m.id !== medId));
      setSchedules(prev => prev.filter(s => s.medicationId !== medId));
    }
  }, []);

  // Delete Log
  const handleDeleteLog = useCallback((logId: string) => {
    setLogs(prev => prev.filter(l => l.id !== logId));
  }, []);

  // Profile CRUD handlers
  const handleSaveProfile = useCallback((savedProfile: UserProfile) => {
    setProfiles(prev => {
      const exists = prev.some(p => p.id === savedProfile.id);
      if (exists) {
        return prev.map(p => (p.id === savedProfile.id ? savedProfile : p));
      }
      return [...prev, savedProfile];
    });
    setActiveProfileId(savedProfile.id);
  }, []);

  const handleDeleteProfile = useCallback((profileId: string) => {
    if (profiles.length <= 1) {
      alert('Minimal harus ada 1 profil anggota keluarga.');
      return;
    }
    if (window.confirm('Apakah Anda yakin ingin menghapus profil ini? Semua obat terkait akan tetap tersimpan.')) {
      setProfiles(prev => prev.filter(p => p.id !== profileId));
      if (activeProfileId === profileId) {
        const remaining = profiles.filter(p => p.id !== profileId);
        if (remaining.length > 0) {
          setActiveProfileId(remaining[0].id);
        }
      }
    }
  }, [profiles, activeProfileId]);

  // Category CRUD handlers
  const handleSaveCategory = useCallback((savedCategory: MedicationCategory) => {
    setCategories(prev => {
      const exists = prev.some(c => c.id === savedCategory.id);
      if (exists) {
        return prev.map(c => (c.id === savedCategory.id ? savedCategory : c));
      }
      return [...prev, savedCategory];
    });
  }, []);

  const handleDeleteCategory = useCallback((categoryId: string) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus kategori ini?')) {
      setCategories(prev => prev.filter(c => c.id !== categoryId));
      // Reset category for medications using this category
      setMedications(prev => prev.map(m => m.categoryId === categoryId ? { ...m, categoryId: undefined } : m));
    }
  }, []);

  // Manual Trigger Test Alarm
  const handleTriggerTestReminder = useCallback((item: ScheduledDoseItem) => {
    if (settings.soundEnabled) {
      sound.playReminderChime();
    }
    setActiveReminderDose(item);
  }, [settings.soundEnabled]);

  const handleEditMedication = useCallback((med: Medication) => {
    setEditingMedication(med);
    setIsAddModalOpen(true);
  }, []);

  const handleOpenAddModal = useCallback(() => {
    setEditingMedication(null);
    setIsAddModalOpen(true);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-blue-600 selection:text-white font-sans text-slate-800 antialiased">
      
      {/* Top Sticky Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAddModal={handleOpenAddModal}
        lowStockCount={lowStockMeds.length}
        settings={settings}
        onUpdateSettings={setSettings}
        pendingDoseCount={pendingDoseCount}
        profiles={profiles}
        activeProfileId={activeProfileId}
        onSelectProfile={setActiveProfileId}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
        onOpenCategoryModal={() => setIsCategoryModalOpen(true)}
        familyGroup={familyGroup}
        syncStatus={syncStatus}
        onOpenFamilyConnectModal={() => setIsFamilyConnectModalOpen(true)}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
      />

      {/* Low Stock Urgent Notification Banner */}
      <StockAlertBanner
        lowStockMeds={lowStockMeds}
        onQuickRefill={handleRefillStock}
        onNavigateToStock={() => setActiveTab('medications')}
      />

      {/* Main Container View Area (with bottom padding on mobile for floating bar) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 pb-24 sm:pb-8">
        
        {activeTab === 'schedule' && (
          <TodaySchedule
            scheduledItems={todayScheduledItems}
            medications={medications}
            profiles={profiles}
            categories={categories}
            activeProfileId={activeProfileId}
            onSelectProfile={setActiveProfileId}
            onTakeDose={handleTakeDose}
            onSkipDose={handleSkipDose}
            onResetDose={handleResetDose}
            onTriggerTestReminder={handleTriggerTestReminder}
            onOpenAddMedicine={handleOpenAddModal}
            onTakeUnscheduledDose={handleTakeUnscheduledDose}
            onOpenProfileModal={() => setIsProfileModalOpen(true)}
            onOpenCategoryModal={() => setIsCategoryModalOpen(true)}
          />
        )}

        {activeTab === 'medications' && (
          <MedicationList
            medications={medications}
            schedules={schedules}
            stockTransactions={stockTransactions}
            profiles={profiles}
            categories={categories}
            activeProfileId={activeProfileId}
            onOpenAddModal={handleOpenAddModal}
            onEditMedication={handleEditMedication}
            onDeleteMedication={handleDeleteMedication}
            onRefillStock={handleRefillStock}
            onOpenCategoryModal={() => setIsCategoryModalOpen(true)}
            onSelectProfile={setActiveProfileId}
          />
        )}

        {activeTab === 'history' && (
          <HistoryAnalytics
            logs={logs}
            medications={medications}
            schedules={schedules}
            profiles={profiles}
            categories={categories}
            activeProfileId={activeProfileId}
            onDeleteLog={handleDeleteLog}
            onSelectProfile={setActiveProfileId}
          />
        )}

      </main>

      {/* Medication Add/Edit Modal */}
      <MedicationModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingMedication(null);
        }}
        onSave={handleSaveMedication}
        initialMedication={editingMedication}
        initialSchedules={editingMedication ? schedules.filter(s => s.medicationId === editingMedication.id) : []}
        profiles={profiles}
        categories={categories}
        activeProfileId={activeProfileId}
        onOpenCategoryManager={() => {
          setIsAddModalOpen(false);
          setIsCategoryModalOpen(true);
        }}
      />

      {/* Active Reminder Alarm Modal */}
      <ActiveReminderModal
        activeDose={activeReminderDose}
        onClose={() => setActiveReminderDose(null)}
        onTakeDose={handleTakeDose}
        onSkipDose={handleSkipDose}
        onSnooze={() => setActiveReminderDose(null)}
      />

      {/* Family Member Profiles Modal */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profiles={profiles}
        activeProfileId={activeProfileId}
        medications={medications}
        onSelectProfile={(pId) => {
          setActiveProfileId(pId);
          setIsProfileModalOpen(false);
        }}
        onSaveProfile={handleSaveProfile}
        onDeleteProfile={handleDeleteProfile}
      />

      {/* Categories Management Modal */}
      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={categories}
        medications={medications}
        onSaveCategory={handleSaveCategory}
        onDeleteCategory={handleDeleteCategory}
      />

      {/* Family Cloud Connect Modal */}
      <FamilyConnectModal
        isOpen={isFamilyConnectModalOpen}
        onClose={() => setIsFamilyConnectModalOpen(false)}
        familyGroup={familyGroup}
        syncStatus={syncStatus}
        profiles={profiles}
        onCreateFamily={handleCreateFamily}
        onJoinFamily={handleJoinFamily}
        onLeaveFamily={handleLeaveFamily}
        onManualSync={handleManualSync}
      />

      {/* PWA Install Modal */}
      <InstallPwaModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
      />

    </div>
  );
}
