import React, { useState, useEffect } from 'react';
import { 
  X, 
  Plus, 
  Trash2, 
  Clock, 
  Package, 
  Pill, 
  Check,
  Users,
  Tag,
  FolderPlus
} from 'lucide-react';
import { Medication, DoseSchedule, MedicationForm, MealInstruction, UserProfile, MedicationCategory } from '../types';
import { getColorTheme, getProfileColorClasses } from '../utils/helpers';

interface MedicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    medicationData: Partial<Medication>, 
    schedulesData: Array<{ time: string; label: string; quantity: number }>
  ) => void;
  initialMedication?: Medication | null;
  initialSchedules?: DoseSchedule[];
  profiles: UserProfile[];
  categories: MedicationCategory[];
  activeProfileId: string;
  onOpenCategoryManager?: () => void;
}

export const MedicationModal: React.FC<MedicationModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialMedication,
  initialSchedules = [],
  profiles,
  categories,
  activeProfileId,
  onOpenCategoryManager,
}) => {
  const [profileId, setProfileId] = useState(activeProfileId || (profiles[0]?.id ?? 'profile-1'));
  const [categoryId, setCategoryId] = useState<string>(categories[0]?.id || '');
  const [name, setName] = useState('');
  const [genericName, setGenericName] = useState('');
  const [form, setForm] = useState<MedicationForm>('tablet');
  const [dosage, setDosage] = useState('1 tablet');
  const [mealInstruction, setMealInstruction] = useState<MealInstruction>('sesudah_makan');
  const [indication, setIndication] = useState('');
  const [notes, setNotes] = useState('');
  const [color, setColor] = useState('blue');
  const [currentStock, setCurrentStock] = useState<number>(30);
  const [stockUnit, setStockUnit] = useState('tablet');
  const [minStockThreshold, setMinStockThreshold] = useState<number>(7);
  const [expiryDate, setExpiryDate] = useState('');
  const [refillAmountDefault, setRefillAmountDefault] = useState<number>(30);

  // Time schedules
  const [timeSlots, setTimeSlots] = useState<Array<{ id: string; time: string; label: string; quantity: number }>>([
    { id: '1', time: '08:00', label: 'Pagi', quantity: 1 },
  ]);

  useEffect(() => {
    if (initialMedication) {
      setProfileId(initialMedication.profileId || activeProfileId || profiles[0]?.id);
      setCategoryId(initialMedication.categoryId || categories[0]?.id || '');
      setName(initialMedication.name);
      setGenericName(initialMedication.genericName || '');
      setForm(initialMedication.form);
      setDosage(initialMedication.dosage);
      setMealInstruction(initialMedication.mealInstruction);
      setIndication(initialMedication.indication || '');
      setNotes(initialMedication.notes || '');
      setColor(initialMedication.color || 'blue');
      setCurrentStock(initialMedication.currentStock);
      setStockUnit(initialMedication.stockUnit);
      setMinStockThreshold(initialMedication.minStockThreshold);
      setExpiryDate(initialMedication.expiryDate || '');
      setRefillAmountDefault(initialMedication.refillAmountDefault || 30);

      if (initialSchedules && initialSchedules.length > 0) {
        setTimeSlots(
          initialSchedules.map(s => ({
            id: s.id,
            time: s.time,
            label: s.label || 'Jadwal',
            quantity: s.doseQuantity || 1,
          }))
        );
      }
    } else {
      // Reset defaults for new medication
      setProfileId(activeProfileId || profiles[0]?.id || 'profile-1');
      setCategoryId(categories[0]?.id || '');
      setName('');
      setGenericName('');
      setForm('tablet');
      setDosage('1 tablet');
      setMealInstruction('sesudah_makan');
      setIndication('');
      setNotes('');
      setColor('blue');
      setCurrentStock(30);
      setStockUnit('tablet');
      setMinStockThreshold(7);
      setExpiryDate('');
      setRefillAmountDefault(30);
      setTimeSlots([{ id: 'slot-1', time: '08:00', label: 'Pagi', quantity: 1 }]);
    }
  }, [initialMedication, initialSchedules, isOpen, activeProfileId, profiles, categories]);

  if (!isOpen) return null;

  const handleApplyPreset = (frequency: number) => {
    if (frequency === 1) {
      setTimeSlots([{ id: '1', time: '07:00', label: 'Pagi', quantity: 1 }]);
    } else if (frequency === 2) {
      setTimeSlots([
        { id: '1', time: '07:00', label: 'Pagi', quantity: 1 },
        { id: '2', time: '19:00', label: 'Malam', quantity: 1 },
      ]);
    } else if (frequency === 3) {
      setTimeSlots([
        { id: '1', time: '07:00', label: 'Pagi', quantity: 1 },
        { id: '2', time: '13:00', label: 'Siang', quantity: 1 },
        { id: '3', time: '21:00', label: 'Malam', quantity: 1 },
      ]);
    } else if (frequency === 4) {
      setTimeSlots([
        { id: '1', time: '06:00', label: 'Pagi', quantity: 1 },
        { id: '2', time: '12:00', label: 'Siang', quantity: 1 },
        { id: '3', time: '18:00', label: 'Sore', quantity: 1 },
        { id: '4', time: '23:00', label: 'Malam', quantity: 1 },
      ]);
    }
  };

  const handleAddTimeSlot = () => {
    setTimeSlots(prev => [
      ...prev,
      { id: `slot-${Date.now()}`, time: '12:00', label: 'Jadwal', quantity: 1 },
    ]);
  };

  const handleRemoveTimeSlot = (id: string) => {
    if (timeSlots.length <= 1) return;
    setTimeSlots(prev => prev.filter(s => s.id !== id));
  };

  const handleTimeSlotChange = (id: string, field: 'time' | 'label' | 'quantity', val: any) => {
    setTimeSlots(prev =>
      prev.map(s => (s.id === id ? { ...s, [field]: val } : s))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave(
      {
        profileId,
        categoryId: categoryId || undefined,
        name: name.trim(),
        genericName: genericName.trim() || undefined,
        form,
        dosage: dosage.trim(),
        mealInstruction,
        indication: indication.trim() || undefined,
        notes: notes.trim() || undefined,
        color,
        currentStock: Number(currentStock) || 0,
        stockUnit: stockUnit.trim() || 'tablet',
        minStockThreshold: Number(minStockThreshold) || 5,
        expiryDate: expiryDate || undefined,
        refillAmountDefault: Number(refillAmountDefault) || 30,
        isActive: true,
      },
      timeSlots.map(t => ({
        time: t.time,
        label: t.label,
        quantity: Number(t.quantity) || 1,
      }))
    );

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800 leading-tight">
                {initialMedication ? 'Edit Data Obat & Jadwal' : 'Tambah Obat & Jadwal Baru'}
              </h2>
              <p className="text-xs text-slate-500">
                Atur profil anggota keluarga, kategori obat, dosis, stok, dan jadwal pengingat.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form id="medication-form" onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-1">
          
          {/* Section 0: Profile & Category Assignment */}
          <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              
              {/* Profil Anggota Keluarga */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                  Profil Anggota Keluarga <span className="text-red-500">*</span>
                </label>
                <select
                  value={profileId}
                  onChange={(e) => setProfileId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                >
                  {profiles.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.avatarEmoji || 'U'} {p.name} ({p.relationship})
                    </option>
                  ))}
                </select>
              </div>

              {/* Kategori Obat */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-blue-600" />
                    Kategori Obat
                  </label>
                  {onOpenCategoryManager && (
                    <button
                      type="button"
                      onClick={onOpenCategoryManager}
                      className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-0.5"
                    >
                      <Plus className="w-3 h-3" />
                      Kategori Baru
                    </button>
                  )}
                </div>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                >
                  <option value="">-- Tanpa Kategori Khusus --</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.iconEmoji || 'Tag'} {c.name}
                    </option>
                  ))}
                </select>
              </div>

            </div>
          </div>

          {/* Section 1: Basic Information */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
              <Pill className="w-4 h-4" />
              1. Informasi Obat & Dosis
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              
              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Nama Obat / Merk <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Amlodipine, Panadol..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Kandungan Generik (Opsional)
                </label>
                <input
                  type="text"
                  value={genericName}
                  onChange={(e) => setGenericName(e.target.value)}
                  placeholder="Contoh: Paracetamol 500mg..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Bentuk Sediaan
                </label>
                <select
                  value={form}
                  onChange={(e) => setForm(e.target.value as MedicationForm)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                >
                  <option value="tablet">Tablet</option>
                  <option value="kapsul">Kapsul</option>
                  <option value="sirup">Sirup / Cair</option>
                  <option value="tetes">Obat Tetes</option>
                  <option value="salep">Salep / Krim</option>
                  <option value="injeksi">Suntik / Injeksi</option>
                  <option value="sachet">Sachet / Serbuk</option>
                  <option value="inhaler">Inhaler</option>
                  <option value="lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Takaran / Dosis Per Minum
                </label>
                <input
                  type="text"
                  required
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  placeholder="Contoh: 1 tablet (500mg), 10 ml..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Aturan / Waktu Makan
                </label>
                <select
                  value={mealInstruction}
                  onChange={(e) => setMealInstruction(e.target.value as MealInstruction)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                >
                  <option value="sesudah_makan">Sesudah Makan (15-30 mnt)</option>
                  <option value="sebelum_makan">Sebelum Makan (30-60 mnt)</option>
                  <option value="bersama_makan">Bersama Makanan</option>
                  <option value="perut_kosong">Saat Perut Kosong</option>
                  <option value="bebas">Bebas / Kapan Saja</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Indikasi / Manfaat Obat
                </label>
                <input
                  type="text"
                  value={indication}
                  onChange={(e) => setIndication(e.target.value)}
                  placeholder="Contoh: Tekanan Darah, Demam, Asam Lambung..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

            </div>

            {/* Color Accent Picker */}
            <div>
              <label className="block font-semibold text-slate-800 text-xs mb-1.5">
                Pilih Warna Label Obat:
              </label>
              <div className="flex items-center gap-2">
                {[
                  { id: 'blue', bg: 'bg-blue-600' },
                  { id: 'emerald', bg: 'bg-emerald-600' },
                  { id: 'teal', bg: 'bg-teal-600' },
                  { id: 'indigo', bg: 'bg-indigo-600' },
                  { id: 'purple', bg: 'bg-purple-600' },
                  { id: 'rose', bg: 'bg-rose-600' },
                  { id: 'amber', bg: 'bg-amber-600' },
                ].map(c => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColor(c.id)}
                    className={`w-7 h-7 rounded-full ${c.bg} flex items-center justify-center text-white transition-transform ${
                      color === c.id ? 'ring-3 ring-offset-2 ring-slate-800 scale-110' : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    {color === c.id && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-800 text-xs mb-1">
                Catatan Khusus / Anjuran Dokter (Opsional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Habiskan antibiotik sampai tuntas, hindari minum kopi saat konsumsi..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Section 2: Daily Schedule & Notification Reminders */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                2. Pengaturan Jadwal Minum Harian
              </h3>

              {/* Quick Frequency Presets */}
              <div className="flex items-center gap-1">
                <span className="text-[11px] text-slate-400 mr-1 hidden sm:inline">Frekuensi:</span>
                {[1, 2, 3, 4].map(freq => (
                  <button
                    key={freq}
                    type="button"
                    onClick={() => handleApplyPreset(freq)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 transition-colors"
                  >
                    {freq}x
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {timeSlots.map((slot, index) => (
                <div
                  key={slot.id}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <span className="text-xs font-bold text-slate-500 w-6 text-center">
                    #{index + 1}
                  </span>

                  {/* Time picker */}
                  <input
                    type="time"
                    required
                    value={slot.time}
                    onChange={(e) => handleTimeSlotChange(slot.id, 'time', e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs sm:text-sm font-mono font-bold bg-white focus:ring-2 focus:ring-blue-500"
                  />

                  {/* Label */}
                  <input
                    type="text"
                    placeholder="Label (Pagi, Siang, Malam...)"
                    value={slot.label}
                    onChange={(e) => handleTimeSlotChange(slot.id, 'label', e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white focus:ring-2 focus:ring-blue-500"
                  />

                  {/* Quantity */}
                  <div className="flex items-center gap-1 text-xs">
                    <span className="text-slate-500">Qty:</span>
                    <input
                      type="number"
                      min="0.5"
                      step="0.5"
                      value={slot.quantity}
                      onChange={(e) => handleTimeSlotChange(slot.id, 'quantity', Number(e.target.value))}
                      className="w-14 px-2 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-center bg-white"
                    />
                  </div>

                  {/* Remove Button */}
                  <button
                    type="button"
                    onClick={() => handleRemoveTimeSlot(slot.id)}
                    disabled={timeSlots.length <= 1}
                    className={`p-1.5 rounded-lg transition-colors ${
                      timeSlots.length <= 1
                        ? 'text-slate-300 cursor-not-allowed'
                        : 'text-slate-400 hover:text-red-600 hover:bg-red-50'
                    }`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={handleAddTimeSlot}
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border-2 border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50/40 text-xs font-bold text-blue-700 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Jam Minum Lainnya</span>
              </button>
            </div>
          </div>

          {/* Section 3: Stock Inventory & Thresholds */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
              <Package className="w-4 h-4" />
              3. Pelacakan Stok & Peringatan Habis
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              
              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Stok Saat Ini
                </label>
                <input
                  type="number"
                  min="0"
                  value={currentStock}
                  onChange={(e) => setCurrentStock(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Satuan Stok
                </label>
                <input
                  type="text"
                  value={stockUnit}
                  onChange={(e) => setStockUnit(e.target.value)}
                  placeholder="tablet, kapsul, ml, botol..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Batas Peringatan Menipis
                </label>
                <input
                  type="number"
                  min="1"
                  value={minStockThreshold}
                  onChange={(e) => setMinStockThreshold(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Jumlah Refill Standar
                </label>
                <input
                  type="number"
                  min="1"
                  value={refillAmountDefault}
                  onChange={(e) => setRefillAmountDefault(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-800 mb-1">
                  Tanggal Kedaluwarsa (Opsional)
                </label>
                <input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors"
            >
              Batal
            </button>
            <button
              id="btn-save-medication"
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-bold shadow-md transition-all focus:ring-4 focus:ring-blue-100"
            >
              <Check className="w-4 h-4" />
              <span>{initialMedication ? 'Simpan Perubahan' : 'Simpan Obat Baru'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
