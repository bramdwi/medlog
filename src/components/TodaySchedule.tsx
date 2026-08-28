import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Plus, 
  RotateCcw, 
  Sparkles, 
  Sun, 
  Coffee, 
  Sunset, 
  Moon,
  Users,
  Tag,
  ChevronRight,
  MessageCircle,
  Share2,
  Calendar,
  BellRing,
  Eye,
  EyeOff,
  Download,
  AlertCircle
} from 'lucide-react';
import { ScheduledDoseItem, Medication, DoseSchedule, DoseLog, UserProfile, MedicationCategory } from '../types';
import { 
  getMealInstructionMeta, 
  getFormLabel, 
  getColorTheme, 
  formatIndonesianDate, 
  getTodayDateString,
  getProfileColorClasses
} from '../utils/helpers';
import { generateWhatsAppReminderLink } from '../utils/supabase';
import { downloadCalendarIcs } from '../utils/calendarSync';
import { requestScreenWakeLock, releaseScreenWakeLock } from '../utils/wakeLock';

interface TodayScheduleProps {
  scheduledItems: ScheduledDoseItem[];
  medications: Medication[];
  schedules?: DoseSchedule[];
  profiles: UserProfile[];
  categories: MedicationCategory[];
  activeProfileId: string;
  onSelectProfile: (profileId: string) => void;
  onTakeDose: (item: ScheduledDoseItem) => void;
  onSkipDose: (item: ScheduledDoseItem, reason: string) => void;
  onResetDose: (item: ScheduledDoseItem) => void;
  onTriggerTestReminder: (item: ScheduledDoseItem) => void;
  onOpenAddMedicine: () => void;
  onTakeUnscheduledDose: (medicationId: string, quantity: number, note: string) => void;
  onOpenProfileModal?: () => void;
  onOpenCategoryModal?: () => void;
}

