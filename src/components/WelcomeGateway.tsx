import React, { useState } from 'react';
import { 
  Users, 
  Cloud, 
  ArrowRight, 
  KeyRound, 
  Sparkles, 
  Lock, 
  Check, 
  ShieldCheck, 
  Smartphone,
  Settings2
} from 'lucide-react';
import { generateFamilyInviteCode, loadSupabaseConfig, saveSupabaseConfig } from '../utils/supabase';

interface WelcomeGatewayProps {
  onCreateFamily: (familyName: string, inviteCode: string) => Promise<void>;
  onJoinFamily: (inviteCode: string) => Promise<boolean>;
  onSkipStandalone: () => void;
}

export const WelcomeGateway: React.FC<WelcomeGatewayProps> = ({
  onCreateFamily,
  onJoinFamily,
  onSkipStandalone,
}) => {
  const [activeTab, setActiveTab] = useState<'create' | 'join'>('create');
  const [familyName, setFamilyName] = useState('');
  const [customCode, setCustomCode] = useState(() => generateFamilyInviteCode());
  const [joinCode, setJoinCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Supabase Custom Config (Optional)
  const [showConfig, setShowConfig] = useState(false);
  const [supabaseUrl, setSupabaseUrl] = useState(() => loadSupabaseConfig().url);
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(() => loadSupabaseConfig().anonKey);
  const [configSaved, setConfigSaved] = useState(false);

  const handleRandomizeCode = () => {
    setCustomCode(generateFamilyInviteCode());
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!familyName.trim()) {
      setErrorMsg('Nama grup keluarga wajib diisi.');
      return;
    }
    const cleanCode = customCode.trim().toUpperCase();
    if (!cleanCode || cleanCode.length < 4) {
      setErrorMsg('Kode gabung minimal harus 4 karakter (angka, huruf, atau kombinasinya).');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      await onCreateFamily(familyName.trim(), cleanCode);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal membuat grup keluarga.');
      setIsSubmitting(false);
    }
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = joinCode.trim().toUpperCase();
    if (!cleanCode) {
      setErrorMsg('Kode gabung keluarga wajib diisi.');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const success = await onJoinFamily(cleanCode);
      if (!success) {
        setErrorMsg('Kode gabung tidak ditemukan atau data belum disinkronkan. Pastikan kode yang Anda masukkan sama persis dengan yang dibuat oleh keluarga Anda.');
        setIsSubmitting(false);
      }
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
    <div className="min-h-screen bg-slate-100/90 flex flex-col justify-center items-center p-4 sm:p-6 py-12 selection:bg-blue-600 selection:text-white">
      
      {/* Brand Header */}
      <div className="text-center mb-6 space-y-2 max-w-md animate-in fade-in slide-in-from-top-4 duration-300">
        <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-500/20 mx-auto">
          <Smartphone className="w-7 h-7" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          MedLog
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 font-medium">
          Aplikasi Pengingat & Log Jadwal Obat Keluarga
        </p>
      </div>

      {/* Main Gateway Card (Matching user screenshot) */}
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-xl shadow-slate-200/60 border border-slate-200/80 space-y-5 animate-in zoom-in-95 duration-200">
        
        {/* Card Header */}
        <div className="flex items-center space-x-3 pb-3 border-b border-slate-100">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-800">
              Hubungkan Akun Keluarga
            </h2>
            <p className="text-xs text-slate-500">
              Sinkronisasi jadwal & status minum obat antar perangkat
            </p>
          </div>
        </div>

        {/* Status Cloud Badge */}
        <div className="flex items-center space-x-2 p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
          <span className="font-semibold text-slate-700">
            Status Cloud: Menunggu Sambungan
          </span>
        </div>

        {/* Switcher Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200/80">
          <button
            type="button"
            onClick={() => { setActiveTab('create'); setErrorMsg(null); }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'create'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Buat Grup Baru
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('join'); setErrorMsg(null); }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'join'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Gabung dengan Kode
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold leading-relaxed">
            {errorMsg}
          </div>
        )}

        {/* Form Container */}
        {activeTab === 'create' ? (
          /* Form Buat Grup */
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nama Grup Keluarga <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                placeholder="Contoh: Keluarga Santoso, Rumah Bahagia..."
                className="w-full px-4 py-3 rounded-2xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white"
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
                  value={customCode}
                  onChange={(e) => setCustomCode(e.target.value)}
                  placeholder="Contoh: 123456, KELUARGA-BUDI, SEHAT99..."
                  className="w-full pl-10 pr-3.5 py-3 rounded-2xl border border-slate-300 text-sm font-mono font-bold uppercase focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white"
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                Kode ini adalah password untuk HP keluarga lain agar bisa saling terhubung.
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-2xl text-xs font-extrabold shadow-md shadow-blue-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
            >
              <Cloud className="w-4 h-4" />
              <span>{isSubmitting ? 'Membuat Grup...' : 'Buat Grup & Masuk ke Aplikasi'}</span>
            </button>
          </form>
        ) : (
          /* Form Gabung dengan Kode */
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
                  className="w-full pl-10 pr-3.5 py-3 rounded-2xl border border-slate-300 text-sm font-mono font-bold uppercase focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white"
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                Minta kode rahasia dari anggota keluarga yang sudah membuat grup di HP mereka.
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-2xl text-xs font-extrabold shadow-md shadow-blue-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
            >
              <ArrowRight className="w-4 h-4" />
              <span>{isSubmitting ? 'Menghubungkan...' : 'Gabung & Masuk ke Aplikasi'}</span>
            </button>
          </form>
        )}

        {/* Skip / Standalone mode */}
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={onSkipStandalone}
            className="text-xs text-slate-400 hover:text-slate-600 font-semibold transition-colors underline underline-offset-4"
          >
            Lewati & Gunakan Mode Mandiri (Offline)
          </button>
        </div>

        {/* Optional Supabase Cloud Settings Accordion */}
        <div className="pt-3 border-t border-slate-100">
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
            <form onSubmit={handleSaveSupabaseConfig} className="mt-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs animate-in fade-in duration-100">
              <p className="text-[11px] text-slate-500">
                Kredensial default sudah terkonfigurasi. Anda dapat mengubahnya ke project Supabase Anda sendiri jika diinginkan.
              </p>
              
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-0.5">SUPABASE_URL</label>
                <input
                  type="text"
                  value={supabaseUrl}
                  onChange={(e) => setSupabaseUrl(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-mono bg-white focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-0.5">SUPABASE_ANON_KEY</label>
                <input
                  type="password"
                  value={supabaseAnonKey}
                  onChange={(e) => setSupabaseAnonKey(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-mono bg-white focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                {configSaved && (
                  <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                    <Check className="w-3 h-3" /> Tersimpan!
                  </span>
                )}
                <button
                  type="submit"
                  className="ml-auto px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-[11px] font-bold transition-colors"
                >
                  Simpan Konfigurasi
                </button>
              </div>
            </form>
          )}
        </div>

      </div>

      {/* Footer Security Badge */}
      <div className="mt-6 text-center text-xs text-slate-400 flex items-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-slate-400" />
        <span>Data keluarga Anda aman & terenkripsi</span>
      </div>

    </div>
  );
};
