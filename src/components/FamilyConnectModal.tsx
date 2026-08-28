import React, { useState } from 'react';
import { 
  Users, 
  X, 
  Copy, 
  Check, 
  Share2, 
  Cloud, 
  CloudOff, 
  RefreshCw, 
  ArrowRight, 
  ShieldCheck, 
  LogOut, 
  Settings2,
  ExternalLink,
  MessageCircle,
  KeyRound,
  Sparkles,
  Lock
} from 'lucide-react';
import { FamilyGroup, CloudSyncStatus, UserProfile } from '../types';
import { 
  generateFamilyInviteCode, 
  loadSupabaseConfig, 
  saveSupabaseConfig, 
  getSupabaseClient 
} from '../utils/supabase';

interface FamilyConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  familyGroup: FamilyGroup | null;
  syncStatus: CloudSyncStatus;
  profiles: UserProfile[];
  onCreateFamily: (familyName: string, inviteCode: string) => Promise<void>;
  onJoinFamily: (inviteCode: string) => Promise<boolean>;
  onLeaveFamily: () => void;
  onManualSync: () => Promise<void>;
}

export const FamilyConnectModal: React.FC<FamilyConnectModalProps> = ({
  isOpen,
  onClose,
  familyGroup,
  syncStatus,
  profiles,
  onCreateFamily,
  onJoinFamily,
  onLeaveFamily,
  onManualSync,
}) => {
  const [activeTab, setActiveTab] = useState<'create' | 'join'>('create');
  
  // Create Form State
  const [newFamilyName, setNewFamilyName] = useState('');
  const [customInviteCode, setCustomInviteCode] = useState(() => generateFamilyInviteCode());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Join Form State
  const [joinCode, setJoinCode] = useState('');

  // Supabase Config State
  const [showConfig, setShowConfig] = useState(false);
  const [supabaseUrl, setSupabaseUrl] = useState(() => loadSupabaseConfig().url);
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(() => loadSupabaseConfig().anonKey);
  const [configSaved, setConfigSaved] = useState(false);

  if (!isOpen) return null;

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleShareWhatsApp = (code: string, name: string) => {
    const text = `Halo! Ayo terhubung di aplikasi MedLog untuk saling memantau dan mengingatkan jadwal minum obat keluarga *${name}*.\n\nKode / Password Gabung: *${code}*\n\nBuka MedLog lalu pilih "Gabung dengan Kode" dan masukkan kode di atas.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleRandomizeCode = () => {
    setCustomInviteCode(generateFamilyInviteCode());
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFamilyName.trim()) {
      setErrorMsg('Nama grup keluarga wajib diisi.');
      return;
    }
    const cleanCode = customInviteCode.trim().toUpperCase();
    if (!cleanCode || cleanCode.length < 4) {
      setErrorMsg('Kode gabung minimal harus 4 karakter (angka, huruf, atau kombinasinya).');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      await onCreateFamily(newFamilyName.trim(), cleanCode);
      setIsSubmitting(false);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal membuat grup keluarga.');
      setIsSubmitting(false);
    }
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formattedCode = joinCode.trim().toUpperCase();
    if (!formattedCode) {
      setErrorMsg('Kode gabung wajib diisi.');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const success = await onJoinFamily(formattedCode);
      if (!success) {
        setErrorMsg('Kode gabung tidak ditemukan atau data belum disinkronkan. Pastikan kode yang Anda masukkan sama persis dengan yang dibuat oleh keluarga Anda.');
      }
      setIsSubmitting(false);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal bergabung ke grup keluarga.');
      setIsSubmitting(false);
    }
  };

  const handleSaveSupabaseConfig = (e: React.FormEvent) => {
    e.preventDefault();
    saveSupabaseConfig({
      url: supabaseUrl.trim(),
      anonKey: supabaseAnonKey.trim(),
    });
    setConfigSaved(true);
    setTimeout(() => setConfigSaved(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-800">
                Hubungkan Akun Keluarga
              </h2>
              <p className="text-xs text-slate-500">
                Sinkronisasi jadwal & status minum obat antar perangkat
              </p>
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

        {/* Sync Status Badge */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
          <div className="flex items-center space-x-2">
            {familyGroup ? (
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            ) : (
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
            )}
            <span className="font-semibold text-slate-700">
              Status Cloud: {familyGroup ? 'Grup Terhubung' : 'Penyimpanan Lokal'}
            </span>
          </div>
          {familyGroup && (
            <button
              type="button"
              onClick={onManualSync}
              disabled={syncStatus === 'syncing'}
              className="text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1"
            >
              <RefreshCw className={`w-3 h-3 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
              <span>{syncStatus === 'syncing' ? 'Menyinkronkan...' : 'Sinkronkan'}</span>
            </button>
          )}
        </div>

        {/* If Already Connected to a Family Group */}
        {familyGroup ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                    Grup Keluarga Aktif
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {familyGroup.name}
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 font-medium block">
                    Kode Undangan
                  </span>
                  <span className="text-sm font-mono font-extrabold text-blue-700 bg-white px-2 py-0.5 rounded-md border border-blue-200 shadow-2xs">
                    {familyGroup.inviteCode}
                  </span>
                </div>
              </div>

              {/* Action Buttons: Copy Code & WhatsApp Share */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleCopyCode(familyGroup.inviteCode)}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors shadow-2xs"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
                  <span>{copiedCode ? 'Tersalin!' : 'Salin Kode'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleShareWhatsApp(familyGroup.inviteCode, familyGroup.name)}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-xs font-bold text-white transition-colors shadow-2xs"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Kirim ke WA</span>
                </button>
              </div>
            </div>

            {/* Synced Profiles Overview */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-700 flex items-center justify-between">
                <span>Anggota Keluarga Terdaftar ({profiles.length})</span>
                <span className="text-[11px] font-normal text-slate-500">Tersinkron di Cloud</span>
              </h4>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {profiles.map(p => (
                  <div key={p.id} className="p-2.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between text-xs">
                    <div className="font-bold text-slate-800">{p.name}</div>
                    <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md font-semibold">
                      {p.relationship}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Leave Family Group Button */}
            <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
              <button
                type="button"
                onClick={onLeaveFamily}
                className="text-xs text-rose-600 hover:text-rose-800 font-semibold flex items-center gap-1 p-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Putuskan Sambungan Grup</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
              >
                Selesai
              </button>
            </div>
          </div>
        ) : (
          /* If Not Connected -> Show Create / Join Tabs */
          <div className="space-y-4">
            
            {/* Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/80">
              <button
                type="button"
                onClick={() => { setActiveTab('create'); setErrorMsg(null); }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'create'
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Buat Grup Baru
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('join'); setErrorMsg(null); }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'join'
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Gabung dengan Kode
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            {activeTab === 'create' ? (
              /* Create Form */
              <form onSubmit={handleCreateSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Grup Keluarga <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newFamilyName}
                    onChange={(e) => setNewFamilyName(e.target.value)}
                    placeholder="Contoh: Keluarga Santoso, Rumah Bahagia..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">
                      Tentukan Kode / Password Gabung <span className="text-red-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={handleRandomizeCode}
                      className="text-[11px] text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Acak Kode</span>
                    </button>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <KeyRound className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={customInviteCode}
                      onChange={(e) => setCustomInviteCode(e.target.value)}
                      placeholder="Contoh: 123456, KELUARGA-BUDI, SEHAT99..."
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-bold uppercase focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                    Bebas buat kode unik Anda sendiri (angka, huruf, atau kombinasinya). Kode ini akan menjadi password rahasia untuk menghubungkan HP anggota keluarga.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <Cloud className="w-4 h-4" />
                  <span>{isSubmitting ? 'Membuat Grup...' : 'Buat Grup & Aktifkan Kode'}</span>
                </button>
              </form>
            ) : (
              /* Join Form */
              <form onSubmit={handleJoinSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Masukkan Kode / Password Keluarga <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value)}
                      placeholder="Contoh: 123456 atau KELUARGA-BUDI..."
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-bold uppercase focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                    Masukkan kode rahasia yang telah ditentukan oleh pembuat grup keluarga Anda di HP mereka.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>{isSubmitting ? 'Menghubungkan...' : 'Gabung & Sinkronkan Data'}</span>
                </button>
              </form>
            )}

          </div>
        )}

        {/* Optional Supabase Cloud Settings Accordion */}
        <div className="pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setShowConfig(!showConfig)}
            className="text-xs text-slate-500 hover:text-slate-700 font-semibold flex items-center gap-1 w-full justify-between py-1"
          >
            <span className="flex items-center gap-1">
              <Settings2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Pengaturan Server Supabase (Opsional)</span>
            </span>
            <span className="text-[10px] text-blue-600 font-bold">
              {showConfig ? 'Sembunyikan' : 'Buka'}
            </span>
          </button>

          {showConfig && (
            <form onSubmit={handleSaveSupabaseConfig} className="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs animate-in fade-in duration-100">
              <p className="text-[11px] text-slate-500">
                Masukkan kredensial project Supabase Anda sendiri untuk penyimpanan cloud permanen dan realtime WebSocket.
              </p>
              
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-0.5">SUPABASE_URL</label>
                <input
                  type="text"
                  value={supabaseUrl}
                  onChange={(e) => setSupabaseUrl(e.target.value)}
                  placeholder="https://xyzcompany.supabase.co"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-0.5">SUPABASE_ANON_KEY</label>
                <input
                  type="password"
                  value={supabaseAnonKey}
                  onChange={(e) => setSupabaseAnonKey(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                {configSaved ? (
                  <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Tersimpan & Terhubung!
                  </span>
                ) : <span />}
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-bold text-xs shadow-2xs"
                >
                  Simpan Konfigurasi
                </button>
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};
