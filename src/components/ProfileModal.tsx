import React, { useState } from 'react';
import { UserProfile, Medication } from '../types';
import { Users, Plus, Edit2, Trash2, X, Check, HeartPulse, UserCheck, ShieldAlert } from 'lucide-react';
import { getProfileColorClasses, getInitials } from '../utils/helpers';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profiles: UserProfile[];
  activeProfileId: string;
  medications: Medication[];
  onSelectProfile: (profileId: string) => void;
  onSaveProfile: (profile: UserProfile) => void;
  onDeleteProfile: (profileId: string) => void;
}

const RELATIONSHIP_OPTIONS = [
  'Saya / Kepala Keluarga',
  'Ibu / Istri',
  'Ayah / Suami',
  'Anak',
  'Kakek / Nenek',
  'Saudara',
  'Lainnya',
];

const EMOJI_AVATARS = ['M', 'F', 'GM', 'GF', 'B', 'G', 'Baby', 'HF', 'BM', 'Dr', 'U'];

const COLOR_OPTIONS = [
  { id: 'blue', name: 'Biru' },
  { id: 'purple', name: 'Ungu' },
  { id: 'emerald', name: 'Hijau' },
  { id: 'rose', name: 'Merah' },
  { id: 'amber', name: 'Kuning' },
  { id: 'teal', name: 'Toska' },
  { id: 'indigo', name: 'Indigo' },
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  profiles,
  activeProfileId,
  medications,
  onSelectProfile,
  onSaveProfile,
  onDeleteProfile,
}) => {
  const [editingProfile, setEditingProfile] = useState<UserProfile | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState(RELATIONSHIP_OPTIONS[0]);
  const [age, setAge] = useState<string>('');
  const [avatarColor, setAvatarColor] = useState('blue');
  const [avatarEmoji, setAvatarEmoji] = useState('M');
  const [medicalNotes, setMedicalNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const startCreate = () => {
    setEditingProfile(null);
    setName('');
    setRelationship(RELATIONSHIP_OPTIONS[1] || 'Anggota Keluarga');
    setAge('');
    setAvatarColor('purple');
    setAvatarEmoji('F');
    setMedicalNotes('');
    setError(null);
    setIsCreating(true);
  };

  const startEdit = (p: UserProfile) => {
    setEditingProfile(p);
    setName(p.name);
    setRelationship(p.relationship);
    setAge(p.age ? String(p.age) : '');
    setAvatarColor(p.avatarColor || 'blue');
    setAvatarEmoji(p.avatarEmoji || 'M');
    setMedicalNotes(p.medicalNotes || '');
    setError(null);
    setIsCreating(true);
  };

  const cancelForm = () => {
    setIsCreating(false);
    setEditingProfile(null);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Nama anggota keluarga wajib diisi.');
      return;
    }

    const profileToSave: UserProfile = {
      id: editingProfile ? editingProfile.id : `profile-${Date.now()}`,
      name: name.trim(),
      relationship: relationship.trim(),
      age: age ? parseInt(age, 10) : undefined,
      avatarColor,
      avatarEmoji,
      medicalNotes: medicalNotes.trim(),
      isPrimary: editingProfile ? editingProfile.isPrimary : profiles.length === 0,
      createdAt: editingProfile?.createdAt || new Date().toISOString(),
    };

    onSaveProfile(profileToSave);
    setIsCreating(false);
    setEditingProfile(null);
    setError(null);
  };

  const getMedCountForProfile = (profileId: string) => {
    return medications.filter(m => m.profileId === profileId).length;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 text-lg font-bold">
              Keluarga
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Profil Anggota Keluarga</h2>
              <p className="text-xs text-slate-500">Kelola profil dan jadwal minum obat masing-masing anggota keluarga.</p>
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

        {isCreating ? (
          <form onSubmit={handleSubmit} className="space-y-4 bg-slate-50/80 p-5 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-blue-600" />
                {editingProfile ? `Edit Profil: ${editingProfile.name}` : 'Tambah Anggota Keluarga Baru'}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Nama Lengkap */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Siti Rahma"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white"
                />
              </div>

              {/* Hubungan Keluarga */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Hubungan / Peran
                </label>
                <select
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white"
                >
                  {RELATIONSHIP_OPTIONS.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Usia */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Usia (Tahun)
                </label>
                <input
                  type="number"
                  min="0"
                  max="130"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="Contoh: 48"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white"
                />
              </div>

              {/* Warna Profil */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Warna Profil
                </label>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {COLOR_OPTIONS.map((c) => {
                    const styling = getProfileColorClasses(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setAvatarColor(c.id)}
                        className={`w-7 h-7 rounded-lg transition-all flex items-center justify-center text-white ${styling.solidBg} ${
                          avatarColor === c.id ? 'ring-2 ring-offset-2 ring-slate-700 scale-110 shadow-xs' : 'opacity-80 hover:opacity-100'
                        }`}
                        title={c.name}
                      >
                        {avatarColor === c.id && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Avatar Emoji Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Ikon Avatar
              </label>
              <div className="flex flex-wrap gap-2">
                {EMOJI_AVATARS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setAvatarEmoji(emoji)}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-base transition-all ${
                      avatarEmoji === emoji
                        ? 'bg-blue-600 text-white shadow-xs scale-110'
                        : 'bg-white border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Catatan Medis & Alergi */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Catatan Medis, Golongan Darah & Alergi (Opsional)
              </label>
              <textarea
                rows={2}
                value={medicalNotes}
                onChange={(e) => setMedicalNotes(e.target.value)}
                placeholder="Contoh: Alergi Penisilin, Golongan Darah O+, Riwayat Asma..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white"
              />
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
                <span>Simpan Profil</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            
            {/* Top Action */}
            <div className="flex items-center justify-between">
              <div className="text-xs text-slate-500 font-medium">
                Total <strong>{profiles.length} Profil Anggota</strong>
              </div>
              <button
                type="button"
                onClick={startCreate}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Anggota</span>
              </button>
            </div>

            {/* Profiles List */}
            <div className="max-h-[380px] overflow-y-auto space-y-2.5 pr-1">
              {profiles.map((p) => {
                const isCurrentActive = p.id === activeProfileId;
                const styling = getProfileColorClasses(p.avatarColor || 'blue');
                const medCount = getMedCountForProfile(p.id);

                return (
                  <div
                    key={p.id}
                    className={`p-4 rounded-xl border transition-all ${
                      isCurrentActive
                        ? 'border-blue-500 bg-blue-50/40 ring-1 ring-blue-500 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start space-x-3 min-w-0">
                        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0 border ${styling.bg} shadow-2xs`}>
                          {p.avatarEmoji || 'U'}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-sm font-extrabold text-slate-900 truncate">
                              {p.name}
                            </h4>
                            {isCurrentActive && (
                              <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white">
                                <UserCheck className="w-3 h-3" />
                                Profil Aktif
                              </span>
                            )}
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                              {p.relationship} {p.age ? `(${p.age} th)` : ''}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500 flex-wrap">
                            <span className="font-semibold text-slate-700">
                              {medCount} Obat Terdaftar
                            </span>
                            {p.medicalNotes && (
                              <span className="text-[11px] text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 truncate max-w-[280px]">
                                {p.medicalNotes}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Profile Actions */}
                      <div className="flex items-center space-x-1 shrink-0">
                        {!isCurrentActive && (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectProfile(p.id);
                              onClose();
                            }}
                            className="px-2.5 py-1 bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold shadow-2xs transition-colors"
                          >
                            Pilih
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          title="Edit profil"
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        {profiles.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Hapus profil "${p.name}" beserta obat & jadwalnya?`)) {
                                onDeleteProfile(p.id);
                              }
                            }}
                            title="Hapus profil"
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-start gap-2 text-xs text-slate-600">
              <HeartPulse className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                Setiap anggota keluarga memiliki daftar obat, jadwal dosis harian, pengingat, dan riwayat kepatuhan yang tersimpan secara terpisah.
              </span>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
