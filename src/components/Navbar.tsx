import React, { useState, useEffect, useRef } from 'react';
import { 
  Bell, 
  Volume2, 
  VolumeX, 
  AlertTriangle, 
  Plus,
  Clock,
  CheckCircle2,
  Users,
  ChevronDown,
  UserPlus,
  Settings,
  Tag
} from 'lucide-react';
import { NotificationSettings, UserProfile } from '../types';
import { sound } from '../utils/audio';
import { getNotificationPermission, requestNotificationPermission, sendMedicationNotification } from '../utils/notification';
import { getProfileColorClasses } from '../utils/helpers';

interface NavbarProps {
  activeTab: 'schedule' | 'medications' | 'history';
  setActiveTab: (tab: 'schedule' | 'medications' | 'history') => void;
  onOpenAddModal: () => void;
  lowStockCount: number;
  settings: NotificationSettings;
  onUpdateSettings: (settings: NotificationSettings) => void;
  pendingDoseCount: number;
  profiles: UserProfile[];
  activeProfileId: string;
  onSelectProfile: (profileId: string) => void;
  onOpenProfileModal: () => void;
  onOpenCategoryModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenAddModal,
  lowStockCount,
  settings,
  onUpdateSettings,
  pendingDoseCount,
  profiles,
  activeProfileId,
  onSelectProfile,
  onOpenProfileModal,
  onOpenCategoryModal,
}) => {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [testSoundPlaying, setTestSoundPlaying] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const profileMenuRef = useRef<HTMLDivElement>(null);

  const activeProfile = profiles.find(p => p.id === activeProfileId) || profiles[0] || {
    id: 'profile-1',
    name: 'Pengguna',
    relationship: 'Saya',
    avatarColor: 'blue',
    avatarEmoji: 'M',
  };

  const activeProfileStyling = getProfileColorClasses(activeProfile.avatarColor || 'blue');

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
      setCurrentDate(
        now.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setPermission(getNotificationPermission());
  }, []);

  const handleToggleSound = () => {
    const next = !settings.soundEnabled;
    onUpdateSettings({ ...settings, soundEnabled: next });
    if (next) {
      sound.playSuccessChime();
    }
  };

  const handleTestSound = () => {
    setTestSoundPlaying(true);
    sound.playReminderChime();
    setTimeout(() => setTestSoundPlaying(false), 800);
  };

  const handleEnableNotification = async () => {
    const perm = await requestNotificationPermission();
    setPermission(perm);
    if (perm === 'granted') {
      sendMedicationNotification({
        title: 'Notifikasi Pengingat Aktif!',
        body: 'Anda akan menerima pengingat otomatis tepat waktu saat jadwal minum obat tiba.',
      });
      sound.playSuccessChime();
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Left: App Brand & User Greeting */}
          <div className="flex items-center space-x-4">
            <div 
              className="flex items-center space-x-3 cursor-pointer group" 
              onClick={() => setActiveTab('schedule')}
            >
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-xs group-hover:bg-blue-700 transition-colors">
                M
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xl font-bold tracking-tight text-slate-800">MedLog</span>
                  <span className="hidden sm:inline-block text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    Family & Pro
                  </span>
                </div>
                <p className="text-xs text-slate-500 hidden md:block">Manajemen Jadwal & Stok Obat Keluarga</p>
              </div>
            </div>

            <div className="hidden lg:block h-8 w-px bg-slate-200 mx-1" />

            {/* Profile Switcher Dropdown (Desktop / Tablet) */}
            <div className="relative hidden md:block" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-2xl border border-slate-200 hover:border-blue-300 hover:bg-slate-50 transition-all text-left group"
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-base border ${activeProfileStyling.bg} shadow-2xs`}>
                  {activeProfile.avatarEmoji || 'M'}
                </div>
                <div className="min-w-0 pr-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-800 truncate max-w-[120px]">
                      {activeProfile.name}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium truncate max-w-[80px]">
                      ({activeProfile.relationship})
                    </span>
                  </div>
                  <p className="text-[10px] text-blue-600 font-semibold flex items-center gap-0.5">
                    <span>Ganti Profil</span>
                    <ChevronDown className="w-3 h-3 group-hover:translate-y-0.5 transition-transform" />
                  </p>
                </div>
              </button>

              {/* Profile Dropdown Menu */}
              {isProfileMenuOpen && (
                <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-100 space-y-1">
                  <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Profil Anggota Keluarga
                    </span>
                    <span className="text-[11px] font-bold text-blue-600">
                      {profiles.length} Profil
                    </span>
                  </div>

                  <div className="max-h-56 overflow-y-auto space-y-1 py-1">
                    {profiles.map(p => {
                      const isSel = p.id === activeProfileId;
                      const st = getProfileColorClasses(p.avatarColor || 'blue');
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            onSelectProfile(p.id);
                            setIsProfileMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between p-2 rounded-xl text-xs transition-colors ${
                            isSel 
                              ? 'bg-blue-50 text-blue-700 font-bold border border-blue-100' 
                              : 'hover:bg-slate-50 text-slate-700 font-medium'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5 min-w-0">
                            <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm border ${st.bg}`}>
                              {p.avatarEmoji || 'U'}
                            </span>
                            <div className="text-left truncate">
                              <p className="truncate leading-tight font-bold">{p.name}</p>
                              <p className="text-[10px] text-slate-400 font-normal">{p.relationship}</p>
                            </div>
                          </div>
                          {isSel && <span className="text-blue-600 text-xs font-bold">Aktif</span>}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-slate-100 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        onOpenProfileModal();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors text-left"
                    >
                      <Users className="w-4 h-4 text-blue-600" />
                      <span>Kelola & Tambah Anggota</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        onOpenCategoryModal();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors text-left"
                    >
                      <Tag className="w-4 h-4 text-blue-600" />
                      <span>Kelola Kategori Obat</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Right Controls: Sound, Notification, Profile Avatar & Add Medication */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* Live Clock on Mobile */}
            <div className="flex sm:hidden items-center space-x-1 px-2.5 py-1 rounded-full bg-slate-100 text-[11px] font-semibold text-slate-700 tabular-nums">
              <Clock className="w-3 h-3 text-blue-600" />
              <span>{currentTime}</span>
            </div>

            {/* Sound Toggle */}
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5">
              <button
                id="btn-toggle-sound"
                type="button"
                onClick={handleToggleSound}
                title={settings.soundEnabled ? 'Suara pengingat aktif (klik untuk membisukan)' : 'Suara dibisukan (klik untuk aktifkan)'}
                className={`p-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
                  settings.soundEnabled
                    ? 'bg-white text-blue-700 shadow-2xs font-semibold'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {settings.soundEnabled ? <Volume2 className="w-4 h-4 text-blue-600" /> : <VolumeX className="w-4 h-4" />}
              </button>
              {settings.soundEnabled && (
                <button
                  id="btn-test-sound"
                  type="button"
                  onClick={handleTestSound}
                  title="Uji coba nada alarm pengingat"
                  disabled={testSoundPlaying}
                  className="px-2 py-1 text-[11px] font-medium text-slate-600 hover:text-blue-700 hover:bg-slate-200/60 rounded-md transition-colors hidden md:block"
                >
                  {testSoundPlaying ? 'Memutar...' : 'Tes'}
                </button>
              )}
            </div>

            {/* Browser Notification Button */}
            {permission === 'granted' ? (
              <div 
                className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-green-50 text-green-700 border border-green-200 text-xs font-semibold"
                title="Notifikasi browser diizinkan"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                <span>Notifikasi Aktif</span>
              </div>
            ) : (
              <button
                id="btn-enable-notification"
                type="button"
                onClick={handleEnableNotification}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 text-xs font-semibold transition-colors"
                title="Aktifkan notifikasi otomatis browser"
              >
                <Bell className="w-3.5 h-3.5 animate-bounce text-orange-600" />
                <span className="hidden sm:inline">Izinkan Notifikasi</span>
              </button>
            )}

            {/* Add Medication Action Button */}
            <button
              id="btn-open-add-modal"
              type="button"
              onClick={onOpenAddModal}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all focus:ring-4 focus:ring-blue-100"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span className="hidden sm:inline">Tambah Obat</span>
            </button>

            {/* Mobile Profile Trigger Button */}
            <button
              type="button"
              onClick={onOpenProfileModal}
              title={`Profil Aktif: ${activeProfile.name} (${activeProfile.relationship}) - Klik untuk kelola keluarga`}
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl border flex items-center justify-center text-lg shrink-0 shadow-2xs transition-transform active:scale-95 ${activeProfileStyling.bg}`}
            >
              {activeProfile.avatarEmoji || 'M'}
            </button>

          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <nav className="flex items-center space-x-2 border-t border-slate-100 py-2.5 overflow-x-auto no-scrollbar">
          <button
            id="tab-schedule"
            type="button"
            onClick={() => setActiveTab('schedule')}
            className={`flex items-center space-x-2.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'schedule'
                ? 'bg-blue-50 text-blue-700 shadow-2xs border border-blue-100'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 font-medium'
            }`}
          >
            <span className="text-base leading-none">Beranda</span>
            <span>Jadwal Hari Ini</span>
            {pendingDoseCount > 0 && (
              <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                activeTab === 'schedule' ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-800'
              }`}>
                {pendingDoseCount}
              </span>
            )}
          </button>

          <button
            id="tab-medications"
            type="button"
            onClick={() => setActiveTab('medications')}
            className={`flex items-center space-x-2.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'medications'
                ? 'bg-blue-50 text-blue-700 shadow-2xs border border-blue-100'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 font-medium'
            }`}
          >
            <span className="text-base leading-none">Obat</span>
            <span>Daftar Obat & Kategori</span>
            {lowStockCount > 0 && (
              <span className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 font-bold border border-orange-200">
                <AlertTriangle className="w-3 h-3 text-orange-600" />
                {lowStockCount} Menipis
              </span>
            )}
          </button>

          <button
            id="tab-history"
            type="button"
            onClick={() => setActiveTab('history')}
            className={`flex items-center space-x-2.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'history'
                ? 'bg-blue-50 text-blue-700 shadow-2xs border border-blue-100'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 font-medium'
            }`}
          >
            <span className="text-base leading-none">Riwayat</span>
            <span>Riwayat & Kepatuhan</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
