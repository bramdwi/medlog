import React, { useState } from 'react';
import { 
  BellRing, 
  Check, 
  Clock, 
  X, 
  AlertCircle, 
  ChevronRight,
  PackageCheck
} from 'lucide-react';
import { ScheduledDoseItem } from '../types';
import { getMealInstructionMeta, getFormLabel, getColorTheme } from '../utils/helpers';

interface ActiveReminderModalProps {
  activeDose: ScheduledDoseItem | null;
  onClose: () => void;
  onTakeDose: (dose: ScheduledDoseItem) => void;
  onSkipDose: (dose: ScheduledDoseItem, reason: string) => void;
  onSnooze: (dose: ScheduledDoseItem, minutes: number) => void;
}

export const ActiveReminderModal: React.FC<ActiveReminderModalProps> = ({
  activeDose,
  onClose,
  onTakeDose,
  onSkipDose,
  onSnooze,
}) => {
  const [showSkipReason, setShowSkipReason] = useState(false);
  const [skipReason, setSkipReason] = useState('');

  if (!activeDose) return null;

  const { medication, schedule, scheduledTime } = activeDose;
  const mealMeta = getMealInstructionMeta(medication.mealInstruction);
  const colorTheme = getColorTheme(medication.color);

  const handleTake = () => {
    onTakeDose(activeDose);
    onClose();
  };

  const handleSkipConfirm = () => {
    onSkipDose(activeDose, skipReason || 'Dilewati pengguna');
    setShowSkipReason(false);
    setSkipReason('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Alert Strip */}
        <div className="bg-blue-600 text-white p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <span className="p-2 rounded-xl bg-white/20 backdrop-blur text-white animate-bounce">
                <BellRing className="w-5 h-5" />
              </span>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-100">
                  Waktunya Minum Obat!
                </span>
                <p className="text-lg font-extrabold text-white leading-tight">
                  Pukul {scheduledTime} WIB
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Medicine Details Card */}
        <div className="p-6 space-y-4">
          
          <div className="min-w-0">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-bold text-slate-900 truncate">
                  {medication.name}
                </h3>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                  {getFormLabel(medication.form)}
                </span>
              </div>

              {medication.genericName && (
                <p className="text-xs text-slate-500 italic mt-0.5">
                  ({medication.genericName})
                </p>
              )}

              {medication.indication && (
                <p className="text-xs font-semibold text-blue-700 mt-1">
                  {medication.indication}
                </p>
              )}
            </div>
          </div>

          {/* Dosage & Quantity */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Takaran Dosis:</span>
              <span className="font-bold text-slate-800 text-sm">
                {schedule.doseQuantity}x dosis ({medication.dosage})
              </span>
            </div>

            {/* Meal Instruction */}
            <div className="pt-2 border-t border-slate-200/70 flex items-start gap-2">
              <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                v
              </div>
              <div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-md border ${mealMeta.badgeBg}`}>
                  {mealMeta.label}
                </span>
                <p className="text-[11px] text-slate-500 mt-1">
                  {mealMeta.description}
                </p>
              </div>
            </div>

            {/* Current Stock info */}
            <div className="pt-2 border-t border-slate-200/70 flex justify-between items-center text-xs">
              <span className="text-slate-500 flex items-center gap-1 font-medium">
                <PackageCheck className="w-3.5 h-3.5 text-slate-400" />
                Sisa Stok Tersedia:
              </span>
              <span className={`font-bold tabular-nums ${medication.currentStock <= medication.minStockThreshold ? 'text-orange-600' : 'text-slate-700'}`}>
                {medication.currentStock} {medication.stockUnit}
              </span>
            </div>

            {medication.notes && (
              <div className="pt-2 border-t border-slate-200/70 text-[11px] text-slate-600 bg-blue-50/50 p-2.5 rounded-lg border border-blue-100">
                <span className="font-bold text-blue-800">Catatan: </span>
                {medication.notes}
              </div>
            )}
          </div>

          {/* Skip Reason Input form if opened */}
          {showSkipReason ? (
            <div className="p-3.5 rounded-xl bg-orange-50 border border-orange-200 space-y-2">
              <label className="block text-xs font-bold text-orange-900">
                Alasan Melewati Obat Ini:
              </label>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {['Sedang puasa', 'Perut perih', 'Lupa bawa obat', 'Instruksi dokter'].map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSkipReason(r)}
                    className={`p-2 text-left rounded-lg border transition-colors ${
                      skipReason === r 
                        ? 'bg-orange-600 text-white border-orange-600 font-bold' 
                        : 'bg-white text-slate-700 border-orange-200 hover:bg-orange-100 font-medium'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={skipReason}
                onChange={(e) => setSkipReason(e.target.value)}
                placeholder="Atau tulis alasan lain..."
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-orange-300 bg-white focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
              />
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowSkipReason(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-800 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSkipConfirm}
                  className="px-3 py-1.5 text-xs font-bold bg-orange-600 hover:bg-orange-700 active:bg-orange-800 text-white rounded-xl shadow-2xs"
                >
                  Simpan Status Dilewati
                </button>
              </div>
            </div>
          ) : null}

          {/* Primary Action Buttons */}
          <div className="space-y-2 pt-2">
            <button
              id="btn-confirm-take-dose"
              type="button"
              onClick={handleTake}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-sm shadow-md transition-all focus:ring-4 focus:ring-blue-100"
            >
              <Check className="w-5 h-5" />
              <span>Sudah Diminum Sekarang</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onSnooze(activeDose, 10);
                  onClose();
                }}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 active:bg-slate-100 text-slate-700 text-xs font-bold transition-colors"
              >
                <Clock className="w-4 h-4 text-slate-500" />
                <span>Tunda 10 Menit</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSkipReason(true)}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-200 hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-slate-600 text-xs font-bold transition-colors"
              >
                <AlertCircle className="w-4 h-4 text-slate-400" />
                <span>Lewati Dosis</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
