import React, { useState } from 'react';
import { 
  Calendar, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  TrendingUp, 
  Award, 
  Filter, 
  Printer, 
  ChevronLeft, 
  ChevronRight, 
  Trash2,
  FileText,
  Clock,
  Sparkles,
  Users,
  Tag,
  Download
} from 'lucide-react';
import { DoseLog, Medication, DoseSchedule, UserProfile, MedicationCategory } from '../types';
import { 
  formatIndonesianDate, 
  getTodayDateString, 
  getColorTheme, 
  calculateAdherence,
  getMealInstructionMeta,
  getProfileColorClasses,
  getFormLabel
} from '../utils/helpers';

interface HistoryAnalyticsProps {
  logs: DoseLog[];
  medications: Medication[];
  schedules: DoseSchedule[];
  profiles: UserProfile[];
  categories: MedicationCategory[];
  activeProfileId: string;
  onDeleteLog: (logId: string) => void;
  onSelectProfile?: (profileId: string) => void;
}

export const HistoryAnalytics: React.FC<HistoryAnalyticsProps> = ({
  logs,
  medications,
  schedules,
  profiles,
  categories,
  activeProfileId,
  onDeleteLog,
  onSelectProfile,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString());
  const [selectedProfileScope, setSelectedProfileScope] = useState<string>('active'); // 'active' | 'all' | specific profileId
  const [statusFilter, setStatusFilter] = useState<'all' | 'taken' | 'skipped' | 'missed'>('all');
  const [showDoctorReport, setShowDoctorReport] = useState(false);
  const [reportProfileId, setReportProfileId] = useState<string>(activeProfileId);

  const activeProfile = profiles.find(p => p.id === activeProfileId) || profiles[0] || {
    id: 'profile-1',
    name: 'Pengguna',
    relationship: 'Saya',
    avatarColor: 'blue',
    avatarEmoji: 'M',
  };

  const targetProfileId = selectedProfileScope === 'active' 
    ? activeProfileId 
    : selectedProfileScope === 'all' 
      ? null 
      : selectedProfileScope;

  // Filter scoped medications and schedules
  const scopedMedications = medications.filter(m => {
    if (targetProfileId && m.profileId !== targetProfileId) return false;
    return true;
  });

  const scopedMedIds = new Set(scopedMedications.map(m => m.id));
  const scopedSchedules = schedules.filter(s => scopedMedIds.has(s.medicationId));
  const scopedLogs = logs.filter(l => scopedMedIds.has(l.medicationId));

  // Adherence calculation for 7 days & 30 days
  const weeklyStats = calculateAdherence(scopedLogs, scopedSchedules, 7);
  const monthlyStats = calculateAdherence(scopedLogs, scopedSchedules, 30);

  // Filter logs for selected date & scope
  const dateLogs = scopedLogs
    .filter(l => l.scheduledDate === selectedDate)
    .filter(l => (statusFilter === 'all' ? true : l.status === statusFilter))
    .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));

  const handlePrevDay = () => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    date.setDate(date.getDate() - 1);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    setSelectedDate(`${yyyy}-${mm}-${dd}`);
  };

  const handleNextDay = () => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    date.setDate(date.getDate() + 1);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    setSelectedDate(`${yyyy}-${mm}-${dd}`);
  };

  const handlePrint = () => {
    window.print();
  };

  const getProfileForMed = (profileId?: string): UserProfile | undefined => {
    if (!profileId) return undefined;
    return profiles.find(p => p.id === profileId);
  };

  const getCategoryForMed = (categoryId?: string): MedicationCategory | undefined => {
    if (!categoryId) return undefined;
    return categories.find(c => c.id === categoryId);
  };

  // Report Profile Specific Data
  const reportTargetProfile = profiles.find(p => p.id === reportProfileId) || activeProfile;
  const reportMedications = medications.filter(m => m.profileId === reportProfileId);
  const reportMedIds = new Set(reportMedications.map(m => m.id));
  const reportSchedules = schedules.filter(s => reportMedIds.has(s.medicationId));
  const reportLogs = logs.filter(l => reportMedIds.has(l.medicationId));
  const reportWeeklyStats = calculateAdherence(reportLogs, reportSchedules, 7);
  const reportMonthlyStats = calculateAdherence(reportLogs, reportSchedules, 30);

  return (
    <div className="space-y-6">
      
      {/* Top Scope & Profile Selector Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1 shrink-0">
            <Users className="w-3.5 h-3.5 text-blue-600" />
            Riwayat Anggota:
          </span>
          <button
            type="button"
            onClick={() => setSelectedProfileScope('active')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
              selectedProfileScope === 'active'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Profil Aktif ({activeProfile.name})
          </button>
          <button
            type="button"
            onClick={() => setSelectedProfileScope('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
              selectedProfileScope === 'all'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Semua Keluarga ({logs.length} Log)
          </button>
          {profiles.map(p => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedProfileScope(p.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                selectedProfileScope === p.id
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <span>{p.avatarEmoji || 'U'}</span>
              <span>{p.name}</span>
            </button>
          ))}
        </div>

        <div>
          <button
            type="button"
            onClick={() => {
              setReportProfileId(activeProfileId);
              setShowDoctorReport(true);
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold shadow-xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Rekam Medis Dokter</span>
          </button>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Weekly Adherence Rate */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Kepatuhan 7 Hari Terakhir
            </span>
            <h3 className="text-3xl font-extrabold text-blue-600 mt-1 tabular-nums">
              {weeklyStats.percentage}%
            </h3>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              {weeklyStats.totalTaken} dari {weeklyStats.totalScheduled} dosis terjadwal
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Monthly Adherence */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Kepatuhan 30 Hari
            </span>
            <h3 className="text-3xl font-extrabold text-slate-800 mt-1 tabular-nums">
              {monthlyStats.percentage}%
            </h3>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              {monthlyStats.totalTaken} dari {monthlyStats.totalScheduled} dosis diminum
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center text-green-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        {/* Total Logged Events */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Catatan Dosis
            </span>
            <h3 className="text-3xl font-extrabold text-slate-800 mt-1 tabular-nums">
              {scopedLogs.length}
            </h3>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              {scopedLogs.filter(l => l.status === 'taken').length} sukses, {scopedLogs.filter(l => l.status === 'skipped').length} dilewati
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
            <FileText className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Daily Timeline Viewer */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        
        {/* Date Navigator Bar */}
        <div className="p-5 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handlePrevDay}
              className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 shadow-2xs transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center space-x-2">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
              <span className="text-xs text-slate-500 font-medium hidden md:inline">
                ({formatIndonesianDate(selectedDate)})
              </span>
            </div>

            <button
              type="button"
              onClick={handleNextDay}
              className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 shadow-2xs transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {selectedDate !== getTodayDateString() && (
              <button
                type="button"
                onClick={() => setSelectedDate(getTodayDateString())}
                className="px-3 py-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl border border-blue-200 transition-colors"
              >
                Hari Ini
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'all', label: 'Semua Status' },
              { id: 'taken', label: 'Diminum' },
              { id: 'skipped', label: 'Dilewati' },
            ].map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setStatusFilter(id as any)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  statusFilter === id
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

        </div>

        {/* Logs List */}
        <div className="p-5">
          {dateLogs.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto text-xl font-bold">
                Kalender
              </div>
              <h4 className="text-sm font-bold text-slate-800">
                Belum Ada Catatan Riwayat Pada Tanggal Ini
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Riwayat otomatis tercatat saat Anda menandai obat sebagai diminum atau dilewati pada menu Jadwal.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {dateLogs.map(log => {
                const med = medications.find(m => m.id === log.medicationId);
                const isTaken = log.status === 'taken';
                const isSkipped = log.status === 'skipped';
                const profile = med ? getProfileForMed(med.profileId) : undefined;
                const category = med ? getCategoryForMed(med.categoryId) : undefined;
                const profileStyle = profile ? getProfileColorClasses(profile.avatarColor) : null;

                return (
                  <div
                    key={log.id}
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isTaken ? 'bg-white border-slate-200 shadow-2xs' : 'bg-slate-50/70 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="text-center shrink-0">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-extrabold text-slate-800 font-mono block">
                          {log.scheduledTime}
                        </span>
                      </div>

                      <div className="space-y-1">
                        {/* Member & Category Badges */}
                        <div className="flex items-center gap-1.5 text-[10px] flex-wrap">
                          {profile && (
                            <span className={`font-bold px-1.5 py-0.2 rounded border flex items-center gap-1 ${profileStyle?.bg}`}>
                              <span>{profile.avatarEmoji || 'U'}</span>
                              <span>{profile.name}</span>
                            </span>
                          )}
                          {category && (
                            <span className="font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded flex items-center gap-1">
                              <span>{category.iconEmoji || 'Tag'}</span>
                              <span>{category.name}</span>
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-blue-600" />
                          <h5 className="text-sm font-bold text-slate-900">
                            {med ? med.name : 'Obat'}
                          </h5>
                          <span className="text-xs text-slate-500">
                            ({log.quantityTaken || 1} dosis)
                          </span>
                        </div>

                        {isTaken && (
                          <div className="flex items-center gap-1 text-xs text-green-700 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>
                              Diminum pada{' '}
                              {log.actualTime
                                ? new Date(log.actualTime).toLocaleTimeString('id-ID', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })
                                : log.scheduledTime}{' '}
                              WIB
                            </span>
                          </div>
                        )}

                        {isSkipped && (
                          <div className="text-xs text-orange-800 font-medium">
                            <span className="font-semibold">Dilewati: </span>
                            {log.reason || 'Tidak ada alasan khusus'}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <span
                        className={`text-[11px] font-bold px-3 py-1 rounded-full ${
                          isTaken
                            ? 'bg-green-100 text-green-800 border border-green-200'
                            : 'bg-orange-100 text-orange-800 border border-orange-200'
                        }`}
                      >
                        {isTaken ? 'Selesai Diminum' : 'Dilewati'}
                      </span>

                      <button
                        type="button"
                        onClick={() => onDeleteLog(log.id)}
                        title="Hapus rekaman riwayat ini"
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Doctor Report Printable Modal */}
      {showDoctorReport && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[90vh] overflow-y-auto">
            
            {/* Header with Print buttons */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4 gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
                    M
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Ringkasan Rekam Medis Pasien
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  MedLog Family Health • Dihasilkan pada: {formatIndonesianDate(getTodayDateString())}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak Dokumen</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowDoctorReport(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                >
                  X
                </button>
              </div>
            </div>

            {/* Patient Selector Filter */}
            <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-blue-600" />
                Pilih Anggota Keluarga:
              </span>
              <select
                value={reportProfileId}
                onChange={(e) => setReportProfileId(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-slate-800 focus:ring-2 focus:ring-blue-500"
              >
                {profiles.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.avatarEmoji || 'U'} {p.name} ({p.relationship})
                  </option>
                ))}
              </select>
            </div>

            {/* Content for Doctor Review */}
            <div className="space-y-6 text-xs text-slate-700">
              
              {/* Patient Profile Card */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 text-2xl flex items-center justify-center">
                    {reportTargetProfile.avatarEmoji || 'U'}
                  </div>
                  <div>
                    <h4 className="text-base font-extrabold text-slate-900">
                      {reportTargetProfile.name}
                    </h4>
                    <p className="text-xs text-slate-500">
                      Hubungan: {reportTargetProfile.relationship} {reportTargetProfile.notes && `• Catatan: ${reportTargetProfile.notes}`}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {reportMedications.length} Resep Terdaftar
                  </span>
                </div>
              </div>

              {/* Adherence Summary */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <span className="text-slate-500 block">Kepatuhan 7 Hari:</span>
                  <span className="text-lg font-bold text-blue-700">{reportWeeklyStats.percentage}%</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Kepatuhan 30 Hari:</span>
                  <span className="text-lg font-bold text-blue-700">{reportMonthlyStats.percentage}%</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Total Dosis Terjadwal:</span>
                  <span className="text-lg font-bold text-slate-800">{reportWeeklyStats.totalScheduled} dosis</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Dosis Terlaksana:</span>
                  <span className="text-lg font-bold text-green-700">
                    {reportWeeklyStats.totalTaken} dosis
                  </span>
                </div>
              </div>

              {/* Active Prescriptions Table */}
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2">
                  Daftar Resep & Jadwal Terdaftar
                </h4>
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-100 text-slate-800 font-semibold border-b border-slate-200 text-[11px]">
                      <tr>
                        <th className="p-2.5">Nama Obat & Kandungan</th>
                        <th className="p-2.5">Kategori</th>
                        <th className="p-2.5">Bentuk & Dosis</th>
                        <th className="p-2.5">Aturan Makan</th>
                        <th className="p-2.5">Jadwal Minum</th>
                        <th className="p-2.5">Sisa Stok</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs">
                      {reportMedications.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-4 text-center text-slate-400 italic">
                            Belum ada resep obat terdaftar untuk anggota keluarga ini.
                          </td>
                        </tr>
                      ) : (
                        reportMedications.map(med => {
                          const medSchedules = schedules.filter(s => s.medicationId === med.id);
                          const cat = getCategoryForMed(med.categoryId);
                          return (
                            <tr key={med.id}>
                              <td className="p-2.5 font-bold text-slate-900">
                                {med.name}
                                {med.genericName && (
                                  <span className="block text-[11px] font-normal text-slate-500">
                                    ({med.genericName})
                                  </span>
                                )}
                                {med.indication && (
                                  <span className="block text-[10px] text-blue-700 font-medium">
                                    Untuk: {med.indication}
                                  </span>
                                )}
                              </td>
                              <td className="p-2.5">
                                {cat ? (
                                  <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                                    <span>{cat.iconEmoji || 'Tag'}</span>
                                    <span>{cat.name}</span>
                                  </span>
                                ) : (
                                  <span className="text-slate-400">-</span>
                                )}
                              </td>
                              <td className="p-2.5">
                                {getFormLabel(med.form)} - {med.dosage}
                              </td>
                              <td className="p-2.5">
                                {getMealInstructionMeta(med.mealInstruction).label}
                              </td>
                              <td className="p-2.5 font-mono font-bold">
                                {medSchedules.map(s => s.time).join(', ')} WIB
                              </td>
                              <td className="p-2.5 font-semibold">
                                {med.currentStock} {med.stockUnit}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

            <div className="pt-4 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setShowDoctorReport(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
              >
                Tutup
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
