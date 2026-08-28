import React, { useState } from 'react';
import { MedicationCategory, Medication } from '../types';
import { Tag, Plus, Edit2, Trash2, X, Check, FolderPlus, Info } from 'lucide-react';
import { getColorTheme } from '../utils/helpers';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: MedicationCategory[];
  medications: Medication[];
  onSaveCategory: (category: MedicationCategory) => void;
  onDeleteCategory: (categoryId: string) => void;
}

const EMOJI_OPTIONS = ['Heart', 'Herb', 'Shield', 'Pill', 'Bolt', 'Blood', 'Band', 'Eye', 'Lab', 'Dr', 'Tooth', 'Baby', 'Elder', 'Star', 'Lung', 'Brain'];
const COLOR_OPTIONS = [
  { id: 'blue', name: 'Biru' },
  { id: 'rose', name: 'Merah / Rose' },
  { id: 'emerald', name: 'Hijau Emerald' },
  { id: 'amber', name: 'Kuning Amber' },
  { id: 'teal', name: 'Toska' },
  { id: 'purple', name: 'Ungu' },
  { id: 'indigo', name: 'Indigo' },
];

export const CategoryModal: React.FC<CategoryModalProps> = ({
  isOpen,
  onClose,
  categories,
  medications,
  onSaveCategory,
  onDeleteCategory,
}) => {
  const [editingCategory, setEditingCategory] = useState<MedicationCategory | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('blue');
  const [iconEmoji, setIconEmoji] = useState('Pill');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const startCreate = () => {
    setEditingCategory(null);
    setName('');
    setDescription('');
    setColor('blue');
    setIconEmoji('Pill');
    setError(null);
    setIsCreating(true);
  };

  const startEdit = (cat: MedicationCategory) => {
    setEditingCategory(cat);
    setName(cat.name);
    setDescription(cat.description || '');
    setColor(cat.color || 'blue');
    setIconEmoji(cat.iconEmoji || 'Pill');
    setError(null);
    setIsCreating(true);
  };

  const cancelForm = () => {
    setIsCreating(false);
    setEditingCategory(null);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Nama kategori wajib diisi.');
      return;
    }

    const catToSave: MedicationCategory = {
      id: editingCategory ? editingCategory.id : `cat-custom-${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
      color,
      iconEmoji,
      isCustom: editingCategory ? editingCategory.isCustom : true,
      createdAt: editingCategory?.createdAt || new Date().toISOString(),
    };

    onSaveCategory(catToSave);
    setIsCreating(false);
    setEditingCategory(null);
    setError(null);
  };

  const getMedCountForCategory = (catId: string) => {
    return medications.filter(m => m.categoryId === catId).length;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 text-lg font-bold">
              Tag
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Kelola Kategori Obat</h2>
              <p className="text-xs text-slate-500">Kelompokkan obat berdasarkan jenis, fungsi, atau terapi klinis.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content: Form or List */}
        {isCreating ? (
          <form onSubmit={handleSubmit} className="space-y-4 bg-slate-50/80 p-5 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <FolderPlus className="w-4 h-4 text-blue-600" />
                {editingCategory ? 'Edit Kategori' : 'Buat Kategori Kustom Baru'}
              </h3>
              <button
                type="button"
                onClick={cancelForm}
                className="text-xs text-slate-500 hover:text-slate-700"
              >
                Kembali ke Daftar
              </button>
            </div>

            {error && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {error}
              </div>
            )}

            {/* Nama Kategori */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nama Kategori <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Suplemen Mata, Obat Darurat Lambung..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white"
              />
            </div>

            {/* Deskripsi Kategori */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Deskripsi Singkat (Opsional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Contoh: Digunakan saat kambuh atau perjalanan jauh"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white"
              />
            </div>

            {/* Ikon Emoji Picker */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Pilih Ikon Label
              </label>
              <div className="flex flex-wrap gap-2">
                {EMOJI_OPTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setIconEmoji(emoji)}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-base transition-all ${
                      iconEmoji === emoji
                        ? 'bg-blue-600 text-white shadow-xs scale-110'
                        : 'bg-white border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Warna Tag */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Pilih Aksen Warna
              </label>
              <div className="flex flex-wrap gap-2">
                {COLOR_OPTIONS.map((c) => {
                  const theme = getColorTheme(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setColor(c.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        color === c.id
                          ? `${theme.badge} border-2 ${theme.ring} shadow-xs font-bold`
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <span className={`w-2.5 h-2.5 rounded-full ${theme.bg}`} />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={cancelForm}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-xl"
              >
                Batal
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>Simpan Kategori</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            
            {/* Add Button */}
            <div className="flex items-center justify-between">
              <div className="text-xs text-slate-500 font-medium">
                Total <strong>{categories.length} Kategori</strong> terdaftar
              </div>
              <button
                type="button"
                onClick={startCreate}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Kategori Baru</span>
              </button>
            </div>

            {/* Categories List */}
            <div className="max-h-[380px] overflow-y-auto space-y-2.5 pr-1">
              {categories.map((cat) => {
                const theme = getColorTheme(cat.color || 'blue');
                const count = getMedCountForCategory(cat.id);

                return (
                  <div
                    key={cat.id}
                    className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-200 bg-white flex items-center justify-between gap-3 transition-colors shadow-2xs"
                  >
                    <div className="flex items-start space-x-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-lg shrink-0 border border-slate-200/80">
                        {cat.iconEmoji || 'Pill'}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-slate-900 truncate">
                            {cat.name}
                          </h4>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${theme.badge}`}>
                            {count} Obat
                          </span>
                          {cat.isCustom && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200">
                              Kustom
                            </span>
                          )}
                        </div>
                        {cat.description && (
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {cat.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(cat)}
                        title="Edit kategori"
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      {cat.isCustom ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Hapus kategori "${cat.name}"? Obat di dalamnya akan diubah menjadi Tanpa Kategori.`)) {
                              onDeleteCategory(cat.id);
                            }
                          }}
                          title="Hapus kategori kustom"
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : (
                        <span
                          title="Kategori bawaan sistem"
                          className="p-1.5 text-slate-300 cursor-not-allowed"
                        >
                          <Tag className="w-4 h-4" />
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100 flex items-start gap-2 text-xs text-slate-600">
              <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                Kategori ini dapat langsung dipilih saat menambah obat baru atau mengedit obat yang sudah ada.
              </span>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
