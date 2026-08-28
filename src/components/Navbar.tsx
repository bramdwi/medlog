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
  Tag,
  Calendar,
  Pill,
  BarChart3,
  Cloud,
  Share2,
  Smartphone
} from 'lucide-react';
import { NotificationSettings, UserProfile, FamilyGroup, CloudSyncStatus } from '../types';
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
  familyGroup: FamilyGroup | null;
  syncStatus: CloudSyncStatus;
  onOpenFamilyConnectModal: () => void;
  onOpenInstallModal?: () => void;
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
  familyGroup,
  syncStatus,
  onOpenFamilyConnectModal,
  onOpenInstallModal,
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
        now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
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
    <>
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            
            {/* Left: App Brand & User Greeting */}
            <div className="flex items-center space-x-3 sm:space-x-4 min-w-0">
              <div 
                className="flex items-center space-x-2.5 sm:space-x-3 cursor-pointer group shrink-0" 
                onClick={() => setActiveTab('schedule')}
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg sm:text-xl shadow-xs group-hover:bg-blue-700 transition-colors">
                  M
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="text-lg sm:text-xl font-bold tracking-tight text-slate-800">MedLog</span>
                    <span className="hidden sm:inline-block text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                      Family
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 hidden md:block">Jadwal & Stok Obat Keluarga</p>
                </div>
              </div>

              <div className="hidden lg:block h-8 w-px bg-slate-200 mx-1" />

              {/* Profile Switcher Dropdown (Desktop / Tablet) */}
              <div className="relative hidden md:block" ref={profileMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-2xl border border-slate-200 hover:border-blue-300 hover:bg-slate-50 transition-all text-left group"
                >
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
                            <div className="text-left truncate min-w-0">
                              <p className="truncate leading-tight font-bold">{p.name}</p>
                              <p className="text-[10px] text-slate-400 font-normal">{p.relationship}</p>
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
                          onOpenFamilyConnectModal();
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-blue-700 bg-blue-50/70 hover:bg-blue-100/70 transition-colors text-left"
                      >
                        <span className="flex items-center gap-2">
                          <Cloud className="w-4 h-4 text-blue-600" />
                          <span>{familyGroup ? `Grup: ${familyGroup.name}` : 'Hubungkan Akun Keluarga'}</span>
                        </span>
                        {familyGroup && (
                          <span className="text-[10px] bg-blue-600 text-white font-mono px-1.5 py-0.5 rounded">
                            {familyGroup.inviteCode}
                          </span>
                        )}
                      </button>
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
                      {onOpenInstallModal && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            onOpenInstallModal();
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors text-left"
                        >
                          <Smartphone className="w-4 h-4 text-emerald-600" />
                          <span>Install MedLog ke HP</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Cloud Sync Quick Indicator (Desktop) */}
              <button
                type="button"
                onClick={onOpenFamilyConnectModal}
                title={familyGroup ? `Grup Keluarga: ${familyGroup.name} (${familyGroup.inviteCode})` : 'Hubungkan dengan akun keluarga di HP lain'}
                className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                  familyGroup
                    ? 'bg-blue-50/80 border-blue-200 text-blue-800 shadow-2xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Cloud className={`w-3.5 h-3.5 ${familyGroup ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{familyGroup ? familyGroup.name : 'Hubungkan Keluarga'}</span>
                {familyGroup ? (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                ) : null}
              </button>

            </div>

            {/* Right Controls: Sound, Notification, Profile Avatar & Add Medication */}
            <div className="flex items-center space-x-1.5 sm:space-x-3">
              
              {/* Live Clock on Mobile / Tablet */}
              <div className="flex items-center space-x-1 px-2 py-1 rounded-full bg-slate-100 text-[10px] sm:text-[11px] font-semibold text-slate-700 tabular-nums">
                <Clock className="w-3 h-3 text-blue-600 shrink-0" />
                <span>{currentTime}</span>
              </div>

              {/* Sound Toggle */}
              <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                <button
                  id="btn-toggle-sound"
                  type="button"
                  onClick={handleToggleSound}
                  title={settings.soundEnabled ? 'Suara pengingat aktif (klik untuk membisukan)' : 'Suara dibisukan (klik untuk aktifkan)'}
                  className={`p-1.5 sm:p-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
                    settings.soundEnabled
                      ? 'bg-white text-blue-700 shadow-2xs font-semibold'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {settings.soundEnabled ? <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600" /> : <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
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
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 text-xs font-semibold transition-colors"
                  title="Aktifkan notifikasi otomatis browser"
                >
                  <Bell className="w-3.5 h-3.5 animate-bounce text-orange-600" />
                  <span>Izinkan Notifikasi</span>
                </button>
              )}

              {/* Add Medication Action Button (Desktop) */}
              <button
                id="btn-open-add-modal"
                type="button"
                onClick={onOpenAddModal}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all focus:ring-4 focus:ring-blue-100"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Tambah Obat</span>
              </button>

              {/* Mobile Cloud Sync Button */}
              <button
                type="button"
                onClick={onOpenFamilyConnectModal}
                title={familyGroup ? `Grup: ${familyGroup.name} (${familyGroup.inviteCode})` : 'Hubungkan Akun Keluarga'}
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border flex lg:hidden items-center justify-center shrink-0 shadow-2xs transition-transform active:scale-95 relative ${
                  familyGroup
                    ? 'border-blue-200 bg-blue-50 text-blue-600'
                    : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                <Cloud className="w-4 h-4" />
                {familyGroup && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
                )}
              </button>

              {/* Mobile Profile Trigger Button */}
              <button
                type="button"
                onClick={onOpenProfileModal}
                title={`Profil Aktif: ${activeProfile.name} (${activeProfile.relationship}) - Kelola`}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 shrink-0 shadow-2xs transition-transform active:scale-95"
              >
                <Users className="w-4 h-4 text-blue-600" />
              </button>

            </div>
          </div>

          {/* Desktop Navigation Tabs Bar */}
          <nav className="hidden md:flex items-center space-x-2 border-t border-slate-100 py-2.5 overflow-x-auto no-scrollbar">
            <button
              id="tab-schedule"
              type="button"
              onClick={() => setActiveTab('schedule')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === 'schedule'
                  ? 'bg-blue-50 text-blue-700 shadow-2xs border border-blue-100 font-bold'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 font-medium'
              }`}
            >
              <Calendar className="w-4 h-4 text-blue-600" />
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
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === 'medications'
                  ? 'bg-blue-50 text-blue-700 shadow-2xs border border-blue-100 font-bold'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 font-medium'
              }`}
            >
              <Pill className="w-4 h-4 text-blue-600" />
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
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === 'history'
                  ? 'bg-blue-50 text-blue-700 shadow-2xs border border-blue-100 font-bold'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 font-medium'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-blue-600" />
              <span>Riwayat & Kepatuhan</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200 shadow-lg px-2 py-1.5 flex items-center justify-around">
        {/* Tab 1: Jadwal */}
        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className={`flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all relative ${
            activeTab === 'schedule'
              ? 'text-blue-600 font-bold'
              : 'text-slate-500 font-medium hover:text-slate-800'
          }`}
        >
          <div className="relative">
            <Calendar className={`w-5 h-5 ${activeTab === 'schedule' ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
            {pendingDoseCount > 0 && (
              <span className="absolute -top-1 -right-2.5 bg-blue-600 text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white">
                {pendingDoseCount}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-0.5">Jadwal</span>
        </button>

        {/* Tab 2: Obat */}
        <button
          type="button"
          onClick={() => setActiveTab('medications')}
          className={`flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all relative ${
            activeTab === 'medications'
              ? 'text-blue-600 font-bold'
              : 'text-slate-500 font-medium hover:text-slate-800'
          }`}
        >
          <div className="relative">
            <Pill className={`w-5 h-5 ${activeTab === 'medications' ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
            {lowStockCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-orange-600 text-white text-[9px] font-extrabold w-3.5 h-3.5 rounded-full flex items-center justify-center ring-2 ring-white" />
            )}
          </div>
          <span className="text-[10px] mt-0.5">Obat</span>
        </button>

        {/* Center Floating Action Button: Tambah */}
        <div className="flex-1 flex justify-center -mt-5">
          <button
            type="button"
            onClick={onOpenAddModal}
            aria-label="Tambah Obat Baru"
            className="w-12 h-12 bg-blue-600 active:bg-blue-700 text-white rounded-full flex items-center justify-center shadow-lg ring-4 ring-white transition-transform active:scale-95"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </button>
        </div>

        {/* Tab 3: Riwayat */}
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all ${
            activeTab === 'history'
              ? 'text-blue-600 font-bold'
              : 'text-slate-500 font-medium hover:text-slate-800'
          }`}
        >
          <BarChart3 className={`w-5 h-5 ${activeTab === 'history' ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
          <span className="text-[10px] mt-0.5">Riwayat</span>
        </button>

        {/* Tab 4: Profil Anggota */}
        <button
          type="button"
          onClick={onOpenProfileModal}
          className="flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all text-slate-500 font-medium hover:text-slate-800"
        >
          <Users className="w-5 h-5 stroke-[1.8]" />
          <span className="text-[10px] mt-0.5">Keluarga</span>
        </button>
      </nav>
    </>
  );
};