export const TodaySchedule: React.FC<TodayScheduleProps> = ({
  scheduledItems,
  medications,
  schedules = [],
  profiles,
  categories,
  activeProfileId,
  onSelectProfile,
  onTakeDose,
  onSkipDose,
  onResetDose,
  onTriggerTestReminder,
  onOpenAddMedicine,
  onTakeUnscheduledDose,
  onOpenProfileModal,
  onOpenCategoryModal,
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState<'all' | 'pagi' | 'siang' | 'sore' | 'malam'>('all');
  const [scheduleScope, setScheduleScope] = useState<'active' | 'all'>('active');
  const [showUnscheduledModal, setShowUnscheduledModal] = useState(false);
  const [unscheduledMedId, setUnscheduledMedId] = useState('');
  const [unscheduledQty, setUnscheduledQty] = useState(1);
  const [unscheduledNote, setUnscheduledNote] = useState('');
  const [activeSkipModalItem, setActiveSkipModalItem] = useState<ScheduledDoseItem | null>(null);
  const [skipReasonInput, setSkipReasonInput] = useState('');
  const [showAlarmModal, setShowAlarmModal] = useState(false);
  const [isWakeLockActiveState, setIsWakeLockActiveState] = useState(false);

  const handleToggleWakeLock = async () => {
    if (isWakeLockActiveState) {
      await releaseScreenWakeLock();
      setIsWakeLockActiveState(false);
    } else {
      const success = await requestScreenWakeLock();
      setIsWakeLockActiveState(success);
    }
  };

  const todayStr = getTodayDateString();

  const activeProfile = profiles.find(p => p.id === activeProfileId) || profiles[0] || {
    id: 'profile-1',
    name: 'Pengguna',
    relationship: 'Saya',
    avatarColor: 'blue',
    avatarEmoji: 'M',
  };

  const activeProfileStyle = getProfileColorClasses(activeProfile.avatarColor || 'blue');

  // Filter items by profile scope & time period
  const scopedItems = scheduledItems.filter(item => {
    if (scheduleScope === 'active' && item.medication.profileId !== activeProfileId) {
      return false;
    }
    return true;
  });

  // Calculate stats for scoped items
  const totalDoses = scopedItems.length;
  const takenCount = scopedItems.filter(i => i.status === 'taken').length;
  const skippedCount = scopedItems.filter(i => i.status === 'skipped').length;
  const pendingCount = scopedItems.filter(i => i.status === 'pending').length;
  const adherencePercent = totalDoses > 0 ? Math.round((takenCount / totalDoses) * 100) : 0;

  // Filter items by period
  const filteredItems = scopedItems.filter(item => {
    if (selectedPeriod === 'all') return true;
    return item.period === selectedPeriod;
  });

  // Find next upcoming pending dose
  const nextPendingDose = scopedItems.find(item => item.status === 'pending');

  // Top inventory items for sidebar
  const relevantMedications = medications.filter(m => 
    scheduleScope === 'all' || m.profileId === activeProfileId
  );
  const topInventoryMeds = relevantMedications.slice(0, 5);

  const handleOpenSkipModal = (item: ScheduledDoseItem) => {
    setActiveSkipModalItem(item);
    setSkipReasonInput('');
  };

  const handleConfirmSkip = () => {
    if (activeSkipModalItem) {
      onSkipDose(activeSkipModalItem, skipReasonInput || 'Dilewati oleh pengguna');
      setActiveSkipModalItem(null);
    }
  };

  const handleLogUnscheduled = (e: React.FormEvent) => {
    e.preventDefault();
    if (!unscheduledMedId) return;
    onTakeUnscheduledDose(unscheduledMedId, unscheduledQty, unscheduledNote || 'Dosis ekstra di luar jadwal');
    setShowUnscheduledModal(false);
    setUnscheduledMedId('');
    setUnscheduledQty(1);
    setUnscheduledNote('');
  };

  const getProfileForMed = (profileId: string) => {
    return profiles.find(p => p.id === profileId);
  };

  const getCategoryForMed = (categoryId?: string) => {
    if (!categoryId) return undefined;
    return categories.find(c => c.id === categoryId);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
      
      {/* Left Column (2 Cols): Schedule Section */}
      <section className="lg:col-span-2 space-y-6">
        
        {/* Active Profile Banner & Family Switcher Bar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            
            {/* Active Profile Info */}
            <div className="flex items-center space-x-3.5">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-extrabold text-slate-900 leading-tight">
                    {activeProfile.name}
                  </h2>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                    {activeProfile.relationship}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {formatIndonesianDate(todayStr)} • <span className="font-semibold text-blue-600">{takenCount}/{totalDoses} Dosis Selesai</span>
                </p>
              </div>
            </div>

            {/* Scope Switcher & Actions */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => setScheduleScope('active')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    scheduleScope === 'active'
                      ? 'bg-white text-blue-700 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Profil Ini
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleScope('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    scheduleScope === 'all'
                      ? 'bg-white text-blue-700 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Semua Keluarga ({scheduledItems.length})
                </button>
              </div>

              {/* Native Calendar Alarm Sync (.ics) for 100% Lock-Screen Alarms */}
              <button
                type="button"
                onClick={() => {
                  downloadCalendarIcs(medications, schedules, profiles);
                  setShowAlarmModal(true);
                }}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 rounded-xl border border-emerald-200 transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                title="Unduh jadwal ke Kalender/Alarm HP agar berdering pasti saat layar mati"
              >
                <BellRing className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                <span>Sync ke Alarm HP</span>
              </button>

              {/* WakeLock Toggle (Keep screen awake mode) */}
              <button
                type="button"
                onClick={handleToggleWakeLock}
                className={`text-xs font-semibold px-3 py-2 rounded-xl border transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer ${
                  isWakeLockActiveState
                    ? 'bg-amber-500 text-white border-amber-600'
                    : 'text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border-slate-200'
                }`}
                title={isWakeLockActiveState ? 'Layar tetap terjaga aktif' : 'Aktifkan agar layar tidak mati saat memantau obat'}
              >
                {isWakeLockActiveState ? <Eye className="w-3.5 h-3.5 text-white" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                <span className="hidden sm:inline">{isWakeLockActiveState ? 'Layar Terjaga' : 'Mode Siaga'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowUnscheduledModal(true)}
                className="text-xs font-semibold text-slate-700 hover:text-blue-700 hover:bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-blue-600" />
                <span>Dosis Ekstra</span>
              </button>
            </div>

          </div>

          {/* Quick Family Profiles Horizontal Chips */}
          <div className="pt-3 border-t border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-xs font-semibold text-slate-400 shrink-0 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              Anggota:
            </span>
            {profiles.map(p => {
              const isSel = p.id === activeProfileId;
              const medCount = scheduledItems.filter(i => i.medication.profileId === p.id).length;

              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectProfile(p.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
                    isSel 
                      ? 'bg-blue-600 text-white shadow-xs scale-102' 
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>{p.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isSel ? 'bg-white/30 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {medCount}
                  </span>
                </button>
              );
            })}
            
            {onOpenProfileModal && (
              <button
                type="button"
                onClick={onOpenProfileModal}
                className="text-xs font-bold text-blue-600 hover:text-blue-800 px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors shrink-0 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Profil</span>
              </button>
            )}
          </div>

        </div>

        {/* Time Period Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/80">
          {[
            { id: 'all', label: 'Semua Waktu', icon: Clock },
            { id: 'pagi', label: 'Pagi (05:00-11:00)', icon: Sun },
            { id: 'siang', label: 'Siang (11:00-15:00)', icon: Coffee },
            { id: 'sore', label: 'Sore (15:00-18:30)', icon: Sunset },
            { id: 'malam', label: 'Malam (18:30-23:59)', icon: Moon },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedPeriod(id as any)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedPeriod === id
                  ? 'bg-white text-slate-900 shadow-2xs border border-slate-200/80'
                  : 'text-slate-500 hover:text-slate-800 font-medium'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-blue-600" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Dose Cards List */}
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 border border-slate-200 shadow-sm text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto text-xl font-bold">
              Obat
            </div>
            <h3 className="text-base font-bold text-slate-800">
              Tidak Ada Jadwal Obat Pada Pilihan Ini
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Semua dosis obat telah selesai diminum atau belum ada jadwal pada rentang waktu ini.
            </p>
            <button
              type="button"
              onClick={onOpenAddMedicine}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors mt-2"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Jadwal Obat Baru</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item, index) => {
              const { medication, schedule, scheduledTime, status } = item;
              const mealMeta = getMealInstructionMeta(medication.mealInstruction);
              const isTaken = status === 'taken';
              const isSkipped = status === 'skipped';
              const isPending = status === 'pending';
              const isNextFocus = isPending && nextPendingDose?.schedule.id === schedule.id && nextPendingDose?.scheduledTime === scheduledTime;

              const medProfile = getProfileForMed(medication.profileId);
              const medCategory = getCategoryForMed(medication.categoryId);
              const profileTheme = medProfile ? getProfileColorClasses(medProfile.avatarColor) : null;

              return (
                <div
                  key={`${schedule.id}-${scheduledTime}-${index}`}
                  className={`bg-white p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isTaken
                      ? 'border-slate-200 shadow-2xs opacity-90'
                      : isNextFocus
                      ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md'
                      : isSkipped
                      ? 'border-slate-200 opacity-65 bg-slate-50/50'
                      : 'border-slate-200 shadow-xs hover:border-blue-300'
                  }`}
                >
                  
                  {/* Left: Details */}
                  <div className="flex items-start sm:items-center min-w-0">
                    <div className="space-y-1 min-w-0">
                      
                      {/* Member profile badge + Category badge */}
                      <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                        {medProfile && (
                          <span className={`font-bold px-2 py-0.5 rounded-md border ${profileTheme?.bg}`}>
                            {medProfile.name}
                          </span>
                        )}
                        {medCategory && (
                          <span className="font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                            {medCategory.name}
                          </span>
                        )}
                        {schedule.label && (
                          <span className="text-slate-400 font-medium">
                            • {schedule.label}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-slate-800 text-base sm:text-lg truncate leading-tight">
                          {medication.name}
                        </h3>
                        {medication.genericName && (
                          <span className="text-xs text-slate-400 font-normal italic">
                            ({medication.genericName})
                          </span>
                        )}
                      </div>

                      <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5 flex-wrap">
                        <span>{schedule.doseQuantity} {getFormLabel(medication.form)} ({medication.dosage})</span>
                        <span className="text-slate-300">•</span>
                        <span className="font-medium text-slate-700">{mealMeta.label}</span>
                        {medication.indication && (
                          <>
                            <span className="text-slate-300">•</span>
                            <span className="text-blue-700 font-medium">{medication.indication}</span>
                          </>
                        )}
                      </p>

                      {/* Low Stock Warning */}
                      {medication.currentStock <= medication.minStockThreshold && (
                        <div className="text-[11px] font-bold text-orange-600 pt-0.5">
                          Stok tersisa {medication.currentStock} {medication.stockUnit} (segera refill)
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Time, Status Badge, & Interactive Buttons */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    
                    <div className="text-left sm:text-right">
                      <p className={`text-sm font-bold ${isTaken ? 'text-slate-400' : isNextFocus ? 'text-blue-600' : 'text-slate-600'} mb-1 tabular-nums font-mono`}>
                        {scheduledTime} WIB
                      </p>

                      {isTaken && (
                        <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Sudah Diminum</span>
                        </span>
                      )}

                      {isSkipped && (
                        <span className="px-3 py-1 bg-orange-100 text-orange-800 text-xs font-bold rounded-full inline-block">
                          Dilewati
                        </span>
                      )}

                      {isPending && !isNextFocus && (
                        <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-full inline-block">
                          Mendatang
                        </span>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      {isPending && (
                        <>
                          <a
                            href={generateWhatsAppReminderLink(
                              medProfile?.name || 'Keluarga',
                              medication.name,
                              medication.dosage,
                              scheduledTime,
                              mealMeta.label
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={`Kirim Pengingat WhatsApp ke ${medProfile?.name || 'Keluarga'}`}
                            className="p-2 rounded-xl text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors inline-flex items-center gap-1 text-xs font-bold"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Ingatkan</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleOpenSkipModal(item)}
                            title="Lewati jadwal ini"
                            className="px-2.5 py-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 text-xs font-semibold transition-colors"
                          >
                            Lewati
                          </button>

                          <button
                            type="button"
                            onClick={() => onTakeDose(item)}
                            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold rounded-xl shadow-xs transition-colors focus:ring-4 focus:ring-blue-100"
                          >
                            Konfirmasi
                          </button>
                        </>
                      )}

                      {(isTaken || isSkipped) && (
                        <button
                          type="button"
                          onClick={() => onResetDose(item)}
                          title="Kembalikan status belum diminum"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                  </div>

                </div>
              );
            })}
          </div>
        )}

      </section>

      {/* Right Column (1 Col): Inventory Status & Compliance Widget */}
      <aside className="space-y-6">
        
        {/* Status Inventori Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-800">Status Stok Obat</h2>
            <span className="text-xs text-slate-400 font-medium">{relevantMedications.length} Obat</span>
          </div>

          <div className="space-y-4">
            {topInventoryMeds.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">Belum ada data obat</p>
            ) : (
              topInventoryMeds.map(med => {
                const maxStock = Math.max(med.refillAmountDefault || 30, med.currentStock);
                const percent = Math.min(100, Math.round((med.currentStock / maxStock) * 100));
                const isLow = med.currentStock <= med.minStockThreshold;
                const isEmpty = med.currentStock <= 0;

                return (
                  <div key={med.id} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700 truncate max-w-[150px]">
                        {med.name}
                      </span>
                      <span className={`font-bold tabular-nums ${isEmpty ? 'text-red-600' : isLow ? 'text-orange-600' : 'text-slate-700'}`}>
                        {med.currentStock}/{maxStock} {med.stockUnit}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isEmpty ? 'bg-red-500' : isLow ? 'bg-orange-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${Math.max(4, percent)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <button
            type="button"
            onClick={onOpenAddMedicine}
            className="w-full mt-6 py-2.5 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors shadow-2xs"
          >
            + Daftarkan Obat Baru
          </button>
        </div>

        {/* Kepatuhan Dosis Gradient Card */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-6 rounded-2xl shadow-md text-white relative overflow-hidden">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-base font-bold">Kepatuhan Minum Obat</h2>
            <Sparkles className="w-4 h-4 text-blue-200" />
          </div>
          <p className="text-xs text-blue-100/90 mb-4">
            {scheduleScope === 'active' ? `Profil: ${activeProfile.name}` : 'Semua Anggota Keluarga'}
          </p>

          {/* 7-Bar Visualization */}
          <div className="flex items-end justify-between h-20 mb-4 px-1">
            <div className="w-3.5 bg-white/20 h-[65%] rounded-t-md" title="Hari 1" />
            <div className="w-3.5 bg-white/40 h-[80%] rounded-t-md" title="Hari 2" />
            <div className="w-3.5 bg-white/30 h-[70%] rounded-t-md" title="Hari 3" />
            <div className="w-3.5 bg-white/60 h-[90%] rounded-t-md" title="Hari 4" />
            <div className="w-3.5 bg-white/40 h-[75%] rounded-t-md" title="Hari 5" />
            <div className="w-3.5 bg-white/80 h-[95%] rounded-t-md" title="Hari 6" />
            <div 
              className="w-3.5 bg-white h-full rounded-t-md shadow-xs" 
              title="Hari Ini"
              style={{ height: `${Math.max(25, adherencePercent)}%` }} 
            />
          </div>

          <div className="flex justify-between items-center pt-2 border-t border-white/15">
            <div>
              <span className="text-3xl font-extrabold tabular-nums tracking-tight">
                {adherencePercent}%
              </span>
            </div>
            <span className="text-xs px-2.5 py-1 bg-white/20 rounded-lg font-bold backdrop-blur-xs">
              {adherencePercent >= 80 ? 'Sangat Baik' : adherencePercent >= 50 ? 'Cukup Baik' : 'Perlu Ditingkatkan'}
            </span>
          </div>
        </div>

      </aside>

      {/* Skip Reason Modal */}
      {activeSkipModalItem && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Lewati Dosis: {activeSkipModalItem.medication.name}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Pilih atau tuliskan alasan mengapa dosis ini dilewati untuk pencatatan riwayat medis.
              </p>
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-1.5">
                {['Sedang Puasa', 'Gejala Mereda', 'Lupa Bawa Obat', 'Efek Samping / Mual', 'Disarankan Dokter'].map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSkipReasonInput(r)}
                    className={`p-2 text-xs text-left rounded-xl border transition-colors ${
                      skipReasonInput === r
                        ? 'bg-blue-50 border-blue-500 text-blue-800 font-bold'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={skipReasonInput}
                onChange={(e) => setSkipReasonInput(e.target.value)}
                placeholder="Tulis alasan khusus lainnya..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveSkipModalItem(null)}
                className="px-3.5 py-2 text-xs text-slate-600 hover:text-slate-800 font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmSkip}
                className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-xs transition-colors"
              >
                Konfirmasi Lewati
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unscheduled Dose Modal (Minum Di Luar Jadwal / PRN) */}
      {showUnscheduledModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleLogUnscheduled} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Catat Konsumsi Obat Ekstra (PRN)
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Catat konsumsi obat pereda gejala mendadak (misal: obat sakit kepala atau maag saat kambuh).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowUnscheduledModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1"
              >
                X
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Pilih Obat:
                </label>
                <select
                  required
                  value={unscheduledMedId}
                  onChange={(e) => setUnscheduledMedId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">-- Pilih Obat --</option>
                  {medications.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.name} (Sisa stok: {m.currentStock} {m.stockUnit})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Jumlah Dosis Diminum:
                </label>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={unscheduledQty}
                  onChange={(e) => setUnscheduledQty(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Alasan / Keluhan:
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Sakit kepala kambuh mendadak..."
                  value={unscheduledNote}
                  onChange={(e) => setUnscheduledNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowUnscheduledModal(false)}
                className="px-4 py-2 text-xs text-slate-600 hover:text-slate-800 font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={!unscheduledMedId}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition-colors"
              >
                Simpan Konsumsi Dosis
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sync Alarm HP Helper Modal */}
      {showAlarmModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center space-x-3 pb-3 border-b border-slate-100">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-xs">
                <BellRing className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Alarm HP Berhasil Dibuat!
                </h3>
                <p className="text-xs text-slate-500">
                  Jadwal obat otomatis masuk ke Kalender & Jam HP
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-900 space-y-2 leading-relaxed">
              <p className="font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Berkas Alarm (<code>.ics</code>) Sedang Diunduh ke HP Anda</span>
              </p>
              <ol className="list-decimal list-inside space-y-1 text-[11px] text-emerald-800 pt-1">
                <li>Buka file <b>Alarm-Jadwal-Obat-MedLog.ics</b> yang baru terunduh di notifikasi HP Anda.</li>
                <li>Pilih <b>"Tambahkan Semua ke Kalender / Alarm"</b>.</li>
                <li>HP Anda akan otomatis <b>berdering dan memunculkan alarm layar kunci (Lock Screen)</b> tepat waktu setiap hari, bahkan tanpa perlu membuka aplikasi!</li>
              </ol>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowAlarmModal(false)}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                Saya Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
